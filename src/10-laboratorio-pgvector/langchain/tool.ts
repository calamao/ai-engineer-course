export function getDatabaseUrl() {
  return process.env.DATABASE_URL_PGVECTOR ?? process.env.DATABASE_URL;
}
