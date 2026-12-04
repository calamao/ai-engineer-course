import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { Anthropic } from "@anthropic-ai/sdk";

interface BookData {
  fileName: string;
  categories: string[];
  subcategories: string[];
}

interface APIResponse {
  categories: string[];
  subcategories: string[];
}

const client = new Anthropic();
const dataDir = path.join(import.meta.dirname, "data");
const outputDir = import.meta.dirname;

async function extractCategoriesFromBook(
  bookTitle: string,
  bookContent: string,
): Promise<APIResponse> {
  const prompt = `Analyze the following book summary and provide its categories and subcategories.

Book Title: ${bookTitle}

Book Summary:
${bookContent}

Please respond with a JSON object containing:
1. "categories": An array of main genre/category classifications (e.g., "Fiction", "Science Fiction", "Romance", "History", "Non-Fiction", "Drama", etc.)
2. "subcategories": An array of more specific subcategories or themes (e.g., "Coming of Age", "Political Intrigue", "Environmental Science", "Love Story", "Space Opera", "Philosophical", etc.)

Provide only the JSON object, no additional text.`;

  try {
    const message = await client.messages.create({
      model: "smart",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";
    
    // Remove markdown code block if present
    let jsonText = responseText.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\n?/, "").replace(/\n?```$/, "");
    }
    
    const parsed = JSON.parse(jsonText) as APIResponse;

    return parsed;
  } catch (error) {
    console.error(`Error processing book:`, error);
    throw error;
  }
}

async function main() {
  const files = fs
    .readdirSync(dataDir)
    .filter((file) => file.endsWith(".txt"))
    .sort();

  console.log(`📚 Found ${files.length} book files to categorize\n`);

  const booksData: BookData[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const filePath = path.join(dataDir, file);
    const content = fs.readFileSync(filePath, "utf-8");

    console.log(`[${i + 1}/${files.length}] Processing: ${file}`);

    try {
      const { categories, subcategories } =
        await extractCategoriesFromBook(file, content);

      booksData.push({
        fileName: file,
        categories,
        subcategories,
      });

      console.log(`  ✅ Categories: ${categories.join(", ")}`);
      console.log(`  ✅ Subcategories: ${subcategories.join(", ")}\n`);

      // Add a small delay to avoid rate limiting
      if (i < files.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(
        `  ❌ Failed to categorize ${file}:`,
        (error as Error).message,
      );
      console.log();
    }
  }

  // Write results to JSON file
  const outputPath = path.join(outputDir, "books-categories.json");
  fs.writeFileSync(outputPath, JSON.stringify(booksData, null, 2));

  console.log(`\n✅ Results saved to: ${outputPath}`);
  console.log(`📊 Total books categorized: ${booksData.length}/${files.length}`);
}

main().catch(console.error);
