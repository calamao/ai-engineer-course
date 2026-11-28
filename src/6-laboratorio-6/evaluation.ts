import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import * as z from "zod";
import { initChatModel } from "langchain";
import { PROMPTS_TO_EVALUATE } from "./prompts.ts";

const PERCENTAGE_THRESHOLD = 75;

const decisionSchema = z.enum(["APT", "REVIEW", "DISCARD"]);
const modelOutputSchema = z.object({
  decision: decisionSchema.describe("La decisión final sobre la candidatura."),
  reasoning: z
    .string()
    .optional()
    .describe("Razonamiento detrás de la decisión, si está disponible."),
});

const MODEL_RETRY_ATTEMPTS = 3;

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
type NamedEvaluationModel = {
  name: string;
  model: EvaluationModel;
};
type EvaluateCaseInput = {
  model: EvaluationModel;
  systemPrompt: string;
  testCase: DatasetCase;
  dataset?: DatasetCase[];
};
type EvaluationScenario = {
  name: string;
  testCases: DatasetCase[];
  fewShotDataset?: DatasetCase[];
};
type CaseEvaluation = {
  expectedDecision: Decision;
  actualDecision: Decision | null;
  reasoning?: string;
  correct: boolean;
  callTimeMs: number;
};
type CaseReport = CaseEvaluation & {
  model: string;
  prompt: string;
  dataset: string;
  caseNumber: number;
};
type MetricsReport = {
  model: string;
  prompt: string;
  dataset: string;
  accuracyPercent: number;
  averageCallTimeMs: number;
  passesThreshold: boolean;
};

export async function runEvaluation(
  modelsToEvaluate: readonly NamedEvaluationModel[],
): Promise<void> {
  const dataset = await loadDataset();
  const scenarios: EvaluationScenario[] = [
    { name: "dev", testCases: dataset.dev },
    { name: "hold-out", testCases: dataset.holdOut },
    {
      name: "hold-out + dev few-shot",
      testCases: dataset.holdOut,
      fewShotDataset: dataset.dev,
    },
  ];
  const caseReports: CaseReport[] = [];
  const metricsReports: MetricsReport[] = [];

  for (const { name, model } of modelsToEvaluate) {
    for (const prompt of PROMPTS_TO_EVALUATE) {
      for (const scenario of scenarios) {
        const scenarioResults: CaseReport[] = [];
        for (const [caseIndex, testCase] of scenario.testCases.entries()) {
          const result = await evaluateCase({
            model,
            systemPrompt: prompt.systemPrompt,
            testCase,
            dataset: scenario.fewShotDataset,
          });
          const report: CaseReport = {
            model: name,
            prompt: prompt.version,
            dataset: scenario.name,
            caseNumber: caseIndex + 1,
            ...result,
          };
          scenarioResults.push(report);
          caseReports.push(report);
        }
        metricsReports.push(
          calculateMetrics(
            name,
            prompt.version,
            scenario.name,
            scenarioResults,
          ),
        );
      }
    }
  }

  console.log("Per-case results:");
  console.table(
    caseReports.map((report) => ({
      model: report.model,
      prompt: report.prompt,
      dataset: report.dataset,
      case: report.caseNumber,
      expected: report.expectedDecision,
      actual: report.actualDecision ?? "INVALID",
      correct: report.correct,
      callTimeMs: report.callTimeMs.toFixed(1),
    })),
  );
  console.log("Metrics:");
  console.table(
    metricsReports.map((report) => ({
      model: report.model,
      prompt: report.prompt,
      dataset: report.dataset,
      accuracy: `${report.accuracyPercent.toFixed(1)}%`,
      averageCallTime: `${(report.averageCallTimeMs / 1000).toFixed(2)} s`,
      over75Percent: report.passesThreshold ? "✓" : "✗",
    })),
  );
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
}: EvaluateCaseInput): Promise<CaseEvaluation> {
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

  const startedAt = performance.now();
  const response = await model
    .withStructuredOutput(modelOutputSchema, { includeRaw: true })
    .withRetry({ stopAfterAttempt: MODEL_RETRY_ATTEMPTS })
    .invoke([
      { role: "system" as const, content: systemPrompt },
      ...fewShotMessages,
      { role: "user" as const, content: testCase.cv },
    ]);
  const callTimeMs = performance.now() - startedAt;
  const parsedOutput = modelOutputSchema.safeParse(response.parsed);

  if (!parsedOutput.success) {
    return {
      expectedDecision: testCase.expectedDecision,
      actualDecision: null,
      correct: false,
      callTimeMs,
    };
  }

  const parsedDecision = decisionSchema.safeParse(
    parsedOutput.data.decision.replace(/\s+/g, "").toUpperCase(),
  );
  const actualDecision = parsedDecision.success ? parsedDecision.data : null;

  return {
    expectedDecision: testCase.expectedDecision,
    actualDecision,
    reasoning: parsedOutput.data.reasoning,
    correct: actualDecision === testCase.expectedDecision,
    callTimeMs,
  };
}

function calculateMetrics(
  model: string,
  prompt: string,
  dataset: string,
  results: CaseReport[],
): MetricsReport {
  if (results.length === 0) {
    throw new Error(`Cannot calculate metrics for empty dataset "${dataset}".`);
  }

  const correctCount = results.filter((result) => result.correct).length;
  const accuracyPercent = (correctCount / results.length) * 100;
  const averageCallTimeMs =
    results.reduce((total, result) => total + result.callTimeMs, 0) /
    results.length;

  return {
    model,
    prompt,
    dataset,
    accuracyPercent,
    averageCallTimeMs,
    passesThreshold: accuracyPercent > PERCENTAGE_THRESHOLD,
  };
}
