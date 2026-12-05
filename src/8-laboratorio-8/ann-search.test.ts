import assert from "node:assert/strict";
import { test } from "node:test";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { getParameters } from "./parameters.ts";
import { search } from "./search.ts";

test("selects ANN only when requested and preserves ingestion mode", () => {
  assert.deepEqual(getParameters([]), { ingest: false, ann: false });
  assert.deepEqual(getParameters(["--ann"]), { ingest: false, ann: true });
  assert.deepEqual(getParameters(["-ann"]), { ingest: false, ann: true });
  assert.deepEqual(getParameters(["--ingest"]), { ingest: true, ann: false });
  assert.throws(() => getParameters(["--ann", "--ingest"]));
});

test("requests five results using the selected search mode", async (t) => {
  const embeddings = new OpenAIEmbeddings({ apiKey: "test" });
  const store = new QdrantVectorStore(embeddings, {
    url: "http://localhost:6333",
    collectionName: "test_headlines",
  });
  t.mock.method(embeddings, "embedQuery", async () => [0.1, 0.2]);
  const query = t.mock.method(store.client, "query", async () => ({
    points: [
      {
        id: 1,
        version: 1,
        score: 0.9,
        payload: { content: "Titular", metadata: { id: 42 } },
      },
    ],
  }));

  for (const exact of [true, false]) {
    const result = await search("Consulta", store, exact);
    assert.deepEqual(query.mock.calls.at(-1)?.arguments, [
      "test_headlines",
      {
        query: [0.1, 0.2],
        limit: 5,
        params: { exact },
        with_payload: true,
      },
    ]);
    assert.deepEqual(result.matches, [
      { id: 42, text: "Titular", similarity: 0.9 },
    ]);
    assert.ok(result.elapsedMs >= 0);
  }
});
