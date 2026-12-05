import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { retryWithBackoff } from "../common/tools/retry-utils.ts";
import { loadCategories } from "./scripts/load-categories.ts";

const url = "http://localhost:6333";
const collectionName = "book_summaries";

// ---------------------------------------------------------------------------
// 1. Cargar categorías desde books-categories.json
// ---------------------------------------------------------------------------
const categoriesMap = loadCategories();

// ---------------------------------------------------------------------------
// 2. Leer todos los archivos .txt de la carpeta data y dividirlos en Documents
//    Cada Document tiene: pageContent (el texto) + metadata (datos extra)
//    Ahora también incluye categories y subcategories
// ---------------------------------------------------------------------------
const dataDir = path.join(import.meta.dirname, "data");
const files = fs.readdirSync(dataDir).filter((file) => file.endsWith(".txt"));

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 350, // tamaño máximo aproximado de cada bloque
  chunkOverlap: 28, // caracteres repetidos entre bloques para no cortar ideas
});

const allContents: string[] = [];
const allMetadata: {
  source: string;
  categories?: string[];
  subcategories?: string[];
}[] = [];

for (const file of files) {
  const filePath = path.join(dataDir, file);
  const content = fs.readFileSync(filePath, "utf-8").replace(/\r\n/g, "\n");
  allContents.push(content);

  // Look up categories for this file
  const bookCategories = categoriesMap.get(file);
  const metadata: {
    source: string;
    categories?: string[];
    subcategories?: string[];
  } = { source: file };

  if (bookCategories) {
    metadata.categories = bookCategories.categories.map((cat) =>
      cat.toLowerCase(),
    );
    metadata.subcategories = bookCategories.subcategories.map((subcat) =>
      subcat.toLowerCase(),
    );
  }

  allMetadata.push(metadata);
}

const docs = await splitter.createDocuments(allContents, allMetadata);

// ---------------------------------------------------------------------------
// 3. Modelo de embeddings
//    Convierte cada texto en un vector de N números que captura su significado
// ---------------------------------------------------------------------------
const embeddings = new OpenAIEmbeddings({
  model: "embed",
  configuration: {
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_API_BASE_URL,
    maxRetries: 5,
  },
});

// Generate a sample embedding to get the dimension size
const sampleEmbedding = await retryWithBackoff(
  () => embeddings.embedQuery("test"),
  { maxRetries: 10, initialDelayMs: 2000 },
);
const embeddingDimensions = sampleEmbedding.length;
console.log(`✅ Embedding dimensions: ${embeddingDimensions}`);

// ---------------------------------------------------------------------------
// 4. Crear la colección en Qdrant (una sola vez)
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
// 5. Procesar documentos uno a uno con reintentos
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
