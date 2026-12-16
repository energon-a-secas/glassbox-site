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
  noise: {
    label: 'Quantifying infrastructure noise in agentic coding evals (Anthropic Engineering)',
    url: 'https://www.anthropic.com/engineering/infrastructure-noise',
    kind: 'anthropic', date: 'Feb 2026',
  },
  stats: {
    label: 'A statistical approach to model evaluations (Anthropic research)',
    url: 'https://www.anthropic.com/research/statistical-approach-to-model-evals',
    kind: 'anthropic', date: 'Nov 2024',
  },
  // Eval frameworks, cited only for how they write a task down.
  inspect: {
    label: 'Inspect (UK AI Security Institute): Tasks and Scorers',
    url: 'https://inspect.aisi.org.uk/tasks.html',
    kind: 'framework', date: 'docs, Dec 2026',
  },
  promptfoo: {
    label: 'promptfoo: Assertions and metrics',
    url: 'https://www.promptfoo.dev/docs/configuration/expected-outputs/',
    kind: 'framework', date: 'docs, Dec 2026',
  },
  braintrust: {
    label: 'Braintrust: Run evaluations in code',
    url: 'https://docs.braintrust.dev/evaluate/run-in-code',
    kind: 'framework', date: 'docs, Dec 2026',
  },
  harbor: {
    label: 'Harbor: Tasks (the format Terminal-Bench 2.0 ships in)',
    url: 'https://docs.harborframework.com/tasks/overview',
    kind: 'framework', date: 'docs, Dec 2026',
  },
  // Inference: what one call reports and what it costs (Metrics lab).
  // Appended last so every earlier chip keeps its number.
  latency: {
    label: 'Reducing latency (Claude docs)',
    url: 'https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency',
    kind: 'anthropic', date: 'docs, Dec 2026',
  },
  ratelimits: {
    label: 'Rate limits (Claude docs)',
    url: 'https://platform.claude.com/docs/en/api/rate-limits',
    kind: 'anthropic', date: 'docs, Dec 2026',
  },
  apierrors: {
    label: 'Claude API errors (Claude docs)',
    url: 'https://platform.claude.com/docs/en/api/errors',
    kind: 'anthropic', date: 'docs, Dec 2026',
  },
  stops: {
    label: 'Stop reasons and fallback (Claude docs)',
    url: 'https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons',
    kind: 'anthropic', date: 'docs, Dec 2026',
  },
  pricing: {
    label: 'Pricing (Claude docs)',
    url: 'https://platform.claude.com/docs/en/about-claude/pricing',
    kind: 'anthropic', date: 'docs, read 16 Dec 2026',
  },
  batch: {
    label: 'Batch processing (Claude docs)',
    url: 'https://platform.claude.com/docs/en/build-with-claude/batch-processing',
    kind: 'anthropic', date: 'docs, Dec 2026',
  },
  thinking: {
    label: 'Thinking (Claude docs)',
    url: 'https://platform.claude.com/docs/en/build-with-claude/thinking',
    kind: 'anthropic', date: 'docs, Dec 2026',
  },
  releases: {
    label: 'Claude Platform release notes',
    url: 'https://platform.claude.com/docs/en/release-notes/overview',
    kind: 'anthropic', date: 'docs, Dec 2026',
  },
  agents: {
    label: 'Building effective agents: the routing workflow (Anthropic Engineering)',
    url: 'https://www.anthropic.com/engineering/building-effective-agents',
    kind: 'anthropic', date: '19 Dec 2024',
  },
  frugal: {
    label: 'FrugalGPT: LLM cascades (Chen, Zaharia, Zou; arXiv 2305.05176)',
    url: 'https://arxiv.org/abs/2305.05176',
    kind: 'secondary', date: '2023, TMLR 2024',
  },
  routellm: {
    label: 'RouteLLM: learning to route between a strong and a weak model (arXiv 2406.18665)',
    url: 'https://arxiv.org/abs/2406.18665',
    kind: 'secondary', date: '2024, ICLR 2025',
  },
  otel: {
    label: 'OpenTelemetry: semantic conventions for generative AI metrics (Development status)',
    url: 'https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-metrics.md',
    kind: 'framework', date: 'spec, Dec 2026',
  },
  btmonitor: {
    label: 'Braintrust: Monitor production (dashboards and alerts)',
    url: 'https://docs.braintrust.dev/deploy/monitor',
    kind: 'framework', date: 'docs, Dec 2026',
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
    { when: 'Dec 2026', text: 'The FDE team publishes its own five-phase, thirteen-step method for taking one agent from idea to production (the backbone of this track).', src: 'ideas' },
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
// src and the view renders it under the "Our reading" badge. `skills` names
// the Cerebrotrust agent skills that do that work (data/agent-skills.js,
// generated); the step-to-skill mapping is ours too.
export const FDE_PHASES = [
  {
    id: 'prioritize', title: 'Prioritize',
    steps: [
      { n: 1, title: 'Prioritize the use case', does: 'Two checkpoints (agent-shaped? ready?) route each candidate to build, delay, redirect or backlog.', makes: 'A route per use case', tool: 'A scored intake form, so every candidate is judged on the same fifteen questions.', skills: ['cerebrotrust-intake'] },
    ],
  },
  {
    id: 'discover', title: 'Discover and design',
    steps: [
      { n: 2, title: 'Discover the use case', does: 'SME deep-dives, end-to-end workflow observation, baseline metrics (volume, cycle time, error rate, quality). The Agent Requirement Document starts on day one.', makes: 'Baselines + ARD', tool: 'Record the human baseline in the same units the agent will later be scored in.', skills: ['cerebrotrust-intake'] },
      { n: 3, title: 'Design the agent architecture', does: 'Reimagine the target process; define triggers, tools, decision points, escalation paths and sub-agents.', makes: 'Architecture', tool: 'Name each decision point now: each becomes a span to trace and a place a grader can look.', skills: ['cerebrotrust-instrument'] },
      { n: 4, title: 'Design the agent platform', does: 'MCP servers (usually one per source system), a sandboxed runtime, supporting infrastructure; shared per enterprise or business unit.', makes: 'Platform design', tool: 'Mock MCP servers that replay production snapshots: the same servers later serve the evals.', skills: ['cerebrotrust-replay'] },
      { n: 5, title: 'Design the acceptance criteria', does: 'Accuracy targets, critical errors, human-in-the-loop checkpoints, entitlements, interaction design, business metrics. Agreed in writing before the build.', makes: 'Signed acceptance criteria', tool: 'Encode each criterion as a scorer with a threshold, so go-live can be read off a dashboard.', skills: ['cerebrotrust-expectations'] },
    ],
  },
  {
    id: 'build', title: 'Build, evaluate, prove it in production',
    steps: [
      { n: 6, title: 'Build the agent prototype', does: 'From the SOP and ARD: system prompt, skills, tools and knowledge sources.', makes: 'Prototype', tool: 'Trace every run from the first one: prompt, tool calls, tokens, latency, cost.', skills: ['cerebrotrust-instrument'] },
      { n: 7, title: 'Create the evals', does: 'A golden dataset from production snapshots served through mock MCP servers; code graders where answers match, model graders on SME rubrics for judgment.', makes: 'Versioned golden set + graders', tool: 'Promote traces into a versioned, locked dataset; keep a held-out split.', skills: ['cerebrotrust-compare-models', 'cerebrotrust-replay'] },
      { n: 8, title: 'Hillclimb on the evals', does: 'Run the full set (several trials per case), SMEs read traces, cluster failures, fix the most common mode first, rerun for regressions. Set a budget and a stop rule.', makes: 'An agent that meets the criteria', tool: 'Experiment-over-experiment diffs per case, and failure clustering across traces.', skills: ['cerebrotrust-investigate', 'cerebrotrust-compare-models'] },
      { n: 9, title: 'Set up the prod environment', does: 'Promote the stack, repoint tools to production, identity and access controls, smoke test.', makes: 'Prod stack', tool: 'The same tracing, now pointed at production.', skills: ['cerebrotrust-instrument'] },
      { n: 10, title: 'Run in production shadow mode', does: 'The agent runs on live cases without acting; SMEs grade it and the current process on the same rubric. Measures cost and latency.', makes: 'Shadow results vs human baseline', tool: 'Online scoring of live traces with the offline graders, side by side with the human result.', skills: ['cerebrotrust-shadow'] },
    ],
  },
  {
    id: 'live', title: 'Go live',
    steps: [
      { n: 11, title: 'Finalize go-live sign-off', does: 'Close to mechanical, because the criteria were agreed in step 5. Fails on no single decision owner, or operations not ready.', makes: 'Go / no-go', tool: 'One report: each acceptance criterion, its threshold, the shadow result.', skills: ['cerebrotrust-report'] },
    ],
  },
  {
    id: 'sustain', title: 'Sustain',
    steps: [
      { n: 12, title: 'Plan the rollout', does: 'Phased rollout, human review that eases as trust builds, a rollback trigger, training, change management.', makes: 'Rollout plan', tool: 'The rollback trigger as an alert on a live metric, not a judgment call.', skills: ['cerebrotrust-rollout'] },
      { n: 13, title: 'Maintain the agent', does: 'A named owner, sampled QA on live output, regression evals on every change including model upgrades, drift and cost-per-case alerts, instructions kept in step with the SOP.', makes: 'A maintained agent', tool: 'Regression suite in CI; a model upgrade is just another experiment against the locked set.', skills: ['cerebrotrust-rollout', 'cerebrotrust-compare-models'] },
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


export const FDE_ACCEPTANCE = [
  { k: 'Accuracy targets', v: 'How each is measured, including sampling coverage and regression testing; set by risk tier.' },
  { k: 'Critical errors', v: 'A short list, agreed with risk and compliance, of mistakes the agent must never make or must always catch.' },
  { k: 'Human-in-the-loop checkpoints', v: 'Guardrails on high-risk or irreversible actions.' },
  { k: 'Entitlements', v: 'Which systems and data the agent can read or write, and what stays human-only.' },
  { k: 'Interaction', v: 'How the agent is triggered, where users see its output, how they escalate or override it.' },
  { k: 'Business metrics', v: 'Leading and lagging measures, and how each is baselined.' },
];

// The three points in the method where a decision is made and written down.
// Step numbers index FDE_PHASES. Sourced: the method names each of them.
export const FDE_GATES = [
  { at: 1, label: 'Route', text: 'Two checkpoints send the use case to build, delay, redirect or backlog.' },
  { at: 5, label: 'Criteria signed', text: 'Acceptance criteria agreed in writing before the build starts.' },
  { at: 11, label: 'Go / no-go', text: 'Near-mechanical, because it is read against the criteria from step 5.' },
];

// ── 4. Beyond Foundations ────────────────────────────────────
// The ladder. The two Academy badges are sourced; placing the Foundations
// exam on the first rung is ours (the Academy page does not mention it).
export const FDE_LADDER = [
  { label: 'Claude Certified Architect, Foundations', what: 'Know how the pieces work: the agent loop, tools and MCP, Claude Code config, prompting, context.', ours: true },
  { label: 'Claude Resident Engineer', what: 'Badge for passing the Academy’s initial multi-day programme: use-case selection, security review and handover, practised in a simulated enterprise deployment.', src: 'academy' },
  { label: 'Claude Frontier Deployed Engineer', what: 'Badge for passing the end-of-residency assessment, after leading a real Claude use case at your own organisation for 12 weeks. First expected early 2027.', src: 'academy' },
];

// Each exam domain, and where the FDE method puts it to work. The mapping is
// ours; the step numbers point at FDE_PHASES, which is sourced.
export const FDE_BRIDGE = [
  { domain: 'd1', steps: [3, 6], use: 'Triggers, decision points, escalation paths and sub-agents are designed in step 3 and built in step 6. Coordinator/subagent is the shape of most of them.' },
  { domain: 'd2', steps: [4, 7], use: 'One MCP server per source system is the platform. The same servers, pointed at snapshots, become the eval environment.' },
  { domain: 'd3', steps: [6, 13], use: 'Skills, hooks and CLAUDE.md are how the agent’s instructions stay in step with the SOP once it is live.' },
  { domain: 'd4', steps: [6, 8], use: 'The system prompt is written from the SOP; hillclimbing is mostly prompt, tool and skill patches against the eval set.' },
  { domain: 'd5', steps: [7, 10], use: 'Frozen inputs, structured errors and escalation paths are what the golden set and shadow mode actually test.' },
];

// The layered ownership model. `talk` states the customer layer / shared
// platform split; `jdFde` the feedback into Product and Engineering; `ideas`
// the platform contents.
export const FDE_LAYERS = [
  { id: 'customer', label: 'Customer layer', items: ['SOPs and decision logic', 'Source systems', 'SMEs and the business DRI'], src: 'talk' },
  { id: 'platform', label: 'Shared platform', items: ['MCP servers, one per system', 'Sandboxed runtime', 'Eval suite and runbooks'], src: 'ideas' },
  { id: 'anthropic', label: 'Anthropic', items: ['Claude models', 'Agent SDK, Claude Code', 'MCP, agent skills'], src: 'jdHead' },
];

// What the FDE is trying to move, in the units the organisation is measured
// in (jdHead) and the units the method baselines (ideas).
export const FDE_GOALS = [
  { k: 'Time to value', v: 'From idea to a production agent. Prototypes take days; the work is in access, SME time and sign-off.', src: 'jdHead' },
  { k: 'Adoption', v: 'Phased rollout with human review that eases as trust builds.', src: 'ideas' },
  { k: 'Production milestones', v: 'Shadow mode, go-live sign-off, rollout. Each read against criteria agreed up front.', src: 'ideas' },
  { k: 'Business ROI', v: 'Against the baselines taken on day one: volume, cycle time, error rate, quality, cost per case.', src: 'ideas' },
  { k: 'Repeatability', v: 'Codified deployment patterns, fed back to Product and Engineering, so the next engagement starts further along.', src: 'jdFde' },
];

// ── 5. For agents: the method as pullable skills ─────────────
// The per-step `skills` above point at Cerebrotrust's agent skills, published
// here by scripts/export-skills.mjs (data/agent-skills.js is generated). Each
// way to pull them is a fact about Cerebrotrust and this site, so none needs a
// source; the step-to-skill mapping is ours. `how` is plain text, `code` is
// rendered in <code> through escHtml.
export const FDE_SKILL_PULL = [
  { k: 'Any agent, over HTTP', how: 'Fetch the discovery index, pick a skill by its description, fetch its SKILL.md and check the sha256 digest.', code: 'https://glassbox.neorgon.com/.well-known/agent-skills/index.json' },
  { k: 'Claude Code', how: 'Install the plugin: the skills, plus the MCP server that runs them against your traces.', code: '/plugin marketplace add LucianoAdonis/cerebrotrust' },
  { k: 'Any MCP client', how: 'Register the Cerebrotrust MCP server; the skills are its prompts and its get_skill tool.', code: 'claude mcp add cerebrotrust -- python -m cerebrotrust mcp' },
];
