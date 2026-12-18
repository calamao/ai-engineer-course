import fs from "node:fs/promises";
import path from "node:path";
import { readTraces, type Trace } from "./tracing.ts";

const reportPath = path.join(import.meta.dirname, "informe.md");
const systemOrder = ["naive", "agentic"] as const;

function range(values: number[]): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? String(min) : `${min}–${max}`;
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
}

function summarize(runs: Trace[]): string[] {
  const reviewed = runs.filter(({ correct }) => correct !== null);
  const correct = reviewed.filter(({ correct }) => correct).length;
  const pending = runs.length - reviewed.length;
  const averageLatency =
    runs.reduce((total, { latencyMs }) => total + latencyMs, 0) / runs.length;

  return [
    String(runs.length),
    range(runs.map(({ searches }) => searches.length)),
    range(runs.map(({ modelCalls }) => modelCalls)),
    range(
      runs.map(({ inputTokens, outputTokens }) => inputTokens + outputTokens),
    ),
    averageLatency.toFixed(0),
    `${correct}/${runs.length}${pending > 0 ? ` (${pending} sin revisar)` : ""}`,
  ];
}

export function buildReport(traces: Trace[]): string {
  const groups = new Map<string, Trace[]>();
  for (const trace of traces) {
    const key = `${trace.question}\u0000${trace.system}`;
    groups.set(key, [...(groups.get(key) ?? []), trace]);
  }

  const rows = [...groups.values()]
    .sort(
      (left, right) =>
        traces.indexOf(left[0]) - traces.indexOf(right[0]) ||
        systemOrder.indexOf(left[0].system) -
          systemOrder.indexOf(right[0].system),
    )
    .map((runs) => [
      escapeCell(runs[0].question),
      escapeCell(runs[0].intention ?? "—"),
      runs[0].system,
      ...summarize(runs),
    ]);

  const header = [
    "Pregunta",
    "Intención",
    "Sistema",
    "Ejecuciones",
    "Búsquedas (mín–máx)",
    "Llamadas al modelo (mín–máx)",
    "Tokens totales (mín–máx)",
    "Latencia media (ms)",
    "Correctas",
  ];
  const table = [
    `| ${header.join(" | ")} |`,
    `| ${header.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ];

  return [
    "# Informe de trazas",
    "",
    `Ejecuciones analizadas: ${traces.length}.`,
    "",
    ...table,
    "",
    "Tokens totales = entrada + salida, sumando todas las llamadas al modelo de cada ejecución. Correctas = ejecuciones marcadas como correctas sobre el total; las no revisadas (`correct: null` en `trazas.json`) no cuentan como correctas.",
    "",
  ].join("\n");
}

async function main(): Promise<void> {
  const traces = await readTraces();
  if (traces.length === 0) {
    console.log("No hay trazas en trazas.json; no se generó el informe.");
    return;
  }

  await fs.writeFile(reportPath, buildReport(traces), "utf-8");
  console.log(`Informe generado en ${reportPath}`);
}

await main();
