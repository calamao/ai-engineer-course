import "dotenv/config";
import { createAgent, initChatModel } from "langchain";
import { financialPromiseMiddleware } from "./guardrails/financial-promise.ts";
import { invoicingMiddleware } from "./guardrails/invoicing.ts";
import { redactInputMiddleware } from "./guardrails/redact-input.ts";
import { runTestPrompts } from "./report.ts";

const TIMEOUT_MS = 30000;

async function main(): Promise<void> {
  const { apiKey, baseURL } = getContext();

  const model = await initChatModel("fast", {
    modelProvider: "openai",
    apiKey,
    maxRetries: 5,
    configuration: { baseURL, timeout: TIMEOUT_MS },
  });

  const agent = createAgent({
    model,
    tools: [],
    middleware: [
      redactInputMiddleware(),
      await invoicingMiddleware(),
      await financialPromiseMiddleware(),
    ],
    systemPrompt: "You are a helpful invoice assistant.",
  });

  await runTestPrompts((content) =>
    agent.invoke({ messages: [{ role: "user" as const, content }] }),
  );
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
