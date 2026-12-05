import { QdrantVectorStore } from "@langchain/qdrant";
import { z } from "zod";
import { retryWithBackoff } from "../common/tools/retry-utils.ts";

const payloadSchema = z.object({
  content: z.string(),
  metadata: z.object({ id: z.number() }),
});

export function mapSearchResult(
  point: Awaited<
    ReturnType<QdrantVectorStore["client"]["query"]>
  >["points"][number],
) {
  const payload = payloadSchema.parse(point.payload);
  return {
    pointId: point.id,
    id: payload.metadata.id,
    text: payload.content,
    similarity: point.score,
  };
}

export async function search(
  query: string,
  store: QdrantVectorStore,
  exact: boolean,
) {
  const vector = await retryWithBackoff(
    () => store.embeddings.embedQuery(query),
    {
      maxRetries: 10,
      initialDelayMs: 2000,
    },
  );

  const { elapsedMs, matches } = await searchVector(vector, store, exact);
  return {
    elapsedMs,
    matches: matches.map(({ pointId: _, ...match }) => match),
  };
}

export async function searchVector(
  vector: number[],
  store: QdrantVectorStore,
  exact: boolean,
  hnswEf?: number,
) {
  const start = performance.now();
  const response = await store.client.query(store.collectionName, {
    query: vector,
    limit: 5,
    params: { exact, ...(hnswEf === undefined ? {} : { hnsw_ef: hnswEf }) },
    with_payload: true,
  });
  const elapsedMs = performance.now() - start;

  const matches = response.points.map(mapSearchResult);

  return { elapsedMs, matches };
}
