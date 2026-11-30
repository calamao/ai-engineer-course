import { performance } from "node:perf_hooks";

const MIN_REQUEST_INTERVAL_MS = 1_000;
const MAX_ATTEMPTS = 5;
const INITIAL_BACKOFF_MS = 2_000;
const MAX_BACKOFF_MS = 30_000;
const MAX_RETRY_AFTER_MS = 60_000;

type SchedulerOptions = {
  now?: () => number;
  wallNow?: () => number;
  sleep?: (milliseconds: number) => Promise<void>;
  random?: () => number;
  onRetry?: (nextAttempt: number, maxAttempts: number, delayMs: number) => void;
};

export type RequestScheduler = {
  invoke<T>(
    operation: () => Promise<T>,
  ): Promise<{ value: T; retries: number }>;
};

export class RateLimitRetriesExhaustedError extends Error {
  readonly retries: number;

  constructor(retries: number, cause: unknown) {
    super(`HTTP 429 after ${retries + 1} attempts`, { cause });
    this.name = "RateLimitRetriesExhaustedError";
    this.retries = retries;
  }
}

export function createRequestScheduler({
  now = () => performance.now(),
  wallNow = () => Date.now(),
  sleep = (milliseconds) =>
    new Promise<void>((resolve) => setTimeout(resolve, milliseconds)),
  random = Math.random,
  onRetry = (nextAttempt, maxAttempts, delayMs) =>
    console.warn(
      `Rate limit (429): retrying attempt ${nextAttempt}/${maxAttempts} in ${(delayMs / 1_000).toFixed(1)} seconds.`,
    ),
}: SchedulerOptions = {}): RequestScheduler {
  let lastRequestStart: number | undefined;

  return {
    async invoke<T>(
      operation: () => Promise<T>,
    ): Promise<{ value: T; retries: number }> {
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        if (lastRequestStart !== undefined) {
          const waitMs = lastRequestStart + MIN_REQUEST_INTERVAL_MS - now();
          if (waitMs > 0) await sleep(waitMs);
        }
        lastRequestStart = now();

        try {
          return { value: await operation(), retries: attempt - 1 };
        } catch (error) {
          if (!isRetryableRateLimit(error)) throw error;
          if (attempt === MAX_ATTEMPTS)
            throw new RateLimitRetriesExhaustedError(attempt - 1, error);

          const retryAfterMs = getRetryAfterMs(error, wallNow());
          if (retryAfterMs !== undefined && retryAfterMs > MAX_RETRY_AFTER_MS) {
            throw new Error(
              `Rate limit retry-after exceeds ${MAX_RETRY_AFTER_MS / 1_000} seconds; not retrying automatically.`,
              { cause: error },
            );
          }
          const backoffMs = Math.min(
            MAX_BACKOFF_MS,
            INITIAL_BACKOFF_MS * 2 ** (attempt - 1) * (1 + random()),
          );
          const delayMs = Math.max(backoffMs, retryAfterMs ?? 0);
          onRetry(attempt + 1, MAX_ATTEMPTS, delayMs);
          await sleep(delayMs);
        }
      }

      throw new Error("Unreachable: request attempts exhausted.");
    },
  };
}

function isRetryableRateLimit(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  if (!("status" in error) || error.status !== 429) return false;
  if ("rateLimitType" in error && error.rateLimitType === "stop") return false;
  if ("code" in error && error.code === "insufficient_quota") return false;
  if (
    "error" in error &&
    typeof error.error === "object" &&
    error.error !== null &&
    "code" in error.error &&
    error.error.code === "insufficient_quota"
  ) {
    return false;
  }
  return true;
}

function getRetryAfterMs(error: unknown, now: number): number | undefined {
  if (
    typeof error !== "object" ||
    error === null ||
    !("headers" in error) ||
    typeof error.headers !== "object" ||
    error.headers === null
  ) {
    return undefined;
  }
  const headers = error.headers;
  let value: unknown;
  if ("get" in headers && typeof headers.get === "function") {
    value = headers.get("retry-after");
  } else if ("retry-after" in headers) {
    value = headers["retry-after"];
  } else if ("Retry-After" in headers) {
    value = headers["Retry-After"];
  }
  if (typeof value !== "string" || value.trim() === "") return undefined;

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1_000;
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - now);
}
