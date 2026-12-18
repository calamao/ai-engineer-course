import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const questionsPath = path.join(import.meta.dirname, "data", "preguntas.json");

const questionsSchema = z
  .array(
    z.object({
      id: z.union([z.string(), z.number().finite()]),
      intencion: z.string(),
      pregunta: z.string().refine((value) => value.trim().length > 0),
    }),
  )
  .min(1);

export type Question = z.infer<typeof questionsSchema>[number];

export async function loadQuestions(): Promise<Question[]> {
  return questionsSchema.parse(
    JSON.parse(await fs.readFile(questionsPath, "utf-8")),
  );
}
