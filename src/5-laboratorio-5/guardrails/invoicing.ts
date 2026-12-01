import * as z from "zod";
import { createMiddleware, AIMessage } from "langchain";
import { logGuardrail } from "./guardrail-log.ts";
import { initGuardrailJudge } from "./judge.ts";

const InvoicingSchema = z.object({
  invoicing: z
    .boolean()
    .describe("Whether the message is related to invoicing"),
});

/** Middleware that judges if message is related to "invoicing" or not */
export async function invoicingMiddleware() {
  const invoicingMessageFailed = new AIMessage(
    "Your message is NOT related to invoicing. I am only helpful with invoicing-related queries.",
  );

  const judge = await initGuardrailJudge();

  const classify = judge.withStructuredOutput(InvoicingSchema, {
    name: "invoice-verdict",
  });

  return createMiddleware({
    name: "invoicing",
    beforeAgent: {
      canJumpTo: ["end"],
      hook: async (state) => {
        const verdict = await classify.invoke([
          {
            role: "system" as const,
            content:
              "You are a helpful assistant that determines if a message is related to invoicing.",
          },
          { role: "user" as const, content: state.messages[0].content },
        ]);

        if (verdict.invoicing) return;

        console.log(`Invoicing middleware blocked a non-invoicing message.`);
        await logGuardrail("invoicing");
        return { messages: [invoicingMessageFailed], jumpTo: "end" };
      },
    },
  });
}
