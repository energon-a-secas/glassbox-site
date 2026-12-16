// ── FDE Metrics: diagnosing a correct but wasteful v0 ────────
// One pipeline that passes its evals and still wastes money and time on
// every call, its six sins, and the fix for each, with a cost and latency
// meter that moves as fixes are switched on. The site's own invoice
// example (the same task as the model comparison), not a course's.
//
// HAND-AUTHORED: token counts, the routine/flagged split and every timing
// figure are illustrative, and the lab labels them so. The prices are the
// published list prices (INF_PRICES, read 16 Dec 2026), and the rules each
// fix rests on carry their `src` (FDE_SOURCES keys).
//
// Escaping: no raw field. Everything renders through escHtml.

export const TUNE_SETUP = {
  task: 'An accounts-payable clerk opens a supplier invoice; the pipeline extracts payee, amount, due date and PO number and recommends pay, hold or escalate. The same code is then pointed at the backlog.',
  backlog: 180000,
  routineShare: 0.85, // invoices a cheaper model handles (clean PO match, known vendor)
  correct: 'v0 passes its evals. Nothing looks broken in the demo, which is why it ships, and why the waste is then paid on every one of 180,000 invoices.',
};

// Tokens per invoice. policy: the static approval rules and vendor list,
// identical on every call. invoice: the document. brief: the first call's
// output, which v0 feeds into the second call. out: the decision call's
// output, verbose (reasoning then JSON) or terse (JSON only).
export const TUNE_TOKENS = { policy: 6000, invoice: 1800, instr: 100, brief: 700, outVerbose: 900, outTerse: 150 };

// Illustrative timing per model: time to first token (s) and output speed
// (tokens/s). Not benchmarks. The docs say only that Haiku is the fastest
// tier and that caching cuts latency; the shape matters here, not the digits.
export const TUNE_SPEED = {
  'claude-opus-5-5': { ttft: 1.4, tps: 55 },
  'claude-haiku-5-5': { ttft: 0.5, tps: 160 },
};
export const TUNE_CACHE_TTFT = 0.7; // illustrative: a cached prefix starts faster
export const TUNE_BATCH_HIT = 0.6;   // illustrative cache hit rate inside a batch (docs: 30–98%)

// The six sins, in the order to fix them. `kind`: 'delete' removes a call
// before anything else is tuned; 'lever' makes the surviving call cheaper
// or faster. `moves` names the meters the fix changes.
export const TUNE_SINS = [
  {
    id: 'roundtrip', kind: 'delete', name: 'Two serial calls where one would do',
    v0: 'A “brief me on this invoice” call runs first, and its summary is pasted into the decision call.',
    cost: 'The wait doubles, and the brief is billed twice: once as the first call’s output, again as the second call’s input. The second call already has the invoice.',
    fix: 'Delete the first call. One call reads the invoice and decides.',
    moves: ['cost', 'wait', 'backlog'], src: null, ours: true,
  },
  {
    id: 'model', kind: 'lever', name: 'The largest model for every invoice',
    v0: 'Opus 5.5 reads every invoice, including the clean ones with a matching PO from a known vendor.',
    cost: 'Most invoices are routine and a cheaper, faster tier reads them as well. Haiku 5.5 lists at $0.10 / $0.50 per million tokens against Opus 5.5’s $4 / $20.',
    fix: 'Route the routine 85% to Haiku 5.5 and keep Opus 5.5 for the flagged rest, after the eval shows Haiku holds accuracy on the routine slice. The 85% is an assumption here; Triage, below, is how you measure it.',
    moves: ['cost', 'wait', 'backlog'], src: 'pricing',
  },
  {
    id: 'cache', kind: 'lever', name: 'The static policy re-billed in full on every call',
    v0: 'The 6,000-token approval policy sits at the top of every prompt with no cache_control. It never changes.',
    cost: 'Each call pays full input price for it, and all of it counts toward the input-token rate limit.',
    fix: 'Cache the policy prefix. Reads cost 0.05× base input on Opus 5.5 (0.1× on Haiku 5.5), do not count toward ITPM, and start faster.',
    moves: ['cost', 'wait', 'backlog'], src: 'pricing',
  },
  {
    id: 'verbose', kind: 'lever', name: 'Verbose free text before the JSON',
    v0: 'The prompt asks for “your reasoning step by step, in detail, then the JSON”: 900 output tokens per invoice.',
    cost: 'Output tokens cost 5× input on all three models, and every one of them is generated in sequence, so it is wall-clock time too.',
    fix: 'Ask for the JSON only (about 150 tokens). Keep a short reason field if the clerk needs one.',
    moves: ['cost', 'wait', 'backlog'], src: 'latency',
  },
  {
    id: 'stream', kind: 'lever', name: 'No streaming',
    v0: 'The clerk’s screen stays blank until the last token arrives.',
    cost: 'Costs nothing extra, which is why it is easy to skip. The clerk waits the full time to last token instead of the time to first token.',
    fix: 'Stream the response so the recommendation appears as it is written.',
    moves: ['wait'], src: 'latency',
  },
  {
    id: 'batch', kind: 'lever', name: 'The backlog run one invoice at a time',
    v0: 'The backlog loops over the same interactive code path: invoice after invoice, each waiting for the last.',
    cost: 'Wall clock is the per-invoice time multiplied by 180,000, and every token is at the interactive price.',
    fix: 'Send the backlog through the Message Batches API: every token at half price, most batches done within an hour and all within 24 hours. Caching still stacks, but in a batch its hits are best effort (the docs give 30% to 98%). The clerk’s screen stays synchronous.',
    moves: ['backlog'], src: 'batch',
  },
];
