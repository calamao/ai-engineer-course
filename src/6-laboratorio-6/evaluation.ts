import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import * as z from "zod";
import { initChatModel } from "langchain";
import { PROMPTS_TO_EVALUATE } from "./prompts.ts";
import { createProgressReporter, writeEvaluationReport } from "./reporting.ts";
import {
  createRequestScheduler,
  RateLimitRetriesExhaustedError,
  type RequestScheduler,
} from "./request-scheduler.ts";

const PERCENTAGE_THRESHOLD = 75;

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
type NamedEvaluationModel = {
  name: string;
  model: EvaluationModel;
};
type EvaluateCaseInput = {
  model: EvaluationModel;
  systemPrompt: string;
  testCase: DatasetCase;
  requestScheduler: RequestScheduler;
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
  retries: number;
};
type CaseContext = {
  model: string;
  prompt: string;
  dataset: string;
  repetition: number;
  caseNumber: number;
};
export type CaseReport = CaseEvaluation & CaseContext;
export type FailedCaseReport = CaseContext & {
  expectedDecision: Decision;
  retries: number;
  reason: string;
};
export type RetryReport = CaseContext & {
  retries: number;
  outcome: "success" | "failed";
};
export type MetricsReport = {
  model: string;
  prompt: string;
  dataset: string;
  repetition: number;
  evaluatedCases: number;
  failedCases: number;
  accuracyPercent: number | null;
  averageCallTimeMs: number | null;
  passesThreshold: boolean | null;
};
export type RepetitionMetricsReport = {
  model: string;
  prompt: string;
  dataset: string;
  evaluatedCases: number;
  failedCases: number;
  validRepetitions: number;
  minAccuracyPercent: number | null;
  meanAccuracyPercent: number | null;
  maxAccuracyPercent: number | null;
  averageCallTimeMs: number | null;
  passesThreshold: boolean | null;
};

export async function runEvaluation(
  modelsToEvaluate: readonly NamedEvaluationModel[],
  repetitions: number = 1,
  reportDirectory?: string,
  requestScheduler?: RequestScheduler,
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
  for (const scenario of scenarios) {
    if (scenario.testCases.length === 0) {
      throw new Error(
        `Cannot calculate metrics for empty dataset "${scenario.name}".`,
      );
    }
  }
  const caseReports: CaseReport[] = [];
  const metricsReports: MetricsReport[] = [];
  const failedCases: FailedCaseReport[] = [];
  const retryReports: RetryReport[] = [];
  const totalCases =
    repetitions *
    modelsToEvaluate.length *
    PROMPTS_TO_EVALUATE.length *
    scenarios.reduce((total, scenario) => total + scenario.testCases.length, 0);
  let completedCases = 0;
  const progress = createProgressReporter();
  const scheduler =
    requestScheduler ??
    createRequestScheduler({
      onRetry: progress.retry,
    });

  try {
    for (let rep = 0; rep < repetitions; rep++) {
      for (const { name, model } of modelsToEvaluate) {
        for (const prompt of PROMPTS_TO_EVALUATE) {
          for (const scenario of scenarios) {
            const scenarioResults: CaseReport[] = [];
            for (const [caseIndex, testCase] of scenario.testCases.entries()) {
              progress.update({
                completed: completedCases,
                total: totalCases,
                run: rep + 1,
                repetitions,
                model: name,
                prompt: prompt.version,
                dataset: scenario.name,
                caseNumber: caseIndex + 1,
                caseCount: scenario.testCases.length,
              });
              const context: CaseContext = {
                model: name,
                prompt: prompt.version,
                dataset: scenario.name,
                repetition: rep + 1,
                caseNumber: caseIndex + 1,
              };
              try {
                const result = await evaluateCase({
                  model,
                  systemPrompt: prompt.systemPrompt,
                  testCase,
                  requestScheduler: scheduler,
                  dataset: scenario.fewShotDataset,
                });
                const report: CaseReport = { ...context, ...result };
                scenarioResults.push(report);
                caseReports.push(report);
                retryReports.push({
                  ...context,
                  retries: result.retries,
                  outcome: "success",
                });
              } catch (error) {
                if (!(error instanceof RateLimitRetriesExhaustedError)) {
                  throw error;
                }
                failedCases.push({
                  ...context,
                  expectedDecision: testCase.expectedDecision,
                  retries: error.retries,
                  reason: error.message,
                });
                retryReports.push({
                  ...context,
                  retries: error.retries,
                  outcome: "failed",
                });
              }
              completedCases++;
            }
            metricsReports.push(
              calculateMetrics(
                name,
                prompt.version,
                scenario.name,
                rep + 1,
                scenario.testCases.length,
                scenarioResults,
              ),
            );
          }
        }
      }
    }
  } finally {
    progress.clear();
  }

  await writeEvaluationReport(
    caseReports,
    metricsReports,
    repetitions > 1
      ? aggregateRepetitionMetrics(metricsReports, repetitions)
      : undefined,
    failedCases,
    retryReports,
    reportDirectory,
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
  requestScheduler,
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
  const structuredModel = model.withStructuredOutput(modelOutputSchema, {
    includeRaw: true,
  });
  const { value: response, retries } = await requestScheduler.invoke(() =>
    structuredModel.invoke([
      { role: "system" as const, content: systemPrompt },
      ...fewShotMessages,
      { role: "user" as const, content: testCase.cv },
    ]),
  );
  const callTimeMs = performance.now() - startedAt;
  const parsedOutput = modelOutputSchema.safeParse(response.parsed);

  if (!parsedOutput.success) {
    return {
      expectedDecision: testCase.expectedDecision,
      actualDecision: null,
      correct: false,
      callTimeMs,
      retries,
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
    retries,
  };
}

function calculateMetrics(
  model: string,
  prompt: string,
  dataset: string,
  repetition: number,
  caseCount: number,
  results: CaseReport[],
): MetricsReport {
  const correctCount = results.filter((result) => result.correct).length;
  const accuracyPercent = results.length
    ? (correctCount / results.length) * 100
    : null;
  const averageCallTimeMs = results.length
    ? results.reduce((total, result) => total + result.callTimeMs, 0) /
      results.length
    : null;

  return {
    model,
    prompt,
    dataset,
    repetition,
    evaluatedCases: results.length,
    failedCases: caseCount - results.length,
    accuracyPercent,
    averageCallTimeMs,
    passesThreshold:
      accuracyPercent === null ? null : accuracyPercent > PERCENTAGE_THRESHOLD,
  };
}

function aggregateRepetitionMetrics(
  metricsReports: MetricsReport[],
  repetitions: number,
): RepetitionMetricsReport[] {
  const grouped = new Map<string, MetricsReport[]>();

  for (const report of metricsReports) {
    const key = `${report.model}|${report.prompt}|${report.dataset}`;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(report);
  }

  const aggregated: RepetitionMetricsReport[] = [];

  for (const [, reports] of grouped) {
    if (reports.length !== repetitions) {
      continue;
    }

    const validReports = reports.filter(
      (
        report,
      ): report is MetricsReport & {
        accuracyPercent: number;
        averageCallTimeMs: number;
      } => report.accuracyPercent !== null && report.averageCallTimeMs !== null,
    );
    const accuracies = validReports.map((r) => r.accuracyPercent);
    const evaluatedCases = reports.reduce(
      (total, r) => total + r.evaluatedCases,
      0,
    );
    const failedCases = reports.reduce((total, r) => total + r.failedCases, 0);
    const meanAccuracy = accuracies.length
      ? accuracies.reduce((a, b) => a + b, 0) / accuracies.length
      : null;
    const avgCallTime = evaluatedCases
      ? validReports.reduce(
          (total, r) => total + r.averageCallTimeMs * r.evaluatedCases,
          0,
        ) / evaluatedCases
      : null;

    aggregated.push({
      model: reports[0]!.model,
      prompt: reports[0]!.prompt,
      dataset: reports[0]!.dataset,
      evaluatedCases,
      failedCases,
      validRepetitions: validReports.length,
      minAccuracyPercent: accuracies.length ? Math.min(...accuracies) : null,
      meanAccuracyPercent: meanAccuracy,
      maxAccuracyPercent: accuracies.length ? Math.max(...accuracies) : null,
      averageCallTimeMs: avgCallTime,
      passesThreshold:
        meanAccuracy === null ? null : meanAccuracy > PERCENTAGE_THRESHOLD,
    });
  }

  return aggregated;
}
