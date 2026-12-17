import path from "node:path";
import { fileURLToPath } from "node:url";
import { answerQuestionNaiveRAG } from "./answer-question-naive-rag.ts";
import { runAgent } from "./run-agent.ts";
import { search } from "./search.ts";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const usage =
    "Usage: npx tsx src/9-laboratorio-agentic-rag/index.ts <question> [k] [--agentic]";
  if (args.includes("--help") || args.includes("-h")) {
    console.log(usage);
    return;
  }

  const useAgenticRag = args.includes("--agentic");
  const [query, requestedK] = args.filter((arg) => arg !== "--agentic");
  if (!query) {
    console.log(usage);
    return;
  }

  const answer = useAgenticRag
    ? await runAgent(search, query)
    : await answerQuestionNaiveRAG(
        search,
        query,
        requestedK === undefined ? 3 : Number(requestedK),
      );
  console.log(answer);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main();
}
