import { initChatModel } from "langchain";

const TIMEOUT_MS = 30000;

export function initGuardrailJudge() {
  return initChatModel("fast", {
    modelProvider: "openai",
    apiKey: process.env.OPENAI_API_KEY!,
    maxRetries: 5,
    configuration: {
      baseURL: process.env.OPENAI_BASE_URL!,
      timeout: TIMEOUT_MS,
    },
  });
}
