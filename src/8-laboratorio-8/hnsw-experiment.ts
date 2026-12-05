import { QdrantVectorStore } from "@langchain/qdrant";
import { retryWithBackoff } from "../common/tools/retry-utils.ts";
import { prepareHnswIndex } from "./qdrant.ts";
import { searchVector } from "./search.ts";

const indexConfigs = [
  { m: 8, ef_construct: 100 },
  { m: 16, ef_construct: 32 },
  { m: 16, ef_construct: 100 },
  { m: 16, ef_construct: 200 },
  { m: 32, ef_construct: 100 },
];
const searchEfs = [16, 64, 128];
const repetitions = 3;

export async function runHnswExperiment(
  queries: string[],
  store: QdrantVectorStore,
): Promise<void> {
  if (queries.length === 0) {
    throw new Error("Se necesita al menos una consulta para el experimento.");
  }
  const original = await store.client.getCollection(store.collectionName);
  const originalConfig = {
    m: original.config.hnsw_config.m,
    ef_construct: original.config.hnsw_config.ef_construct,
  };
  if (originalConfig.m === 0) {
    throw new Error(
      "HNSW está desactivado; configure m con un valor mayor que 0 antes del experimento.",
    );
  }

  const baselines: { vector: number[]; exactIds: Set<string | number> }[] = [];
  let exactTotalMs = 0;
  for (const [index, query] of queries.entries()) {
    console.log(`Preparando consulta ${index + 1}/${queries.length}: ${query}`);
    const vector = await retryWithBackoff(
      () => store.embeddings.embedQuery(query),
      { maxRetries: 10, initialDelayMs: 2000 },
    );
    await searchVector(vector, store, true);
    const exact = await searchVector(vector, store, true);
    if (exact.matches.length !== 5) {
      throw new Error(
        "Se necesitan al menos 5 resultados exactos para calcular recall@5.",
      );
    }
    exactTotalMs += exact.elapsedMs;
    for (let i = 1; i < repetitions; i++) {
      exactTotalMs += (await searchVector(vector, store, true)).elapsedMs;
    }
    baselines.push({
      vector,
      exactIds: new Set(exact.matches.map((match) => match.pointId)),
    });
  }
  const rows: {
    m: number;
    ef_construct: number;
    hnsw_ef: number;
    ann_ms: string;
    recall: string;
  }[] = [];

  const fullScanMs = (exactTotalMs / (queries.length * repetitions)).toFixed(2);
  try {
    for (const config of indexConfigs) {
      await prepareHnswIndex(store, config);
      for (const hnswEf of searchEfs) {
        let totalMs = 0;
        let totalRecall = 0;
        console.log(
          `Evaluando ${queries.length} consultas: m=${config.m}, ef_construct=${config.ef_construct}, hnsw_ef=${hnswEf}`,
        );
        for (const { vector, exactIds } of baselines) {
          await searchVector(vector, store, false, hnswEf);
          for (let i = 0; i < repetitions; i++) {
            const result = await searchVector(vector, store, false, hnswEf);
            if (result.matches.length !== 5) {
              throw new Error("La búsqueda ANN no devolvió 5 resultados.");
            }
            totalMs += result.elapsedMs;
            totalRecall +=
              result.matches.filter((match) => exactIds.has(match.pointId))
                .length / 5;
          }
        }
        const measurements = baselines.length * repetitions;
        rows.push({
          ...config,
          hnsw_ef: hnswEf,
          ann_ms: (totalMs / measurements).toFixed(2),
          recall: `${((totalRecall / measurements) * 100).toFixed(1)}%`,
        });
      }
    }
    console.log("\nComparación (latencia media en ms y recall@5):");
    console.table(rows);
    console.log(
      `Tiempo medio KNN exacto (full scan, ${queries.length} consultas): ${fullScanMs} ms`,
    );
  } finally {
    await prepareHnswIndex(store, originalConfig);
    console.log("Configuración HNSW original restaurada.");
  }
}
