/**
 * El buscador de los ejemplos (versión LangChain), con el contrato de `comun/tipos.ts`: `search(pregunta, k)` devuelve
 * los chunks con su similitud coseno (de -1 a 1, más es mejor), venga de donde venga.
 *
 * - Sin `DATABASE_URL` en el `.env`, usa un almacén en memoria: los ejemplos funcionan sin nada más.
 * - Con `DATABASE_URL`, lee la tabla `chunks` de Postgres con pgvector (lecciones 6.9 y 6.10).
 */

import { Document } from "@langchain/core/documents";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { PGVectorStore } from "@langchain/pgvector";
import { loadDocuments } from "../loadDocuments.ts";
import type { Chunk, Search, SearchContext } from "../types.ts";
import { embeddings } from "./models.ts";
import { getDatabaseUrl } from "./tool.ts";

type PgSearchRow = {
  id: string;
  content: string;
  metadata: { title: string; source: string; date: string };
  distance: number;
};

function getDateAfter(context?: SearchContext): string | undefined {
  const date = context?.date?.gt;
  if (date === undefined) return undefined;

  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.valueOf()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`Invalid date filter "${date}"; expected YYYY-MM-DD.`);
  }

  return date;
}

function toChunk(doc: Document, similitud: number): Chunk {
  const { titulo, fuente, fecha } = doc.metadata;
  // En memoria, el id va en los metadatos; en pgvector, es la columna id de la tabla.
  const id = doc.id ?? doc.metadata.id;
  return { id, titulo, fuente, fecha, texto: doc.pageContent, similitud };
}

/** Indexa el corpus en memoria: un embedding por documento, en cada ejecución. */
export async function createMemorySearch(): Promise<Search> {
  const corpus = await loadDocuments();
  const docs = corpus.map(
    ({ text, ...metadata }) => new Document({ pageContent: text, metadata }),
  );
  const store = await MemoryVectorStore.fromDocuments(docs, embeddings);
  return async (question, k, context) => {
    const dateAfter = getDateAfter(context);
    // MemoryVectorStore ya devuelve la similitud coseno.
    const hits = await store.similaritySearchWithScore(
      question,
      k,
      dateAfter
        ? (doc) =>
            typeof doc.metadata.date === "string" &&
            doc.metadata.date > dateAfter
        : undefined,
    );
    return hits.map(([doc, similitud]) => toChunk(doc, similitud));
  };
}

/** Lee la tabla `chunks` que crea `6.9_pgvector_sql/indexar.ts`. */
export async function createPgSearch(
  connectionString: string,
): Promise<Search> {
  // Con el constructor, y no con PGVectorStore.initialize(), que reserva una conexión
  // y no deja terminar el script. La tabla ya existe, así que no hace falta inicializar nada.
  const store = new PGVectorStore(embeddings, {
    // allowExitOnIdle: que el script termine sin tener que cerrar la conexión a mano.
    postgresConnectionOptions: { connectionString, allowExitOnIdle: true },
    tableName: "chunks",
    columns: {
      idColumnName: "id",
      contentColumnName: "content",
      metadataColumnName: "metadata",
      vectorColumnName: "embedding_titan_v2",
    },
    distanceStrategy: "cosine",
    // pgvector devuelve una distancia (menos es mejor). La pedimos tal cual y la
    // convertimos nosotros, para que salga en la misma escala que el almacén en memoria.
    scoreNormalization: "distance",
  });
  return async (question, k, context) => {
    const dateAfter = getDateAfter(context);
    if (dateAfter !== undefined) {
      const vector = await embeddings.embedQuery(question);
      const { rows } = await store.pool.query<PgSearchRow>(
        `SELECT id, content, metadata,
                embedding_titan_v2 <=> $1::vector AS distance
         FROM chunks
         WHERE metadata->>'date' > $2
           AND content IS NOT NULL
           AND embedding_titan_v2 IS NOT NULL
         ORDER BY distance ASC
         LIMIT $3`,
        [`[${vector.join(",")}]`, dateAfter, k],
      );
      return rows.map(({ id, content, metadata, distance }): Chunk => ({
        id,
        titulo: metadata.title,
        fuente: metadata.source,
        fecha: metadata.date,
        texto: content,
        similitud: 1 - distance,
      }));
    }

    const hits = await store.similaritySearchWithScore(question, k);
    // En la tabla, los metadatos van con las claves de la lección: title, source y date.
    return hits.map(([doc, distance]): Chunk => ({
      id: doc.id!,
      titulo: doc.metadata.title,
      fuente: doc.metadata.source,
      fecha: doc.metadata.date,
      texto: doc.pageContent,
      similitud: 1 - distance,
    }));
  };
}

/** El buscador que toque según el `.env`. El resto del código no sabe cuál es. */
export async function createSearch(): Promise<Search> {
  const url = getDatabaseUrl();
  return url ? createPgSearch(url) : createMemorySearch();
}
