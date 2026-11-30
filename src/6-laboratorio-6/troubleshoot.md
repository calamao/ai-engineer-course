# Too many requests

```shell
jorge@Jorge:~/dev/ai-engineer-course/practices$ npm run practice-6

> ai-engineer-course@1.0.0 practice-6
> tsx src/6-laboratorio-6/index.ts

/home/jorge/dev/ai-engineer-course/practices/node_modules/openai/src/core/error.ts:95
      return new RateLimitError(status, error, message, headers);
             ^

RateLimitError [RateLimitCapacityError]: 429 litellm.RateLimitError: BedrockException - {"message":"Too many requests, please wait before trying again."}. Received Model Group=fast
Available Model Group Fallbacks=None

Troubleshooting URL: https://docs.langchain.com/oss/javascript/langchain/errors/MODEL_RATE_LIMIT/

    at Function.generate (/home/jorge/dev/ai-engineer-course/practices/node_modules/openai/src/core/error.ts:95:14)
    at OpenAI.makeStatusError (/home/jorge/dev/ai-engineer-course/practices/node_modules/openai/src/client.ts:922:28)
    at OpenAI.makeRequest (/home/jorge/dev/ai-engineer-course/practices/node_modules/openai/src/client.ts:1997:24)
    at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
    at async <anonymous> (/home/jorge/dev/ai-engineer-course/practices/node_modules/@langchain/openai/src/chat_models/completions.ts:608:18)
    at async pRetry (/home/jorge/dev/ai-engineer-course/practices/node_modules/@langchain/core/src/utils/p-retry/index.js:246:22)
    at async run (/home/jorge/dev/ai-engineer-course/practices/node_modules/p-queue/dist/index.js:163:29) {
  status: 429,
  headers: Headers {},
  requestID: null,
  error: {
    message: 'litellm.RateLimitError: BedrockException - {"message":"Too many requests, please wait before trying again."}. Received Model Group=fast\n' +
      'Available Model Group Fallbacks=None',
    type: 'throttling_error',
    param: null,
    code: '429'
  },
  code: '429',
  param: null,
  type: 'throttling_error',
  lc_error_code: 'MODEL_RATE_LIMIT',
  rateLimitType: 'capacity',
  rateLimitReason: 'headerless_429'
}

Node.js v22.23.3
jorge@Jorge:~/dev/ai-engineer-course/practices$
```

## Rate-limit handling

The evaluation sends requests sequentially and spaces their start times by at least
one second across both models. Transient HTTP 429 responses are retried up to five
total attempts, with exponential backoff and jitter. A `Retry-After` header is
honored up to 60 seconds; longer waits stop the run with an explicit error.
Insufficient quota and non-429 errors are not retried. Retry warnings are written
to stderr. A case that exhausts retries on a retryable 429 is excluded from
accuracy and recorded in a separate failures report; the evaluation continues.
The retries report includes counts for both successful and failed cases that
needed retries.

Accuracy uses only cases that received a response, including invalid responses
as incorrect. A repetition with no responses has `N/A` metrics and is excluded
from min/mean/max; if no repetition has responses, the summary is `N/A` too.
Reports include evaluated and failed case counts, and valid repetition counts.

The reported call time includes pacing and retry waits. Persistent capacity errors
may require waiting longer, reducing the request rate, or checking provider quota.
LangChain's internal retries are disabled for the configured models so each
attempt passes through the same scheduler.
