import { QdrantVectorStore } from "@langchain/qdrant";
import { retryWithBackoff } from "../common/tools/retry-utils.ts";
import { mapSearchResult } from "./search.ts";

export async function runMmrExperiment(
  query: string,
  store: QdrantVectorStore,
): Promise<void> {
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
