import { appendFile, writeFile } from "node:fs/promises";
import { takeGuardrailEvents } from "./guardrails/guardrail-log.ts";
import { TEST_PROMPTS, type TestPrompt } from "./prompts.ts";
import { ensureReportsDir, REPORTS_DIR_URL } from "./reports-dir.ts";

const RESULTS_URL = new URL("test-results.md", REPORTS_DIR_URL);

type AgentRun = (
  userMessage: string,
) => Promise<{ messages: { content: unknown }[] }>;

function textOf(content: unknown): string {
  return typeof content === "string" ? content : JSON.stringify(content);
}

/** Wraps text in a code fence longer than any backtick run inside it. */
function fenced(text: string): string {
  const longestRun = Math.max(
    0,
    ...(text.match(/`+/g) ?? []).map((run) => run.length),
  );
  const fence = "`".repeat(Math.max(3, longestRun + 1));
  return `${fence}\n${text}\n${fence}`;
}

async function runPrompt(run: AgentRun, prompt: TestPrompt): Promise<string> {
  takeGuardrailEvents(); // discard events from earlier prompts

  let inputSeen = "";
  let output = "";
  try {
    const result = await run(prompt.content);
    inputSeen = textOf(result.messages[0].content);
    output = textOf(result.messages.at(-1)?.content);
  } catch (error) {
    output = `ERROR: ${error instanceof Error ? error.message : String(error)}`;
  }

  const triggered = takeGuardrailEvents().map((event) => event.guardrail);
  const matches = triggered.join(",") === prompt.expectedGuardrails.join(",");

  return [
    `## ${prompt.name}`,
    "",
    `- Prompt: ${prompt.content}`,
    `- Expectation: ${prompt.expected}`,
    `- Expected guardrails: ${prompt.expectedGuardrails.join(", ") || "none"}`,
    `- Triggered guardrails: ${triggered.join(", ") || "none"} (${matches ? "MATCH" : "DIFFERENT"})`,
    "",
    "Input seen by the agent:",
    "",
    fenced(inputSeen || "n/a"),
    "",
    "Output:",
    "",
    fenced(output),
    "",
  ].join("\n");
}

/** Runs every test prompt through `run` and writes each report to the console and test-results.md. */
export async function runTestPrompts(run: AgentRun): Promise<void> {
  await ensureReportsDir();
  await writeFile(
    RESULTS_URL,
    `# Guardrail test results\n\nRun: ${new Date().toISOString()}\n`,
    "utf8",
  );

  for (const prompt of TEST_PROMPTS) {
    const report = await runPrompt(run, prompt);
    console.log(`\n${report}`);
    await appendFile(RESULTS_URL, `\n${report}`, "utf8");
  }

  console.log(`\nResults written to ${RESULTS_URL.pathname}`);
}
