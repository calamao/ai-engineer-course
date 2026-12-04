import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

interface BookCategory {
  fileName: string;
  categories: string[];
  subcategories: string[];
}

/**
 * This script demonstrates how the update-qdrant-metadata.ts script works.
 * It reads the books-categories.json and shows what payloads would be sent to Qdrant.
 */

async function demonstrateMetadataUpdate() {
  console.log("📚 DEMONSTRATION: How metadata would be updated in Qdrant\n");
  console.log("=".repeat(80));

  // Load the categories JSON
  const categoriesPath = path.join(import.meta.dirname, "books-categories.json");
  const categoriesData = JSON.parse(
    fs.readFileSync(categoriesPath, "utf-8"),
  ) as BookCategory[];

  console.log(`\n✅ Loaded ${categoriesData.length} books from categories file\n`);

  // Create a map of filename -> categories/subcategories for quick lookup
  const categoriesMap = new Map<string, BookCategory>();
  categoriesData.forEach((book) => {
    categoriesMap.set(book.fileName, book);
  });

  console.log("🔄 SAMPLE METADATA UPDATES:\n");
  console.log("When run with Qdrant, the script would:");
  console.log("  1. Find all points in the 'book_summaries' collection");
  console.log("  2. Match each point's 'source' metadata to our books");
  console.log("  3. Add categories and subcategories to each point's payload\n");

  console.log("EXAMPLE TRANSFORMATIONS:");
  console.log("-".repeat(80));

  // Show examples for first 3 books
  const exampleCount = Math.min(3, categoriesData.length);

  for (let i = 0; i < exampleCount; i++) {
    const book = categoriesData[i];
    console.log(`\nBook ${i + 1}: ${book.fileName}`);
    console.log(`\n  OLD Qdrant payload (before):`);
    console.log(`  {`);
    console.log(`    "source": "${book.fileName}",`);
    console.log(`    "loc": { ... }`);
    console.log(`  }`);

    console.log(`\n  NEW Qdrant payload (after):`);
    console.log(`  {`);
    console.log(`    "source": "${book.fileName}",`);
    console.log(`    "loc": { ... },`);
    console.log(`    "categories": [`);
    book.categories.forEach((cat, idx) => {
      const isLast = idx === book.categories.length - 1;
      console.log(`      "${cat}"${isLast ? "" : ","}`);
    });
    console.log(`    ],`);
    console.log(`    "subcategories": [`);
    book.subcategories.slice(0, 5).forEach((subcat, idx) => {
      const isLast = idx === Math.min(5, book.subcategories.length) - 1;
      console.log(`      "${subcat}"${isLast ? "" : ","}`);
    });
    if (book.subcategories.length > 5) {
      console.log(`      ... and ${book.subcategories.length - 5} more`);
    }
    console.log(`    ]`);
    console.log(`  }`);
  }

  console.log("\n" + "=".repeat(80));
  console.log("\n📊 STATISTICS:\n");

  // Calculate stats
  let totalCategories = 0;
  let totalSubcategories = 0;
  const categoryFreq = new Map<string, number>();
  const subcategoryFreq = new Map<string, number>();

  categoriesData.forEach((book) => {
    totalCategories += book.categories.length;
    totalSubcategories += book.subcategories.length;

    book.categories.forEach((cat) => {
      categoryFreq.set(cat, (categoryFreq.get(cat) || 0) + 1);
    });

    book.subcategories.forEach((subcat) => {
      subcategoryFreq.set(subcat, (subcategoryFreq.get(subcat) || 0) + 1);
    });
  });

  console.log(`Total books to update:        ${categoriesData.length}`);
  console.log(`Total categories assigned:    ${totalCategories}`);
  console.log(`Average categories per book:  ${(totalCategories / categoriesData.length).toFixed(1)}`);
  console.log(`Total subcategories assigned: ${totalSubcategories}`);
  console.log(`Average subcategories/book:   ${(totalSubcategories / categoriesData.length).toFixed(1)}`);
  console.log(`Unique categories:            ${categoryFreq.size}`);
  console.log(`Unique subcategories:         ${subcategoryFreq.size}`);

  console.log("\n🔄 HOW TO RUN THE ACTUAL UPDATE:\n");
  console.log("1. Make sure Qdrant is running:");
  console.log("   docker run -p 6333:6333 qdrant/qdrant");
  console.log("\n2. Make sure index.ts has already populated the collection:");
  console.log("   npx tsx src/7-laboratorio-7/index.ts");
  console.log("\n3. Run the metadata update:");
  console.log("   npx tsx src/7-laboratorio-7/update-qdrant-metadata.ts");
  console.log("\n📝 This will:");
  console.log("   • Connect to Qdrant at http://localhost:6333");
  console.log("   • Load all points from 'book_summaries' collection");
  console.log("   • Match each point's filename with our categories JSON");
  console.log("   • Update each point's metadata with categories/subcategories");
  console.log("   • Report progress and results");

  console.log("\n" + "=".repeat(80) + "\n");
}

demonstrateMetadataUpdate().catch(console.error);
