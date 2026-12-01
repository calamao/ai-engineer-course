import { piiMiddleware } from "langchain";

/** Simple pii middleware, does not allow easily console logs, limited to email and credit card information */
export function blockByKeywordsByPiiMiddleware() {
  return [
    piiMiddleware("email", {
      strategy: "redact",
      applyToInput: true,
    }),
    piiMiddleware("credit_card", {
      strategy: "redact",
      applyToInput: true,
    }),
  ];
}
