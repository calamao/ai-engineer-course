import "dotenv/config";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";

const url = "http://localhost:6333";
const collectionName = "book_summaries";

// ---------------------------------------------------------------------------
// Parse command-line arguments
// ---------------------------------------------------------------------------
interface CLIArgs {
  category?: string;
  query?: string;
  numResults?: number;
}

function parseArgs(): CLIArgs {
  const args: CLIArgs = { numResults: 3 };

  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];

    if (arg === "--category" && process.argv[i + 1]) {
      args.category = process.argv[++i];
    } else if (arg === "--query" && process.argv[i + 1]) {
      args.query = process.argv[++i];
    } else if (arg === "--num-results" && process.argv[i + 1]) {
      args.numResults = parseInt(process.argv[++i], 10) || 3;
    }
  }

  return args;
}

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
// Función para buscar por similitud con filtro opcional por categoría
// ---------------------------------------------------------------------------
async function searchBySimilarity(
  query: string,
  categoryFilter?: string,
  numResults: number = 3,
): Promise<void> {
  console.log(`\n🔍 Buscando: "${query}"`);
  if (categoryFilter) {
    console.log(`📂 Filtro de categoría: "${categoryFilter}"`);
  }
  console.log("─".repeat(70));

  try {
    // Search without filter to get more results, then filter in memory
    // Qdrant's filter API with LangChain doesn't support filtering array elements,
    // so we fetch more results and filter in memory instead
    const results = await vectorStore.similaritySearchWithScore(query, numResults * 3);

    if (results.length === 0) {
      console.log("❌ No se encontraron resultados similares");
      return;
    }

    // Filter results by category if provided
    const filteredResults = categoryFilter
      ? results.filter(([doc]) => {
          const categories = (doc.metadata.categories as string[]) || [];
          const subcategories = (doc.metadata.subcategories as string[]) || [];
          const allCats = [...categories, ...subcategories];

          return allCats.some((cat) =>
            cat.toLowerCase().includes(categoryFilter.toLowerCase()),
          );
        })
      : results;

    // Keep only the requested number of results
    const finalResults = filteredResults.slice(0, numResults);

    if (finalResults.length === 0) {
      console.log(
        categoryFilter
          ? `❌ No se encontraron resultados en la categoría "${categoryFilter}"`
          : "❌ No se encontraron resultados similares",
      );
      return;
    }

    finalResults.forEach((result, index) => {
      const [doc, score] = result;
      const similarity = (score * 100).toFixed(2);
      console.log(`\n📌 Resultado ${index + 1}`);
      console.log(`   Similitud: ${similarity}%`);
      console.log(`   Archivo: ${doc.metadata.source}`);
      if (doc.metadata.categories) {
        console.log(`   Categorías: ${(doc.metadata.categories as string[]).join(", ")}`);
      }
      if (doc.metadata.subcategories) {
        console.log(
          `   Subcategorías: ${(doc.metadata.subcategories as string[]).join(", ")}`,
        );
      }
      console.log(`   Texto:\n   ${doc.pageContent.replace(/\n/g, "\n   ")}`);
    });
  } catch (error) {
    console.error("❌ Error en la búsqueda:", (error as Error).message);
  }
}

// ---------------------------------------------------------------------------
// Ejecutar búsquedas (personalizadas o por defecto)
// ---------------------------------------------------------------------------
async function runSearches(args: CLIArgs): Promise<void> {
  console.log("\n" + "=".repeat(70));
  console.log("🚀 BÚSQUEDAS SEMÁNTICAS POR SIMILITUD");
  console.log("=".repeat(70));

  if (args.query) {
    // Single custom query
    await searchBySimilarity(args.query, args.category, args.numResults);
  } else {
    // Default 3 queries
    // Consulta 1: Libros sobre aventura y magia
    await searchBySimilarity(
      "Un mundo de fantasía con magia y aventuras épicas",
      args.category,
      args.numResults,
    );

    // Consulta 2: Libros sobre temas sociales y distopía
    await searchBySimilarity(
      "Una sociedad controlada donde la libertad individual está restringida",
      args.category,
      args.numResults,
    );

    // Consulta 3: Libros sobre misterio y crímenes
    await searchBySimilarity(
      "Resolver enigmas y descubrir secretos ocultos",
      args.category,
      args.numResults,
    );
  }

  console.log("\n" + "=".repeat(70));
  console.log("✅ Búsquedas completadas");
  console.log("=".repeat(70));
}

// Ejecutar
const args = parseArgs();
await runSearches(args);
