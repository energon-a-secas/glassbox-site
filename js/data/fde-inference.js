// ── FDE track: what to measure at inference ──────────────────
// The Metrics lab's middle: what a single model call reports, the families
// of numbers an engagement tracks from those reports, and what one task
// costs once its calls are added up. Researched 16 Dec 2026 against the
// Claude docs (latency, rate limits, errors, stop reasons, pricing,
// thinking), Anthropic's evals article, the OpenTelemetry GenAI metric
// conventions and Braintrust's monitoring docs. `src` keys resolve in
// FDE_SOURCES (data/fde.js); `ours: true` renders the "Our reading" badge.
//
// The refund agent is the site's own example (order 4471, $79), the same
// one the Evals lab grades. Its call-by-call numbers are HAND-AUTHORED and
// the page says so; the prices are the published list prices.
//
// Escaping: no raw field. Everything renders through escHtml.

// ── 1. The families ──────────────────────────────────────────
// One card per family. `measure` is what to record, `watch` the trap or
// alert, `std` the standard name where one exists (OTel GenAI metrics are
// Development status, so names can still move), `bt` what Braintrust's
// monitor charts for it, `see` where the rest of the site already teaches
// the underlying mechanism (LABS ids). `see` is the crosscheck, rendered.
export const INF_FAMILIES = [
  {
    id: 'latency', name: 'Latency',
    measure: ['Time to first token (TTFT)', 'Output tokens per second', 'Time to last token', 'Wall time per task, across every call in the loop'],
    how: 'Timed by your client around the call; the API response does not carry it. TTFT is what a user waiting on a stream feels; time to last token is what a pipeline waits on.',
    watch: 'Report p50 and p95, not the mean: one slow tool call hides in an average. Tune latency only after quality: the docs say to engineer a prompt that works first, because cutting latency early hides what top performance looks like.',
    std: 'gen_ai.server.time_to_first_token · gen_ai.server.time_per_output_token · gen_ai.client.operation.duration',
    bt: 'Latency: total duration and TTFT',
    src: ['latency', 'evals', 'otel'], oursOn: 'p50 / p95 over the mean',
  },
  {
    id: 'tokens', name: 'Tokens',
    measure: ['Input, cache-write, cache-read and output tokens per call', 'The same four summed per task', 'Thinking share of output'],
    how: 'From the response’s usage block. Total input is input_tokens + cache_creation_input_tokens + cache_read_input_tokens: input_tokens alone is only what came after the last cache breakpoint.',
    watch: 'A dashboard that charts input_tokens alone undercounts any cached prompt by an order of magnitude. Thinking is billed as output and counts toward max_tokens, even when the thinking text is not returned.',
    std: 'gen_ai.usage.input_tokens · gen_ai.usage.cache_read.input_tokens · gen_ai.usage.cache_creation.input_tokens · gen_ai.usage.output_tokens',
    bt: 'Token count: prompt, completion, total',
    src: ['ratelimits', 'thinking', 'otel'], see: [{ lab: 'foundations', label: 'Foundations: what a token is' }, { lab: 'context', label: 'Context: what ships in the next request' }],
  },
  {
    id: 'cost', name: 'Cost',
    measure: ['Cost per task (the whole loop), not per call', 'Cost per accepted answer, once retries and rejects are counted', 'Spend by model and by prompt version'],
    how: 'Each usage field times its own price: cache writes at 1.25× base input (2× for the one-hour cache), cache reads at 0.1× on most models (0.05× on Opus 5.5 and Sonnet 5.5). The Batch API halves input and output; US-only inference_geo adds 1.1×; web search adds $10 per 1,000 searches.',
    watch: 'A model with no price in your table has an unknown cost, not a zero one: a dashboard that sums it as $0 under-reports exactly the traffic nobody looked at.',
    bt: 'Cost: estimated spend, total LLM cost (scorer calls kept apart)',
    src: ['pricing', 'btmonitor'], oursOn: 'cost per accepted answer, and unknown is not zero',
    see: [{ lab: 'patterns', label: 'Playbook: blocking vs batch' }],
  },
  {
    id: 'cache', name: 'Cache',
    measure: ['Cache hit rate: cache-read tokens over total input', 'Writes that are never read back'],
    how: 'From the same usage block. The Console’s Usage page charts the cache rate for input tokens per model.',
    watch: 'A five-minute write pays for itself after one read and a one-hour write after two. A prefix that changes by one token near the top (a timestamp in the system prompt) writes every call and reads none.',
    src: ['pricing', 'ratelimits'],
    see: [{ lab: 'vocab', label: 'Lexicon: prompt caching' }],
  },
  {
    id: 'capacity', name: 'Capacity',
    measure: ['Requests, input tokens and output tokens per minute against the limit', 'Headroom left, per model'],
    how: 'The anthropic-ratelimit-* response headers report the limit, what remains and when it refills (token bucket, continuously replenished).',
    watch: 'Only uncached input counts toward the input-token limit: cache reads do not, so an 80% hit rate turns a 2M ITPM limit into roughly 10M input tokens a minute. max_tokens does not count toward the output limit; only tokens actually generated do.',
    src: ['ratelimits'],
  },
  {
    id: 'errors', name: 'Errors and retries',
    measure: ['Error rate by status: 429, 500, 504, 529', 'Retries per call, and calls that failed after every retry', 'request-id logged on every call'],
    how: '429 rate_limit_error, 500 api_error, 504 timeout_error, 529 overloaded_error. The SDK retries twice by default, honouring retry-after and x-should-retry.',
    watch: 'Not every 429 is a rate limit: error_code ramp_limit_exceeded means traffic grew too fast, and a spend-cap 429 has no retry-after and keeps failing until access resumes. An error mid-stream arrives after a 200 and the SDK does not retry it, so a status-code chart misses it.',
    bt: 'Filter logs by error; alert on error rate',
    src: ['apierrors', 'ratelimits', 'btmonitor'],
  },
  {
    id: 'stops', name: 'Stop reasons',
    measure: ['Share of each stop_reason per task type', 'Truncation rate: max_tokens and model_context_window_exceeded', 'Refusal rate, and how often a fallback ran'],
    how: 'From stop_reason on every response. end_turn and tool_use are the loop working; the rest are outcomes to count.',
    watch: 'A truncated reply can still pass a lenient grader. refusal means read stop_details and retry on a fallback model; a request refused before any output is not billed. pause_turn means a server-tool loop hit its limit and wants the content sent back.',
    std: 'gen_ai.response.finish_reasons (span attribute)',
    src: ['stops', 'releases'],
    see: [{ lab: 'loop', label: 'Agent Loop: stop_reason drives the loop' }],
  },
  {
    id: 'agent', name: 'Agent shape',
    measure: ['Turns per task', 'Tool calls per task, and tool errors', 'Total tokens per task'],
    how: 'Counted from the transcript. Anthropic’s eval task format tracks n_turns, n_toolcalls and n_total_tokens next to the latency trio.',
    watch: 'A rise in turns at a flat pass rate is a regression in cost and latency the pass rate cannot see: an agent that loops twice as long to reach the same answer.',
    std: 'gen_ai.invoke_agent.inference_calls · gen_ai.invoke_agent.tool_calls · gen_ai.invoke_agent.duration',
    bt: 'Tools: call frequency and success rate',
    src: ['evals', 'otel', 'btmonitor'], oursOn: 'turns rising at a flat pass rate',
    see: [{ lab: 'fde-evals', label: 'Evals: transcripts and pass^k' }],
  },
  {
    id: 'quality', name: 'Quality on live traffic',
    measure: ['Online scores on sampled production calls', 'User feedback', 'Drift against the golden set', 'A/B results once traffic allows'],
    how: 'The same graders as offline, run on a sample of live calls, plus what users report. Production monitoring is what detects distribution drift and failures the eval set never had.',
    watch: 'Alerts need a threshold and a window, for example error rate above 5% for 10 minutes or a score under 0.8. No single layer catches everything: offline evals, monitoring, feedback and transcript review each cover what the others miss.',
    bt: 'Scores from online scoring; threshold alerts by email, Slack or webhook',
    src: ['evals', 'btmonitor', 'ideas'],
    see: [{ lab: 'fde-method', label: 'Method: shadow mode and live (steps 10–13)' }, { lab: 'rollout', label: 'Rollout: Claude Code’s own telemetry' }],
  },
];

// Rules that hold across the families. Ours: assembled from the sources
// above, not stated as a list by any of them.
export const INF_RULES = [
  { text: 'Measure the task, not the call. An agent’s cost and latency are the sum of its loop; a cheap call repeated eight times is an expensive task.', ours: true, src: 'evals' },
  { text: 'Tag every number with the model, the prompt version and the task type, or a change in any of them reads as drift.', ours: true, src: 'ideas' },
  { text: 'Percentiles over means for anything a person waits on.', ours: true, src: 'latency' },
  { text: 'Unknown is not zero: a missing price, an unmeasured latency or a skipped grader is reported as missing.', ours: true, src: 'pricing' },
  { text: 'Quality first, then latency and cost, and re-run the evals after every latency or cost change.', src: 'latency' },
];

// ── 2. One call, opened up ───────────────────────────────────
// The refund agent's last call (call 4 of INF_TASK): Sonnet 5.5, streamed,
// one cache breakpoint after the tools and system prompt. HAND-AUTHORED.
// `part`: timing (measured by your client), header, body.
export const INF_CALL = [
  { id: 'sent', part: 'timing', key: 'request sent', value: '0.00 s', metric: 'Start of the clock', how: 'Stamp it just before the request leaves your process, not when the prompt was built.', src: 'latency' },
  { id: 'first', part: 'timing', key: 'first token', value: '0.66 s', metric: 'Time to first token', how: 'What a user staring at a stream feels. Caching the prefix and a smaller prompt both move it.', src: 'latency' },
  { id: 'last', part: 'timing', key: 'last token', value: '2.31 s', metric: 'Time to last token, and output speed', how: '236 output tokens over the 1.65 s between first and last token is about 143 tokens a second. Fast mode, where offered, raises output speed up to 2.5× at a premium price.', src: 'pricing' },
  { id: 'reqid', part: 'header', key: 'request-id', value: '"req_01Example4471"', metric: 'The join key', how: 'Store it on your trace span. It is the one value that ties your log line to Anthropic’s, and the first thing support asks for.', src: 'apierrors' },
  { id: 'itpm', part: 'header', key: 'anthropic-ratelimit-input-tokens-remaining', value: '"1994000"', metric: 'Input headroom', how: 'Input tokens left before a 429, rounded to the nearest thousand. Chart it at peak hour, not on average.', src: 'ratelimits' },
  { id: 'otpm', part: 'header', key: 'anthropic-ratelimit-output-tokens-remaining', value: '"399000"', metric: 'Output headroom', how: 'Output tokens left before a 429. Counted as tokens are generated, so a generous max_tokens costs no headroom.', src: 'ratelimits' },
  { id: 'model', part: 'body', key: 'model', value: '"claude-sonnet-5-5"', metric: 'The price key', how: 'Every cost, latency and quality number is grouped by it. A model upgrade without this tag looks like drift.', src: 'pricing' },
  { id: 'stop', part: 'body', key: 'stop_reason', value: '"end_turn"', metric: 'Stop-reason mix', how: 'This call finished on its own. Count the ones that did not: max_tokens, model_context_window_exceeded, refusal.', src: 'stops' },
  { id: 'in', part: 'body', key: 'usage.input_tokens', value: '1180', metric: 'Uncached input', how: 'Only the tokens after the last cache breakpoint: the conversation so far. Not the whole prompt.', src: 'ratelimits' },
  { id: 'cw', part: 'body', key: 'usage.cache_creation_input_tokens', value: '0', metric: 'Cache writes', how: 'Zero here because call 1 wrote the prefix. Billed at 1.25× base input for the five-minute cache.', src: 'pricing' },
  { id: 'cr', part: 'body', key: 'usage.cache_read_input_tokens', value: '9860', metric: 'Cache reads and hit rate', how: '9,860 of 11,040 input tokens came from the cache: an 89% hit rate on this call, billed at 0.05× on Sonnet 5.5, and not counted toward the input-token rate limit.', src: 'ratelimits' },
  { id: 'out', part: 'body', key: 'usage.output_tokens', value: '236', metric: 'Output, thinking included', how: 'Includes any thinking, billed as output even when the thinking text is not returned to you.', src: 'thinking' },
];

// ── 3. What one task costs ───────────────────────────────────
// The refund agent's four calls for one ticket. HAND-AUTHORED, realistic
// shapes: a 9,860-token prefix (system prompt + tool definitions) cached
// after call 1, a conversation that grows by each tool result.
//   in  input_tokens (after the breakpoint)   cw  cache_creation_input_tokens
//   cr  cache_read_input_tokens               out output_tokens
export const INF_TASK = {
  ask: 'Order 4471 arrived broken. I want my $79 back.',
  calls: [
    { n: 1, does: 'Reads the ticket, calls lookup_order', stop: 'tool_use', in: 140, cw: 9860, cr: 0, out: 96 },
    { n: 2, does: 'Reads the order, calls check_refund_policy', stop: 'tool_use', in: 610, cw: 0, cr: 9860, out: 88 },
    { n: 3, does: 'Policy allows it, calls issue_refund for $79', stop: 'tool_use', in: 940, cw: 0, cr: 9860, out: 134 },
    { n: 4, does: 'Confirms the refund to the customer', stop: 'end_turn', in: 1180, cw: 0, cr: 9860, out: 236 },
  ],
};

// USD per million tokens, from the pricing page as read on 16 Dec 2026.
// w5m: five-minute cache write. read: cache hit. Haiku 5.5's figures are
// its prompts-up-to-100k prices; every call here is well under that.
export const INF_PRICES = {
  'claude-opus-5-5': { label: 'Opus 5.5', in: 4, w5m: 5, read: 0.20, out: 20 },
  'claude-sonnet-5-5': { label: 'Sonnet 5.5', in: 2, w5m: 2.5, read: 0.10, out: 10 },
  'claude-haiku-5-5': { label: 'Haiku 5.5', in: 0.10, w5m: 0.125, read: 0.01, out: 0.50 },
};

export const INF_MODIFIERS = {
  batch: 0.5, // Batch API: half price on input and output, stacks with caching
  usGeo: 1.1, // inference_geo: "us" on Claude 4.6 and later
};

// What the calculator's toggles teach, shown under the numbers.
export const INF_TASK_NOTES = {
  nocache: 'Without caching every call re-sends the 9,860-token prefix at full price, and all of it counts toward the input-token rate limit.',
  batch: 'A customer is waiting on this reply, so the Batch API does not fit this agent: its window is up to 24 hours. The discount is real for overnight work.',
  geo: 'US-only inference multiplies every token category, cache reads included.',
};
