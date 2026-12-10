// ── FDE track: evals and the harness ─────────────────────────
// The eval vocabulary, graders and rules from Anthropic's "Demystifying
// evals for AI agents" and the FDE team's method. `src` keys resolve in
// FDE_SOURCES (data/fde.js); `ours: true` marks our synthesis.
// Escaping: no raw fields. Everything renders through escHtml.

// ── 4. Eval vocabulary (Demystifying evals) ──────────────────
export const EVAL_TERMS = [
  { term: 'Task', def: 'A single test with defined inputs and success criteria.' },
  { term: 'Trial', def: 'One attempt at a task. Outputs vary, so you run several.' },
  { term: 'Grader', def: 'Logic that scores some aspect of performance. A task can have several, each with several assertions.' },
  { term: 'Transcript', def: 'The complete record of a trial: outputs, tool calls, reasoning, intermediate results. Also called a trace or trajectory.' },
  { term: 'Outcome', def: 'The final state of the environment: whether the reservation exists in the database, not whether the agent said it did.' },
  { term: 'Evaluation harness', def: 'The infrastructure that runs evals end to end: runs tasks, records steps, grades, aggregates.' },
  { term: 'Agent harness', def: 'The scaffold that lets a model act as an agent. Evaluating "an agent" evaluates harness and model together.' },
  { term: 'Suite', def: 'A collection of tasks measuring a capability or behaviour, usually sharing a broad goal.' },
];

export const GRADERS = [
  { kind: 'Code', examples: 'String match, unit tests, static analysis, outcome and tool-call checks', good: 'Fast, cheap, objective, reproducible, easy to debug', bad: 'Brittle to valid variations; no nuance for subjective tasks' },
  { kind: 'Model', examples: 'Rubrics, natural-language assertions, pairwise comparison, reference-based, multi-judge', good: 'Flexible, scalable, handles open-ended output', bad: 'Non-deterministic, costlier, must be calibrated against humans' },
  { kind: 'Human', examples: 'SME review, spot checks, A/B tests, inter-annotator agreement', good: 'Gold standard; calibrates the model graders', bad: 'Slow, expensive, does not scale' },
];

export const EVAL_RULES = [
  { text: 'Start early: 20 to 50 simple tasks drawn from real failures is a great start.', src: 'evals' },
  { text: 'Capability evals should start at a low pass rate, a hill to climb. Regression evals should sit near 100%. A capability eval that saturates graduates into the regression suite.', src: 'evals' },
  { text: 'Write tasks two domain experts would grade the same way, each with a reference solution that passes every grader. A 0% pass rate across many trials usually means a broken task.', src: 'evals' },
  { text: 'Test both directions: when the behaviour should happen and when it should not, or the agent optimises one-sidedly.', src: 'evals' },
  { text: 'Isolate every trial in a clean environment. Shared state causes correlated failures or inflated scores.', src: 'evals' },
  { text: 'Grade the outcome, not a rigid step sequence. Give LLM judges an "Unknown" option and score each dimension separately.', src: 'evals' },
  { text: 'Read the transcripts. Without them you cannot tell an agent error from a grader rejecting a valid answer.', src: 'evals' },
  { text: 'Weight graders by the cost of each error type. In regulated workflows a missed error usually costs more than a false alarm.', src: 'ideas' },
  { text: 'Cluster failures before patching: it keeps the agent tuned to the workflow rather than to individual cases.', src: 'ideas' },
  { text: 'Use a different model to grade than the one that produced the output, with thinking on so it reasons before it scores.', src: 'success' },
];

// ── Anatomy of one eval run ──────────────────────────────────
// Left to right in the diagram. Each node's `term` is an EVAL_TERMS entry,
// so the diagram and the glossary below it can never disagree.
export const EVAL_ANATOMY = [
  { id: 'task', term: 'Task', shows: 'input + success criteria' },
  { id: 'trial', term: 'Trial', shows: '× k attempts, each in a clean environment' },
  { id: 'agent', term: 'Agent harness', shows: 'model + prompt + tools, run as the agent' },
  { id: 'transcript', term: 'Transcript', shows: 'what it said and called' },
  { id: 'outcome', term: 'Outcome', shows: 'what actually changed' },
  { id: 'grader', term: 'Grader', shows: 'code / model / human' },
  { id: 'suite', term: 'Suite', shows: 'scores aggregated across tasks' },
];

// The FDE team's hillclimbing loop, step 8 of the method. Four steps are
// the source's own numbering; the budget/stop rule is its closing advice.
export const HILLCLIMB = [
  { k: 'Run', v: 'The full set, ideally several trials per case.' },
  { k: 'Read', v: 'SMEs read the traces, not just the scores.' },
  { k: 'Cluster', v: 'Group failures; fix the most common mode first.' },
  { k: 'Patch', v: 'Prompt, tools or skills; then rerun everything to catch regressions.' },
];
export const HILLCLIMB_NOTE = { text: 'Correct the ground truth when a label turns out wrong, and set a budget and a stop rule before you start: hillclimbing has no natural end.', src: 'ideas' };

// Capability vs regression, as a lifecycle.
export const EVAL_KINDS = [
  { k: 'Capability', target: 'Starts low', v: 'What can the agent do well? A hill to climb.' },
  { k: 'Regression', target: '≈ 100%', v: 'Does it still do what it used to? Run on every change.' },
];
export const EVAL_GRADUATE = 'A capability eval that saturates graduates into the regression suite: it stops measuring progress and starts guarding it.';
