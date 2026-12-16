import { getOpenAIClient } from "./openai-client.ts";

const embeddingModel = "embed";

export async function createEmbeddings(input: string[]): Promise<number[][]> {
  const response = await getOpenAIClient().embeddings.create({
    model: embeddingModel,
    input,
    encoding_format: "float",
  });
  const embeddings = [...response.data]
    .sort((left, right) => left.index - right.index)
    .map(({ embedding }) => embedding);

  if (
    embeddings.length !== input.length ||
    embeddings.some(
      (embedding) =>
        embedding.length === 0 ||
        !embedding.every((value) => Number.isFinite(value)),
    )
  ) {
    throw new Error("OpenAI returned an invalid embedding response.");
  }
  return embeddings;
}
