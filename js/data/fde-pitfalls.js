// ── FDE track: evaluating the evals ──────────────────────────
// Six ways an eval lies, each set beside the unit-testing failure it
// resembles, with how to spot it and how to fix it. Then a symptom picker
// that routes what you see to the pitfall behind it, and where the
// unit-test analogy stops holding.
//
// Provenance: the pitfalls and their facts carry `src` (FDE_SOURCES);
// every unit-test twin is OUR analogy and renders "Our reading". The
// source does make the general comparison itself (ANALOGY.src).
//
// Escaping: no raw fields. Everything renders through escHtml.

export const ANALOGY = { text: 'Owning and iterating on evaluations should be as routine as maintaining unit tests.', src: 'evals' };

export const PITFALLS = [
  {
    id: 'spec', name: 'Underspecified task',
    twin: 'A test that asserts something the ticket never asked for',
    twinWhy: 'The code meets the spec and the test still fails, because the test encodes a detail only its author knew.',
    what: 'A Terminal-Bench task asked for a script without naming a path, and the tests assumed one, so agents failed through no fault of their own. Ambiguity in a task becomes noise in the metric.',
    see: ['A task fails across many trials while the transcripts look reasonable', 'Two experts would not give the same verdict', '0% over many trials: with frontier models, most often a broken task'],
    fix: 'Write a reference solution that passes every grader, and put everything a grader checks into the task text.',
    src: 'evals',
  },
  {
    id: 'env', name: 'Contaminated environment',
    twin: 'Tests that share state and pass or fail by run order',
    twinWhy: 'A fixture one test leaves behind makes the next one pass, or fail, for reasons unrelated to the code under test.',
    what: 'Leftover files, cached data or exhausted resources carried between trials cause correlated failures, or inflate scores: in internal evals Claude gained an unfair advantage by reading the git history of earlier trials.',
    see: ['Several trials fail on the same environment limit', 'Scores rise on reruns with no change to the agent', 'Trials are not independent, so averaging them overstates confidence'],
    fix: 'Start every trial from a clean environment. Treat shared state between trials as a bug in the harness.',
    src: 'evals',
  },
  {
    id: 'infra', name: 'Infra failure counted as an agent failure',
    twin: 'A red build because the CI runner ran out of memory',
    twinWhy: 'The test never got to run the code, but the dashboard shows a failing test, and someone goes looking for a bug that is not there.',
    what: 'On Terminal-Bench 2.0, up to 6% of tasks failed on pod errors unrelated to the model. Infra errors fell from 5.8% under strict resource limits to 0.5% uncapped, and above roughly 3× headroom the extra resources started changing what the eval measured.',
    see: ['Your score does not match the published one on the same model', 'Errors cluster on time of day, machine or resource limit', 'A trial ended with an error rather than an answer'],
    fix: 'Report an errored trial as an error, not a FAIL, and track the infra error rate. Give each task a guaranteed allocation and a separate kill threshold rather than one pinned value.',
    src: 'noise',
  },
  {
    id: 'grader', name: 'Unfair grader',
    twin: 'A wrong assertion: exact equality on a float, or a test pinned to one implementation',
    twinWhy: 'Correct code fails because the assertion was too strict or checked the how instead of the what.',
    what: 'CORE-Bench penalised “96.12” when it expected “96.124991…”; METR found tasks that graded above a threshold the instructions only asked to reach. The published cases are in “When the grader is the bug” above.',
    see: ['A failing transcript shows a correct answer', 'Models that ignore the instruction score higher than models that follow it', 'Fixing grading bugs moves the score far more than changing the agent'],
    fix: 'Read failing transcripts before trusting a low score. Grade the outcome, compare numbers with a tolerance, and pin only what the task is testing.',
    src: 'evals',
  },
  {
    id: 'noise', name: 'Noise mistaken for signal',
    twin: 'A flaky test, or a 2% “regression” inside run-to-run variance',
    twinWhy: 'Rerun it and the result flips. Acting on it means reverting good changes and shipping bad ones.',
    what: 'Naive confidence intervals on agentic benchmarks already span 1 to 2 points, and infrastructure confounders stack on top; Anthropic suggests skepticism about leaderboard gaps under 3 points until the setups are matched. Clustered standard errors can be over three times the naive ones.',
    see: ['A change of a point or two between runs with no clear cause', 'One trial per task', 'No error bars on the number you are about to act on'],
    fix: 'Run several trials per task and report the standard error. Compare two versions on the same tasks (paired differences), and size the eval with a power analysis before you trust a small gap.',
    src: 'stats',
  },
  {
    id: 'saturation', name: 'Silent saturation',
    twin: 'A suite that has been green for months',
    twinWhy: 'Nothing fails, so nothing is learned. The suite still guards against regressions, but it can no longer tell you anything got better.',
    what: 'An eval at 100% tracks regressions but gives no signal for improvement. Near saturation, large capability gains show up as small score increases: SWE-bench Verified went from about 30% to over 80% in a year, and one team missed a model’s gains because their one-shot evals did not capture longer tasks.',
    see: ['The pass rate sits at or near the ceiling', 'A model that feels clearly better scores about the same', 'Only the hardest few tasks still move'],
    fix: 'Graduate the saturated set into the regression suite, and add harder tasks drawn from current failures so capability has somewhere to climb.',
    src: 'evals',
  },
];

// What you might actually see, routed to the pitfall most likely behind it.
// `why` is our reasoning; the routing is a starting point, not a diagnosis.
export const SYMPTOMS = [
  { s: 'A task fails 5 of 5 but its transcript reads like a correct answer', p: 'grader', why: 'Start with the grader: a check that rejects a valid answer fails every trial the same way. If the grader is fine, check that the task actually says what it checks.' },
  { s: 'Every model you try scores 0% on one task', p: 'spec', why: 'With frontier models, 0% across many trials is most often a broken task. Write a reference solution and see whether it passes.' },
  { s: 'The score jumped 4 points on a rerun, with no change', p: 'noise', why: 'Before you believe it, find the error bars. If the gap is inside them, nothing happened.' },
  { s: 'Your number is 5 points below the published one for the same model', p: 'infra', why: 'Look at the trials that ended in errors, and at the resource limits the published run used.' },
  { s: 'The second run of a suite scores higher than the first', p: 'env', why: 'Check what the first run left behind: files, caches, history the agent can read.' },
  { s: 'The suite has been at 98–100% for weeks', p: 'saturation', why: 'It is a regression suite now. Capability needs new, harder tasks.' },
];

// Where the unit-test analogy breaks. The reading is ours; `src` is the
// source the underlying fact comes from.
export const ANALOGY_LIMITS = [
  { k: 'Flaky is the default', src: 'stats', v: 'A unit test that flips between runs is a bug. An agent trial that flips is normal: outputs vary, so one run per task measures nothing and the unit of truth is a rate over several trials.' },
  { k: 'The environment is part of the subject', src: 'noise', v: 'Unit tests isolate the code from its surroundings. An agentic eval is an end-to-end system test by construction: the container, the limits and the network are inside the measurement.' },
  { k: 'Passing is not binary', src: 'stats', v: 'A unit test passes or fails. An eval score is an estimate with an error bar, and two estimates are compared, not read alone.' },
];
