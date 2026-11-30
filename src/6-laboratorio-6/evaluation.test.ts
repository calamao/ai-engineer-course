import assert from "node:assert/strict";
import {
  mkdtemp,
  readFile,
  readdir,
  rmdir,
  unlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, mock } from "node:test";
import { initChatModel } from "langchain";
import { runEvaluation } from "./evaluation.ts";
import { PROMPTS_TO_EVALUATE } from "./prompts.ts";
import { createProgressReporter } from "./reporting.ts";
import { createRequestScheduler } from "./request-scheduler.ts";

test("shows transient progress and saves the displayed tables for each run", async () => {
  const dataset = JSON.parse(
    await readFile(new URL("./dataset.json", import.meta.url), "utf8"),
  ) as { dev: unknown[]; holdOut: unknown[] };
  const repetitions = 5;
  const totalCases =
    repetitions *
    PROMPTS_TO_EVALUATE.length *
    (dataset.dev.length + 2 * dataset.holdOut.length);
  const directory = await mkdtemp(join(tmpdir(), "evaluation-test-"));
  const output: string[] = [];
  const errors: string[] = [];
  const retries: number[][] = [];
  let calls = 0;
  let fail = false;
  let alwaysRateLimited = false;
  let transientFailures = 7;
  let invalidOnce = false;
  let now = 0;
  const scheduler = createRequestScheduler({
    now: () => now,
    sleep: async (milliseconds) => {
      now += milliseconds;
    },
    random: () => 0,
    onRetry: (...args) => retries.push(args),
  });
  const realModel = await initChatModel("mock", {
    modelProvider: "openai",
    apiKey: "test",
  });
  const model = new Proxy(realModel, {
    get(target, property, receiver) {
      if (property === "withStructuredOutput") {
        return () => ({
          invoke: async () => {
            if (fail) throw new Error("model failed");
            calls++;
            if (alwaysRateLimited || transientFailures > 0) {
              transientFailures--;
              throw { status: 429 };
            }
            if (invalidOnce) {
              invalidOnce = false;
              return { parsed: null };
            }
            return { parsed: { decision: "APT" } };
          },
        });
      }
      return Reflect.get(target, property, receiver);
    },
  });
  const ttyDescriptor = Object.getOwnPropertyDescriptor(
    process.stdout,
    "isTTY",
  );
  const columnsDescriptor = Object.getOwnPropertyDescriptor(
    process.stdout,
    "columns",
  );
  mock.method(process.stdout, "write", (chunk: string | Uint8Array) => {
    output.push(chunk.toString());
    return true;
  });
  mock.method(process.stderr, "write", (chunk: string | Uint8Array) => {
    errors.push(chunk.toString());
    return true;
  });

  try {
    Object.defineProperty(process.stdout, "isTTY", {
      configurable: true,
      value: true,
    });
    Object.defineProperty(process.stdout, "columns", {
      configurable: true,
      value: 120,
    });
    await runEvaluation(
      [{ name: "mock", model }],
      repetitions,
      directory,
      scheduler,
    );

    assert.equal(calls, totalCases + 6);
    assert.deepEqual(retries.slice(0, 6), [
      [2, 5, 2_000],
      [3, 5, 4_000],
      [4, 5, 8_000],
      [5, 5, 16_000],
      [2, 5, 2_000],
      [3, 5, 4_000],
    ]);
    assert.equal(
      output[0],
      `\r\x1b[2KProgress: 0/${totalCases} | run 1/5 | mock ${PROMPTS_TO_EVALUATE[0].version} | dev 1/${dataset.dev.length}`,
    );
    assert.match(output[dataset.dev.length], /hold-out 1\//);
    assert.match(output[totalCases - 1], /run 5\/5/);
    assert.equal(output[totalCases], "\r\x1b[2K");
    const report = output[totalCases + 1];
    assert.match(report, /^Per-case results:/);
    assert.match(report, /Metrics:/);
    assert.match(report, /Repetition Summary \(min\/mean\/max accuracy\):/);
    assert.doesNotMatch(report, /Progress:/);
    assert.match(report, /28\.6%/);
    assert.match(report, /32\.4%/);
    const failures = output[totalCases + 2];
    const retryReport = output[totalCases + 3];
    assert.match(failures, /Failed executions: 1/);
    assert.match(failures, /HTTP 429 after 5 attempts/);
    assert.match(retryReport, /Retries: 6 across 2 executions/);
    assert.match(retryReport, /'failed'/);
    assert.match(retryReport, /'success'/);
    const firstFiles = await readdir(directory);
    assert.equal(firstFiles.length, 3);
    const firstEvaluation = firstFiles.find((file) =>
      file.startsWith("evaluation-"),
    );
    const firstFailures = firstFiles.find((file) =>
      file.startsWith("failures-"),
    );
    const firstRetries = firstFiles.find((file) => file.startsWith("retries-"));
    assert.ok(firstEvaluation && firstFailures && firstRetries);
    assert.equal(
      await readFile(join(directory, firstEvaluation), "utf8"),
      report,
    );
    assert.equal(
      await readFile(join(directory, firstFailures), "utf8"),
      failures,
    );
    assert.equal(
      await readFile(join(directory, firstRetries), "utf8"),
      retryReport,
    );
    assert.match(output[totalCases + 4], /Report saved to/);
    assert.deepEqual(errors, []);

    output.length = 0;
    calls = 0;
    Object.defineProperty(process.stdout, "isTTY", {
      configurable: true,
      value: false,
    });
    await runEvaluation(
      [{ name: "mock", model }],
      repetitions,
      directory,
      scheduler,
    );
    assert.equal(calls, totalCases);
    assert.equal(output[0].startsWith("Per-case results:"), true);
    assert.equal(
      output.some((line) => line.includes("Progress:")),
      false,
    );
    const files = await readdir(directory);
    assert.equal(files.length, 6);
    const secondFile = files.find(
      (file) => file.startsWith("evaluation-") && !firstFiles.includes(file),
    );
    assert.ok(secondFile);
    assert.equal(
      await readFile(join(directory, secondFile), "utf8"),
      output[0],
    );
    assert.deepEqual(errors, []);

    output.length = 0;
    fail = true;
    Object.defineProperty(process.stdout, "isTTY", {
      configurable: true,
      value: true,
    });
    await assert.rejects(
      runEvaluation(
        [{ name: "mock", model }],
        repetitions,
        directory,
        scheduler,
      ),
      /model failed/,
    );
    assert.match(output[0], /Progress:/);
    assert.equal(output[1], "\r\x1b[2K");
    assert.equal((await readdir(directory)).length, 6);

    output.length = 0;
    fail = false;
    Object.defineProperty(process.stdout, "isTTY", {
      configurable: true,
      value: false,
    });
    const invalidDirectory = join(directory, "not-a-directory");
    await writeFile(invalidDirectory, "");
    await assert.rejects(
      runEvaluation(
        [{ name: "mock", model }],
        repetitions,
        invalidDirectory,
        scheduler,
      ),
      { code: "EEXIST" },
    );
    assert.match(output[0], /^Per-case results:/);
    assert.equal(
      output.some((line) => line.includes("Report saved to")),
      false,
    );

    output.length = 0;
    await runEvaluation([{ name: "mock", model }], 1, directory, scheduler);
    assert.match(output[0], /^Per-case results:/);
    assert.doesNotMatch(output[0], /Repetition Summary/);
    const singleRunFile = (await readdir(directory)).find(
      (file) => file.startsWith("evaluation-") && !files.includes(file),
    );
    assert.ok(singleRunFile);
    assert.equal(
      await readFile(join(directory, singleRunFile), "utf8"),
      output[0],
    );

    output.length = 0;
    transientFailures = dataset.dev.length * 5;
    await runEvaluation([{ name: "mock", model }], 2, directory, scheduler);
    const summary = output[0].split(
      "Repetition Summary (min/mean/max accuracy):",
    )[1];
    const devSummary = summary
      .split("\n")
      .find((line) => line.includes("'v1'") && line.includes("'dev'"));
    assert.ok(devSummary);
    assert.equal((devSummary.match(/33\.3%/g) ?? []).length, 3);
    assert.match(devSummary, /│ 15\s+│ 15\s+│ 1\s+│/);
    assert.match(output[1], /Failed executions: 15/);

    output.length = 0;
    alwaysRateLimited = true;
    await runEvaluation([{ name: "mock", model }], 2, directory, scheduler);
    assert.match(output[0], /Repetition Summary/);
    assert.match(output[0], /'N\/A'/);
    assert.doesNotMatch(output[0], /NaN|Infinity/);
    assert.match(
      output[1],
      new RegExp(`Failed executions: ${(totalCases / repetitions) * 2}`),
    );
    assert.match(
      output[2],
      new RegExp(`Retries: ${(totalCases / repetitions) * 2 * 4} across`),
    );
    alwaysRateLimited = false;

    output.length = 0;
    invalidOnce = true;
    await runEvaluation([{ name: "mock", model }], 1, directory, scheduler);
    assert.match(output[0], /'INVALID'/);
    assert.match(output[0], /26\.7%/);
    assert.match(output[1], /Failed executions: 0/);

    output.length = 0;
    Object.defineProperty(process.stdout, "isTTY", {
      configurable: true,
      value: true,
    });
    const progress = createProgressReporter();
    progress.update({
      completed: 0,
      total: 1,
      run: 1,
      repetitions: 1,
      model: "mock",
      prompt: "v1",
      dataset: "dev",
      caseNumber: 1,
      caseCount: 1,
    });
    progress.retry(2, 5, 2_000);
    assert.equal(output[1], "\r\x1b[2K");
    assert.equal(output[2], output[0]);
    assert.match(errors[0], /retrying attempt 2\/5 in 2.0 seconds/);
    progress.clear();
  } finally {
    mock.restoreAll();
    if (ttyDescriptor)
      Object.defineProperty(process.stdout, "isTTY", ttyDescriptor);
    else Reflect.deleteProperty(process.stdout, "isTTY");
    if (columnsDescriptor)
      Object.defineProperty(process.stdout, "columns", columnsDescriptor);
    else Reflect.deleteProperty(process.stdout, "columns");
    for (const file of await readdir(directory)) {
      await unlink(join(directory, file));
    }
    await rmdir(directory);
  }
});
