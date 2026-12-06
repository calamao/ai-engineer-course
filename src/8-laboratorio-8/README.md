# Practice 8: Vector search

Run these commands from the repository root with Qdrant at `http://localhost:6333` and `OPENAI_API_KEY` and `OPENAI_API_BASE_URL` configured.

- `npm run practice-8 -- --ingest` — Embed the headlines in `data/documentos.json` and store them in Qdrant.
- `npm run practice-8` — Run an exact top-5 search for the first query and show similarity and latency.
- `npm run practice-8 -- --ann` — Compare HNSW configurations across 20 queries using mean latency and recall@5 against exact search.
- `npm run practice-8 -- --mmr` — Compare three MMR diversity values for the first query, showing recall and the five results.
- `npm run practice-8 -- --mmr-all` — Compare recall@5 and mean query-to-result similarity for three MMR diversity values across 20 queries.

## Screenshots

HNSW configuration comparison, including mean ANN latency, recall@5 and exact full-scan latency.

![HNSW experiment results](./deliverables/hnsw-experiment.png)

MMR recall and the five selected results for each diversity value on the first query.

![Single-query MMR experiment results](./deliverables/mmr-experiment-single-query.png)

MMR recall and mean query-to-result cosine similarity for each of the 20 queries.

![MMR experiment results for 20 queries](./deliverables/mmr-experiment-by-query.png)

## Analisis

[analisis.md](./analisis.md)
