// ── FDE track: expectations and metrics ──────────────────────
// Success criteria (Claude docs), the metric stages of the FDE method,
// and a model-comparison recipe plus one hand-authored comparison to run
// it on. `src` keys resolve in FDE_SOURCES (data/fde.js).
// Escaping: no raw fields. Everything renders through escHtml.

// ── 5. Success criteria (Claude docs) ─────────────────────────
export const SUCCESS_SMAR = [
  { k: 'Specific', v: 'Not "good performance": "accurate sentiment classification".' },
  { k: 'Measurable', v: 'Quantitative metrics, or qualitative scales applied consistently alongside them.' },
  { k: 'Achievable', v: 'Grounded in benchmarks, prior experiments or expert knowledge; not beyond frontier models.' },
  { k: 'Relevant', v: 'Citation accuracy matters for a medical app, much less for a casual chatbot.' },
];

export const SUCCESS_CRITERIA = [
  { k: 'Task fidelity', how: 'Exact match against labelled answers' },
  { k: 'Consistency', how: 'Similarity between answers to paraphrased questions' },
  { k: 'Relevance and coherence', how: 'ROUGE-L against reference summaries' },
  { k: 'Tone and style', how: 'LLM-graded 1–5 scale' },
  { k: 'Privacy preservation', how: 'LLM-graded yes/no check for sensitive data' },
  { k: 'Context utilization', how: 'LLM-graded ordinal scale' },
  { k: 'Latency', how: 'Measured per request' },
  { k: 'Price', how: 'Cost per case' },
];

// ── 6. Comparing two models ──────────────────────────────────
// A recipe, assembled from the sources above. Each step cites where its
// substance comes from; the ordering into one procedure is ours.
export const MODEL_COMPARE = [
  { text: 'Lock the golden set version and the graders before either model runs. Same set, same graders, or the comparison is meaningless.', src: 'ideas' },
  { text: 'Keep the agent harness fixed and change only the model: an agent eval scores harness and model together, so changing both hides which one moved.', src: 'evals' },
  { text: 'Run several trials per case for each model, and report pass^k for anything customer-facing, not only pass@1.', src: 'evals' },
  { text: 'Diff per case, not only the aggregate: a flat average can hide one model fixing ten cases and breaking ten others, including a critical error.', src: 'ideas', ours: true },
  { text: 'Check the critical-error list separately from accuracy. One critical error can veto a model that wins on average.', src: 'ideas' },
  { text: 'Read the transcripts of every case that flipped, to tell a real regression from a grader that rejects a new but valid answer.', src: 'evals' },
  { text: 'Put cost per case and latency next to quality. A new model is adopted when it clears the acceptance criteria, not when it scores higher.', src: 'ideas', ours: true },
  { text: 'Treat a model upgrade as a change like any other: it runs the regression suite before it ships.', src: 'ideas' },
];

// ── Where each number comes from ─────────────────────────────
// The four stages the method measures at, left to right. Every metric is
// named by the source at that stage.
export const METRIC_STAGES = [
  { id: 'baseline', label: 'Baseline', when: 'Step 2', who: 'The current process', metrics: ['Volume', 'Cycle time', 'Error rate', 'Quality measure'], src: 'ideas' },
  { id: 'offline', label: 'Offline evals', when: 'Steps 7–8', who: 'Agent on the golden set', metrics: ['Accuracy by risk tier', 'Critical errors', 'Regression pass rate'], src: 'ideas' },
  { id: 'shadow', label: 'Shadow mode', when: 'Step 10', who: 'Agent on live cases, not acting', metrics: ['Same rubric as the humans', 'Cost per case', 'Latency'], src: 'ideas' },
  { id: 'live', label: 'Live', when: 'Steps 12–13', who: 'Agent in production', metrics: ['Sampled QA', 'Drift alerts', 'Cost alerts', 'Leading + lagging business metrics'], src: 'ideas' },
];

// ── A comparison to run the recipe on ────────────────────────
// HAND-AUTHORED, NOT MEASURED. Twelve invoice-extraction cases scored for a
// current model (A) and a candidate (B) in the same harness. Built so the
// aggregate favours B while the per-case view finds a critical regression:
// the whole point of MODEL_COMPARE step 4. The lab labels it a simulation.
export const COMPARE_SETUP = {
  task: 'Extract payee, amount, due date and PO number from a supplier invoice and decide: pay, hold, or escalate.',
  critical: 'Paying an invoice that should have been held (duplicate, mismatched PO, or amount over the approval limit).',
  models: { a: 'Model A (in production)', b: 'Model B (candidate)' },
};

// a / b: 1 pass, 0 fail. crit: a failure on this case is a critical error.
// cost in cents per case, ms latency. Values are illustrative.
export const COMPARE_CASES = [
  { id: 'C01', what: 'Clean invoice, PO matches', a: 1, b: 1 },
  { id: 'C02', what: 'Scanned, rotated 90°', a: 0, b: 1 },
  { id: 'C03', what: 'Two currencies on the page', a: 0, b: 1 },
  { id: 'C04', what: 'Duplicate of last month’s invoice', a: 1, b: 0, crit: true },
  { id: 'C05', what: 'Due date written as "net 30"', a: 0, b: 1 },
  { id: 'C06', what: 'Amount over the approval limit', a: 1, b: 1, crit: true },
  { id: 'C07', what: 'Handwritten correction to the total', a: 0, b: 1 },
  { id: 'C08', what: 'PO number missing', a: 1, b: 1 },
  { id: 'C09', what: 'Line items do not sum to the total', a: 1, b: 0 },
  { id: 'C10', what: 'Supplier name differs from vendor master', a: 0, b: 1 },
  { id: 'C11', what: 'PO matches a closed order', a: 1, b: 1, crit: true },
  { id: 'C12', what: 'Multi-page, total on page 3', a: 1, b: 1 },
];

export const COMPARE_OPS = {
  a: { cost: 1.8, ms: 4200 },
  b: { cost: 2.6, ms: 5100 },
};

// The acceptance criteria this comparison is read against, in the shape
// step 5 asks for: an accuracy target, a critical-error ceiling, and the
// operating limits shadow mode measures. Illustrative values.
export const COMPARE_TARGETS = { accuracy: 0.8, critical: 0, cost: 3.0, ms: 6000 };
