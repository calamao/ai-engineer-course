# Lab 10: pgvector

Run commands from the repository root.

## Setup

Install dependencies and start the local PostgreSQL/pgvector container:

```bash
npm install
docker compose -f src/10-laboratorio-pgvector/compose.yaml up -d
docker compose -f src/10-laboratorio-pgvector/compose.yaml ps
```

Add these settings to the root `.env`, using your course API credentials:

```dotenv
OPENAI_API_KEY=your_api_key
OPENAI_BASE_URL=your_api_base_url
DATABASE_URL_PGVECTOR=postgresql://rag:rag@localhost:5432/rag
```

The database URL matches the local credentials in `compose.yaml`. The Docker
volume persists when you stop the container.

Stop PostgreSQL when finished:

```bash
docker compose -f src/10-laboratorio-pgvector/compose.yaml down
```

## Normal workflow

After completing setup, run these commands from the repository root:

1. Start PostgreSQL and wait until `docker compose ... ps` reports it as healthy:
   ```bash
   docker compose -f src/10-laboratorio-pgvector/compose.yaml up -d
   docker compose -f src/10-laboratorio-pgvector/compose.yaml ps
   ```
2. Index the documents:
   ```bash
   npm run practice-10:index-db
   ```
3. Run the RAG question:
   ```bash
   npm run practice-10:rag
   ```

## Scripts

Question has not been added as a parameter and it is hardcoded.

- `npm run practice-10:index-db` — Create the `chunks` table and index
  `data/documentos.json` in pgvector.
- `npm run practice-10:add-document` — Add `data/new_document.json` only if its
  ID is not already in the table; print row counts before and after.
- `npm run practice-10:rag` — Search the indexed documents, print retrieved
  IDs, similarity scores, and search time, then generate an answer.
- `npm run practice-10:rag -- --filterByDate 2026-01-01` — Run RAG using only
  documents whose date is strictly later than `2026-01-01`.

## Capturas

- [El ranking de memoria y el de pgvector, uno junto al otro](./deliverables/left-pgvector-right-memory.png).
- [El recuento de filas después de indexar dos veces](./deliverables/index-documents-twice.png).
- [El antes y el después de añadir el documento](./deliverables/add-new-document-twice.png).
- [La pregunta de las dos versiones, sin filtro y con él](./deliverables/filter-documents-by-date-metadata.png).
  Check that document 11 gets filtered by the date
- La salida del diagnóstico.
  No me queda claro qué se pregunta aquí
