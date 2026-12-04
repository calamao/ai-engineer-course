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
// Build Qdrant filter for category search using MatchAny
// ---------------------------------------------------------------------------
function buildCategoryFilter(category: string): object {
  // Using MatchAny from Qdrant docs: https://qdrant.tech/documentation/search/filtering/?q=MatchAny#match-any
  // This checks if the stored array contains any of the given values
  // Using lowercase fields for case-insensitive filtering
  const categoryLower = category.toLowerCase();
  return {
    should: [
      {
        key: "metadata.categories",
        match: {
          any: [categoryLower],
        },
      },
      {
        key: "metadata.subcategories",
        match: {
          any: [categoryLower],
        },
      },
    ],
  };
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
    // Build the filter object if category is provided
    const filterObj = categoryFilter
      ? buildCategoryFilter(categoryFilter)
      : undefined;

    const results = await vectorStore.similaritySearchWithScore(
      query,
      numResults,
      filterObj,
    );

    if (results.length === 0) {
      console.log(
        categoryFilter
          ? `❌ No se encontraron resultados en la categoría "${categoryFilter}"`
          : "❌ No se encontraron resultados similares",
      );
      return;
    }

    results.forEach((result, index) => {
      const [doc, score] = result;
      const similarity = (score * 100).toFixed(2);
      console.log(`\n📌 Resultado ${index + 1}`);
      console.log(`   Similitud: ${similarity}%`);
      console.log(`   Archivo: ${doc.metadata.source}`);
      if (doc.metadata.categories) {
        console.log(
          `   Categorías: ${(doc.metadata.categories as string[]).join(", ")}`,
        );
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
