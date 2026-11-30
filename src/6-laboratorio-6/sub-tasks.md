# Subtasks

1. **Define the role and decision criteria.** Choose a job role and specify clear rules for `apt`, `reject`, and `review`, including boundary cases.
2. **Create and validate `dataset.json`.** Add at least 15 balanced dev cases and at least 5 varied hold-out cases, each with a CV and expected decision.
3. **Configure the fast and smart models.** Make both models selectable through the same evaluation interface.
4. **Create two prompt versions.** Implement a deliberately vague prompt and a specific prompt with the role criteria and allowed labels.
5. **Evaluate individual cases.** Normalize model responses, compare them with expected labels, and count invalid responses as incorrect.
6. **Calculate metrics.** Run each model/prompt combination; report accuracy, average call time, and whether accuracy exceeds 75%. Implement combinations:

- model/propmt against dev-set
- model/propmt against holdout-set
- model/prompt against holdout-set with dev-set as "test cases" to improve model. (this checks how dev-set helps with finetuning)

console.log formatted table to see all cases.
The [reporting helper](./reporting.ts) updates progress on a single stdout line in an interactive terminal and clears it before the final tables. When stdout is redirected, progress is omitted. Each completed evaluation saves separate evaluation, failed-execution, and retry `.log` reports in `reports/`; their paths are printed after the tables. Cases that exhaust retryable 429s are excluded from accuracy, not counted as incorrect.

7. **Run repetitions and calculate metrics.** Run each model/prompt combination five times per dataset; report min/mean/max accuracy.
8. **Generate the comparison table.** Show all four model/prompt combinations separately for dev and hold-out.
9. **Validate the benchmark and recommend a production choice.** Check edge cases and use hold-out results for final comparison, not prompt tuning.
