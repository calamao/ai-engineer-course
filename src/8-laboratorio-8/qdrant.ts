import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";

export const url = "http://localhost:6333";
export const collectionName = "news_headlines";

export function createEmbeddings(): OpenAIEmbeddings {
  return new OpenAIEmbeddings({
    model: "embed",
    configuration: {
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_API_BASE_URL,
      maxRetries: 5,
    },
  });
}

export async function prepareHnswIndex(
  store: QdrantVectorStore,
  config?: { m: number; ef_construct: number },
): Promise<void> {
  const { client, collectionName } = store;
  const info = await client.getCollection(collectionName);
  if ((config?.m ?? info.config.hnsw_config.m) === 0) {
    throw new Error(
      "HNSW está desactivado: configure m con un valor mayor que 0.",
    );
  }
  if (
    info.config.optimizer_config.indexing_threshold !== 10 ||
    info.config.hnsw_config.full_scan_threshold !== 10 ||
    (config != null &&
      (info.config.hnsw_config.m !== config.m ||
        info.config.hnsw_config.ef_construct !== config.ef_construct))
  ) {
    console.log("Configurando índices HNSW y esperando su construcción...");
    const updated = await client.updateCollection(collectionName, {
      optimizers_config: { indexing_threshold: 10 },
      hnsw_config: { full_scan_threshold: 10, ...config },
    });
    if (!updated)
      throw new Error("No se pudo actualizar la colección de Qdrant.");
  }

  const deadline = Date.now() + 60_000;
  while (true) {
    const current = await client.getCollection(collectionName);
    if (current.status === "red" || current.optimizer_status !== "ok") {
      throw new Error(
        `Error de optimización de Qdrant: ${JSON.stringify(current.optimizer_status)}`,
      );
    }
    if (current.points_count === 0) {
      throw new Error("La colección está vacía; ejecute la ingesta primero.");
    }
    if (
      current.status === "green" &&
      current.points_count != null &&
      current.indexed_vectors_count != null &&
      current.indexed_vectors_count >= current.points_count
    ) {
      console.log(
        `Índice HNSW listo: ${current.indexed_vectors_count} vectores indexados.`,
      );
      return;
    }
    if (Date.now() >= deadline) {
      throw new Error(
        "Tiempo agotado esperando la construcción del índice HNSW.",
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}
