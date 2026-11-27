import "dotenv/config";
import { readFile } from "node:fs/promises";
import * as z from "zod";
import { initChatModel } from "langchain";
// import type {BaseChatModel} from "@langchain/core/";
import { PROMPTS_TO_EVALUATE } from "./prompts.ts";

const decisionSchema = z.enum(["APT", "REVIEW", "DISCARD"]);
const modelOutputSchema = z.object({
  decision: decisionSchema.describe("La decisión final sobre la candidatura."),
  reasoning: z
    .string()
    .optional()
    .describe("Razonamiento detrás de la decisión, si está disponible."),
});

type ModelOutput = z.infer<typeof modelOutputSchema>;

const datasetCaseSchema = z.object({
  cv: z.string().min(1),
  expectedDecision: decisionSchema,
  description: z.string().min(1),
});

const datasetSchema = z.object({
  dev: z.array(datasetCaseSchema),
  holdOut: z.array(datasetCaseSchema),
});

type DatasetCase = z.infer<typeof datasetCaseSchema>;
type Decision = z.infer<typeof decisionSchema>;
type EvaluationModel = Awaited<ReturnType<typeof initChatModel>>;
type EvaluateCaseInput = {
  model: EvaluationModel;
  systemPrompt: string;
  testCase: DatasetCase;
  dataset?: DatasetCase[];
};

const MODEL_NAMES_TO_EVALUATE = ["fast", "smart"] as const;

async function main(): Promise<void> {
  const dataset = await loadDataset();
  const { apiKey, baseURL } = getContext();

  const modelsToEvaluate = await Promise.all(
    MODEL_NAMES_TO_EVALUATE.map(async (name) => ({
      name,
      model: await initChatModel(name, {
        modelProvider: "openai",
        apiKey,
        configuration: { baseURL },
      }),
    })),
  );

  for (const { name, model } of modelsToEvaluate) {
    for (const prompt of PROMPTS_TO_EVALUATE) {
      for (const [caseIndex, testCase] of dataset.dev.entries()) {
        const result = await evaluateCase({
          model,
          systemPrompt: prompt.systemPrompt,
          testCase,
          dataset: dataset.dev,
        });
        console.log({
          model: name,
          prompt: prompt.version,
          case: caseIndex + 1,
          expected: result.expectedDecision,
          actual: result.actualDecision ?? "INVALID",
          correct: result.correct,
          ...(result.reasoning ? { reasoning: result.reasoning } : {}),
        });
      }
    }
  }
}

async function loadDataset() {
  const contents = await readFile(
    new URL("./dataset.json", import.meta.url),
    "utf8",
  );
  return datasetSchema.parse(JSON.parse(contents));
}

async function evaluateCase({
  model,
  systemPrompt,
  testCase,
  dataset,
}: EvaluateCaseInput) {
  const fewShotMessages = (dataset ?? [])
    .filter((example) => example.cv !== testCase.cv)
    .flatMap((example) => {
      const exampleOutput: ModelOutput = {
        decision: example.expectedDecision,
        reasoning: example.description,
      };
      return [
        { role: "user" as const, content: example.cv },
        {
          role: "assistant" as const,
          content: JSON.stringify(exampleOutput),
        },
      ];
    });

  const response = await model
    .withStructuredOutput(modelOutputSchema)
    .invoke([
      { role: "system" as const, content: systemPrompt },
      ...fewShotMessages,
      { role: "user" as const, content: testCase.cv },
    ]);

  const actualDecision = response.decision;

  return {
    expectedDecision: testCase.expectedDecision,
    actualDecision,
    reasoning: response.reasoning,
    correct: actualDecision === testCase.expectedDecision,
  };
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
