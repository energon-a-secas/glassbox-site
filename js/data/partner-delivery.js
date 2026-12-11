// ── Partner track: delivery methodology and the capstone ─────
// From the eighth course of the Claude Partner Badge: Claude Code path
// (Delivery Methodology) and its capstone, reworked into Glass Box's own
// words. The course's own scenarios are not repeated; the capstone walk
// below is a new client with new calls, built on the same lessons.
//
// Provenance: `src` is a PARTNER_SOURCES key (data/partner.js); `ours: true`
// renders "Our reading". Pure data, no DOM, plain text through escHtml.
// Rendered by labs/rollout-delivery.js.

// ── 1. Qualify the use case ──────────────────────────────────
export const PD_GAIN = [
  { id: 'marginal', label: 'Marginal gain', tag: 'Same work, faster', text: 'Autocomplete, boilerplate, inline docs. Real, but diffuse and hard to isolate in 30 days. Good for adoption momentum; it will not carry a CIO readout on its own.' },
  { id: 'structural', label: 'Structural gain', tag: 'Different work becomes possible', text: 'Four people for six weeks becomes two people for two. The unit of work changes, the ROI is measurable before Day 30, and it anchors the renewal.' },
];

export const PD_WINS = [
  { label: 'Code modernisation', text: 'Legacy stacks, language translation, dependency upgrades across a large codebase. Claude carries the volume, people make the architecture calls.' },
  { label: 'New feature build', text: 'Spec to working code with Claude in the whole loop. Headline metric: spec-to-working-code time.' },
  { label: 'Migration', text: 'Framework or platform moves at scale. Headline metric: PR cycle time.' },
];

// The four criteria. Each toggles in the qualifier.
export const PD_CRITERIA = [
  { id: 'volume', label: 'Volume', test: 'Does the task recur often enough to produce data inside 30 days? A one-off fails, however hard it is.' },
  { id: 'complexity', label: 'Complexity', test: 'Would a senior engineer need weeks? If a junior could do it in an afternoon, the gain is marginal.' },
  { id: 'measure', label: 'Measurability', test: 'Is there a before number you can capture now (PR cycle time, hours on the task)? Complex but unmeasurable is a risk, not a pilot.' },
  { id: 'ready', label: 'Developer readiness', test: 'Is the cohort available, installed and willing? Weak readiness can often be fixed before kickoff.' },
];

// Verdict from (structural?, which criteria hold). Ours: the course gives
// the criteria and the "supporting example" rule; the routing is ours.
export function qualify(structural, met) {
  const has = (k) => met.includes(k);
  if (!has('measure')) return { tone: 'stop', label: 'Not a pilot candidate', text: 'Without a number you can capture before Day 1, a strong use case is a risk: nothing at Day 30 will prove it.' };
  if (!structural) return { tone: 'wait', label: 'A supporting example', text: 'Keep it, inside a pilot anchored on a structural use case. On its own it reads as “faster autocomplete”, and mixing it in as an equal muddies attribution.' };
  if (!has('volume')) return { tone: 'stop', label: 'Too rare to measure', text: 'It will not recur enough in 30 days to produce a before/after. Look for the recurring version of the same work.' };
  if (!has('complexity')) return { tone: 'wait', label: 'Check the gain is structural', text: 'If a junior could do it in an afternoon, the change in the unit of work is small. Re-score before anchoring on it.' };
  if (!has('ready')) return { tone: 'wait', label: 'Fix readiness, then go', text: 'The use case qualifies. Readiness is a pre-kickoff blocker: install, seats, cohort time. Clear it before Day 1.' };
  return { tone: 'go', label: 'Anchor the pilot on it', text: 'Structural, recurring, measurable, with a ready cohort. Lock the scope; anything new that turns up goes on the phase-two list.' };
}

export const PD_MODES = [
  { id: 'm1', label: 'Mode 1: two-day training', text: 'Code 101 and admin setup as a standalone event. Fast, and it produces adoption signals, but no ROI: no measurement window, no use-case owner, no baseline.' },
  { id: 'm2', label: 'Mode 2: 30 to 45 day program', text: 'Training plus a structured activation: pre-kickoff setup, a defined use case, a midpoint check around Day 20 to 25, and a readout the champion presents. ROI data exists because measurement was built before Day 1.' },
];

// ── 2. Pilot design ──────────────────────────────────────────
export const PD_PILOT = [
  { k: 'Cohort', v: 'Who is in the pilot decides what the data can claim. Pick use-case owners who look like the wider team, not the enthusiasts: early adopters inflate usage and do not extrapolate. Size and seniority matter less than fit.' },
  { k: 'Scope', v: 'Precise, and locked. A new use case that appears mid-pilot is logged for phase two, not added.' },
  { k: 'Duration', v: 'Long enough for two full cycles of the task, so there is a before-and-after inside the window.' },
  { k: 'Success criteria', v: 'Four parts, agreed before kickoff: the baseline, the threshold, how it is measured, and the date it is read.' },
  { k: 'Baseline', v: 'Captured before Day 1: PR cycle time for the target work, self-reported hours on the task, a satisfaction score. It is the ROI denominator; a baseline reconstructed later is a negotiation, not data.' },
];

export const PD_METRICS = [
  { label: 'Developer productivity', text: 'Feature time, prototyping speed, accept rate. From PR analytics, Jira, sprint data.' },
  { label: 'Code quality', text: 'First-pass review success, security-fix speed, coverage. Shows whether speed cost quality.' },
  { label: 'Usage and adoption', text: 'Daily and weekly actives, share still using it at Day 30, time in tool.' },
  { label: 'Sentiment', text: 'Developer NPS, short surveys, other teams asking. The leading indicator for expansion.' },
];

export const PD_HEADLINE = 'One headline number, stated before and after, plus one business translation the CIO can repeat: “PR cycle time down 34%” becomes “the team ships 1.4 times the features per sprint”.';

// ── 3. The adoption curve ────────────────────────────────────
export const PD_CURVE = [
  { id: 's1', when: 'Week 1', label: 'Supervised', text: 'Every action approved by hand. Velocity often drops. Expected: do not intervene on speed.', help: 'Technical calibration, the first CLAUDE.md commit.' },
  { id: 's2', when: 'Weeks 2–3', label: 'Increasing autonomy', text: 'More approved up front, larger chunks, plan mode, auto-accept on low-risk work. CLAUDE.md quality starts to show.', help: 'Delegation-pattern review, plan mode, a Code 201 session. Watch for the plateau.' },
  { id: 's3', when: 'Weeks 3–4', label: 'Agentic, for defined tasks', text: 'Specific task types handed off with light supervision. PR cycle time moves here.', help: 'Auto-accept for named task classes, hooks, structuring agentic tasks.' },
  { id: 's4', when: 'Day 30+', label: 'Institutional', text: 'Routine. The team has norms about what to delegate and how to brief. Cannot be forced earlier.', help: 'Write down what worked: it belongs in the CLAUDE.md.' },
];

export const PD_DYNAMICS = [
  { label: 'The week-one dip', text: 'Velocity falls before it rises: people are learning an interaction model, not a tool. Low, uneven usage in week one is calibration, not a reason to retrain.' },
  { label: 'The plateau', text: 'After the dip many settle on one or two delegation patterns and stop. Flat PR cycle time with steady usage is the signature. A plateau looks like adoption; it is not.' },
];

// The intervene test. `kind` picks the response.
export const PD_STUCK = {
  rule: 'Before helping, ask which problem it is. Can they not get Claude to do what they want (wrong output, a prompt that does not land, context trouble)? That is a Claude Code problem: help now. Are they doing their old work with Claude as faster autocomplete? That is a workflow problem: coach the delegation pattern.',
  loop: 'Iterating changes the result. Looping changes the shape of the answer while the same failure comes back. Three tries with the same miss is looping: stop, check whether the task is the right size for where they are on the curve, then decide.',
};

// ── 4. Six failure modes ─────────────────────────────────────
export const PD_FAILS = [
  { id: 'baseline', label: 'No baseline', sign: 'At Day 30 there is no before. The sponsor has nothing to repeat.', pre: 'A baseline sprint the week before kickoff. Not negotiable.' },
  { id: 'champion', label: 'No champion', sign: 'Usage falls off 30 to 60 days after you leave. Nobody owns the CLAUDE.md.', pre: 'Champion named by Day 15; handoff prep starts in the active pilot.' },
  { id: 'marginal', label: 'Use case too marginal', sign: 'High usage, flat metrics. The sponsor expected a change and saw a speed-up.', pre: 'Run the structural-vs-marginal qualification before scoping.' },
  { id: 'stuck', label: 'Stuck in supervised mode', sign: 'Usage plateaus after week one; “it is slow”; PR cycle time unchanged.', pre: 'Weekly CoE touchpoint with usage review; workflow coaching for whoever stalled.' },
  { id: 'stale', label: 'CLAUDE.md left to rot', sign: 'Claude drifts back to generic behaviour as the code moves. Trust erodes.', pre: 'A weekly CLAUDE.md review, written into the champion’s role.' },
  { id: 'nobiz', label: 'Readout with no business number', sign: 'Usage charts and quotes, no translation. The CIO talks cost, not value.', pre: 'Lock the headline metric and its business translation before Day 1.' },
];

// ── 5. The 30 days ───────────────────────────────────────────
export const PD_PHASES = [
  { id: 'pre', when: 'Before Day 1', label: 'Pre-kickoff discovery', does: 'Qualify the use case, confirm the cohort, pull the baseline from version control, draft the pilot CLAUDE.md.', exit: 'Baseline captured, CLAUDE.md drafted, cohort confirmed, kickoff date set.' },
  { id: 'w1', when: 'Week 1', label: 'Onboarding sprint', does: 'Everyone installs against the approved configuration and runs first tasks supervised. First office hours on Day 3 or 4.', exit: 'The whole cohort is active; no install blockers open.' },
  { id: 'w23', when: 'Weeks 2–3', label: 'Active pilot', does: 'CoE touchpoints on Day 8 and Day 15: usage review, one coaching action per stalled developer, a CLAUDE.md check. Champion candidate spotted in week three.', exit: 'At least half the cohort past supervised mode; a champion candidate named.' },
  { id: 'w4', when: 'Week 4', label: 'Ramp and showcase prep', does: 'Metrics against the success criteria, the readout and its CIO narrative, the champion handoff: CLAUDE.md review, command catalogue, escalation path. Readout to the sponsor 48 hours ahead.', exit: 'Readout sent, champion briefed, the four close artifacts complete.' },
  { id: 'd30', when: 'Day 30', label: 'Showcase and readout', does: 'Two or three cohort developers demo on real code. Headline number first. Then phase two: what it covers, who the champion is, what the next 90 days unlock.', exit: 'The sponsor was in the room. If they cannot be, reschedule.' },
];

// ── 6. A clean close ─────────────────────────────────────────
export const PD_CLOSE = [
  { label: 'The Delivery Plan Pack', text: 'All four sections: qualification, pilot design, ROI scorecard, champion plan. It anchors the renewal and scopes phase two.' },
  { label: 'CLAUDE.md files and a command catalogue', text: 'An enterprise-level CLAUDE.md, at least one repo CLAUDE.md for the pilot project, three to five documented commands. Shipped as a versioned plugin with pinned MCP dependencies, ready for the client’s CoE.' },
  { label: 'The Day 30 readout', text: 'Against the agreed success criteria, headline first, delivered with the executive sponsor present.' },
  { label: 'A named champion and an escalation path', text: 'A person, a role description, a line back to the partner, and the 30-day check-in date written down.' },
];

// What does not belong in the close, and why. Ours: the course names the
// four artifacts; this list is what a reader tends to add.
export const PD_NOT_CLOSE = [
  { label: 'A support or model-update commitment (an SLA)', why: 'A partner cannot promise model updates or Anthropic’s support terms, and the close is about the client owning the deployment, not renting the consultant. Promises you cannot keep are the overpromise lure in contract form.' },
  { label: 'Anyone’s personal user-scope settings in the plugin', why: 'Personal preferences and credentials stay personal. The plugin carries what the team shares.' },
  { label: 'Roadmap assurances', why: 'Write gaps down as gaps. Nobody at the partner can commit Anthropic’s roadmap.' },
];

export const PD_READY = {
  not: 'Uses it well, defers every troubleshooting question to you, has never edited the CLAUDE.md, cannot explain the measurement stack. A capable user, not an owner.',
  yes: 'Has updated the CLAUDE.md unprompted, answers the team’s basic questions, reads the scorecard, and knows where to escalate.',
};

// ── 7. The capstone, walked on a new client ──────────────────
// Four decisions across the 30 days. Our scenarios, built on the
// capstone's four exercises (refactor, test generation, CI, troubleshooting).
export const PD_CAPSTONE = {
  client: 'Kestrel Freight',
  brief: 'Twelve developers, a logistics monolith being split into services, Enterprise direct behind a corporate gateway. You are the partner on a Mode 2 activation.',
  steps: [
    {
      id: 'cap-1', stage: 'Day 3 · Multi-file refactor',
      ask: 'The refactor touches routing, invoicing and a legacy rates module whose tests fail at random. The team wants one subagent per module, all at once. What do you set up?',
      options: [
        { label: 'All three in parallel, review together', tone: 'weak', says: 'Fast, until the flaky suite produces a red run nobody can attribute, on the day the team is deciding whether to trust the tool.' },
        { label: 'Parallel subagents for routing and invoicing; rates waits until the team has looked at its tests', tone: 'strong', says: 'Isolation is why subagents work: each sees only its module, so one failure does not spread. An unstable suite would make the rates result unreadable, so it goes second.' },
        { label: 'All three in sequence: parallel work is too advanced for Day 3', tone: 'ok', says: 'Safe but slow, and the reason is wrong: isolation is exactly what makes parallel work safe on independent modules.' },
        { label: 'Fix the rates tests first, then run everything', tone: 'ok', says: 'Not wrong, but it turns the first exercise into a test-repair project and stalls the two modules that are ready.' },
      ],
    },
    {
      id: 'cap-2', stage: 'Day 8 · Test generation',
      ask: 'A developer has spent 40 minutes on generated tests that compile but check the wrong behaviour. They have re-prompted three times; each answer is restructured, the miss is the same. What do you do?',
      options: [
        { label: 'Leave them: struggling is part of the curve', tone: 'weak', says: 'The week-one dip is normal; repeating the same miss is not progress. Leaving them teaches them the tool does not work.' },
        { label: 'Pull their OTel numbers first', tone: 'ok', says: 'Data helps later. Right now you have a direct observation that answers the question.' },
        { label: 'Step in: this is looping, not iterating. Check whether the task fits where they are, then decide', tone: 'strong', says: 'Same failure, three shapes. Find out whether the ask is too big or under-specified for week two before choosing to coach or re-scope.' },
        { label: 'Hand it to the champion', tone: 'weak', says: 'There is no champion yet on Day 8, and this is exactly the call the partner is there for.' },
      ],
    },
    {
      id: 'cap-3', stage: 'Day 14 · Into CI',
      ask: 'The first GitHub Actions run fails with a connection timeout. The developer’s laptop works, the key is correct and stored as an Actions secret. Where do you look first?',
      options: [
        { label: 'ANTHROPIC_BASE_URL in the workflow', tone: 'strong', says: 'The runner does not inherit the laptop’s gateway configuration. Without the gateway URL it tries the public API, and the corporate network drops it.' },
        { label: 'Rotate the API key', tone: 'weak', says: 'A bad key gives an authentication error, not a timeout.' },
        { label: 'Raise the job’s timeout', tone: 'weak', says: 'A blocked route does not unblock with patience.' },
        { label: 'Re-run with --verbose and read the logs', tone: 'ok', says: 'Reasonable, and it will show the host it tried. The base URL is still the first thing to check.' },
      ],
    },
    {
      id: 'cap-4', stage: 'Week 4 · Something is off',
      ask: 'Developers say suggestions feel “slightly off for our code”: not wrong, not right. CI is green, OTel shows nothing odd, the services split has moved on since Day 3. Most likely cause?',
      options: [
        { label: 'The model changed underneath them', tone: 'weak', says: 'Possible in principle, but nothing points to it, and the client’s own context has visibly aged.' },
        { label: 'They are using it beyond the pilot scope', tone: 'ok', says: 'Worth checking, but it does not explain “off for our code” on in-scope work.' },
        { label: 'Switch them to a more verbose output style', tone: 'weak', says: 'Style changes presentation, not what Claude knows about the codebase.' },
        { label: 'The CLAUDE.md still describes the Day 3 codebase', tone: 'strong', says: 'Context drift. Review the architecture and conventions sections with the champion and make the review a standing job.' },
      ],
    },
  ],
  late: [
    { label: 'Context drift', text: 'The CLAUDE.md has not moved since Day 3; the code has.' },
    { label: 'Permission creep', text: 'Access widened through the pilot, worst in CI, where nobody is watching. Re-check the tool scope against the real workflow.' },
    { label: 'A hidden plateau', text: 'Early adopters are agentic; a quiet segment is still supervised. Find them in the data before the readout.' },
    { label: 'Pipeline variability', text: 'Same prompt, different output: usually missing context or an unconstrained format, not a pipeline bug.' },
  ],
};
