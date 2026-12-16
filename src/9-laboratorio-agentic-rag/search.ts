import { createEmbeddings } from "./embeddings.ts";
import { loadIndex } from "./index-store.ts";
import type { SearchResult } from "./schemas.ts";

function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length !== right.length) {
    throw new Error("Query and document embeddings have different dimensions.");
  }

  let dotProduct = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let position = 0; position < left.length; position++) {
    dotProduct += left[position] * right[position];
    leftMagnitude += left[position] ** 2;
    rightMagnitude += right[position] ** 2;
  }

  const magnitudeProduct = Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude);
  return magnitudeProduct === 0 ? 0 : dotProduct / magnitudeProduct;
}

export async function search(
  query: string,
  k: number,
): Promise<SearchResult[]> {
  if (!query.trim()) {
    throw new Error("The search query cannot be empty.");
  }
  if (!Number.isInteger(k) || k < 0) {
    throw new RangeError("k must be a non-negative integer.");
  }
  if (k === 0) {
    return [];
  }

  const chunks = await loadIndex();
  const [queryEmbedding] = await createEmbeddings([query]);
  return chunks
    .map(({ embedding, ...chunk }) => ({
      ...chunk,
      similarity: cosineSimilarity(queryEmbedding, embedding),
    }))
    .sort((left, right) => right.similarity - left.similarity)
    .slice(0, k);
}
