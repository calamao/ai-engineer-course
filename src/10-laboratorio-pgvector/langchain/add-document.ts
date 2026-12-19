import { readFile } from "node:fs/promises";
import { Document } from "@langchain/core/documents";
import { PGVectorStore } from "@langchain/pgvector";
import { documentsSchema } from "../schemas.ts";
import { embeddings } from "./models.ts";
import { getDatabaseUrl } from "./tool.ts";

const documents = documentsSchema.parse(
  JSON.parse(
    await readFile(
      new URL("../data/new_document.json", import.meta.url),
      "utf8",
    ),
  ),
);
if (documents.length !== 1) {
  throw new Error("new_document.json must contain exactly one document.");
}

const [document] = documents;
const id = document.id.toString();

const store = await PGVectorStore.initialize(embeddings, {
  postgresConnectionOptions: { connectionString: getDatabaseUrl() },
  tableName: "chunks",
  columns: {
    idColumnName: "id",
    contentColumnName: "content",
    metadataColumnName: "metadata",
    vectorColumnName: "embedding_titan_v2",
  },
  distanceStrategy: "cosine",
  skipInitializationCheck: true,
});

try {
  await store.pool.query(
    await readFile(new URL("../schema.sql", import.meta.url), "utf8"),
  );

  const { rows: beforeRows } = await store.pool.query(
    "SELECT count(*) FROM chunks",
  );
  console.log(`Rows before: ${beforeRows[0].count}`);

  const existing = await store.pool.query(
    "SELECT 1 FROM chunks WHERE id = $1",
    [id],
  );
  if (existing.rows.length > 0) {
    console.log(`Document ${id} already exists; skipping.`);
  } else {
    await store.addDocuments(
      [
        new Document({
          pageContent: document.text,
          metadata: {
            title: document.title,
            source: document.source,
            date: document.date,
          },
        }),
      ],
      { ids: [id] },
    );
  }

  const { rows: afterRows } = await store.pool.query(
    "SELECT count(*) FROM chunks",
  );
  console.log(`Rows after: ${afterRows[0].count}`);
} finally {
  await store.end();
}
