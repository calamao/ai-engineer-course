import { createMiddleware, HumanMessage } from "langchain";
import { logGuardrail } from "./guardrail-log.ts";

/** Redacts personal information from user messages before the agent runs. */
export function redactInputMiddleware() {
  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  const cardPattern = /(?<!\d)\d(?:[ -]?\d){12,18}(?!\d)/g;
  const telephonePattern = /(?<![\w+])(?:\+?\d|\(\d)[\d .()-]{5,}\d(?!\w)/g;
  const redact = (text: string) =>
    text
      .replace(emailPattern, "[EMAIL]")
      .replace(cardPattern, "[CARD]")
      .replace(telephonePattern, (match) => {
        const digits = match.replace(/\D/g, "").length;
        return digits >= 7 && digits <= 15 ? "[TELEPHONE]" : match;
      });

  return createMiddleware({
    name: "redactInput",
    beforeAgent: async (state) => {
      const messages = state.messages.flatMap((message) => {
        if (!HumanMessage.isInstance(message)) return [];

        let changed = false;
        const redactText = (text: string) => {
          const redacted = redact(text);
          if (redacted !== text) changed = true;
          return redacted;
        };
        const content =
          typeof message.content === "string"
            ? redactText(message.content)
            : message.content.map((block) =>
                block.type === "text" && typeof block.text === "string"
                  ? { ...block, text: redactText(block.text) }
                  : block,
              );
        if (!changed) return [];

        return [new HumanMessage({ ...message, content })];
      });
      if (messages.length === 0) return;

      await logGuardrail("redactInput");
      console.log("Personal information redacted from input.");
      return { messages };
    },
  });
}
