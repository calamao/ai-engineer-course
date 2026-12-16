import "dotenv/config";
import OpenAI from "openai";

let openAIClient: OpenAI | undefined;

export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY must be set to make OpenAI requests.");
  }

  const baseURL =
    process.env.OPENAI_API_BASE_URL ?? process.env.OPENAI_BASE_URL;
  openAIClient ??= new OpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
  });
  return openAIClient;
}
