import "dotenv/config";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";

const url = "http://localhost:6333";
const collectionName = "book_summaries";

// ---------------------------------------------------------------------------
// Conectar a la colección existente en Qdrant
// ---------------------------------------------------------------------------
const embeddings = new OpenAIEmbeddings({
  model: "embed",
  configuration: {
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_API_BASE_URL,
    maxRetries: 5,
  },
});

const vectorStore = new QdrantVectorStore(embeddings, {
  url,
  collectionName,
});

// ---------------------------------------------------------------------------
// Función para buscar por similitud
// ---------------------------------------------------------------------------
async function searchBySimilarity(query: string): Promise<void> {
  console.log(`\n🔍 Buscando: "${query}"`);
  console.log("─".repeat(70));

  try {
    const results = await vectorStore.similaritySearchWithScore(query, 3);

    if (results.length === 0) {
      console.log("❌ No se encontraron resultados similares");
      return;
    }

    results.forEach((result, index) => {
      const [doc, score] = result;
      const similarity = (score * 100).toFixed(2);
      console.log(`\n📌 Resultado ${index + 1}`);
      console.log(`   Similitud: ${similarity}%`);
      console.log(`   Archivo: ${doc.metadata.source}`);
      console.log(`   Texto:\n   ${doc.pageContent.replace(/\n/g, "\n   ")}`);
    });
  } catch (error) {
    console.error("❌ Error en la búsqueda:", (error as Error).message);
  }
}

// ---------------------------------------------------------------------------
// Ejecutar 3 búsquedas diferentes
// ---------------------------------------------------------------------------
async function runSearches(): Promise<void> {
  console.log("\n" + "=".repeat(70));
  console.log("🚀 BÚSQUEDAS SEMÁNTICAS POR SIMILITUD");
  console.log("=".repeat(70));

  // Consulta 1: Libros sobre aventura y magia
  await searchBySimilarity("Un mundo de fantasía con magia y aventuras épicas");

  // Consulta 2: Libros sobre temas sociales y distopía
  await searchBySimilarity(
    "Una sociedad controlada donde la libertad individual está restringida",
  );

  // Consulta 3: Libros sobre misterio y crímenes
  await searchBySimilarity("Resolver enigmas y descubrir secretos ocultos");

  console.log("\n" + "=".repeat(70));
  console.log("✅ Búsquedas completadas");
  console.log("=".repeat(70));
}

// Ejecutar
await runSearches();
