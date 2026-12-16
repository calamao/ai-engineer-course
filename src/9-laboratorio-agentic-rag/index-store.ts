import fs from "node:fs/promises";
import path from "node:path";
import { createEmbeddings } from "./embeddings.ts";
import { documentsSchema, indexSchema, type IndexedChunk } from "./schemas.ts";

const documentsPath = path.join(import.meta.dirname, "data", "documentos.json");
const indexPath = path.join(import.meta.dirname, "indice.json");

let indexPromise: Promise<IndexedChunk[]> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDocuments(json: string) {
  return documentsSchema.parse(JSON.parse(json));
}

function parseIndex(json: string): IndexedChunk[] {
  return indexSchema.parse(JSON.parse(json));
}

async function readExistingIndex(): Promise<IndexedChunk[] | undefined> {
  try {
    return parseIndex(await fs.readFile(indexPath, "utf-8"));
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") {
      return undefined;
    }
    throw error;
  }
}

async function loadOrBuildIndex(): Promise<IndexedChunk[]> {
  const existingIndex = await readExistingIndex();
  if (existingIndex) {
    return existingIndex;
  }

  const documents = parseDocuments(await fs.readFile(documentsPath, "utf-8"));
  const embeddings = await createEmbeddings(
    documents.map((document) => document.text),
  );
  const chunks = documents.map((document, position) => ({
    ...document,
    embedding: embeddings[position],
  }));
  const serializedIndex = `${JSON.stringify(chunks, null, 2)}\n`;
  const temporaryIndexPath = `${indexPath}.tmp`;

  await fs.writeFile(temporaryIndexPath, serializedIndex, "utf-8");
  await fs.rename(temporaryIndexPath, indexPath);
  return chunks;
}

export async function loadIndex(): Promise<IndexedChunk[]> {
  indexPromise ??= loadOrBuildIndex();
  try {
    return await indexPromise;
  } catch (error) {
    indexPromise = undefined;
    throw error;
  }
}
