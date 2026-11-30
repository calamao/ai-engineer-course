import assert from "node:assert/strict";
import { test } from "node:test";
import { initChatModel } from "langchain";
import * as z from "zod";
import {
  createRequestScheduler,
  RateLimitRetriesExhaustedError,
} from "./request-scheduler.ts";

function fakeScheduler() {
  let time = 0;
  const sleeps: number[] = [];
  const retries: number[][] = [];
  const scheduler = createRequestScheduler({
    now: () => time,
    wallNow: () => time,
    sleep: async (milliseconds) => {
      sleeps.push(milliseconds);
      time += milliseconds;
    },
    random: () => 0,
    onRetry: (...args) => retries.push(args),
  });
  return { scheduler, sleeps, retries };
}

test("paces requests and retries 429s with exponential backoff", async () => {
  const { scheduler, sleeps, retries } = fakeScheduler();
  let calls = 0;
  const result = await scheduler.invoke(async () => {
    calls++;
    if (calls < 3) throw { status: 429, headers: new Headers() };
    return "ok";
  });
  assert.deepEqual(result, { value: "ok", retries: 2 });
  assert.equal(calls, 3);
  assert.deepEqual(sleeps, [2_000, 4_000]);
  assert.deepEqual(retries, [
    [2, 5, 2_000],
    [3, 5, 4_000],
  ]);

  await scheduler.invoke(async () => "next case");
  assert.deepEqual(sleeps, [2_000, 4_000, 1_000]);
});

test("adds jitter to backoff", async () => {
  const sleeps: number[] = [];
  let time = 0;
  const scheduler = createRequestScheduler({
    now: () => time,
    sleep: async (milliseconds) => {
      sleeps.push(milliseconds);
      time += milliseconds;
    },
    random: () => 0.5,
    onRetry: () => {},
  });
  let calls = 0;
  await scheduler.invoke(async () => {
    if (++calls < 3) throw { status: 429 };
  });
  assert.deepEqual(sleeps, [3_000, 6_000]);
});

test("honors Retry-After seconds and HTTP dates", async () => {
  for (const header of ["10", "Thu, 01 Jan 1970 00:00:10 GMT"]) {
    const { scheduler, sleeps } = fakeScheduler();
    let calls = 0;
    await scheduler.invoke(async () => {
      if (++calls === 1) {
        throw { status: 429, headers: new Headers({ "retry-after": header }) };
      }
    });
    assert.deepEqual(sleeps, [10_000]);
  }
});

test("fails explicitly when Retry-After exceeds the automatic wait limit", async () => {
  const { scheduler, sleeps } = fakeScheduler();
  const rateLimit = { status: 429, headers: { "Retry-After": "61" } };
  await assert.rejects(
    scheduler.invoke(async () => {
      throw rateLimit;
    }),
    (error: Error) => {
      assert.match(error.message, /not retrying automatically/);
      assert.equal(error.cause, rateLimit);
      return true;
    },
  );
  assert.deepEqual(sleeps, []);
});

test("does not retry unrelated errors or exhausted quota", async () => {
  for (const error of [
    { status: 400 },
    { status: 429, code: "insufficient_quota" },
    { status: 429, error: { code: "insufficient_quota" } },
    { status: 429, rateLimitType: "stop" },
  ]) {
    const { scheduler, sleeps } = fakeScheduler();
    let calls = 0;
    await assert.rejects(
      scheduler.invoke(async () => {
        calls++;
        throw error;
      }),
      (actual) => actual === error,
    );
    assert.equal(calls, 1);
    assert.deepEqual(sleeps, []);
  }
});

test("surfaces the last 429 after the bounded number of attempts", async () => {
  const { scheduler, sleeps, retries } = fakeScheduler();
  const error = { status: 429 };
  let calls = 0;
  await assert.rejects(
    scheduler.invoke(async () => {
      calls++;
      throw error;
    }),
    (actual) =>
      actual instanceof RateLimitRetriesExhaustedError &&
      actual.retries === 4 &&
      actual.cause === error,
  );
  assert.equal(calls, 5);
  assert.deepEqual(sleeps, [2_000, 4_000, 8_000, 16_000]);
  assert.equal(retries.length, 4);
});

test("retries a headerless 429 from a real LangChain model", async () => {
  const { scheduler, sleeps } = fakeScheduler();
  let requests = 0;
  const fetch: typeof globalThis.fetch = async () => {
    requests++;
    if (requests < 3) {
      return Response.json(
        {
          error: {
            message: "Too many requests",
            type: "throttling_error",
            code: "429",
          },
        },
        { status: 429 },
      );
    }
    return Response.json({
      id: "mock-completion",
      object: "chat.completion",
      created: 0,
      model: "fast",
      choices: [
        {
          index: 0,
          finish_reason: "stop",
          message: { role: "assistant", content: '{"decision":"APT"}' },
        },
      ],
    });
  };
  const model = await initChatModel("fast", {
    modelProvider: "openai",
    apiKey: "test",
    maxRetries: 0,
    configuration: { baseURL: "https://example.invalid/v1", fetch },
  });
  const structuredModel = model.withStructuredOutput(
    z.object({ decision: z.enum(["APT", "REVIEW", "DISCARD"]) }),
    { includeRaw: true },
  );
  const { value: response, retries } = await scheduler.invoke(() =>
    structuredModel.invoke([{ role: "user", content: "test" }]),
  );
  assert.equal(requests, 3);
  assert.equal(retries, 2);
  assert.deepEqual(sleeps, [2_000, 4_000]);
  assert.equal(response.parsed?.decision, "APT");
});
