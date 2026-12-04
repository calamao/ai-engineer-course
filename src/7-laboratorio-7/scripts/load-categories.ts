import fs from "node:fs";
import path from "node:path";

export interface BookCategory {
  fileName: string;
  categories: string[];
  subcategories: string[];
}

export function loadCategories(): Map<string, BookCategory> {
  console.log("📚 Loading book categories from books-categories.json...");
  const categoriesPath = path.join(import.meta.dirname, "books-categories.json");
  const categoriesMap = new Map<string, BookCategory>();

  if (fs.existsSync(categoriesPath)) {
    const categoriesData = JSON.parse(
      fs.readFileSync(categoriesPath, "utf-8"),
    ) as BookCategory[];
    categoriesData.forEach((book) => {
      categoriesMap.set(book.fileName, book);
    });
    console.log(`✅ Loaded ${categoriesData.length} books with categories\n`);
  }

  return categoriesMap;
}
