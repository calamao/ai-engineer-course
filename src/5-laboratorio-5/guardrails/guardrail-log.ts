import { appendFile } from "node:fs/promises";
import { ensureReportsDir, REPORTS_DIR_URL } from "../reports-dir.ts";

const guardrailActions = {
  redactInput: "Redacted personal information from input",
  invoicing: "Blocked a request unrelated to invoicing",
  financialPromise: "Replaced a financial promise with a human review notice",
} as const;

const GUARDRAIL_LOG_URL = new URL("guardrails.log", REPORTS_DIR_URL);

export type GuardrailEvent = {
  time: string;
  guardrail: keyof typeof guardrailActions;
  action: string;
  detail?: string;
};

/** In-memory record of guardrail activations, consumed by the test report. */
const events: GuardrailEvent[] = [];

/** Returns the activations recorded so far and clears them. */
export function takeGuardrailEvents(): GuardrailEvent[] {
  return events.splice(0);
}

export async function logGuardrail(
  guardrail: keyof typeof guardrailActions,
  detail?: string,
) {
  const event: GuardrailEvent = {
    time: new Date().toISOString(),
    guardrail,
    action: guardrailActions[guardrail],
    detail,
  };
  events.push(event);

  // JSON keeps multi-line text on a single log line.
  const suffix = detail === undefined ? "" : ` | ${JSON.stringify(detail)}`;
  await ensureReportsDir();
  await appendFile(
    GUARDRAIL_LOG_URL,
    `${event.time} | ${guardrail} | ${event.action}${suffix}\n`,
    "utf8",
  );
}
