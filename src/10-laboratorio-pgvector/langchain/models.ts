/**
 * Los modelos del servicio del curso, configurados una sola vez.
 * Todos los ejemplos de la versión LangChain importan de aquí.
 */

import "dotenv/config";
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";

const configuration = { baseURL: process.env.OPENAI_BASE_URL };

/** Un modelo de chat del servicio del curso: `fast` por defecto, o el que digas. */
export function chatModel(model = process.env.MODELO ?? "fast") {
  return new ChatOpenAI({ model, configuration });
}

/** El modelo de embeddings del curso. Devuelve vectores de 1024 dimensiones. */
export const embeddings = new OpenAIEmbeddings({
  model: process.env.MODELO_EMBEDDING ?? "embed",
  // Sin esto, el servicio del curso devuelve vectores rotos (solo ceros y unos).
  encodingFormat: "float",
  configuration,
});

export const DIMENSIONES = 1024;
