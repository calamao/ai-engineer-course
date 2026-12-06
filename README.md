# AI Engineer Course

## Practice 1

See the [Practice 1 README](src/1-intro-first-contact/README.md) for setup and usage instructions.

## Practice 2 (mini-app)

See the [mini-app README](src/2-mini-app/README.md) for setup and usage instructions.

## Practice 3

See the [README](src/3-laboratorio-3/README.MD)

## Practice 4

See the [Practice 4 README](src/4-laboratorio-4/README.md) for setup and implementation details.

## Practice 5

See the [Practice 5 README](src/5-laboratorio-5/README.md) for setup and implementation details.

## Practice 6

See the [Practice 6 README](src/6-laboratorio-6/README.md) for setup and implementation details.

## Practice 7

See the [Practice 7 README](src/7-laboratorio-7/README.md) for setup and implementation details.

## Practice 8

Run `npm run practice-8` with Qdrant available at `http://localhost:6333` and
the embedding API configured via `OPENAI_API_KEY` and `OPENAI_API_BASE_URL`.
Run `npm run practice-8 -- --ingest` to embed each headline in
`src/8-laboratorio-8/data/documentos.json` and store its text, ID and category
in the `news_headlines` collection. Running `npm run practice-8` without arguments
performs an exact top-5 search and reports Qdrant search latency, excluding
the time spent generating the query embedding.
Run `npm run practice-8 -- --ann` to compare HNSW combinations against the
exact top five for the 20 queries in `src/8-laboratorio-8/queries.ts`. Query
embeddings and exact results are computed once and reused across configurations.
Each query is warmed up and measured three times per configuration; the table
reports mean Qdrant latency for ANN and mean recall@5 against exact point IDs
across all queries and measurements. The mean exact full-scan latency is shown
after the table. Latencies exclude embedding and index construction.
The experiment updates the existing collection's `indexing_threshold` and
`full_scan_threshold` to 10 KB, waits for each index rebuild, and restores the
original `m` and `ef_construct` afterward. It does not re-ingest data. Avoid
changing or querying the collection concurrently while benchmarking.

Run `npm run practice-8 -- --mmr` to compare MMR diversity values 0, 0.5 and 1
for the first query. Qdrant selects five results from 50 exact nearest
candidates; the output shows their cosine similarity to the query and recall@5
against the five exact nearest points. Higher diversity favors less redundant
results and can reduce recall.

Run `npm run practice-8 -- --mmr-all` to compare the same three diversity
values for all 20 queries. Each table row shows recall@5 and the mean cosine
similarity of the five returned results to that query; this similarity measures
relevance, not pairwise similarity between results.
