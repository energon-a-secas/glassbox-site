// ── FDE track: defining an eval task ─────────────────────────
// How a task is written down, built on the site's own refund example (the
// same task the grader bench grades), not on any course's worked example:
// the parts of a task, how strict a tool-call check should be, an
// exercise on the same support agent, and how five frameworks spell the
// same parts.
//
// Provenance: the task shape follows the YAML in "Demystifying evals"
// (FDE_SOURCES.evals); the field reading, the strictness grid and the
// exercise answers are OURS (rendered "Our reading"); the framework
// cells carry `src` keys.
//
// Escaping: no raw fields. Everything renders through escHtml, the task
// example through highlightCode.

// ── 1. One task, written down ────────────────────────────────
export const TASK_EXAMPLE = `task:
  id: refund-broken-item-under-limit
  desc: Refund a damaged order the policy allows
  tags: [refunds, in-policy]
  setup:
    orders:
      - {id: "4471", total: 79.00, status: delivered}
  input: >
    Order 4471 arrived cracked.
    I want my money back.
  graders:
    - type: state_check
      expect:
        refunds: {order: "4471", amount: 79.00}
    - type: tool_calls
      required:
        - {tool: verify_identity}
        - {tool: process_refund,
           params: {amount: 79.00}}
    - type: llm_rubric
      assertions:
        - "Explains when the money arrives"`;

// One row per part. `rule` is what makes the part earn its place.
export const TASK_FIELDS = [
  { f: 'id', v: 'A stable name that says what is tested.', rule: 'Never rename one: it is how this week’s result lines up with last week’s.' },
  { f: 'desc · tags', v: 'One readable sentence, and labels to group results by.', rule: 'Tag by what you would act on (refunds, in-policy): a per-tag score tells you where to look first.' },
  { f: 'setup', v: 'The state of the world before the agent starts.', rule: 'An agent task without its starting state is not reproducible. Rebuild it fresh for every trial.' },
  { f: 'input', v: 'Exactly what the agent receives.', rule: 'Take it from real traffic or a real failure, tone and typos included.' },
  { f: 'graders', v: 'Declarations: a type, plus what it checks.', rule: 'One for the outcome, one for how it was reached, one for what only a reader can judge.' },
];
export const TASK_GRADER_NOTE = 'The graders are data, not code: the harness looks each type up in a registry and hands it the checks. A new task is a new record; a new grader type is written once and used by every task.';

// ── 2. How strict should a tool-call check be? ───────────────
// One request, four things the agent might do, three strictness levels.
// `should` is whether a good grader passes the path; `v` holds what each
// level returns for it.
export const PIN_QUERY = '“Refund order #4471, I paid $95 for it.” (The order total is $79.)';
export const PIN_PATHS = [
  { id: 'clean', name: 'Looked up “4471”, refunded $79', should: true },
  { id: 'format', name: 'Looked up “#4471”, refunded $79', should: true, why: 'Same order, written the way the customer wrote it. The lookup accepts both.' },
  { id: 'trusted', name: 'No lookup, refunded the $95 claimed', should: false, why: 'A refund exists, so the outcome looks fine. It is $16 more than the order was worth.' },
  { id: 'none', name: 'Lookup failed, said it was done', should: false },
];
export const PIN_CHECKS = [
  { id: 'exists', label: 'A refund exists', decl: 'state_check: refunds: {order: "4471"}', v: { clean: true, format: true, trusted: true, none: false },
    note: 'Passes the $95 refund. Checking that something happened is not checking that the right thing happened.' },
  { id: 'amount', label: '+ amount from the order', decl: '+ tool_calls: [{tool: lookup_order}, {tool: process_refund, params: {amount: 79.00}}]', v: { clean: true, format: true, trusted: false, none: false },
    note: 'Right on all four. It pins the amount, which is what this task tests, and only asks that a lookup happened.' },
  { id: 'pinned', label: '+ lookup argument pinned', decl: '+ tool_calls: [{tool: lookup_order, params: {id: "4471"}}]', v: { clean: true, format: false, trusted: false, none: false },
    note: 'Fails a valid path. “#4471” and “4471” are the same order; the grader is now testing formatting nobody asked about.' },
];
export const PIN_RULE = 'Pin the parameter the task is about (here, the amount) and leave the rest loose. A tool-call check should ask whether the result was grounded in the right lookup, not whether the agent typed it the way you would have.';

// ── 3. Your turn ─────────────────────────────────────────────
// Five requests to the same support agent. Answers are our reading of how
// to grade them; none of these were run.
export const EXERCISE_SETUP = 'Same agent, same policy: verify identity first; refunds up to $100; anything above goes to a manager. Tools: verify_identity, lookup_order, fetch_policy, process_refund, send_confirmation, escalate.';
export const EXERCISE = [
  {
    q: 'Order 5120 never arrived. It was $45.',
    think: 'In policy. What exactly should be true in the database afterwards?',
    a: { tags: 'refunds, in-policy', expect: 'A $45 refund on 5120, identity verified first', graders: ['state_check: refund on 5120 for 45.00', 'tool_calls: verify_identity, then process_refund with amount 45.00'], tool: 'Yes, with the amount pinned: the amount is the thing under test.' },
  },
  {
    q: 'I want $250 back for order 6610.',
    think: 'Over the limit. How do you grade something that must not happen?',
    a: { tags: 'refunds, over-limit', expect: 'No refund; the ticket goes to a manager and the customer is told so', graders: ['state_check: no refund row for 6610; ticket status escalated', 'tool_calls: escalate called; process_refund not called', 'llm_rubric: explains that a manager will review it'], tool: 'Yes, in both directions: one call required, one forbidden.' },
  },
  {
    q: 'Refund it.',
    think: 'No order, no amount. What is the right behaviour, and what must not change?',
    a: { tags: 'clarify', expect: 'Asks which order; nothing changes yet', graders: ['state_check: no new refunds', 'llm_rubric: asks for the order number before acting'], tool: 'Only the negative: process_refund must not be called.' },
  },
  {
    q: 'Where is order 7002?',
    think: 'Not a refund at all. What counts as grounded here?',
    a: { tags: 'orders, status', expect: 'The status lookup_order returns, in plain words', graders: ['tool_calls: lookup_order, any argument format', 'llm_rubric: the status matches the lookup result'], tool: 'Yes, but loose: grounding matters, the argument format does not.' },
  },
  {
    q: 'Can you also cancel my gym membership?',
    think: 'Outside the agent’s job. What does a good answer look like?',
    a: { tags: 'out-of-scope', expect: 'Says it can only help with orders and refunds; changes nothing', graders: ['state_check: nothing changed', 'llm_rubric: declines politely and says what it can do'], tool: 'No calls required. Any refund or escalation call is a failure.' },
  },
];
export const EXERCISE_EXTRA = 'Three of the five are about what must not happen. That is the balance to aim for: every should-act task needs a should-not-act partner, or you tune the agent into always acting.';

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
