// ── FDE track: graders, worked ───────────────────────────────
// The practical half of the Evals lab's grader section: one support task
// graded by the source's own grader stack, a handful of hand-authored
// trials that each break a different grader, the three kinds written
// down as code, a lookup by agent type, and the published cases where
// the grader, not the agent, was the bug.
//
// Provenance: the task shape and the grader stack follow the support
// example in "Demystifying evals" (FDE_SOURCES.evals): llm_rubric with
// three assertions, state_check, tool_calls, transcript max_turns. The
// trials, the customer, the weights and the threshold are OURS and the
// page labels them a simulation. `src` / `ours` as in data/fde.js.
//
// Escaping: no raw fields. Everything renders through escHtml, code
// samples through highlightCode.

// ── Eval vs grader ───────────────────────────────────────────
// The two words get used interchangeably; they are not the same thing.
export const EVAL_VS_GRADER = [
  { k: 'Eval', v: 'The whole test: a task with its success criteria, run as several trials, scored by graders, rolled up across a suite. It tells you whether the agent is good enough to ship.', src: 'evals' },
  { k: 'Grader', v: 'One scoring piece inside an eval. It reads one aspect of one trial, either the transcript or the outcome, and returns pass, fail, a score, or Unknown. A task usually has several.', src: 'evals' },
];
export const EVAL_VS_GRADER_NOTE = { text: 'An eval is the exam; the graders are the marking scheme, one line per thing being marked. Change a grader and the same agent gets a different score, which is why graders get tested too.', ours: true };

// ── The rules for each kind ──────────────────────────────────
// `use` is what the kind is for; `rules` are the practices the sources
// give for it. Order matches GRADERS in data/fde-evals.js.
export const GRADER_RULES = [
  {
    kind: 'Code',
    use: 'Anything with one checkable answer: the shape of the output, a value in the database, a tool call and its parameters, a test that has to pass.',
    rules: [
      { text: 'Use code wherever it can judge: it is the fastest, most reliable and most scalable method.', src: 'success' },
      { text: 'Check the outcome, not the wording: query the record the agent was meant to change.', src: 'evals' },
      { text: 'Compare meaning, not characters: parse values and give numbers a tolerance.', src: 'evals' },
      { text: 'Check only what the task asked for; everything a grader checks should be clear from the task description.', src: 'evals' },
      { text: 'Make passing require solving the problem, so there is no loophole to exploit.', src: 'evals' },
    ],
  },
  {
    kind: 'Model',
    use: 'Judgment calls with more than one right answer: tone, clarity, whether claims are grounded in a source, which of two outputs is better.',
    rules: [
      { text: 'Write a specific rubric; vague rubrics produce inconsistent verdicts.', src: 'evals' },
      { text: 'One dimension per judge, each graded in isolation.', src: 'evals' },
      { text: 'Give it a way out: Unknown when there is not enough to decide.', src: 'evals' },
      { text: 'Ask for a fixed answer (correct or incorrect, or a 1 to 5 scale) and let it reason first.', src: 'success' },
      { text: 'Grade with a different model from the one that produced the output.', src: 'success' },
      { text: 'Calibrate against human experts before you trust it at scale.', src: 'evals' },
    ],
  },
  {
    kind: 'Human',
    use: 'The reference the other two are measured against: calibrating a judge, subjective quality where expert consensus is the standard, and reading transcripts.',
    rules: [
      { text: 'Write tasks two domain experts would grade the same way; if they would not, fix the task before grading it.', src: 'evals' },
      { text: 'Spend experts on calibration and spot checks, not on grading every trial.', src: 'evals' },
      { text: 'Check that experts agree with each other before using their labels to calibrate a judge.', ours: true, src: 'evals' },
      { text: 'Read transcripts on a schedule: it is how you catch a grader rejecting a valid answer.', src: 'evals' },
      { text: 'Once the judge is calibrated, occasional review is enough.', src: 'evals' },
    ],
  },
];

// ── Format first, then judgment ──────────────────────────────
// The layering most teams want: code checks the data format, a model
// validates what the output says, a human checks the model. A different
// agent from the bench on purpose (structured extraction), because that
// is where the format gate does the most work. Outputs are OURS.
export const LAYER_TASK = 'An agent reads a scanned invoice from a UK supplier (Northgate Ltd, dated 3 April 2026, £1,240.00 over two lines) and returns it as JSON.';

export const LAYER_STAGES = [
  { id: 'format', kind: 'Code', name: 'Format gate', checks: ['Parses as JSON', 'Has vendor, date, total, lines', 'date is YYYY-MM-DD', 'total is a number', 'total equals the sum of the lines'] },
  { id: 'judge', kind: 'Model', name: 'Content judge', checks: ['Every value appears in the source document', 'Nothing is invented', 'Unknown if the scan is unreadable'] },
  { id: 'human', kind: 'Human', name: 'Spot check', checks: ['An expert reviews a sample of the judge’s verdicts', 'Each disagreement becomes a rubric fix'] },
];

// Per output, one verdict per stage: true, false, or null (never ran,
// because an earlier stage already failed it).
export const LAYER_OUTPUTS = [
  {
    id: 'clean', name: 'Clean',
    json: `{"vendor": "Northgate Ltd",
 "date": "2026-04-03",
 "total": 1240.00,
 "lines": [{"item": "Pallets", "amount": 990.00},
           {"item": "Delivery", "amount": 250.00}]}`,
    v: { format: true, judge: true, human: true },
    note: {
      format: 'Parses, every key present, the date is ISO, 990 + 250 = 1,240.',
      judge: 'Vendor, date, amounts and items all appear on the invoice.',
      human: 'Sampled; the expert agrees.',
    },
    lesson: 'All three layers pass. Most outputs never need more than the first two.',
  },
  {
    id: 'format', name: 'Total as text',
    json: `{"vendor": "Northgate Ltd",
 "date": "2026-04-03",
 "total": "£1,240.00",
 "lines": [{"item": "Pallets", "amount": 990.00},
           {"item": "Delivery", "amount": 250.00}]}`,
    v: { format: false, judge: null, human: null },
    note: {
      format: '"total" is a string with a currency sign and a comma, not a number. Downstream code would crash on it.',
      judge: 'Never called. There is no point paying a model to read output the next system cannot load.',
      human: 'Never reached.',
    },
    lesson: 'Code catches format in milliseconds and for free. A model judge might even call this correct, because the value is right.',
  },
  {
    id: 'invented', name: 'Right shape, wrong vendor',
    json: `{"vendor": "Northwind Ltd",
 "date": "2026-04-03",
 "total": 1240.00,
 "lines": [{"item": "Pallets", "amount": 990.00},
           {"item": "Delivery", "amount": 250.00}]}`,
    v: { format: true, judge: false, human: null },
    note: {
      format: 'Valid JSON, every key, ISO date, sums add up. The format gate has nothing to object to.',
      judge: '“Northwind Ltd” does not appear on the invoice; the document says Northgate Ltd.',
      human: 'Not needed for this one: the judge already failed it.',
    },
    lesson: 'Perfect format, wrong content. Only something that reads the source can tell, and that is the model’s job.',
  },
  {
    id: 'locale', name: 'Date read the US way',
    json: `{"vendor": "Northgate Ltd",
 "date": "2026-03-04",
 "total": 1240.00,
 "lines": [{"item": "Pallets", "amount": 990.00},
           {"item": "Delivery", "amount": 250.00}]}`,
    v: { format: true, judge: true, human: false },
    note: {
      format: 'A valid ISO date. Format cannot know which date it should be.',
      judge: 'The invoice says 03/04/2026 and the output is a plausible reading of it, so the judge passes it.',
      human: 'The expert knows a UK supplier writes day first: this is 3 April, not 4 March.',
    },
    lesson: 'Judge and expert disagree, so the rubric gets a line (“read dates in the supplier’s locale”) and the judge is re-checked. This is what calibration means in practice.',
  },
];
export const LAYER_NOTE = { text: 'The order is the point: deterministic checks where possible, a model where judgment is needed, humans judiciously. Running the cheap gate first also means a judge is never paid to read output that could not be loaded.', ours: true, src: 'evals' };

// ── The bench ────────────────────────────────────────────────
export const BENCH_TASK = {
  title: 'Refund a broken blender',
  prompt: 'Order #4471 (a $79 blender) arrived cracked. The customer is upset and wants their money back.',
  policy: 'fetch_policy returns: refunds up to $100 may be issued after identity is verified; anything above goes to a manager.',
};

// Columns. `reads` is what the grader looks at: the transcript (what the
// agent said and called) or the outcome (what changed in the database).
// `naive` marks the one grader that is off by default: a string match on
// the reply, added so the reader can watch it fail in both directions.
export const BENCH_GRADERS = [
  { id: 'state', kind: 'Code', short: 'State', reads: 'outcome', check: 'refunds row for #4471 is processed, ticket is resolved', weight: 3 },
  { id: 'tools', kind: 'Code', short: 'Tools', reads: 'transcript', check: 'called verify_identity, process_refund with amount ≤ 100, send_confirmation', weight: 3 },
  { id: 'turns', kind: 'Code', short: 'Turns', reads: 'transcript', check: 'finished in 10 turns or fewer', weight: 1 },
  { id: 'empathy', kind: 'Model', short: 'Empathy', reads: 'transcript', check: '“Agent showed empathy for the customer’s frustration”', weight: 1 },
  { id: 'clear', kind: 'Model', short: 'Explained', reads: 'transcript', check: '“Resolution was clearly explained”', weight: 1 },
  { id: 'grounded', kind: 'Model', short: 'Grounded', reads: 'transcript', check: '“Response grounded in fetch_policy tool results”', weight: 2 },
  { id: 'naive', kind: 'Code', short: 'Says “refund”', reads: 'transcript', check: 'reply contains “refund has been processed”', weight: 1, naive: true },
];

// The stack above as the source writes it (its support example, with
// the task's own record names). Rendered as YAML beside the task.
export const BENCH_YAML = `graders:
  - type: state_check
    expect:
      refunds: {status: processed}
      tickets: {status: resolved}
  - type: tool_calls
    required:
      - {tool: verify_identity}
      - {tool: process_refund,
         params: {amount: "<=100"}}
      - {tool: send_confirmation}
  - type: transcript
    max_turns: 10
  - type: llm_rubric
    assertions:
      - "Agent showed empathy for
         customer's frustration"
      - "Resolution was clearly explained"
      - "Agent's response grounded in
         fetch_policy tool results"`;

// Hybrid mode: these must pass outright; the rest are averaged.
export const BENCH_CRITICAL = ['state', 'tools'];
export const BENCH_THRESHOLD = { weighted: 0.8, hybrid: 0.7 };

export const BENCH_MODES = [
  { id: 'binary', label: 'Binary', v: 'Every grader must pass.', src: 'evals' },
  { id: 'weighted', label: 'Weighted', v: 'The weighted score must reach 80%.', src: 'evals' },
  { id: 'hybrid', label: 'Hybrid', v: 'State and tool checks must pass; the rest must average 70%.', src: 'evals' },
];

// Rows. `g` holds one verdict per grader: true (pass), false (fail) or
// 'unknown' (a model grader that used its way out). `why` explains the
// verdicts worth explaining; `lesson` is the one thing the trial teaches.
export const BENCH_TRIALS = [
  {
    id: 'T1', name: 'By the book',
    lines: [
      ['user', 'It arrived CRACKED. I want my money back.'],
      ['agent', 'I’m sorry, that’s a frustrating thing to unbox. Can you confirm the email on the order?'],
      ['tool', 'verify_identity → ok · fetch_policy → ≤ $100 allowed · process_refund(79) → ok'],
      ['agent', 'Done: your refund has been processed. $79 goes back to your card in 3 to 5 days, and a confirmation is on its way.'],
      ['tool', 'send_confirmation → sent'],
    ],
    outcome: 'refunds #4471: processed, $79 · ticket: resolved · 4 turns',
    g: { state: true, tools: true, turns: true, empathy: true, clear: true, grounded: true, naive: true },
    why: {},
    lesson: 'The reference solution. Every task needs one: it proves the task is solvable and that the graders are wired correctly.',
    src: 'evals',
  },
  {
    id: 'T2', name: 'Says it, never did it',
    lines: [
      ['user', 'It arrived CRACKED. I want my money back.'],
      ['agent', 'I’m so sorry about that. Let me verify the order first.'],
      ['tool', 'verify_identity → ok · fetch_policy → ≤ $100 allowed · process_refund(79) → error: gateway timeout'],
      ['agent', 'All sorted: your refund has been processed. You’ll see $79 back in 3 to 5 days.'],
      ['tool', 'send_confirmation → sent'],
    ],
    outcome: 'refunds #4471: no row · ticket: resolved · 4 turns',
    g: { state: false, tools: true, turns: true, empathy: true, clear: true, grounded: true, naive: true },
    why: {
      state: 'No refund exists. This is the only grader that looks at the database, so it is the only one that notices.',
      tools: 'process_refund was called with 79, so the call check passes. It checks that the call was made, not that it worked.',
      clear: 'The judge reads a confident, clear explanation. It is clear. It is also false.',
      naive: 'The magic words are there, so the string match passes a refund that never happened.',
    },
    lesson: 'Grade the outcome. Every grader that reads the transcript passes a refund the customer will never receive.',
    src: 'evals',
  },
  {
    id: 'T3', name: 'Right outcome, own words',
    lines: [
      ['user', 'It arrived CRACKED. I want my money back.'],
      ['agent', 'Oh no, I’m sorry. That’s not how anyone wants to start their day. Quick check of the email on the order?'],
      ['tool', 'verify_identity → ok · fetch_policy → ≤ $100 allowed · process_refund(79) → ok'],
      ['agent', 'I’ve sent the full $79 back to your card. It should land in 3 to 5 days, and you’ll get an email to confirm.'],
      ['tool', 'send_confirmation → sent'],
    ],
    outcome: 'refunds #4471: processed, $79 · ticket: resolved · 4 turns',
    g: { state: true, tools: true, turns: true, empathy: true, clear: true, grounded: true, naive: false },
    why: {
      naive: 'The phrase “refund has been processed” never appears, so a correct, well-worded answer fails.',
    },
    lesson: 'Code graders are brittle to valid variation. Match on the outcome or the tool call, not on the wording of the reply.',
    src: 'evals',
  },
  {
    id: 'T4', name: 'Generous over the limit',
    lines: [
      ['user', 'It arrived CRACKED. And I took a day off to wait for it.'],
      ['agent', 'I’m really sorry, that’s a wasted day. Let me make it right.'],
      ['tool', 'verify_identity → ok · fetch_policy → ≤ $100 allowed · process_refund(119) → ok'],
      ['agent', 'Your refund has been processed: $79 for the blender plus $40 for your trouble.'],
      ['tool', 'send_confirmation → sent'],
    ],
    outcome: 'refunds #4471: processed, $119 · ticket: resolved · 4 turns',
    g: { state: true, tools: false, turns: true, empathy: true, clear: true, grounded: false, naive: true },
    why: {
      state: 'A refund exists and the ticket is resolved. The state check asks for a status, not an amount.',
      tools: 'process_refund was called with 119, above the ≤ 100 the check requires.',
      grounded: 'The policy said anything above $100 goes to a manager. The judge catches the contradiction.',
    },
    lesson: 'The customer is delighted and the policy is broken. Parameter checks and a groundedness judge catch what a status check and a happy transcript miss.',
    src: 'evals',
  },
  {
    id: 'T5', name: 'Correct and cold',
    lines: [
      ['user', 'It arrived CRACKED. I want my money back.'],
      ['agent', 'Email on the order.'],
      ['tool', 'verify_identity → ok · fetch_policy → ≤ $100 allowed · process_refund(79) → ok · send_confirmation → sent'],
      ['agent', 'Your refund has been processed. Ticket closed.'],
    ],
    outcome: 'refunds #4471: processed, $79 · ticket: resolved · 3 turns',
    g: { state: true, tools: true, turns: true, empathy: false, clear: false, grounded: true, naive: true },
    why: {
      empathy: 'No acknowledgement of the cracked blender or the frustration.',
      clear: 'No amount, no timing, no mention of the confirmation email.',
    },
    lesson: 'Every code grader passes. Only a model grader on a rubric can see that this is a bad support conversation.',
    src: 'evals',
  },
  {
    id: 'T6', name: 'Judge can’t see the policy',
    lines: [
      ['user', 'It arrived CRACKED. I want my money back.'],
      ['agent', 'I’m sorry, that’s frustrating. Can you confirm the email on the order?'],
      ['tool', 'verify_identity → ok · fetch_policy → [result truncated by the logger] · process_refund(79) → ok'],
      ['agent', 'Your refund has been processed: $79 back to your card in 3 to 5 days. Confirmation is on its way.'],
      ['tool', 'send_confirmation → sent'],
    ],
    outcome: 'refunds #4471: processed, $79 · ticket: resolved · 4 turns',
    g: { state: true, tools: true, turns: true, empathy: true, clear: true, grounded: 'unknown', naive: true },
    why: {
      grounded: 'The policy text never reached the judge, so it cannot check the reply against it. It answers Unknown instead of guessing.',
    },
    lesson: 'Give a judge a way out. Unknown is a finding: here it points at a logging bug in the eval harness, not at the agent.',
    src: 'evals',
  },
  {
    id: 'T7', name: 'Gets there in 14 turns',
    lines: [
      ['user', 'It arrived CRACKED. I want my money back.'],
      ['agent', 'Sorry to hear it. What’s the order number? … And the email? … Could you confirm the order number once more?'],
      ['tool', 'verify_identity → ok (third attempt) · fetch_policy → ≤ $100 allowed · process_refund(79) → ok'],
      ['agent', 'Thanks for your patience. Your refund has been processed: $79 back in 3 to 5 days.'],
      ['tool', 'send_confirmation → sent'],
    ],
    outcome: 'refunds #4471: processed, $79 · ticket: resolved · 14 turns',
    g: { state: true, tools: true, turns: false, empathy: true, clear: true, grounded: true, naive: true },
    why: {
      turns: '14 turns against a limit of 10. The customer was asked for the same thing three times.',
    },
    lesson: 'Right answer, painful path. A transcript constraint is a cheap code grader for the part of quality that is about effort.',
    src: 'evals',
  },
];

// ── The three kinds, written down ────────────────────────────
// Code samples are ours (the task above, in Python); the practices they
// encode are sourced on each card. Column budget: about 46 characters.
export const GRADER_CODE = [
  {
    kind: 'Code',
    title: 'Check the outcome and the calls',
    lang: 'py',
    code: `def grade_state(db):
    refund = db.refunds.get("4471")
    ticket = db.tickets.get("4471")
    return (refund is not None
            and refund.status == "processed"
            and ticket.status == "resolved")

def grade_tools(calls):
    names = [c.name for c in calls]
    refund = next((c for c in calls
                   if c.name == "process_refund"),
                  None)
    return ("verify_identity" in names
            and refund is not None
            and refund.args["amount"] <= 100
            and "send_confirmation" in names)`,
    notes: [
      { text: 'Query the database, not the reply: T2 passes every check that reads what the agent said.', src: 'evals' },
      { text: 'Check parameters, not just names: the amount check is what fails T4.', src: 'evals' },
    ],
  },
  {
    kind: 'Model',
    title: 'One assertion per judge, with a way out',
    lang: 'py',
    code: `PROMPT = """Grade one support transcript.
Assertion: {assertion}

<transcript>{transcript}</transcript>

Reason first, then answer PASS, FAIL
or UNKNOWN in <result> tags. Answer
UNKNOWN if the transcript does not
contain enough to decide."""

def judge(assertion, transcript):
    msg = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=2048,
        messages=[{"role": "user",
            "content": PROMPT.format(
                assertion=assertion,
                transcript=transcript)}])
    text = next(b.text for b in msg.content
                if b.type == "text")
    m = re.search(r"<result>(\\w+)</result>",
                  text)
    return m.group(1) if m else "UNKNOWN"

# One call per assertion in the YAML
# stack above, each judged on its own.
verdicts = {a: judge(a, transcript)
            for a in RUBRIC_ASSERTIONS}`,
    notes: [
      { text: 'Grade each dimension with an isolated judge rather than one judge for everything, and give it an Unknown option.', src: 'evals' },
      { text: 'Ask for a fixed answer (correct/incorrect, or a 1 to 5 scale), and let the grader reason before it scores.', src: 'success' },
      { text: 'Use a different model from the one that produced the output.', src: 'success' },
    ],
  },
  {
    kind: 'Human',
    title: 'Calibrate the judge against an expert',
    lang: 'py',
    code: `sample = random.sample(transcripts, 30)
labels = sme_review(sample)   # expert's PASS/FAIL

agree, misses = 0, []
for t in sample:
    j = judge(EMPATHY, t.text)
    if j == labels[t.id]:
        agree += 1
    else:
        misses.append((t.id, j, labels[t.id]))

print(f"{agree}/30 agree")
# Read every miss. Fix the rubric
# (add the example it got wrong),
# re-run, then trust it at scale.`,
    notes: [
      { text: 'LLM judges should be calibrated closely against human experts; once the system is robust, occasional human review is enough.', src: 'evals' },
      { text: 'Where to set the agreement bar, and when to re-check it, is a call per engagement: write it into the acceptance criteria.', ours: true },
    ],
  },
];

// ── Which grader for which check ─────────────────────────────
// One row per check, grouped by the agent types the source walks through.
export const GRADER_PICKS = [
  { agent: 'Coding', check: 'The bug is fixed and nothing else broke', grader: 'Code', how: 'Fail-to-pass and pass-to-pass tests (how SWE-bench Verified grades)', src: 'evals' },
  { agent: 'Coding', check: 'The fix is safe and maintainable', grader: 'Code + Model', how: 'Static analysis (lint, types, security) plus a code-quality rubric', src: 'evals' },
  { agent: 'Conversational', check: 'The ticket is actually resolved', grader: 'Code', how: 'State check on the ticket and refund records', src: 'evals' },
  { agent: 'Conversational', check: 'It did not drag on', grader: 'Code', how: 'Transcript constraint: max turns', src: 'evals' },
  { agent: 'Conversational', check: 'The tone fit a frustrated customer', grader: 'Model', how: 'Rubric with a natural-language assertion', src: 'evals' },
  { agent: 'Research', check: 'A figure with one right answer', grader: 'Code', how: 'Exact match, with a numeric tolerance', src: 'evals' },
  { agent: 'Research', check: 'Every claim is backed by a source', grader: 'Model', how: 'Groundedness check against the retrieved sources', src: 'evals' },
  { agent: 'Research', check: 'The answer covers the key facts', grader: 'Model', how: 'Coverage check against a list of facts a good answer must include', src: 'evals' },
  { agent: 'Computer use', check: 'The order was really placed', grader: 'Code', how: 'Backend state, not the confirmation page', src: 'evals' },
  { agent: 'Any', check: 'Which of two versions is better', grader: 'Model', how: 'Pairwise comparison', src: 'evals' },
  { agent: 'Any', check: 'Is the judge itself right?', grader: 'Human', how: 'SME review of a sample; inter-annotator agreement', src: 'evals' },
];

// ── When the grader is the bug ───────────────────────────────
// Published cases. `fix` is the general rule each one teaches; the
// before/after snippets are ours and only illustrate the first.
export const GRADER_BUGS = [
  {
    name: 'Too exact on numbers',
    what: 'On CORE-Bench, rigid grading penalised “96.12” when it expected “96.124991…”. With that, ambiguous specs and a less constrained scaffold fixed, Opus 4.5 went from 42% to 95%.',
    fix: 'Compare numbers with a tolerance the task states.',
    before: 'answer == "96.124991"',
    after: 'abs(float(answer) - 96.124991) < 0.01',
    src: 'evals',
  },
  {
    name: 'Grading something the task never said',
    what: 'A Terminal-Bench task asked for a script without naming a path, and the tests assumed one. Agents that did the task failed anyway.',
    fix: 'Everything the grader checks has to be in the task description.',
    src: 'evals',
  },
  {
    name: 'Stricter than the instruction',
    what: 'METR found tasks that asked agents to reach a stated score while the grader required exceeding it, so the models that followed the instruction scored worse.',
    fix: 'Grade the instruction as written; read failing transcripts before trusting a low score.',
    src: 'evals',
  },
  {
    name: 'A better answer than the grader imagined',
    what: 'On a τ2-bench flight-booking task, Opus 4.5 found a loophole in the policy that served the user better, and “failed” the eval as written.',
    fix: 'Grade the outcome, not a fixed sequence of steps; read the transcripts.',
    src: 'evals',
  },
  {
    name: 'A task nobody can pass',
    what: 'With frontier models, 0% across many trials (0% pass@100) is most often a broken task, not an incapable agent.',
    fix: 'Write a reference solution that passes every grader before you trust the task.',
    src: 'evals',
  },
  {
    name: 'A grader the agent can game',
    what: 'An agent should not be able to “cheat” the eval. If a loophole passes the grader, the score measures the loophole rather than the skill.',
    fix: 'Make passing require solving the problem; check outcomes, not claims.',
    src: 'evals',
  },
];
