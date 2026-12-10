// ── Field Guide: Anthropic's forward deployed engineers ──────
// What the FDE role is, the method Anthropic's own FDE team publishes for
// taking one agent from idea to production, and the eval vocabulary that
// method stands on. Researched 2026-12-10 from public Anthropic sources.
//
// Sourcing works like the rest of the site, with one extra tier:
//   src: 'key'      the claim is stated by FDE_SOURCES[key]; the chip links it.
//   ours: true      the claim is OUR reading, assembled from the cited
//                   sources but not stated by any of them. Renders an
//                   "Our reading" badge. Never drop the flag to make a
//                   synthesis look sourced.
// Quotes (`quote` fields) are verbatim from the named source.
//
// Escaping: no field here renders raw. Every string goes through escHtml,
// so markup in any of them shows up as literal text.

export const FDE_SOURCES = {
  jdFde: {
    label: 'Anthropic job posting: Forward Deployed Engineer (Applied AI)',
    url: 'https://www.anthropic.com/careers/jobs/4985877008',
    kind: 'anthropic', date: 'live Dec 2026',
  },
  jdCustom: {
    label: 'Anthropic job posting: FDE, Custom Agents',
    url: 'https://jobs.generalcatalyst.com/companies/anthropic/jobs/69414582-forward-deployed-engineer-custom-agents',
    kind: 'anthropic', date: 'closed',
  },
  jdHead: {
    label: 'Anthropic job posting: Head of Forward Deployed Engineering',
    url: 'https://builtin.com/job/head-forward-deployed-engineering/7685480',
    kind: 'anthropic', date: 'removed Jan 2026',
  },
  ideas: {
    label: 'How Anthropic’s engineers turn ideas into AI agents (Anthropic FDE team)',
    url: 'https://claude.com/blog/how-anthropics-engineers-turn-ideas-into-ai-agents',
    kind: 'anthropic', date: '7 Dec 2026',
  },
  evals: {
    label: 'Demystifying evals for AI agents (Anthropic Engineering)',
    url: 'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents',
    kind: 'anthropic', date: '9 Jan 2026',
  },
  success: {
    label: 'Define success criteria and build evaluations (Claude docs)',
    url: 'https://platform.claude.com/docs/en/test-and-evaluate/define-success',
    kind: 'anthropic', date: 'docs',
  },
  webinar: {
    label: 'Webinar: Evals for AI agents, how product builders get the most out of every new model (Applied AI)',
    url: 'https://claude.com/resources/webinars/evals-for-ai-agents-how-product-builders-get-the-most-out-of-every-new-model',
    kind: 'anthropic', date: '2026',
  },
  academy: {
    label: 'Claude Frontier Academy: $100M to train 10,000 FDEs',
    url: 'https://www.anthropic.com/news/claude-frontier-academy',
    kind: 'anthropic', date: '2 Oct 2026',
  },
  services: {
    label: 'Anthropic, Blackstone, H&F and Goldman Sachs form an enterprise AI services company',
    url: 'https://www.anthropic.com/news/enterprise-ai-services-company',
    kind: 'anthropic', date: '4 May 2026',
  },
  talk: {
    label: 'Talk by an Anthropic Applied AI engineer on FDE for agentic platforms (ZenML summary)',
    url: 'https://www.zenml.io/llmops-database/forward-deployed-engineering-for-agentic-ai-platforms',
    kind: 'secondary', date: '2026',
  },
};

// ── 1. The role ──────────────────────────────────────────────
export const FDE_ROLE = {
  mandate: [
    { quote: 'Work within customer systems to build production applications with Claude models', src: 'jdFde' },
    { quote: 'Deliver technical artifacts for customers like MCP servers, sub-agents, and agent skills', src: 'jdFde' },
    { quote: 'Provide white glove deployment support for Anthropic products in enterprise environments.', src: 'jdFde' },
    { quote: 'Identify and codify repeatable deployment patterns and contribute insights back to our Product and Engineering teams.', src: 'jdFde' },
    { quote: 'Travel frequently (25-50%) to customer sites to build in person with customers.', src: 'jdFde' },
  ],
  requires: [
    { quote: 'Production experience with LLMs including advanced prompt engineering, agent development, evaluation frameworks, and deployment at scale.', src: 'jdFde' },
    { quote: 'Strong communication skills to conduct discovery with customers and to convey technical concepts to diverse stakeholders', src: 'jdFde' },
    { text: 'The Custom Agents variant of the role sits with strategic customers, mainly in highly regulated industries; financial services and healthcare backgrounds are called out as a plus.', src: 'jdCustom' },
  ],
  measuredBy: {
    quote: 'time-to-value, adoption velocity, production deployment milestones, and business transformation ROI',
    src: 'jdHead',
    note: 'How the FDE organisation itself is measured, per the posting for its head. The same posting names repeatable methods for MCP server development, Claude Code integration and custom agents as part of the job.',
  },
  scale: [
    { when: 'May 2026', text: 'Anthropic co-founds an enterprise AI services company with Blackstone, Hellman & Friedman and Goldman Sachs; Anthropic’s applied AI engineers work alongside its engineers inside mid-sized businesses.', quote: 'Enterprise demand for Claude is significantly outpacing any single delivery model.', src: 'services' },
    { when: 'Oct 2026', text: 'Claude Frontier Academy: $100M to train 10,000 Frontier Deployed Engineers by the end of 2027, through a residency that practises use-case selection, security review and handover in a simulated enterprise deployment.', src: 'academy' },
    { when: 'Dec 2026', text: 'The FDE team publishes its own five-phase, thirteen-step method for taking one agent from idea to production (the backbone of this lab).', src: 'ideas' },
  ],
  stance: [
    { text: 'Prototypes are fast; production is slow. The delay is rarely the agent: it is system access, subject-matter-expert time, and risk and compliance sign-off.', src: 'ideas' },
    { text: 'Deterministic steps get coded, not handed to an agent. Where an existing product, a non-AI tool or plain code does the job better, start there.', src: 'ideas' },
    { text: 'Assemble, don’t build from scratch: customer-specific work stays in a customer layer, and whatever generalises is promoted into a shared platform.', src: 'talk' },
    { text: 'The reusable platform, the eval suite, the runbooks and the trained customer team are deliverables in their own right, alongside the agent.', src: 'ideas' },
  ],
};

// ── 2. Is it agent-shaped? (Phase 1 of the method) ───────────
// Each check is a yes/no the reader toggles. `group` decides which gate it
// belongs to. The routing below is half sourced, half ours: see FDE_ROUTES.
export const FDE_FIT = [
  { id: 'orch', group: 'technical', label: 'Orchestration', ask: 'Does the work span multiple steps and systems, with reasoning needed between them?' },
  { id: 'judg', group: 'technical', label: 'Judgment', ask: 'Does each case need interpretation of context, ambiguity, or policy? Or does it follow fixed rules?' },
  { id: 'steer', group: 'technical', label: 'Steerability', ask: 'Is there a written SOP, policy, or template to steer the agent? If not, could someone write one in days?' },
  { id: 'verif', group: 'technical', label: 'Verifiable output', ask: 'Is the output structured and checkable, such as a report, filing, extraction, or decision memo?' },
  { id: 'def', group: 'technical', label: 'Definability', ask: 'In one sentence each, can you name the trigger, the inputs, and what done looks like?' },
  { id: 'value', group: 'commercial', label: 'Business value', ask: 'Is there a measurable outcome the business cares about, such as cost, cycle time, capacity?' },
  { id: 'vol', group: 'commercial', label: 'Volume and frequency', ask: 'Are volume and frequency high enough that automation clears an ROI bar once cost per case is included?' },
  { id: 'err', group: 'commercial', label: 'Error tolerance', ask: 'Can the workflow tolerate the agent’s error mode and risk profile?' },
  { id: 'ctrl', group: 'commercial', label: 'Compensating controls', ask: 'Are controls layered (for example, a human maker-checker process, reconciliations, attestations)?' },
  { id: 'dur', group: 'commercial', label: 'Durability', ask: 'Will this still be worth having in a year?' },
  { id: 'sys', group: 'ready', label: 'Systems and environments', ask: 'Source systems and APIs named, credentials and network paths confirmed.' },
  { id: 'sop', group: 'ready', label: 'Process knowledge', ask: 'Current SOPs and documented decision logic.' },
  { id: 'data', group: 'ready', label: 'Data access', ask: 'Read access to live production data, ideally with a way to snapshot it.' },
  { id: 'dri', group: 'ready', label: 'People', ask: 'A business DRI with the authority to settle disputed cases.' },
  { id: 'sec', group: 'ready', label: 'Security and compliance', ask: 'Review path identified and started early enough to run in parallel with the build, not at go-live.' },
];

export const FDE_FIT_GROUPS = [
  { id: 'technical', title: 'Technical fit', sub: 'Is the work agent-shaped?' },
  { id: 'commercial', title: 'Commercial fit', sub: 'Should we build it?' },
  { id: 'ready', title: 'Readiness', sub: 'In place, or with a firm date' },
];

// The four routes are named by the source; only Build and Delay are defined
// there. Redirect and Backlog conditions are our reading and say so.
export const FDE_ROUTES = {
  build: { label: 'Build', tone: 'go', text: 'Passes both checkpoints: a dedicated team, on to Discover and design.', src: 'ideas' },
  delay: { label: 'Delay', tone: 'wait', text: 'Agent-shaped but not ready. Leave with a short list of what needs to change.', src: 'ideas' },
  redirect: { label: 'Redirect', tone: 'stop', text: 'Not agent-shaped. An existing Claude product, a non-AI tool or plain code handles it better; start there.', src: 'ideas', ours: true },
  backlog: { label: 'Backlog', tone: 'wait', text: 'Agent-shaped, but the business case does not clear the bar yet. Park it and revisit when volume or value changes.', src: 'ideas', ours: true },
};

// ── 3. The method: five phases, thirteen steps ───────────────
// `tool` is what an eval/observability suite has to provide at that step.
// It is always our reading (the source names no tooling), so it carries no
// src and the view renders it under the "Our reading" badge.
export const FDE_PHASES = [
  {
    id: 'prioritize', title: 'Prioritize',
    steps: [
      { n: 1, title: 'Prioritize the use case', does: 'Two checkpoints (agent-shaped? ready?) route each candidate to build, delay, redirect or backlog.', makes: 'A route per use case', tool: 'A scored intake form, so every candidate is judged on the same fifteen questions.' },
    ],
  },
  {
    id: 'discover', title: 'Discover and design',
    steps: [
      { n: 2, title: 'Discover the use case', does: 'SME deep-dives, end-to-end workflow observation, baseline metrics (volume, cycle time, error rate, quality). The Agent Requirement Document starts on day one.', makes: 'Baselines + ARD', tool: 'Record the human baseline in the same units the agent will later be scored in.' },
      { n: 3, title: 'Design the agent architecture', does: 'Reimagine the target process; define triggers, tools, decision points, escalation paths and sub-agents.', makes: 'Architecture', tool: 'Name each decision point now: each becomes a span to trace and a place a grader can look.' },
      { n: 4, title: 'Design the agent platform', does: 'MCP servers (usually one per source system), a sandboxed runtime, supporting infrastructure; shared per enterprise or business unit.', makes: 'Platform design', tool: 'Mock MCP servers that replay production snapshots: the same servers later serve the evals.' },
      { n: 5, title: 'Design the acceptance criteria', does: 'Accuracy targets, critical errors, human-in-the-loop checkpoints, entitlements, interaction design, business metrics. Agreed in writing before the build.', makes: 'Signed acceptance criteria', tool: 'Encode each criterion as a scorer with a threshold, so go-live can be read off a dashboard.' },
    ],
  },
  {
    id: 'build', title: 'Build, evaluate, prove it in production',
    steps: [
      { n: 6, title: 'Build the agent prototype', does: 'From the SOP and ARD: system prompt, skills, tools and knowledge sources.', makes: 'Prototype', tool: 'Trace every run from the first one: prompt, tool calls, tokens, latency, cost.' },
      { n: 7, title: 'Create the evals', does: 'A golden dataset from production snapshots served through mock MCP servers; code graders where answers match, model graders on SME rubrics for judgment.', makes: 'Versioned golden set + graders', tool: 'Promote traces into a versioned, locked dataset; keep a held-out split.' },
      { n: 8, title: 'Hillclimb on the evals', does: 'Run the full set (several trials per case), SMEs read traces, cluster failures, fix the most common mode first, rerun for regressions. Set a budget and a stop rule.', makes: 'An agent that meets the criteria', tool: 'Experiment-over-experiment diffs per case, and failure clustering across traces.' },
      { n: 9, title: 'Set up the prod environment', does: 'Promote the stack, repoint tools to production, identity and access controls, smoke test.', makes: 'Prod stack', tool: 'The same tracing, now pointed at production.' },
      { n: 10, title: 'Run in production shadow mode', does: 'The agent runs on live cases without acting; SMEs grade it and the current process on the same rubric. Measures cost and latency.', makes: 'Shadow results vs human baseline', tool: 'Online scoring of live traces with the offline graders, side by side with the human result.' },
    ],
  },
  {
    id: 'live', title: 'Go live',
    steps: [
      { n: 11, title: 'Finalize go-live sign-off', does: 'Close to mechanical, because the criteria were agreed in step 5. Fails on no single decision owner, or operations not ready.', makes: 'Go / no-go', tool: 'One report: each acceptance criterion, its threshold, the shadow result.' },
    ],
  },
  {
    id: 'sustain', title: 'Sustain',
    steps: [
      { n: 12, title: 'Plan the rollout', does: 'Phased rollout, human review that eases as trust builds, a rollback trigger, training, change management.', makes: 'Rollout plan', tool: 'The rollback trigger as an alert on a live metric, not a judgment call.' },
      { n: 13, title: 'Maintain the agent', does: 'A named owner, sampled QA on live output, regression evals on every change including model upgrades, drift and cost-per-case alerts, instructions kept in step with the SOP.', makes: 'A maintained agent', tool: 'Regression suite in CI; a model upgrade is just another experiment against the locked set.' },
    ],
  },
];

export const FDE_ARD = ['Business problem and impact', 'Current-state workflow', 'Proposed agent scope', 'Guardrails and human review', 'Evaluation and success criteria', 'Security and governance', 'Roles, risks, and timeline'];

export const FDE_GOLDEN = [
  { rule: 'Freeze inputs as the agent sees them.', why: 'A case that drifts between runs measures the drift, not the agent.' },
  { rule: 'Match production proportions.', why: 'An eval heavy on easy cases reports an accuracy production will never see.' },
  { rule: 'Keep the rationale, not just the label.', why: 'When a label turns out wrong (it happens, especially in small sets), the rationale is how you find out.' },
  { rule: 'Version and lock the set.', why: 'Two scores are only comparable when they ran against the same version.' },
  { rule: 'Keep a held-out set.', why: 'Hillclimbing overfits whatever it can see.' },
  { rule: 'Agree on sensitive data handling.', why: 'Production snapshots carry production data.' },
];
// The `rule` lines are the source's; the `why` lines are ours.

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
