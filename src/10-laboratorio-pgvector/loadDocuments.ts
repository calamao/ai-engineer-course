import fs from "node:fs/promises";
import path from "node:path";
import { documentsSchema } from "./schemas.ts";

const documentsPath = path.join(import.meta.dirname, "data", "documentos.json");

function parseDocuments(json: string) {
  return documentsSchema.parse(JSON.parse(json));
}

export async function loadDocuments(): Promise<
  ReturnType<typeof parseDocuments>
> {
  const documents = parseDocuments(await fs.readFile(documentsPath, "utf-8"));
  return documents;
}
