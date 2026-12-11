// ── Partner track: administration and measurement ────────────
// From the seventh course of the Claude Partner Badge: Claude Code path
// (Administration and Measurement), reworked into Glass Box's own words and
// checked against the docs in December 2026. Who can do what in the admin
// console, the pre-flight before the first install, the five observability
// surfaces and the question each one answers, telemetry deployed through
// managed settings, and the four-metric adoption scorecard.
//
// Provenance: `src` is a PARTNER_SOURCES key (data/partner.js); `ours: true`
// renders "Our reading". Where the course says something the docs do not
// confirm, the row says "course claim" in its own text. Pure data, no DOM,
// every field plain text through escHtml except `code`, which renders
// escaped inside <pre>. Rendered by labs/rollout.js.

// ── 1. Roles ─────────────────────────────────────────────────
// What each role can reach that matters to a Claude Code rollout.
export const PR_ROLES = [
  {
    id: 'primary', label: 'Primary Owner', one: 'One per organisation.',
    can: ['Everything an Owner can', 'Turns the Compliance API on (the only role that can)', 'Creates the Analytics API key'],
    src: 'compliance',
  },
  {
    id: 'owner', label: 'Owner', one: 'The people who set policy.',
    can: ['Server-managed settings for Claude Code', 'Org and per-user spend limits', 'Audit log export (Enterprise)', 'The plugins page: availability per plugin and per group'],
    src: 'serverManaged',
  },
  {
    id: 'admin', label: 'Admin', one: 'Runs the seats day to day.',
    can: ['Invite and remove members, assign seats', 'The Claude Code analytics dashboard'],
    cannot: ['The plugins page (unless a custom role grants it)', 'The Compliance API toggle'],
    src: 'analytics',
  },
  {
    id: 'user', label: 'User', one: 'The developer.',
    can: ['Their own sessions, their own user-scope settings', 'Nothing a managed setting has already decided'],
    src: 'settings',
  },
];

// ── 2. Pre-flight: before anyone installs ────────────────────
// Order matters: a setting that lands after the first install has to be
// walked back on every laptop that ran without it.
export const PR_PREFLIGHT = [
  {
    id: 'identity', label: 'Identity',
    do: 'SSO configured and the domain verified. Provisioning: SCIM when the group is large or churns; JIT (accounts created at first sign-in) is a legitimate bridge when SCIM is not ready, as long as the migration has a date.',
    why: 'Go-live does not wait on the ideal state, and neither does it skip the plan to reach it.',
    src: 'course',
  },
  {
    id: 'seats', label: 'Seats and spend',
    do: 'Every pilot developer on a seat that includes Claude Code. An org spend limit and a per-user limit set; where both apply, the lower one wins.',
    why: 'A developer who signs in on the wrong seat type, or hits a limit nobody set on purpose, loses Day 1 to a ticket.',
    src: 'course',
  },
  {
    id: 'managed', label: 'Managed settings',
    do: 'Deployed before the first install: deny rules, the pinned model, the sign-in lock (forceLoginMethod, forceLoginOrgUUID), the MCP allowlist, and the telemetry env block.',
    why: 'Managed settings sit above every other scope, so they only need to land once, but they need to land first.',
    src: 'managed',
  },
  {
    id: 'telemetry', label: 'Telemetry',
    do: 'The OTLP collector reachable from developer machines, and a team label on every session (OTEL_RESOURCE_ATTRIBUTES).',
    why: 'Usage you did not label at the source cannot be split by team afterwards.',
    src: 'monitoring',
  },
  {
    id: 'verify', label: 'Verify on one machine',
    do: 'On a pilot laptop: /status lists Enterprise managed settings among the setting sources, sign-in lands in the right organisation, and the collector receives a metric within a minute.',
    why: 'Thirty seconds on one machine beats a clinic of thirty developers finding it for you.',
    src: 'settings',
  },
];

// ── 3. Five surfaces, five questions ─────────────────────────
// Each surface answers one question. The most common mistake is reaching
// for the one you know rather than the one that holds the answer.
export const PR_SURFACES = [
  {
    id: 'audit', label: 'Audit logs', q: 'What changed in the organisation, and who changed it?',
    holds: 'Admin and member actions: settings, roles, invitations, sign-ins. No conversation content.',
    who: 'Owners and the Primary Owner; Enterprise; export the last 30, 90 or 180 days.',
    src: 'course',
  },
  {
    id: 'otel', label: 'OpenTelemetry', q: 'What did Claude Code actually run on developer machines, and what did it cost?',
    holds: 'Metrics (sessions, lines changed, commits, PRs, tokens, cost, accept/reject decisions, active time) and events (tool results, API requests), streamed to the client’s own collector.',
    who: 'Whoever owns the collector. Opt-in per machine, deployed through managed settings.',
    src: 'monitoring',
  },
  {
    id: 'compliance', label: 'Compliance API', q: 'What was said, and can we keep it, inspect it or delete it?',
    holds: 'An activity feed (who did what, no content) plus chats, files and Claude Code session transcripts on Enterprise sign-in, with a delete scope.',
    who: 'The Primary Owner enables it. Enterprise (and eligible Console organisations for the feed only).',
    src: 'compliance',
  },
  {
    id: 'analytics', label: 'Analytics', q: 'Is the team adopting it?',
    holds: 'The dashboard: active users, sessions, lines accepted, accept rate, and (with the GitHub app) PRs and lines shipped with Claude Code. The Enterprise Analytics API adds per-user engagement, usage and cost.',
    who: 'Admins and Owners see the dashboard; the API key is the Primary Owner’s to create.',
    src: 'analytics',
  },
  {
    id: 'admin', label: 'Admin API', q: 'How do we manage the organisation from a script?',
    holds: 'Members, invitations, workspaces and API keys, programmatically.',
    who: 'Console organisations, with an admin key.',
    src: 'course',
  },
];

// Questions a client actually asks, routed to the surface that answers
// them. `to` is a PR_SURFACES id.
export const PR_ASKS = [
  { q: 'Who raised the spend limit last Tuesday?', to: 'audit' },
  { q: 'Which shell commands did Claude run on the payments team’s laptops?', to: 'otel' },
  { q: 'What did the platform team spend this month, by team?', to: 'otel' },
  { q: 'Did anyone paste customer card numbers into a session, and can we remove it?', to: 'compliance' },
  { q: 'Legal needs everything one engineer discussed, preserved for a case.', to: 'compliance' },
  { q: 'How many of the 40 pilot developers used it this week?', to: 'analytics' },
  { q: 'Who turned off a member’s seat, and when?', to: 'audit' },
  { q: 'Provision 200 workspace members from our HR system.', to: 'admin' },
];

// What the security team does with the Compliance API, and the part of the
// stack each use case plugs into.
export const PR_COMPLIANCE_USES = [
  { id: 'dlp', use: 'Inspect and delete', fits: 'DLP / CASB', text: 'Read prompts and responses close to real time, match them against sensitive-data rules, and delete what should not be kept.' },
  { id: 'siem', use: 'Monitor events', fits: 'SIEM', text: 'Pull the activity feed into the SIEM and correlate it with everything else on user id, email, IP and time.' },
  { id: 'ediscovery', use: 'Preserve and export', fits: 'eDiscovery / legal hold', text: 'Retrieve and keep a named person’s conversations for a matter.' },
  { id: 'posture', use: 'Validate configuration', fits: 'AI security posture management', text: 'Read the organisation’s effective settings and check them against policy.' },
];

export const PR_COMPLIANCE_LIMITS = [
  'Claude Code through Bedrock, Google Cloud or Foundry, or signed in with a Console API key, does not reach the Compliance API: the transcripts come from Enterprise sign-in only.',
  'Sessions under zero data retention are excluded, by definition.',
  'The activity feed records who did what and when, never the prompt text.',
  'Recording starts when it is turned on. Nothing before that is backfilled.',
];

// ── 4. Telemetry through managed settings ────────────────────
export const PR_OTEL_CODE = `// managed-settings.json: every machine, no opt-out
{
  "env": {
    "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
    "OTEL_METRICS_EXPORTER": "otlp",
    "OTEL_LOGS_EXPORTER": "otlp",
    "OTEL_EXPORTER_OTLP_PROTOCOL": "grpc",
    "OTEL_EXPORTER_OTLP_ENDPOINT": "https://otel.acme.internal:4317",
    "OTEL_RESOURCE_ATTRIBUTES": "department=platform,team.id=payments,cost_center=cc-4410"
  }
}`;

export const PR_OTEL_NOTES = [
  { k: 'Switch', v: 'Nothing is exported until CLAUDE_CODE_ENABLE_TELEMETRY=1. The exporters are console, otlp, prometheus (metrics) or none.' },
  { k: 'Where it lives', v: 'The env block of managed settings. There is no "telemetry" settings key, whatever older material says.' },
  { k: 'Chargeback', v: 'OTEL_RESOURCE_ATTRIBUTES stamps every metric with the team. Values are key=value pairs, comma-separated, no spaces.' },
  { k: 'Cost', v: 'claude_code.cost.usage, in USD, a counter that grows after every API request (attributes include model, effort, skill, plugin, MCP server). An estimate: reconcile against the bill.' },
  { k: 'Privacy defaults', v: 'Prompt text, tool details and tool content are all off by default (OTEL_LOG_USER_PROMPTS, OTEL_LOG_TOOL_DETAILS, OTEL_LOG_TOOL_CONTENT). Turning them on is a decision for the client’s privacy review.' },
  { k: 'Cadence', v: 'Metrics export every 60 seconds by default, logs every 5.' },
];

// The two places a team label can come from. Both are real; neither is
// a dashboard someone reads at month-end.
export const PR_LABEL_ROUTES = [
  { id: 'otel', label: 'OTel resource attributes', text: 'A label on every metric, set once per team in managed settings (per-group configurations on Enterprise, or one file per device group). Query cost.usage by the label.', src: 'monitoring' },
  { id: 'gateway', label: 'An LLM gateway', text: 'Every developer or team gets its own gateway credential, so the gateway tracks usage and enforces budgets by person or team. Claude Code also sends session headers (x-claude-code-session-id, plus agent ids for subagents), so a gateway that logs them can attribute spend per session and per subagent.', src: 'gatewayProto' },
];

// ── 5. The scorecard ─────────────────────────────────────────
// Four numbers, each rated against a target. The course: Green at or above
// target, Amber within 15% of it, Red below the threshold. Its own worked
// example rates 48% against a 60% target Amber, so for the percentage
// metrics we read the band as 15 points (ours).
export const PR_SCORE = [
  {
    id: 'dau', label: 'Daily active users', unit: '% of seats', min: 20, max: 100, step: 1, val: 48,
    target: 60, amber: 45, dir: 'up', where: 'Analytics dashboard',
    means: 'Is it in the workflow at all? Target: 60% of the cohort by week 3.',
  },
  {
    id: 'spu', label: 'Sessions per user per day', unit: 'sessions', min: 0.5, max: 4, step: 0.1, val: 1.6,
    target: 2, amber: 1.5, dir: 'up', where: 'Analytics, or OTel session.count with active_time.total',
    means: 'Opened, or relied on? Two to three a day; under 1.5 means it is opened, not built in.',
  },
  {
    id: 'ret', label: 'Retention past week 2', unit: '% still active', min: 40, max: 100, step: 1, val: 84,
    target: 80, amber: 65, dir: 'up', where: 'Analytics cohort view',
    means: 'Novelty or habit? Below 80% after week 2 predicts churn at expansion.',
  },
  {
    id: 'cost', label: 'Cost per developer per day', unit: 'USD', min: 0.5, max: 12, step: 0.1, val: 3.1,
    target: 5, amber: 5.75, dir: 'down', where: 'OTel cost.usage, or the spend report',
    means: 'Tracking the budget the sponsor agreed? Here the budget is $5, so Amber runs to 15% over.',
  },
];

export const PR_SCORE_RULES = [
  'One sentence per metric on what drives it. “DAU 52%” with no context tells the champion nothing.',
  'Lead with the overall colour, then the metric that carries the expansion decision. Detail waits for questions.',
  'Any Red arrives with a remediation plan, not just a number.',
  'Missing baseline? Present progress against the four targets, say plainly that the before/after case cannot be made, and recommend the baseline for the next rollout. Never ask developers to estimate one after the fact: an invented baseline is worse than none.',
];

// A few developers carrying a big share of the spend.
export const PR_SUPERUSER = {
  sign: 'A handful of developers account for a third or more of the spend, and the rest of the cohort looks normal.',
  read: 'The usual cause is the most capable model on every task, routine ones included. Not a seat problem, not a limit problem, and not proof they are the best users.',
  move: 'Coach model-to-task matching: the default model for routine work, the top tier for architecture and hard debugging. Then watch cost.usage by model for those users.',
  src: 'course',
};

export const PR_ROI = {
  frame: 'Cost per session against what a developer’s time costs. At $3.10 a day and 1.6 sessions, an AI-assisted session costs under $2; a fully loaded developer day runs to hundreds. Give finance the inputs and let them do the division.',
  src: 'course',
};
