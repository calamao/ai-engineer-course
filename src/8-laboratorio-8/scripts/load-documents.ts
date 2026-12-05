import { Document } from "@langchain/core/documents";
import { z } from "zod";

const documentsSchema = z
  .array(
    z.object({
      id: z.number().int().nonnegative(),
      texto: z.string().refine((value) => value.trim().length > 0),
      categoria: z.string().refine((value) => value.trim().length > 0),
    }),
  )
  .min(1);

export function parseDocuments(json: string): Document[] {
  return documentsSchema.parse(JSON.parse(json)).map(
    ({ id, texto, categoria }) =>
      new Document({
        pageContent: texto,
        metadata: { id, categoria },
      }),
  );
}
