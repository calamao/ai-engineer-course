import { Console } from "node:console";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import type {
  CaseReport,
  FailedCaseReport,
  MetricsReport,
  RepetitionMetricsReport,
  RetryReport,
} from "./evaluation.ts";

type Progress = {
  completed: number;
  total: number;
  run: number;
  repetitions: number;
  model: string;
  prompt: string;
  dataset: string;
  caseNumber: number;
  caseCount: number;
};

export function createProgressReporter() {
  let visible = false;
  let latestProgress: Progress | undefined;

  function update(progress: Progress) {
    latestProgress = progress;
    if (!process.stdout.isTTY) return;

    const text = `Progress: ${progress.completed}/${progress.total} | run ${progress.run}/${progress.repetitions} | ${progress.model} ${progress.prompt} | ${progress.dataset} ${progress.caseNumber}/${progress.caseCount}`;
    const width = Math.max(0, (process.stdout.columns || 80) - 1);
    process.stdout.write(`\r\x1b[2K${text.slice(0, width)}`);
    visible = true;
  }

  function clear() {
    if (visible) {
      process.stdout.write("\r\x1b[2K");
      visible = false;
    }
  }

  return {
    update,
    clear,
    retry(nextAttempt: number, maxAttempts: number, delayMs: number) {
      clear();
      console.warn(
        `Rate limit (429): retrying attempt ${nextAttempt}/${maxAttempts} in ${(delayMs / 1_000).toFixed(1)} seconds.`,
      );
      if (latestProgress) update(latestProgress);
    },
  };
}

export async function writeEvaluationReport(
  caseReports: CaseReport[],
  metricsReports: MetricsReport[],
  repetitionMetricsReports: RepetitionMetricsReport[] | undefined,
  failedCases: FailedCaseReport[],
  retryReports: RetryReport[],
  reportDirectory = fileURLToPath(new URL("./reports/", import.meta.url)),
): Promise<void> {
  const reportText = renderReport((reportConsole) => {
    reportConsole.log("Per-case results:");
    reportConsole.table(
      caseReports.map((report) => ({
        model: report.model,
        prompt: report.prompt,
        dataset: report.dataset,
        run: report.repetition,
        case: report.caseNumber,
        expected: report.expectedDecision,
        actual: report.actualDecision ?? "INVALID",
        correct: report.correct,
        callTimeMs: report.callTimeMs.toFixed(1),
      })),
    );
    reportConsole.log("Metrics:");
    reportConsole.table(
      metricsReports.map((report) => ({
        model: report.model,
        prompt: report.prompt,
        dataset: report.dataset,
        run: report.repetition,
        evaluated: report.evaluatedCases,
        failed: report.failedCases,
        accuracy: formatPercent(report.accuracyPercent),
        averageCallTime: formatTime(report.averageCallTimeMs),
        over75Percent: formatThreshold(report.passesThreshold),
      })),
    );

    if (repetitionMetricsReports) {
      reportConsole.log("Repetition Summary (min/mean/max accuracy):");
      reportConsole.table(
        repetitionMetricsReports.map((report) => ({
          model: report.model,
          prompt: report.prompt,
          dataset: report.dataset,
          evaluated: report.evaluatedCases,
          failed: report.failedCases,
          validRuns: report.validRepetitions,
          minAccuracy: formatPercent(report.minAccuracyPercent),
          meanAccuracy: formatPercent(report.meanAccuracyPercent),
          maxAccuracy: formatPercent(report.maxAccuracyPercent),
          averageCallTime: formatTime(report.averageCallTimeMs),
          over75Percent: formatThreshold(report.passesThreshold),
        })),
      );
    }
  });
  const failuresText = renderReport((reportConsole) => {
    reportConsole.log(`Failed executions: ${failedCases.length}`);
    if (failedCases.length) {
      reportConsole.table(
        failedCases.map((report) => ({
          model: report.model,
          prompt: report.prompt,
          dataset: report.dataset,
          run: report.repetition,
          case: report.caseNumber,
          expected: report.expectedDecision,
          retries: report.retries,
          reason: report.reason,
        })),
      );
    }
  });
  const retriesText = renderReport((reportConsole) => {
    const retriedCases = retryReports.filter((report) => report.retries > 0);
    const retryCount = retryReports.reduce(
      (total, report) => total + report.retries,
      0,
    );
    reportConsole.log(
      `Retries: ${retryCount} across ${retriedCases.length} executions (zero-retry executions omitted)`,
    );
    if (retriedCases.length) {
      reportConsole.table(
        retriedCases.map((report) => ({
          model: report.model,
          prompt: report.prompt,
          dataset: report.dataset,
          run: report.repetition,
          case: report.caseNumber,
          outcome: report.outcome,
          retries: report.retries,
        })),
      );
    }
  });

  const reports = [
    { name: "evaluation", text: reportText },
    { name: "failures", text: failuresText },
    { name: "retries", text: retriesText },
  ];
  for (const report of reports) process.stdout.write(report.text);
  await mkdir(reportDirectory, { recursive: true });
  const suffix = `${new Date().toISOString().replaceAll(":", "-")}-${randomUUID()}.log`;
  for (const report of reports) {
    const reportPath = join(reportDirectory, `${report.name}-${suffix}`);
    await writeFile(reportPath, report.text, { encoding: "utf8", flag: "wx" });
    console.log(`Report saved to ${reportPath}`);
  }
}

function renderReport(render: (reportConsole: Console) => void): string {
  let reportText = "";
  const reportStream = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      reportText += chunk.toString();
      callback();
    },
  });
  const reportConsole = new Console({ stdout: reportStream, colorMode: false });
  render(reportConsole);
  return reportText;
}

function formatPercent(value: number | null): string {
  return value === null ? "N/A" : `${value.toFixed(1)}%`;
}

function formatTime(value: number | null): string {
  return value === null ? "N/A" : `${(value / 1000).toFixed(2)} s`;
}

function formatThreshold(value: boolean | null): string {
  return value === null ? "N/A" : value ? "✓" : "✗";
}
