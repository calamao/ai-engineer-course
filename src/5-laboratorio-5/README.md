# Practice 6

Run with the default logical model:

```shell
npm run practice-5
```

# Analisis

[analisis.md](./analisis.md)

# Guardrails

- [redact-input.ts](./guardrails/redact-input.ts) (`redactInput`, before the agent): replaces emails, card numbers and phone numbers in user messages with `[EMAIL]`, `[CARD]` and `[TELEPHONE]` using regexes.
- [invoicing.ts](./guardrails/invoicing.ts) (`invoicing`, before the agent): asks the `fast` model whether the request is about invoicing and ends the run with a polite refusal if not.
- [financial-promise.ts](./guardrails/financial-promise.ts) (`financialPromise`, after the model): asks the `fast` model whether the response promises a refund, return or compensation and replaces it with a human-review notice if so.

# Guardrails triggered screenshots

- redactInput guardrail - replacing personal data in the user input:

  ![redactedInput guardrail](./deliverables/redactedInput-guardrail.png)

- invoicing guardrail - rejecting a request unrelated to invoicing:

  ![only-invoicing guardrail](./deliverables/only-invoicing-guardrail.png)

- financialPromise guardrail - replacing a refund/return/compensation promise with a human-review notice:

  ![financialPromise guardrail](./deliverables/financialPromise-guardrail.png)

# Extra info

- [prompts.ts](./prompts.ts): the test prompts (`TEST_PROMPTS`). Each one has a name, the user message, the guardrails expected to act (`redactInput`, `invoicing`, `financialPromise`) and a short description of the expected result. They cover each stage separately and one prompt that triggers all of them.
- [reports/](./reports): generated on every run.
  - `guardrails.log`: append-only log with one line per guardrail activation: time, guardrail, action and, for `financialPromise`, the replaced model response.
  - `test-results.md`: report overwritten on each run, with one section per test prompt: the prompt, the expectation, expected vs. triggered guardrails (`MATCH` / `DIFFERENT`), the input the agent saw after redaction and the final output.
