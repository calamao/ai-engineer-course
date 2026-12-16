import path from "node:path";
import { fileURLToPath } from "node:url";
import { answerQuestion } from "./answer-question.ts";
import { search } from "./search.ts";

export { search };
export { answerQuestion } from "./answer-question.ts";
export type { SearchResult } from "./schemas.ts";

async function main(): Promise<void> {
  const [query, requestedK] = process.argv.slice(2);
  if (!query) {
    console.log(
      "Usage: npx tsx src/9-laboratorio-agentic-rag/index.ts <query> [k]",
    );
    return;
  }

  const k = requestedK === undefined ? 3 : Number(requestedK);
  const answer = await answerQuestion(search, query, k);
  console.log(answer);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await main();
}
