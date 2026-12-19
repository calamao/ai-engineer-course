/**
 * 6.9 - Indexar en pgvector con LangChain: la tabla la creamos con nuestro SQL,
 * y PGVectorStore calcula los embeddings y escribe las filas.
 * Necesita DATABASE_URL en el .env (Neon o un Postgres local con pgvector).
 *
 * Ejecutar: npx tsx 6.9_pgvector_sql/langchain/indexar.ts
 */

import { readFile } from "node:fs/promises";
import { Document } from "@langchain/core/documents";
import { PGVectorStore } from "@langchain/pgvector";
import { embeddings } from "./models.ts";
import { loadDocuments } from "../loadDocuments.ts";
import { getDatabaseUrl } from "./tool.ts";

const store = await PGVectorStore.initialize(embeddings, {
  postgresConnectionOptions: { connectionString: getDatabaseUrl() },
  // Le decimos a LangChain cómo se llaman nuestra tabla y nuestras columnas.
  tableName: "chunks",
  columns: {
    idColumnName: "id",
    contentColumnName: "content",
    metadataColumnName: "metadata",
    vectorColumnName: "embedding_titan_v2",
  },
  distanceStrategy: "cosine",
  skipInitializationCheck: true, // la tabla la crea nuestro schema.sql, no LangChain
});

await store.pool.query(
  await readFile(new URL("../schema.sql", import.meta.url), "utf8"),
);

const CORPUS = await loadDocuments();

// PGVectorStore inserta, pero no actualiza: borramos antes las filas que vamos a escribir.
// Con SQL propio, porque store.delete() da por hecho que los ids son uuid y los nuestros son texto.
const ids = CORPUS.map((doc) => doc.id.toString());
await store.pool.query("DELETE FROM chunks WHERE id = ANY($1)", [ids]);
await store.addDocuments(
  CORPUS.map(
    (doc) =>
      new Document({
        pageContent: doc.text,
        metadata: { title: doc.title, source: doc.source, date: doc.date },
      }),
  ),
  { ids },
);

const { rows } = await store.pool.query("SELECT count(*) FROM chunks");
console.log(`Tabla chunks: ${rows[0].count} filas`);
await store.end();
