import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import type { SearchResult } from "./schemas.ts";

const tracePath = path.join(import.meta.dirname, "trazas.json");
const searchTraceSchema = z.object({
  query: z.string(),
  ids: z.array(z.union([z.string(), z.number().finite()])),
});
const traceSchema = z.object({
  timestamp: z.string(),
  question: z.string(),
  intention: z.string().nullable().default(null),
  system: z.enum(["naive", "agentic"]),
  searches: z.array(searchTraceSchema),
  modelCalls: z.number().int().nonnegative(),
  toolCalls: z.number().int().nonnegative(),
  inputTokens: z.number().nonnegative(),
  outputTokens: z.number().nonnegative(),
  latencyMs: z.number().nonnegative(),
  answer: z.string().nullable(),
  // Reviewed manually: null until someone sets it to true or false.
  correct: z.boolean().nullable().default(null),
  error: z.string().optional(),
});
const tracesSchema = z.array(traceSchema);

type TraceSystem = "naive" | "agentic";
export type Trace = z.output<typeof traceSchema>;
type TokenUsage =
  { prompt_tokens?: number; completion_tokens?: number } | null | undefined;

let writeQueue: Promise<void> = Promise.resolve();

function isMissingFileError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ENOENT"
  );
}

export async function readTraces(): Promise<Trace[]> {
  try {
    return tracesSchema.parse(
      JSON.parse(await fs.readFile(tracePath, "utf-8")),
    );
  } catch (error) {
    if (isMissingFileError(error)) {
      return [];
    }
    throw error;
  }
}

async function appendTrace(trace: Trace): Promise<void> {
  const existingTraces = await readTraces();
  const serializedTraces = `${JSON.stringify([...existingTraces, trace], null, 2)}\n`;
  const temporaryPath = `${tracePath}.tmp`;
  await fs.writeFile(temporaryPath, serializedTraces, "utf-8");
  await fs.rename(temporaryPath, tracePath);
}

async function enqueueTrace(trace: Trace): Promise<void> {
  const write = writeQueue.then(() => appendTrace(trace));
  writeQueue = write.catch(() => undefined);
  await write;
}

export class QueryTrace {
  readonly #trace: Trace;
  readonly #startedAt = performance.now();
  #saved = false;

  constructor(system: TraceSystem, question: string, intention?: string) {
    this.#trace = {
      timestamp: new Date().toISOString(),
      question,
      intention: intention ?? null,
      system,
      searches: [],
      modelCalls: 0,
      toolCalls: 0,
      inputTokens: 0,
      outputTokens: 0,
      latencyMs: 0,
      answer: null,
      correct: null,
    };
  }

  recordSearch(query: string, results: SearchResult[]): void {
    this.#trace.searches.push({ query, ids: results.map(({ id }) => id) });
  }

  recordModelCall(usage: TokenUsage): void {
    this.#trace.modelCalls++;
    this.#trace.inputTokens += usage?.prompt_tokens ?? 0;
    this.#trace.outputTokens += usage?.completion_tokens ?? 0;
  }

  recordToolCalls(count: number): void {
    this.#trace.toolCalls += count;
  }

  async complete(answer: string): Promise<void> {
    this.#trace.answer = answer;
    await this.#save();
  }

  // Safe to call after complete(): a trace is only saved once.
  async fail(error: unknown): Promise<void> {
    if (this.#saved) {
      return;
    }
    this.#trace.error = error instanceof Error ? error.message : String(error);
    try {
      await this.#save();
    } catch (traceError) {
      throw new AggregateError(
        [error, traceError],
        "The query failed and its trace could not be saved.",
      );
    }
  }

  async #save(): Promise<void> {
    if (this.#saved) {
      return;
    }
    this.#saved = true;
    this.#trace.latencyMs = performance.now() - this.#startedAt;
    await enqueueTrace(this.#trace);
  }
}
