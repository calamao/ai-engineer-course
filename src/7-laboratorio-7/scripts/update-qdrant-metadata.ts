import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { QdrantClient } from "@qdrant/js-client-rest";

interface BookCategory {
  fileName: string;
  categories: string[];
  subcategories: string[];
}

const url = "http://localhost:6333";
const collectionName = "book_summaries";

async function updateQdrantMetadata() {
  console.log(
    "📚 Starting to update Qdrant embeddings with category metadata\n",
  );

  // Load the categories JSON
  const categoriesPath = path.join(
    import.meta.dirname,
    "../books-categories.json",
  );
  const categoriesData = JSON.parse(
    fs.readFileSync(categoriesPath, "utf-8"),
  ) as BookCategory[];

  console.log(
    `✅ Loaded ${categoriesData.length} books from categories file\n`,
  );

  // Create a map of filename -> categories/subcategories for quick lookup
  const categoriesMap = new Map<string, BookCategory>();
  categoriesData.forEach((book) => {
    categoriesMap.set(book.fileName, book);
  });

  // Initialize Qdrant client
  const client = new QdrantClient({
    url,
  });

  try {
    // First, check if Qdrant is running
    console.log(`🔍 Checking Qdrant connection at ${url}...`);
    try {
      const health = await client.getCollections();
      console.log(`✅ Connected to Qdrant\n`);
    } catch (error) {
      throw new Error(
        `Cannot connect to Qdrant at ${url}. Make sure Qdrant is running. Error: ${(error as Error).message}`,
      );
    }

    // Get all points from the collection
    console.log(`📖 Fetching all points from collection: ${collectionName}`);

    // Using scroll to get all points (more efficient than search)
    let allPoints: Array<any> = [];
    let nextOffset: string | number | null = null;
    let hasMore = true;

    while (hasMore) {
      const pointsResponse = await client.scroll(collectionName, {
        offset: nextOffset,
        limit: 100,
        with_payload: true,
        with_vector: false,
      });

      if (!pointsResponse.points || pointsResponse.points.length === 0) {
        hasMore = false;
        break;
      }

      allPoints = [...allPoints, ...pointsResponse.points];
      const nextPageOffset = pointsResponse.next_page_offset;
      nextOffset =
        typeof nextPageOffset === "string" || typeof nextPageOffset === "number"
          ? nextPageOffset
          : null;
      hasMore = nextOffset !== null;
    }

    console.log(`✅ Found ${allPoints.length} points in Qdrant\n`);

    // Track updates
    let successCount = 0;
    let skippedCount = 0;
    const updatedFiles = new Set<string>();

    // Update metadata for each point
    console.log("🔄 Processing and updating metadata...\n");

    for (const point of allPoints) {
      const pointPayload = point.payload || {};
      const source = (pointPayload.metadata as any)?.source as string;

      // Skip if no source metadata
      if (!source) {
        console.log(`⚠️  Skipped point ${point.id}: no source metadata`);
        skippedCount++;
        continue;
      }

      // Look up categories for this file
      const bookCategories = categoriesMap.get(source);

      if (!bookCategories) {
        console.log(
          `⚠️  Skipped point ${point.id}: no categories found for ${source}`,
        );
        skippedCount++;
        continue;
      }

      // Build the updated payload
      const updatedPayload = {
        ...pointPayload,
        metadata: {
          ...(pointPayload.metadata as any),
          categories: bookCategories.categories.map((cat) => cat.toLowerCase()),
          subcategories: bookCategories.subcategories.map((subcat) =>
            subcat.toLowerCase(),
          ),
        },
      };

      // Update the point in Qdrant
      try {
        // Update payload separately (no need to call updatePointVectors)
        await client.setPayload(collectionName, {
          payload: updatedPayload,
          points: [point.id],
        });

        successCount++;
        updatedFiles.add(source);

        if (successCount % 50 === 0) {
          console.log(
            `✅ Updated ${successCount} points... (from ${updatedFiles.size} unique files)`,
          );
        }
      } catch (error) {
        console.error(
          `❌ Error updating point ${point.id} for file ${source}:`,
          (error as Error).message,
        );
        skippedCount++;
      }
    }

    console.log("\n" + "=".repeat(80));
    console.log("📊 UPDATE SUMMARY");
    console.log("=".repeat(80));
    console.log(`✅ Successfully updated: ${successCount} points`);
    console.log(`⚠️  Skipped: ${skippedCount} points`);
    console.log(`📚 Unique files processed: ${updatedFiles.size}`);
    console.log(`\nFiles updated:`);
    Array.from(updatedFiles)
      .sort()
      .forEach((file) => {
        const bookData = categoriesMap.get(file);
        console.log(
          `  • ${file}: ${bookData?.categories.length || 0} categories, ${bookData?.subcategories.length || 0} subcategories`,
        );
      });

    console.log("\n✅ Metadata update complete!");
  } catch (error) {
    console.error("❌ Error connecting to Qdrant:", (error as Error).message);
    console.error(
      "Make sure Qdrant is running at",
      url,
      "and the collection exists",
    );
    process.exit(1);
  }
}

// Run the update
updateQdrantMetadata().catch(console.error);
