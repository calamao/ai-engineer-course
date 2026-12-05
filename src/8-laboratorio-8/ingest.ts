import fs from "node:fs";
import path from "node:path";
import { QdrantVectorStore } from "@langchain/qdrant";
import { retryWithBackoff } from "../common/tools/retry-utils.ts";
import { collectionName, createEmbeddings, url } from "./qdrant.ts";
import { parseDocuments } from "./scripts/load-documents.ts";

export async function ingest(): Promise<void> {
  // ---------------------------------------------------------------------------
  // 1. Cargar titulares y metadatos desde documentos.json
  // ---------------------------------------------------------------------------
  const dataPath = path.join(import.meta.dirname, "data", "documentos.json");
  const docs = parseDocuments(fs.readFileSync(dataPath, "utf-8"));

  // ---------------------------------------------------------------------------
  // 2. Modelo de embeddings
  //    Convierte cada texto en un vector de N números que captura su significado
  // ---------------------------------------------------------------------------
  const embeddings = createEmbeddings();

  // Generate a sample embedding to get the dimension size
  const sampleEmbedding = await retryWithBackoff(
    () => embeddings.embedQuery("test"),
    { maxRetries: 10, initialDelayMs: 2000 },
  );
  const embeddingDimensions = sampleEmbedding.length;
  console.log(`✅ Embedding dimensions: ${embeddingDimensions}`);

  // ---------------------------------------------------------------------------
  // 3. Configurar la colección en Qdrant
  // ---------------------------------------------------------------------------
  const vectorStore = await QdrantVectorStore.fromDocuments([], embeddings, {
    url,
    collectionName,
    collectionConfig: {
      vectors: {
        size: embeddingDimensions,
        distance: "Cosine",
      },
    },
  });

  // ---------------------------------------------------------------------------
  // 4. Procesar documentos uno a uno con reintentos
  // ---------------------------------------------------------------------------
  let successCount = 0;
  let failureCount = 0;

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    const docNumber = i + 1;

    try {
      await retryWithBackoff(() => vectorStore.addDocuments([doc]), {
        maxRetries: 10,
        initialDelayMs: 2000,
      });
      successCount++;
      console.log(`✅ [${docNumber}/${docs.length}] Documento guardado`);
    } catch (error) {
      failureCount++;
      console.error(
        `❌ [${docNumber}/${docs.length}] Error después de reintentos:`,
        (error as Error).message,
      );
    }
  }

  console.log(
    `\n📊 Resultado: ${successCount} guardados, ${failureCount} fallos de ${docs.length} documentos`,
  );
  if (failureCount > 0) {
    process.exitCode = 1;
  }
}
