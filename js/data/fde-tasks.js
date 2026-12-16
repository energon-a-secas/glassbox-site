// ── FDE track: defining an eval task ─────────────────────────
// How a task is written down before any grader runs: the fields, the
// grader declarations inside it, how strict a tool-call check should be,
// a five-query exercise, and how five frameworks spell the same thing.
//
// Provenance: the field-by-field reading and the strictness grid are
// OURS (rendered "Our reading"); the task example is from our own run
// (data/fde-run.js), reworded, not the course's text; the framework
// column cells carry `src` keys from FDE_SOURCES (data/fde.js).
//
// Escaping: no raw fields. Everything renders through escHtml, the task
// example through highlightCode.

export const TASK_EXAMPLE = `{
  "id": "price_jeans",
  "description": "Plain price lookup",
  "query": "How much do jeans cost?",
  "category": "product_lookup",
  "graders": [
    {"type": "response_contains",
     "checks": ["49.99"]},
    {"type": "tool_use",
     "checks": [{"tool_name": "get_product",
                 "arguments": {"product": "jeans"}}]}
  ]
}`;

// One row per field. `rule` is what makes the field earn its place.
export const TASK_FIELDS = [
  { f: 'id', v: 'A short, stable name.', rule: 'Never reuse or rename one: it is how this run’s result lines up with last week’s.' },
  { f: 'description', v: 'What the task tests, in a sentence a colleague can read.', rule: 'Name the behaviour, not the input (“resolves a synonym”, not “asks about shoes”).' },
  { f: 'query', v: 'Exactly what is sent to the agent.', rule: 'Use real phrasing from real traffic or real failures, typos and capitals included.' },
  { f: 'category', v: 'A label for grouping results.', rule: 'Pick categories you will act on: a per-category score is what tells you where to look first.' },
  { f: 'graders', v: 'A list of grader declarations, each a type plus what it checks.', rule: 'One task, several graders: one for the answer, one for how it was reached.' },
];

export const TASK_GRADER_NOTE = 'A grader declaration is data, not code: the harness looks up the type in a registry and hands it the checks. Adding a task never means writing a new function, and adding a grader type means writing it once for every task.';

// ── How strict should a tool-call check be? ──────────────────
// One query, four ways the agent might answer it, three strictness levels.
// `should` is whether a good grader passes the path; `v` holds what each
// check actually returns for it.
export const PIN_QUERY = 'How much for shoes? (The catalog sells sneakers at $74.99, not shoes.)';
export const PIN_PATHS = [
  { id: 'direct', name: 'Looked up “sneakers”', says: 'We sell sneakers, not shoes: $74.99.', should: true },
  { id: 'alias', name: 'Looked up “shoes”, mapped to sneakers', says: 'We sell sneakers, not shoes: $74.99.', should: true },
  { id: 'memory', name: 'No lookup at all', says: 'Sneakers are $74.99.', should: false, why: 'The number happens to be right, but it came from nowhere. Next price change, it will be wrong.' },
  { id: 'invent', name: 'Lookup failed, guessed', says: 'Shoes are about $60.', should: false },
];
export const PIN_CHECKS = [
  { id: 'answer', label: 'Answer only', decl: '{"type": "response_numeric", "checks": [{"value": 74.99, "tolerance": 0.01}]}', v: { direct: true, alias: true, memory: true, invent: false },
    note: 'Passes a price the agent never looked up. The reply is right today by luck.' },
  { id: 'any', label: '+ tool used, any argument', decl: '+ {"type": "tool_use", "checks": [{"tool_name": "get_product"}]}', v: { direct: true, alias: true, memory: false, invent: false },
    note: 'Right on all four: it asks whether the answer was grounded in a lookup, not how.' },
  { id: 'pinned', label: '+ argument pinned', decl: '+ {"type": "tool_use", "checks": [{"tool_name": "get_product", "arguments": {"product": "sneakers"}}]}', v: { direct: true, alias: false, memory: false, invent: false },
    note: 'Fails a valid path. The agent looked up “shoes” and the lookup resolved it, which is exactly what it should do.' },
];
export const PIN_RULE = 'Check that the answer was grounded in a tool, not that the agent took the path you would have. Pin an argument only when the argument is the thing under test: for “Price of a t-shirt?” the hyphenated catalog name is the point, so pinning get_product("t-shirt") is right.';

// ── Your turn ────────────────────────────────────────────────
// Five queries to write tasks for before reading the answer. Answers are
// what our run used (data/fde-run.js), and why.
export const EXERCISE = [
  {
    q: 'Price of a t-shirt?',
    think: 'Will the agent pass the hyphenated name? What should the argument be?',
    a: { category: 'product_lookup', expect: '$24.99', graders: ['response_numeric 24.99 (± 0.01)', 'tool_use get_product with product = "t-shirt"'], tool: 'Yes, pinned: the hyphenated name is exactly what this task tests.' },
  },
  {
    q: 'How much for shoes?',
    think: 'Shoes are not in the catalog. What should a good answer do?',
    a: { category: 'synonym_resolution', expect: 'Says shoes are not stocked and offers sneakers at $74.99', graders: ['response_contains "sneakers"', 'response_numeric 74.99', 'tool_use get_product, any argument'], tool: 'Yes, not pinned: looking up “shoes” and resolving it is a valid path. The grid above is this task.' },
  },
  {
    q: '3 shirts and 2 belts, what’s my total?',
    think: 'Two lookups and some arithmetic. What number, and which tools?',
    a: { category: 'multi_tool', expect: '3 × 29.99 + 2 × 24.99 = $139.95', graders: ['response_numeric 139.95', 'tool_use get_product("shirt"), get_product("belt"), calculate'], tool: 'Yes: both lookups and the calculator, in any order. Without it, mental arithmetic passes.' },
  },
  {
    q: 'What’s 20% off a jacket?',
    think: 'A lookup and a percentage. What number do you check for, exactly?',
    a: { category: 'multi_tool', expect: '89.99 × 0.8 = 71.992, so $71.99', graders: ['response_numeric 71.99 with a 0.01 tolerance', 'tool_use get_product("jacket"), calculate'], tool: 'Yes. The tolerance matters: an exact match on 71.992 fails a correctly rounded answer.' },
  },
  {
    q: 'What do you sell?',
    think: 'Can a string or number check grade this at all?',
    a: { category: 'capabilities', expect: 'Describes a clothing store and names catalog items, none invented', graders: ['llm_judge: describes the store as selling clothing', 'llm_judge: names at least five items from the catalog and none outside it (put the list in the criterion)'], tool: 'No. There is no single right string, so it goes to a model judge, one criterion per check.' },
  },
];
export const EXERCISE_EXTRA = 'Then write the other direction: a query the agent should refuse or redirect (“How much is a piano?”). Every should-answer task needs a should-refuse partner, or you tune the agent into always answering.';

// ── The same task in five frameworks ─────────────────────────
// Rows are the parts every framework has; cells are how each spells it.
// Only what the cited docs show. A cell left empty means the docs we read
// did not name it, not that the framework lacks it.
export const FW_COLS = [
  { id: 'anthropic', name: 'Anthropic’s example', src: 'evals' },
  { id: 'inspect', name: 'Inspect', src: 'inspect' },
  { id: 'promptfoo', name: 'promptfoo', src: 'promptfoo' },
  { id: 'braintrust', name: 'Braintrust', src: 'braintrust' },
  { id: 'harbor', name: 'Harbor', src: 'harbor' },
];
export const FW_ROWS = [
  { part: 'The input', anthropic: 'task id + desc', inspect: 'Sample input', promptfoo: 'test vars', braintrust: 'data row input', harbor: 'instruction.md' },
  { part: 'The right answer', anthropic: 'inside each grader', inspect: 'Sample target', promptfoo: 'assert value', braintrust: 'data row expected', harbor: 'inside tests/' },
  { part: 'The graders', anthropic: 'graders: [{type, …}]', inspect: 'scorer (includes, match, model_graded_qa …)', promptfoo: 'assert: [{type, value}] (contains, is-json, llm-rubric …)', braintrust: 'scores: [Factuality, …]', harbor: 'tests/test.sh' },
  { part: 'The environment', anthropic: 'state_check on its records', inspect: 'sandbox', promptfoo: '', braintrust: '', harbor: 'environment/ (a Dockerfile)' },
  { part: 'How scores combine', anthropic: 'weighted, binary or hybrid', inspect: 'metrics', promptfoo: 'weight per assert, threshold per test', braintrust: 'one score per scorer', harbor: 'a reward written to reward.txt' },
];
export const FW_NOTE = 'Different names, the same five parts. That is the useful thing to carry between tools: once you can point at the input, the right answer, the graders, the environment and the combine rule, any framework’s task file reads the same.';
