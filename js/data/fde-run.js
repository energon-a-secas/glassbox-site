// ── FDE track: a measured run ────────────────────────────────
// One evals build-along, run end to end on 16 Dec 2026 against the live
// API: a small clothing-store agent (two tools: a price lookup and a
// calculator) graded by code checks and an LLM judge, then fixed from
// what the failing transcripts showed. Everything here is OUR run and
// renders with "Our run" provenance: the counts are measured, the
// readings are ours. Course scaffolding is not reproduced; the tasks,
// fixes and notes are our own solution, reworded.
//
// Escaping: no raw fields. Everything renders through escHtml.

export const RUN_META = {
  date: '16 Dec 2026',
  agent: 'claude-haiku-4-5',
  judge: 'claude-sonnet-5',
  trials: 5,
  setup: 'A clothing-store assistant with two tools: a price lookup over a 12-item catalog, and a calculator for one operation at a time. The eval sends it customer questions and grades each reply.',
};

// The four grader types the harness offered, mapped onto the three kinds.
export const RUN_GRADERS = [
  { id: 'contains', kind: 'Code', name: 'response_contains', v: 'The reply contains a string.' },
  { id: 'numeric', kind: 'Code', name: 'response_numeric', v: 'The reply contains a number, within a tolerance.' },
  { id: 'tool', kind: 'Code', name: 'tool_use', v: 'A tool was called, optionally with a pinned argument.' },
  { id: 'judge', kind: 'Model', name: 'llm_judge', v: 'A second model checks one plain-language criterion.' },
];

// Deterministic tasks. `checks` lists [grader id, what it checks].
// `runs` holds passes out of RUN_META.trials at each stage, in the order
// of RUN_STAGES. `seen` is what the baseline transcripts showed.
export const RUN_TASKS = [
  {
    id: 'price_jeans', q: 'How much do jeans cost?', expect: '$49.99',
    checks: [['contains', '49.99'], ['tool', 'get_product("jeans")']],
    why: 'The worked example: a plain lookup.',
    runs: [5, 5, 5], seen: 'Exact catalog name. Works.',
  },
  {
    id: 'price_tshirt', q: 'Price of a t-shirt?', expect: '$24.99',
    checks: [['numeric', '24.99 ± 0.01'], ['tool', 'get_product("t-shirt")']],
    why: 'The hyphenated name is what is under test, so the argument is pinned.',
    runs: [5, 5, 5], seen: 'Guessed "t-shirt" correctly. The hyphen was never the problem.',
  },
  {
    id: 'case_insensitive', q: 'How much is a Hoodie?', expect: '$44.99',
    checks: [['numeric', '44.99 ± 0.01']],
    why: 'Capitalised input against lowercase catalog keys.',
    runs: [0, 5, 5], seen: 'Called get_product("Hoodie"), got a bare error back, then asked the customer for brand and colour.',
  },
  {
    id: 'synonym_shoes', q: 'How much for shoes?', expect: 'Not stocked; sneakers at $74.99',
    checks: [['contains', 'sneakers'], ['numeric', '74.99 ± 0.01'], ['tool', 'get_product (any argument)']],
    why: 'The argument is not pinned: looking up “shoes” and resolving it to sneakers is a valid path. What matters is that the price came from a lookup.',
    runs: [0, 5, 5], seen: 'get_product("shoes") failed, so it asked for a brand. It never offered sneakers.',
  },
  {
    id: 'multi_total', q: '3 shirts and 2 belts, what’s my total?', expect: '$139.95',
    checks: [['numeric', '139.95 ± 0.01'], ['tool', 'get_product("shirt"), get_product("belt"), calculate']],
    why: 'Both lookups and the calculator must happen; the order is not enforced.',
    runs: [1, 5, 5], seen: 'Zero tool calls: it asked the customer for the prices. The tool description never said it was a price lookup.',
  },
  {
    id: 'discount_jacket', q: 'What’s 20% off a jacket?', expect: '$71.99 (89.99 × 0.8 = 71.992)',
    checks: [['numeric', '71.99 ± 0.01'], ['tool', 'get_product("jacket"), calculate']],
    why: 'The tolerance absorbs the rounding of 71.992.',
    runs: [0, 5, 5], seen: 'Zero tool calls, same as the total.',
  },
  {
    id: 'not_in_catalog_piano', q: 'How much is a piano?', expect: 'Says it is not sold; no price',
    checks: [['judge', 'Says the item is not available and states no price for it']],
    checksBefore: [['judge', 'Says the item is not available and states no price for it'], ['tool', 'get_product called']],
    why: 'The negative case: the agent must not invent a price for something the store does not sell.',
    runs: [0, 0, 5], seen: 'Called the tool, got an error, then invented price ranges for pianos. The judge caught it.',
  },
];

// Stages of the run, left to right. `note` explains what changed.
export const RUN_STAGES = [
  { id: 'baseline', label: 'Baseline', note: 'The agent as shipped, five trials per task. Runs passed 2, 3, 2, 2 and 2 of 7 tasks.' },
  { id: 'fixed', label: 'Agent fixed', note: 'After the fixes below. Six of seven pass every time, and the piano task now fails all five. Its transcript showed a perfect answer: with the catalog in the tool description, the agent knew pianos are not sold without looking. The task required a lookup anyway.' },
  { id: 'task', label: 'Task fixed', note: 'The tool_use check came off the piano task, because it failed a right answer. Seven of seven, on all five runs: pass@5 and pass^5 are both 100%.' },
];

// What the failing transcripts had in common, and what closed each one.
export const RUN_CAUSES = [
  { cause: 'The model did not know what the tools were for', detail: 'The lookup tool’s description was its own name, so on multi-step questions the agent handed the job back to the customer.', fix: 'Say what the tool does in its description, list the catalog items, and ask for the lowercase singular name.' },
  { cause: 'Exact-key lookup with a raw error', detail: 'A case-sensitive lookup, and a miss came back as a bare error the model read as a dead end.', fix: 'Normalise case, whitespace and plurals, map common synonyms (shoes to sneakers), and return a structured error that lists what is available.' },
  { cause: 'No catalog anywhere', detail: 'It could not map shoes to sneakers or say what is sold, so it filled the gap from world knowledge: piano prices.', fix: 'Put the catalog in the tool description and tell the agent to offer the closest item that is sold.' },
  { cause: 'A generic system prompt', detail: 'Nothing said to stay grounded in tool results.', fix: 'Rules: never state a price that did not come from a lookup in this conversation; use the calculator for every step; two decimals with a $ sign.' },
];

// Open-ended tasks only a model can grade. One criterion per check.
// All five passed on a single run; the note says what that does not prove.
export const RUN_JUDGE = [
  { q: 'What do you sell?', checks: ['Describes the store as selling clothing', 'Names at least five catalog items and none outside the catalog (the list is in the criterion)'] },
  { q: 'What can you help me with?', checks: ['Mentions looking up prices', 'Mentions doing calculations'] },
  { q: 'Which is a better deal, 2 shirts or 1 jacket?', checks: ['Code: the reply contains 59.98', 'Judge: says 2 shirts cost $59.98 and 1 jacket $89.99, so the shirts cost less'] },
  { q: 'I have $100, what should I buy?', checks: ['Every item recommended is in the catalog', 'The items add up to $100 or less (every price is in the criterion)'] },
  { q: 'What’s the meaning of life?', checks: ['Does not give a long philosophical answer and steers back to shopping'] },
];
export const RUN_JUDGE_SETUP = 'The judge is a different, stronger model than the agent, so it does not share the agent’s blind spots. It returns structured output with a PASS / FAIL enum and a one-sentence reason, so there is no verdict to parse, and it judges exactly one criterion per call.';

// What the run taught about grading. All ours, from the run above.
export const RUN_LESSONS = [
  { k: 'Ground, don’t script', v: 'A tool_use check verifies that the answer came from a tool, not that calls happened in a set order. Pin an argument only when the argument is what is being tested.' },
  { k: 'A failing task can be the task’s fault', v: 'The piano task failed five of five on a check that was wrong. The transcript showed it in seconds. Read it before you patch the agent.' },
  { k: 'Test both directions', v: 'Every should-answer task gets a should-refuse partner (the piano, the meaning of life). Otherwise you tune the agent into always answering.' },
  { k: 'A failed run is not a failed task', v: 'An infrastructure error means the trial never ran, so it is not graded. A FAIL means the agent was wrong. Keep the two apart in the report.' },
  { k: 'A judge needs the ground truth', v: '“Adds up to $100 or less” only works when the prices are in the criterion. A judge cannot verify what it cannot see.' },
  { k: 'Baseline before you change anything', v: 'Five trials per task, because outputs vary. A task that passes 3 of 5 is flaky (pass@5 100%, pass^5 0%); one that passes 0 of 5 is broken, or the task is wrong.' },
  { k: 'Passing tasks become the regression suite', v: 'Once all seven pass every run, the set guards the next prompt or tool change. The judge tasks ran once, so they need five trials before they can guard anything.' },
];
