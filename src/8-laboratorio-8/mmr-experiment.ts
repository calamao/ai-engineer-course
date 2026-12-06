import { QdrantVectorStore } from "@langchain/qdrant";
import { retryWithBackoff } from "../common/tools/retry-utils.ts";
import { mapSearchResult } from "./search.ts";

async function getMmrResults(query: string, store: QdrantVectorStore) {
  const vector = await retryWithBackoff(
    () => store.embeddings.embedQuery(query),
    { maxRetries: 10, initialDelayMs: 2000 },
  );
  const candidates = await store.client.query(store.collectionName, {
    query: vector,
    limit: 50,
    params: { exact: true },
  });
  if (candidates.points.length < 50) {
    throw new Error(
      "Se necesitan al menos 50 candidatos para la búsqueda MMR.",
    );
  }
  const exactIds = new Set(
    candidates.points.slice(0, 5).map((point) => point.id),
  );
  const results = [];

  for (const diversity of [0, 0.5, 1]) {
    const response = await store.client.query(store.collectionName, {
      query: { nearest: vector, mmr: { diversity, candidates_limit: 50 } },
      limit: 5,
      params: { exact: true },
      with_payload: true,
    });
    if (response.points.length !== 5) {
      throw new Error(
        `MMR con diversity=${diversity} no devolvió 5 resultados.`,
      );
    }
    const matches = response.points.map(mapSearchResult);
    const recall =
      matches.filter((match) => exactIds.has(match.pointId)).length / 5;
    results.push({ diversity, recall, matches });
  }

  return results;
}

export async function runMmrExperiment(
  query: string,
  store: QdrantVectorStore,
): Promise<void> {
  const results = await getMmrResults(query, store);
  console.log(`Consulta: ${query}`);
  console.log("Recall@5 frente a los 5 vecinos exactos:");
  console.table(
    results.map(({ diversity, recall }) => ({
      diversity,
      recall: `${(recall * 100).toFixed(0)}%`,
    })),
  );
  for (const { diversity, matches } of results) {
    console.log(`\nResultados MMR (diversity=${diversity}):`);
    console.table(
      matches.map(({ id, text, similarity }) => ({
        id,
        similitud: similarity.toFixed(4),
        texto: text,
      })),
    );
  }
}

export async function runMmrBatchExperiment(
  queries: string[],
  store: QdrantVectorStore,
): Promise<void> {
  if (queries.length === 0) {
    throw new Error("Se necesita al menos una consulta para el experimento.");
  }
  const rows = [];
  for (const [index, query] of queries.entries()) {
    console.log(`Procesando consulta ${index + 1}/${queries.length}: ${query}`);
    const results = await getMmrResults(query, store);
    const values = results.flatMap(({ recall, matches }) => [
      `${(recall * 100).toFixed(0)}%`,
      (
        matches.reduce((sum, match) => sum + match.similarity, 0) /
        matches.length
      ).toFixed(4),
    ]);
    rows.push({
      consulta: query,
      recall_0: values[0],
      similitud_0: values[1],
      recall_0_5: values[2],
      similitud_0_5: values[3],
      recall_1: values[4],
      similitud_1: values[5],
    });
  }
  console.log("\nRecall@5 y similitud coseno media con la consulta:");
  console.table(rows);
}
