// ── Partner track: Claude Code delivery ──────────────────────
// The material between the Foundations exam and the FDE track: how a
// consultant scopes, installs and deploys Claude Code for a client. The
// backbone is Anthropic's partner learning path for the "Claude Partner
// Badge: Claude Code" (this file: Product Foundations, Installation and
// Environments, Deployment Architecture), reworked into Glass Box's own
// scenarios. Nothing here is the course's wording.
//
// The course is partner-only and dated in places, so every fact that can
// go stale was checked against code.claude.com in December 2026. Where the
// course and the docs disagree, the docs win and PARTNER_FIXES says so.
//
// Provenance works like the FDE track: `src` is a PARTNER_SOURCES key
// (rendered as a numbered link), `ours: true` renders "Our reading".
// Pure data, no DOM. Rendered by labs/partner.js and its partial
// labs/partner-install.js. Escaping: every field is plain text and goes
// through escHtml, except `cmd` fields, which render inside <code> escaped.

export const PARTNER_SOURCES = {
  course: {
    label: 'Anthropic Partner Academy: Claude Partner Badge: Claude Code learning path: all eight courses (Product Foundations, Installation and Environments, Deployment Architecture, Configuration and Customization, Extensibility, Security and Governance, Administration and Measurement, Delivery Methodology) and the capstone',
    url: 'https://anthropic-partners.skilljar.com/path/partner-badge-claude-code',
    date: 'read Dec 2026 · partner-only',
  },
  credly: {
    label: 'Credly: Claude Partner Badge: Claude Code',
    url: 'https://www.credly.com/org/anthropic/badge/claude-partner-badge-claude-code',
    date: '2026',
  },
  certs: {
    label: 'Claude: Four role-based certifications for the people who put Claude to work for customers',
    url: 'https://claude.com/resources/articles/four-role-based-claude-certifications',
    date: 'Jul 2026',
  },
  certFaq: {
    label: 'Anthropic Partner Academy: Certifications FAQ',
    url: 'https://anthropic-partners.skilljar.com/page/faq-certifications',
    date: '2026',
  },
  featAvail: {
    label: 'Claude Code docs: Feature availability by provider and plan',
    url: 'https://code.claude.com/docs/en/feature-availability',
    date: 'read Dec 2026',
  },
  memory: {
    label: 'Claude Code docs: How Claude remembers your project (CLAUDE.md scopes)',
    url: 'https://code.claude.com/docs/en/memory',
    date: 'read Dec 2026',
  },
  managed: {
    label: 'Claude Code docs: Deploy managed settings',
    url: 'https://code.claude.com/docs/en/managed-settings',
    date: 'read Dec 2026',
  },
  cli: {
    label: 'Claude Code docs: CLI reference',
    url: 'https://code.claude.com/docs/en/cli-reference',
    date: 'read Dec 2026',
  },
  envVars: {
    label: 'Claude Code docs: Environment variables',
    url: 'https://code.claude.com/docs/en/env-vars',
    date: 'read Dec 2026',
  },
  settings: {
    label: 'Claude Code docs: Settings (scopes and precedence)',
    url: 'https://code.claude.com/docs/en/settings',
    date: 'read Dec 2026',
  },
  permissions: {
    label: 'Claude Code docs: Configure permissions',
    url: 'https://code.claude.com/docs/en/permissions',
    date: 'read Dec 2026',
  },
  serverManaged: {
    label: 'Claude Code docs: Server-managed settings',
    url: 'https://code.claude.com/docs/en/server-managed-settings',
    date: 'read Dec 2026',
  },
  monitoring: {
    label: 'Claude Code docs: Monitoring (OpenTelemetry)',
    url: 'https://code.claude.com/docs/en/monitoring-usage',
    date: 'read Dec 2026',
  },
  analytics: {
    label: 'Claude Code docs: Analytics',
    url: 'https://code.claude.com/docs/en/analytics',
    date: 'read Dec 2026',
  },
  costs: {
    label: 'Claude Code docs: Manage costs effectively',
    url: 'https://code.claude.com/docs/en/costs',
    date: 'read Dec 2026',
  },
  gateway: {
    label: 'Claude Code docs: LLM gateway configuration',
    url: 'https://code.claude.com/docs/en/llm-gateway',
    date: 'read Dec 2026',
  },
  compliance: {
    label: 'Claude Platform docs: Compliance API FAQ',
    url: 'https://platform.claude.com/docs/en/manage-claude/compliance-faq',
    date: 'read Dec 2026',
  },
  pluginsOrg: {
    label: 'Claude Code docs: Manage Claude Code plugins for your organization',
    url: 'https://code.claude.com/docs/en/plugins/org',
    date: 'read Dec 2026',
  },
  pluginsAdmin: {
    label: 'Claude docs: Manage plugins for your organization (availability per group)',
    url: 'https://claude.com/docs/plugins/admin',
    date: 'read Dec 2026',
  },
  skills: {
    label: 'Claude Code docs: Skills',
    url: 'https://code.claude.com/docs/en/skills',
    date: 'read Dec 2026',
  },
  slashCmds: {
    label: 'Claude Code docs: Slash commands',
    url: 'https://code.claude.com/docs/en/slash-commands',
    date: 'read Dec 2026',
  },
  outputStyles: {
    label: 'Claude Code docs: Output styles',
    url: 'https://code.claude.com/docs/en/output-styles',
    date: 'read Dec 2026',
  },
  hooks: {
    label: 'Claude Code docs: Hooks',
    url: 'https://code.claude.com/docs/en/hooks',
    date: 'read Dec 2026',
  },
  subagents: {
    label: 'Claude Code docs: Subagents',
    url: 'https://code.claude.com/docs/en/sub-agents',
    date: 'read Dec 2026',
  },
  ghActions: {
    label: 'Claude Code docs: GitHub Actions',
    url: 'https://code.claude.com/docs/en/github-actions',
    date: 'read Dec 2026',
  },
  network: {
    label: 'Claude Code docs: Enterprise network configuration',
    url: 'https://code.claude.com/docs/en/network-config',
    date: 'read Dec 2026',
  },
  gatewayProto: {
    label: 'Claude Code docs: LLM gateway protocol (headers Claude Code sends)',
    url: 'https://code.claude.com/docs/en/llm-gateway-protocol',
    date: 'read Dec 2026',
  },
  zdr: {
    label: 'Claude Code docs: Zero data retention',
    url: 'https://code.claude.com/docs/en/zero-data-retention',
    date: 'read Dec 2026',
  },
  managedMcp: {
    label: 'Claude Code docs: Managed MCP configuration',
    url: 'https://code.claude.com/docs/en/managed-mcp',
    date: 'read Dec 2026',
  },
  mcp: {
    label: 'Claude Code docs: Connect Claude Code to tools via MCP',
    url: 'https://code.claude.com/docs/en/mcp',
    date: 'read Dec 2026',
  },
  pluginsRef: {
    label: 'Claude Code docs: Plugin manifest reference',
    url: 'https://code.claude.com/docs/en/plugins/manifest-reference',
    date: 'read Dec 2026',
  },
};

// ── 1. Same agent, different surfaces ────────────────────────
export const PT_SURFACES = [
  { name: 'CLI', access: 'native', text: 'The reference point. Filesystem and terminal at the operating-system level, no extra step.' },
  { name: 'IDE extensions', access: 'native', text: 'VS Code and JetBrains run the same local agent beside the editor. A wrapper, not a lighter edition.' },
  { name: 'Agent SDK', access: 'native', text: 'The loop embedded in a pipeline. It gets whatever the host grants: in CI, the runner’s access.' },
  { name: 'Desktop, web, mobile', access: 'scoped', text: 'Runs tasks without a local environment. Reaches files and a terminal only through the agent tooling the session is given.' },
];

// True/false, reworded from the course's check. Each item is a decision:
// options carry a tone ('strong' | 'weak') and the feedback shown on pick.
export const PT_TRUTHS = [
  {
    id: 'tf-model',
    ask: 'A developer tool must run a smaller model than the chat product.',
    options: [
      { label: 'True', tone: 'weak', says: 'It is the same model family. Which model runs is a deployment setting, not a property of the surface.' },
      { label: 'False', tone: 'strong', says: 'Right. Claude Code runs the same Haiku / Sonnet / Opus lineup; the admin picks, and can pin, the model.' },
    ],
  },
  {
    id: 'tf-ide',
    ask: 'The IDE extension can do less than the CLI.',
    options: [
      { label: 'True', tone: 'weak', says: 'The terminal feels more powerful, but the extension calls the same agent with the same tools. What differs between surfaces is access, not capability.' },
      { label: 'False', tone: 'strong', says: 'Right. The surface changes where you invoke it and where output lands. The axis that matters when scoping is local access versus scoped access.' },
    ],
  },
  {
    id: 'tf-clear',
    ask: 'Running /clear rolls back the edits made in the session.',
    options: [
      { label: 'True', tone: 'weak', says: '/clear empties the conversation, not the disk. Use git (or the rewind menu’s code rewind) for file changes.' },
      { label: 'False', tone: 'strong', says: 'Right. /clear resets what Claude knows about the session. Files stay as they are.' },
    ],
  },
];

// ── 2. Model mix ─────────────────────────────────────────────
// Tiers, not version numbers: the course's model names went stale within
// months (see PARTNER_FIXES). The tiering logic is what carries over.
export const PT_TIERS = [
  { tier: 'Haiku', role: 'Volume', text: 'Cheapest and fastest. Subagents, CI scripting, inline completions, anything where throughput beats depth.' },
  { tier: 'Sonnet', role: 'Default', text: 'Where most pilots start: everyday feature work, tests, docs.' },
  { tier: 'Opus', role: 'Depth', text: 'Long-horizon, high-autonomy work where getting it right the first time pays for the premium.' },
];

export const PT_MODEL_CASE = {
  id: 'model-mix',
  ask: 'A client is rolling out Claude Code to 60 developers doing routine feature work. A platform team of five will also run unattended overnight migrations across legacy services. What do you recommend?',
  options: [
    { label: 'Haiku everywhere', tone: 'weak', says: 'Cheap at 60 seats, and it fails exactly where the client is most exposed: an unattended multi-hour migration needs depth no one is there to make up for.' },
    { label: 'Opus everywhere', tone: 'ok', says: 'Right for the overnight runs, paid for on every docstring too. Match the model to the work instead of to the ceiling.' },
    { label: 'Sonnet by default, Opus for the overnight runs', tone: 'strong', says: 'The tiered answer. Sonnet carries the daily volume; Opus goes where duration and autonomy justify it. Try raising effort before raising the tier.' },
    { label: 'Sonnet everywhere, one config', tone: 'ok', says: 'A safe default, but the overnight runs are the high-stakes workload and they get the middle tier. Simplicity is not the client’s requirement.' },
  ],
  src: 'course',
};

export const PT_EFFORT_RULE = 'Model choice is an architecture decision; effort is a tuning lever inside a tier. Reach for effort first: it is the cheaper move, and on bounded work (tests for a 20-line function) extra depth buys nothing.';

// ── 3. Deployment path picker ────────────────────────────────
// Four discovery drivers, asked in this order. Each answer narrows the path.
export const PT_DRIVERS = [
  {
    id: 'cloud', q: 'Is there a committed-spend agreement to burn down, or a rule that processing stays in a cloud region the client controls?',
    hint: 'AWS EDP, GCP CUD, Azure MACC. Ask procurement, not only IT.',
    options: [
      { id: 'aws', label: 'Yes, AWS' }, { id: 'gcp', label: 'Yes, Google Cloud' }, { id: 'azure', label: 'Yes, Azure' }, { id: 'none', label: 'No hard requirement' },
    ],
  },
  {
    id: 'gov', q: 'Is security asking for SSO, SCIM, audit logs, central settings from an admin console, or Anthropic ZDR?',
    hint: 'The controls tier question. It is about controls, not seat count.',
    options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'Not yet' }],
  },
  {
    id: 'scope', q: 'Who is this for?',
    hint: 'A governed rollout and a weekend prototype are different categories.',
    options: [{ id: 'org', label: 'A team or the whole org' }, { id: 'solo', label: 'One developer or a prototype' }],
  },
];

// Path cards. `gives` are the parity gaps to put in writing, each checked
// against the feature-availability page; `src` on the card is that page.
export const PT_PATHS = {
  enterprise: {
    label: 'Claude Enterprise (direct)',
    tone: 'go',
    why: 'The full surface, managed by Anthropic: SSO and domain capture, SCIM, the Compliance API, server-managed settings, the analytics dashboard, Claude on the web, and ZDR for qualified accounts. The default unless a cloud commitment or residency rule rules it out.',
    gives: ['A new vendor contract instead of burning down existing cloud spend', 'Traffic goes to Anthropic’s platform, not the client’s own tenancy'],
    pre: ['SSO and domain capture with the client’s IdP team (the long pole)', 'Seat list on a seat type that includes Claude Code', 'Managed policy settings applied', 'ZDR requested through the account team if needed'],
  },
  team: {
    label: 'Claude Team',
    tone: 'wait',
    why: 'A starting tier: team management, SSO, server-managed settings, the analytics dashboard. No SCIM, no Compliance API, no ZDR. Fine for a team that is not under a security review yet.',
    gives: ['No SCIM or Compliance API: the first questions a security review asks', 'Upgrading mid-engagement means a contract change'],
    pre: ['Confirm the seats include Claude Code, not chat only'],
  },
  bedrock: {
    label: 'Amazon Bedrock',
    tone: 'go',
    why: 'Model traffic stays in the client’s AWS account and spend counts against the EDP. IAM for auth, CloudTrail for audit, Cost Explorer for cost.',
    gives: ['No web search, no server-managed settings, no analytics dashboard, no Claude on the web', 'ZDR is whatever the AWS agreement says, not Anthropic’s programme', 'The client pins model versions; unpinned aliases can point at models not enabled in their account'],
    pre: ['Use-case form per account', 'IAM policy for invocation and inference profiles', 'Enable models per region', 'Pin model IDs in managed settings before anyone installs'],
  },
  vertex: {
    label: 'Google Cloud’s Agent Platform (formerly Vertex AI)',
    tone: 'go',
    why: 'Billing and IAM through GCP, Cloud Audit Logs for audit. Model access is requested per project and can take a day or two, so file it on day one.',
    gives: ['No server-managed settings, no analytics dashboard, no Claude on the web', 'Web search only on newer models', 'ZDR subject to the Google Cloud agreement'],
    pre: ['Enable the API on the project', 'Request Claude access in Model Garden (allow 24 to 48 hours)', 'Confirm regional quota', 'Pin model IDs'],
  },
  foundry: {
    label: 'Microsoft Foundry',
    tone: 'wait',
    why: 'Billing through Azure, auth by API key or Entra ID. One fact to know cold: Foundry requests are served by Anthropic-operated infrastructure, unlike Bedrock and the Google-managed path. That changes the residency answer.',
    gives: ['No server-managed settings, no analytics dashboard, no Claude on the web', 'Residency is not “stays in our Azure tenancy”: check it with security before you promise it'],
    pre: ['Provision the Foundry resource', 'Create deployments with fixed versions, not auto-update', 'Agree Entra ID roles or key handling'],
  },
  api: {
    label: 'Anthropic API / Console',
    tone: 'stop',
    why: 'API key auth, pay as you go. The lightest path for one developer or a prototype. No enterprise controls, so name it in a governed rollout only to rule it out.',
    gives: ['No SSO, no seat management, no admin console settings'],
    pre: ['Create and store the key (environment variable or secrets vault), plan rotation'],
  },
};

/** The picker's routing. Plain function over the answers so the lab stays
 *  declarative: cloud posture first, then governance, then scope. */
export function pickPath(a) {
  if (a.cloud === 'aws') return 'bedrock';
  if (a.cloud === 'gcp') return 'vertex';
  if (a.cloud === 'azure') return 'foundry';
  if (a.scope === 'solo' && a.gov === 'no') return 'api';
  return a.gov === 'yes' ? 'enterprise' : 'team';
}

// ── 4. In the room: a four-decision simulation ───────────────
// Reworked from the course's simulation with a new client and new wording.
// Points: strong 2, ok 1, weak 0. Max 8.
export const PT_SIM = {
  client: 'Harbourline Bank',
  brief: '1,100 developers, heavy on AWS, a security review still open. You lead the deployment workstream and the recommendation is due Friday.',
  steps: [
    {
      id: 'sim-1', stage: 'Discovery call',
      ask: 'Thirty minutes with the platform lead and a procurement manager. What do you pin down first?',
      options: [
        { label: 'Seat count and wave plan', tone: 'ok', says: 'Useful, and it fits every path equally, so it decides nothing yet.' },
        { label: 'Cloud commitments and how procurement prefers to buy', tone: 'strong', says: 'These pick the path. Marketplace spend can clear in days where a new vendor takes months, so this also sets the timeline.' },
        { label: 'Editors and monorepo layout', tone: 'weak', says: 'Setup detail. It matters on install day, not in the room where the path is chosen.' },
      ],
    },
    {
      id: 'sim-2', stage: 'The recommendation',
      ask: 'Procurement confirms a three-year AWS EDP with a lot left to burn, and the CFO wants AI spend counted against it. Security has not signed off. What goes in the draft?',
      options: [
        { label: 'Bedrock, conditional on the security review', tone: 'strong', says: 'The commitment points at Bedrock, and naming the open review as the condition means a late security answer cannot blindside the recommendation.' },
        { label: 'Enterprise direct, as the premium option', tone: 'ok', says: 'Defensible on controls, but it ignores the strongest signal in the room. Present it as the alternative, with the trade named.' },
        { label: 'Foundry, because identity is on Entra ID', tone: 'weak', says: 'Identity provider is not what picks the path. The EDP is on AWS.' },
      ],
    },
    {
      id: 'sim-3', stage: 'The CISO asks',
      ask: '“Do we get zero data retention on Bedrock?”',
      options: [
        { label: '“Yes, ZDR covers every path”', tone: 'weak', says: 'Anthropic’s ZDR programme is an Anthropic agreement. On Bedrock, inference runs in their AWS account and retention follows the AWS terms.' },
        { label: '“Retention on Bedrock is governed by your AWS agreement, not Anthropic’s ZDR”', tone: 'strong', says: 'The boundary, said in the room. They already control those AWS retention and encryption policies, which is usually the answer the CISO wanted.' },
        { label: '“Let me confirm and follow up”', tone: 'ok', says: 'Safe, but this is a question a deployment lead should answer on the spot.' },
      ],
    },
    {
      id: 'sim-4', stage: 'Before sign-off',
      ask: 'The CIO asks: “What are we giving up by not going direct?”',
      options: [
        { label: 'The billing difference', tone: 'ok', says: 'True and incomplete. The gaps that will generate support tickets are functional.' },
        { label: '“Nothing, it is the same CLI”', tone: 'weak', says: 'The binary is the same; the surface around it is not. The first developer who asks where web search went will remember this answer.' },
        { label: 'The parity gaps, in a one-page memo', tone: 'strong', says: 'No web search, no Claude on the web, no admin-console settings or analytics dashboard, retention under AWS terms, and the client owns model pinning. In writing, before signature.' },
      ],
    },
  ],
  src: 'course',
};

// ── 5. Where the course is dated or wrong ────────────────────
// Each row: what the course says, what the docs say today, the source.
export const PARTNER_FIXES = [
  {
    topic: 'Model names',
    course: 'Names Haiku 4.5, Sonnet 4.6 and Opus 4.8, with per-model effort levels.',
    now: 'The docs now reference Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5. The tiering logic holds; the names and the effort ceilings per model do not. Check the models overview before a client call.',
    src: 'featAvail',
  },
  {
    topic: '--allowedTools',
    course: 'Describes it as restricting which tools a headless run can use.',
    now: 'It lists tools that run without a permission prompt. To restrict what is available at all, use --tools.',
    src: 'cli',
  },
  {
    topic: 'Structured output',
    course: 'Treats “schema in the prompt plus --output-format json” as the answer and a schema flag as wrong.',
    now: '-p --json-schema returns JSON validated against a schema after the run. --output-format json alone wraps the reply but does not enforce a shape.',
    src: 'cli',
  },
  {
    topic: '--stdin',
    course: 'Its practice script pipes into claude -p --stdin.',
    now: 'No --stdin flag is listed. Piping already works: cat logs.txt | claude -p "explain".',
    src: 'cli',
  },
  {
    topic: 'Shift+Tab modes',
    course: 'Says it cycles three modes: default, accept edits, plan.',
    now: 'Auto mode has been in the cycle by default since v2.1.111. Permission modes: default, acceptEdits, plan, auto, dontAsk, bypassPermissions.',
    src: 'cli',
  },
  {
    topic: 'ZDR',
    course: 'Calls zero data retention an Enterprise-direct-only capability.',
    now: 'Also available to qualified Console accounts, Claude Platform on AWS, and Google Cloud (Anthropic managed) on request. On Bedrock, Google-managed and Foundry it is subject to the cloud agreement.',
    src: 'featAvail',
  },
  {
    topic: 'Managed settings on cloud paths',
    course: 'Lists “no managed settings” among the cloud-provider gaps.',
    now: 'The managed settings file and MDM profiles work on every provider. What cloud paths lack is server-managed settings from the claude.ai admin console.',
    src: 'featAvail',
  },
  {
    topic: 'The path list',
    course: 'Seven paths, with Vertex AI as the Google option.',
    now: 'Two more exist: Claude Platform on AWS (Anthropic API bought through AWS Marketplace) and Google Cloud (Anthropic managed). Vertex is now Google Cloud’s Agent Platform.',
    src: 'featAvail',
  },
  {
    topic: 'Telemetry settings key',
    course: 'Deploys OpenTelemetry with a "telemetry" block (enabled, otlpEndpoint) in managed-settings.json.',
    now: 'There is no such key. Telemetry is environment variables (CLAUDE_CODE_ENABLE_TELEMETRY=1, OTEL_*_EXPORTER, OTEL_EXPORTER_OTLP_ENDPOINT), delivered through the env block of managed settings.',
    src: 'monitoring',
  },
  {
    topic: 'When cost.usage is emitted',
    course: 'Says the cost metric is written once, at the end of a session.',
    now: 'A counter incremented after every API request, with model, effort, skill, plugin and MCP-server attributes. It is an estimate; reconcile it against billing.',
    src: 'monitoring',
  },
  {
    topic: 'Analytics API coverage',
    course: 'Says the Analytics API does not cover Claude Code, so per-user cost needs OTel.',
    now: 'The Enterprise Analytics API now reports Claude Code engagement, usage and cost per user (a read:analytics key the Primary Owner creates). OTel remains the route for per-team labels and tool-level detail.',
    src: 'analytics',
  },
  {
    topic: 'Custom command structure',
    course: 'Treats YAML frontmatter as required for a working command.',
    now: 'A plain Markdown file in .claude/commands/ works; frontmatter is optional (a description is recommended). Skills are now the preferred form.',
    src: 'slashCmds',
  },
  {
    topic: 'Output style names',
    course: 'Has the team pick a “concise vs. verbose output mode”.',
    now: 'The styles are Default, Explanatory, Learning and the newer built-ins (Proactive, Concise), set with outputStyle. There is no verbose style; --verbose is a logging flag.',
    src: 'outputStyles',
  },
  {
    topic: 'HIPAA and ZDR',
    course: 'Says a BAA covers Claude Code only once ZDR is active, so healthcare clients need both.',
    now: 'An Enterprise organisation with the HIPAA configuration brings the Claude Code CLI and the Desktop Code tab under its BAA without ZDR. Organisations without that configuration still need ZDR for coverage.',
    src: 'zdr',
  },
  {
    topic: 'What ZDR requires',
    course: 'Calls ZDR a contract-level agreement that requires a BAA.',
    now: 'ZDR is enabled by Anthropic for qualified accounts and switches some features off. It does not need a BAA; a BAA is the HIPAA instrument.',
    src: 'zdr',
  },
  {
    topic: 'Proxy variables',
    course: 'Says the proxy variables cannot be set in Claude Code’s settings files.',
    now: 'They can: HTTPS_PROXY, NO_PROXY and the certificate variables all go in the env block of settings.json, which is how managed settings push them to a fleet.',
    src: 'network',
  },
  {
    topic: 'Certificate store',
    course: 'Gives the system store as CLAUDE_CODE_CERT_STORE’s default.',
    now: 'The default is bundled,system: the bundled roots and the operating system’s store together.',
    src: 'network',
  },
  {
    topic: 'allowManagedMcpServersOnly',
    course: 'Says it blocks every user-added server whatever the allowlist says.',
    now: 'It makes the managed allowedMcpServers the only allowlist that counts. Users can still add servers; the ones that match the list load. To deploy a fixed set, use managed-mcp.json or managedMcpServers.',
    src: 'managedMcp',
  },
  {
    topic: 'plugin.json fields',
    course: 'Lists name, version and description as the three required fields.',
    now: 'name is the only required key, and the manifest itself is optional. A missing version or description is a validator warning, not an error.',
    src: 'pluginsRef',
  },
  {
    topic: 'Remote MCP transport',
    course: 'Connects remote servers with --transport sse.',
    now: 'SSE is deprecated. Use --transport http for remote servers.',
    src: 'mcp',
  },
  {
    topic: 'Switching output style',
    course: 'Says a style change mid-session does nothing until /clear or a new session.',
    now: 'Since v2.1.251 the new style applies from the next message. There are also four built-ins besides Default (Proactive, Concise, Explanatory, Learning).',
    src: 'outputStyles',
  },
  {
    topic: 'CLAUDE_CODE_MAX_TURNS',
    course: 'Says the run stops and asks for confirmation at the limit.',
    now: 'A cap on agentic turns when no explicit limit is passed, equivalent to --max-turns (which wins if both are set).',
    src: 'envVars',
  },
];
