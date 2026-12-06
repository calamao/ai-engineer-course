import "dotenv/config";
import { QdrantVectorStore } from "@langchain/qdrant";
import { runHnswExperiment } from "./hnsw-experiment.ts";
import { ingest } from "./ingest.ts";
import { runMmrExperiment, runMmrBatchExperiment } from "./mmr-experiment.ts";
import { getParameters } from "./parameters.ts";
import { collectionName, createEmbeddings, url } from "./qdrant.ts";
import { queries } from "./queries.ts";
import { search } from "./search.ts";

const QUERY_1 = queries[0];

async function main(): Promise<void> {
  const parameters = getParameters(process.argv.slice(2));
  if (parameters.ingest) {
    await ingest();
    return;
  }

  const store = new QdrantVectorStore(createEmbeddings(), {
    url,
    collectionName,
  });
  if (parameters.ann) {
    await runHnswExperiment(queries, store);
    return;
  }
  if (parameters.mmr) {
    await runMmrExperiment(QUERY_1, store);
    return;
  }
  if (parameters.mmrAll) {
    await runMmrBatchExperiment(queries, store);
    return;
  }
  const { elapsedMs, matches } = await search(QUERY_1, store, true);
  console.log("Búsqueda: exacta (KNN)");
  console.log(`Consulta: ${QUERY_1}`);
  console.log(`Tiempo de búsqueda en Qdrant: ${elapsedMs.toFixed(2)} ms`);
  if (matches.length < 5) {
    console.log(`Se encontraron ${matches.length} resultados (máximo 5).`);
  }
  for (const match of matches) {
    console.log(
      `ID: ${match.id} | Similitud: ${match.similarity.toFixed(4)} | Texto: ${match.text}`,
    );
  }
}

await main();
