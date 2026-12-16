import { z } from "zod";

const nonEmptyString = z.string().refine((value) => value.trim().length > 0);
const idSchema = z.union([z.string(), z.number().finite()]);

// Maps the Spanish source file to a model with English properties.
const documentSchema = z
  .object({
    id: idSchema,
    titulo: nonEmptyString,
    fuente: nonEmptyString,
    fecha: nonEmptyString,
    texto: nonEmptyString,
  })
  .transform(({ id, titulo, fuente, fecha, texto }) => ({
    id,
    title: titulo,
    source: fuente,
    date: fecha,
    text: texto,
  }));

export const documentsSchema = z.array(documentSchema).min(1);

export const indexedChunkSchema = z.object({
  id: idSchema,
  title: z.string(),
  source: z.string(),
  date: z.string(),
  text: z.string(),
  embedding: z.array(z.number().finite()).min(1),
});

export const indexSchema = z
  .array(indexedChunkSchema)
  .min(1)
  .refine(
    (chunks) =>
      chunks.every(
        ({ embedding }) => embedding.length === chunks[0].embedding.length,
      ),
    "All embeddings in the index must have the same dimensions.",
  );

export type DocumentChunk = z.infer<typeof documentSchema>;
export type IndexedChunk = z.infer<typeof indexedChunkSchema>;

export interface SearchResult extends DocumentChunk {
  similarity: number;
}
