import { answerQuestionNaiveRAG } from "./answer-question-naive-rag.ts";
import { loadQuestions } from "./questions.ts";
import { runAgent } from "./run-agent.ts";
import { search } from "./search.ts";

const naiveK = 3;

async function main(): Promise<void> {
  const questions = await loadQuestions();
  let failures = 0;

  for (const { id, intencion, pregunta } of questions) {
    console.log(`\n=== Pregunta ${id} (${intencion}) ===\n${pregunta}`);

    const systems = [
      [
        "naive",
        () => answerQuestionNaiveRAG(search, pregunta, naiveK, intencion),
      ],
      ["agentic", () => runAgent(search, pregunta, intencion)],
    ] as const;
    for (const [system, run] of systems) {
      try {
        console.log(`\n--- ${system} ---\n${await run()}`);
      } catch (error) {
        failures++;
        console.error(
          `\n--- ${system} ---\nError: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  if (failures > 0) {
    process.exitCode = 1;
  }
}

await main();
