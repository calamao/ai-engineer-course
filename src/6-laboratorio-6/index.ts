import "dotenv/config";
import { initChatModel } from "langchain";
import { runEvaluation } from "./evaluation.ts";

const MODEL_NAMES_TO_EVALUATE = ["fast", "smart"] as const;
const TIMEOUT_MS = 30000;

async function main(): Promise<void> {
  const { apiKey, baseURL } = getContext();

  const modelsToEvaluate = await Promise.all(
    MODEL_NAMES_TO_EVALUATE.map(async (name) => ({
      name,
      model: await initChatModel(name, {
        modelProvider: "openai",
        apiKey,
        maxRetries: 0,
        configuration: { baseURL, timeout: TIMEOUT_MS },
      }),
    })),
  );

  await runEvaluation(modelsToEvaluate, 5);
}

function getContext() {
  const baseURL = process.env.OPENAI_BASE_URL;
  const apiKey = process.env.OPENAI_API_KEY;

  if (!baseURL) {
    throw new Error(
      "OPENAI_BASE_URL must be set to initialize the evaluation models.",
    );
  }
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY must be set to initialize the evaluation models.",
    );
  }
  return { apiKey, baseURL };
}

await main();
