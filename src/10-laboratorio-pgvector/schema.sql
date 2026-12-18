-- 6.9 - El esquema de la tabla de chunks. Idempotente: se puede ejecutar varias veces.
-- Los scripts indexar.ts lo ejecutan, así que no hace falta hacerlo a mano.

-- Activar la extensión
CREATE EXTENSION IF NOT EXISTS vector;

-- Crear la tabla de chunks
-- (id es texto, no UUID: así cada fila lleva el id legible del documento, como "devoluciones-2026",
-- y ON CONFLICT (id) sabe qué fila actualizar al volver a indexar)
CREATE TABLE IF NOT EXISTS chunks (
  id        TEXT PRIMARY KEY,
  content   TEXT,
  metadata  JSONB,
  embedding_titan_v2 VECTOR(1024)   -- la dimensión del modelo de embeddings (embed: 1024)
);

-- Crear índice HNSW para búsqueda eficiente
CREATE INDEX IF NOT EXISTS chunks_embedding_idx
  ON chunks USING hnsw (embedding_titan_v2 vector_cosine_ops);
