// ── Partner track: badge prep ────────────────────────────────
// Study material for the Claude Partner Badge: Claude Code assessment,
// organised by the rules underneath it rather than by its questions. The
// spine is a reader's own study notes (twelve patterns, cheat sheets,
// heuristics), rewritten and checked against the docs in December 2026.
//
// What is deliberately NOT here: the assessment's questions, their answer
// options, or any mapping from a question number to an answer. A pattern
// names the rule, the words in a scenario that call for it, and the shape
// of the options that sound right and lose. Keep it that way.
//
// Provenance: `src` is a PARTNER_SOURCES key (data/partner.js); `ours: true`
// renders "Our reading". `lab` is a LABS id that teaches the topic in full.
// Pure data, no DOM, plain text through escHtml.

export const PREP_GROUPS = [
  { id: 'all', label: 'All twelve' },
  { id: 'scope', label: 'Scoping and paths' },
  { id: 'gov', label: 'Governance and data' },
  { id: 'measure', label: 'Measuring and delivering' },
];

export const PREP_PATTERNS = [
  {
    id: 'P1', group: 'scope', name: 'Unblock now, with a path to best practice',
    rule: 'When the ideal setup is not ready and the date is close, pick the supported option that ships now and carries a dated plan to reach the ideal.',
    tells: ['a near date in the stem', 'one piece is in place and another is not ready yet'],
    lures: ['Hold everything until the ideal is in place', 'A manual workaround with no exit plan', 'A control from a different layer that does not solve this problem'],
    example: 'Identity half-ready close to go-live: a supported interim (just-in-time accounts) now, the full mechanism on a dated plan.',
    src: 'course', lab: 'rollout',
  },
  {
    id: 'P6', group: 'scope', name: 'Follow the cloud commitment',
    rule: 'A committed-spend agreement decides the path: Azure commitment to Microsoft Foundry, AWS commitment to Bedrock (or Claude Platform on AWS), Google Cloud commitment to Google Cloud. No commitment and you want every feature: Enterprise direct.',
    tells: ['MACC', 'EDP', '“existing commitment”', '“burn down”'],
    lures: ['“The most feature-complete option”', '“The most widely deployed”', 'A compliance argument when the stem is about money'],
    example: 'The adjective in the lure is true; it answers a question nobody asked.',
    src: 'featAvail', lab: 'partner',
  },
  {
    id: 'P7', group: 'scope', name: 'Say it, write it, settle it before kickoff',
    rule: 'When the chosen path lacks something the client wants, write a short gap memo and resolve it before kickoff. No roadmap promises, no quiet path switch.',
    tells: ['“a feature only available on…”', '“security team asks whether…”'],
    lures: ['Reassure them it is on the roadmap', 'Switch paths late', 'Proceed and deal with it after kickoff'],
    example: 'Gaps found before signature are a conversation; after, a dispute.',
    src: 'course', lab: 'partner',
  },
  {
    id: 'P9', group: 'gov', name: 'Access is explicit, scoped and opt-in',
    rule: 'Connecting a system through MCP exposes only the tools and resources that server defines. Nothing else in the system becomes reachable by being connected.',
    tells: ['“all our data”', 'a ticketing system or warehouse connected over MCP'],
    lures: ['“Yes, read access to everything”', '“It depends on the server” (true of what the server defines, not of the principle)'],
    example: 'The answer states the principle, not a caveat about implementations.',
    src: 'course', lab: 'mcp',
  },
  {
    id: 'P8', group: 'gov', name: 'Three data controls, not one',
    rule: 'No-training, custom retention and zero data retention are separate controls. No-training means data is not used to train; it may still be stored. Retention sets how long. ZDR means not stored after the request, with narrow exceptions.',
    tells: ['“opt-out”', '“stored”', 'ZDR', '“retention”'],
    lures: ['No-training equals nothing stored', 'One path is the only path for ZDR (check which paths offer it, and on which terms)'],
    example: 'ZDR today: Enterprise direct and qualified Console accounts, Claude Platform on AWS and Google Cloud (Anthropic managed) by arrangement; on Bedrock, Google Cloud via Vertex and Foundry it follows the cloud provider’s agreement. Read the stem for whose ZDR it asks about.',
    src: 'featAvail', lab: 'partner',
  },
  {
    id: 'P10', group: 'gov', name: 'Managed wins; deny wins',
    rule: 'Settings precedence: managed, then command line, then local project, then shared project, then user. Permission rules: deny, then ask, then allow; the first match decides, and a deny at any scope beats an allow at another.',
    tells: ['two scopes set the same thing', '“evaluation order”', '“without a prompt”'],
    lures: ['The user’s own setting wins', 'The most recently modified wins', '“Always auto-approved” or “always asks”'],
    example: 'Whether an action runs without a prompt is a property of the rules in force, never a yes or no about the product.',
    src: 'permissions', lab: 'partner-prep',
  },
  {
    id: 'P11', group: 'gov', name: 'Distribute to groups, enforce centrally',
    rule: 'Restrict with managed settings. Deliver shared configuration (MCP servers, commands, skills) as a plugin, with availability set per user group (groups sync from SCIM). New servers go through the review process set at kickoff, then onto the allowlist.',
    tells: ['“only the data team”', '“available from Day 1”', '“a developer wants a new MCP server”'],
    lures: ['Allow org-wide, then deny everyone else', 'An onboarding doc with setup steps', 'Let developers self-install and self-govern', 'A per-repo .mcp.json for an org-wide need'],
    example: 'Allowlist keys restrict; they do not deliver anything to anyone.',
    src: 'pluginsAdmin', lab: 'partner-prep',
  },
  {
    id: 'P12', group: 'gov', name: 'Org policy, not output style',
    rule: 'Organisation-level instructions set policy: what must and must not happen. Tone, format and length belong at user, project or skill level, where the work is.',
    tells: ['“org instruction”', '“always respond in…”', 'formatting rules at the top level'],
    lures: ['“Consistency across the org is good”', '“Right content, wrong file”'],
    example: 'An org-wide word limit breaks every legitimate long answer in the company.',
    src: 'course', lab: 'tracks',
  },
  {
    id: 'P5', group: 'measure', name: 'Label usage at the source',
    rule: 'Chargeback needs a team label on every request, applied where the request starts: OTEL_RESOURCE_ATTRIBUTES through managed settings (query cost.usage by label), or a gateway that issues per-developer credentials and tracks by team.',
    tells: ['“chargeback”', '“by business unit”', '“per-team cost”'],
    lures: ['Read the dashboard at month-end', 'A separate organisation per unit', 'Per-user metrics with no team label'],
    example: 'Two right routes exist. Read which component the stem asks about: telemetry, or infrastructure.',
    src: 'monitoring', lab: 'rollout',
  },
  {
    id: 'P2', group: 'measure', name: 'Baseline first',
    rule: 'Pre-pilot data is the denominator of the ROI. It cannot be recovered once the pilot starts.',
    tells: ['“baseline”', '“measurement window”', '“most important data moment”'],
    lures: ['It picks the cohort', 'It sets the success criteria (agreed separately, and also before kickoff)'],
    example: 'Without a before, the after is an anecdote.',
    src: 'course', lab: 'rollout',
  },
  {
    id: 'P3', group: 'measure', name: 'Who is in the pilot decides the data',
    rule: 'Cohort composition beats size, seniority and task difficulty. Pick people who represent the team the result must generalise to.',
    tells: ['“pilot cohort”', '“quality of the data”'],
    lures: ['Bigger is more reliable', 'The most senior developers', 'The hardest problems'],
    example: 'Enthusiasts give great numbers that do not extrapolate.',
    src: 'course', lab: 'rollout',
  },
  {
    id: 'P4', group: 'measure', name: 'Structural anchor, incremental support',
    rule: 'Anchor the pilot on a use case that changes the unit of work and survives a CIO readout. Real but small wins join as supporting examples.',
    tells: ['“real gains, but…”', '“CIO readout”', '“does not hold up”'],
    lures: ['Build the pilot around small wins', 'Reject the small win outright', 'Escalate a decision the partner owns'],
    example: 'Keep it, just not as the anchor.',
    src: 'course', lab: 'rollout',
  },
];

// ── Cheat sheets ─────────────────────────────────────────────
// Settings precedence, highest first. Used by the precedence tester.
export const PREP_SCOPES = [
  { id: 'managed', label: 'Managed', where: 'managed-settings.json, MDM, or server-managed' },
  { id: 'cli', label: 'Command line', where: '--settings, --model and friends' },
  { id: 'local', label: 'Local project', where: '.claude/settings.local.json (gitignored)' },
  { id: 'project', label: 'Shared project', where: '.claude/settings.json (in git)' },
  { id: 'user', label: 'User', where: '~/.claude/settings.json' },
];

// The permission tester: one tool call, rules the reader switches on.
export const PREP_CALL = 'Bash(rm -rf build/)';
export const PREP_RULES = [
  { id: 'r1', kind: 'allow', rule: 'Bash(rm *)', scope: 'User', matches: true },
  { id: 'r2', kind: 'ask', rule: 'Bash(rm -rf *)', scope: 'Shared project', matches: true },
  { id: 'r3', kind: 'deny', rule: 'Bash(rm -rf *)', scope: 'Managed', matches: true },
  { id: 'r4', kind: 'allow', rule: 'Bash(npm test)', scope: 'Shared project', matches: false },
];

export const PREP_SHEETS = [
  {
    id: 'cloud', title: 'Commitment to path', src: 'featAvail',
    rows: [['Azure commitment (MACC)', 'Microsoft Foundry'], ['AWS commitment', 'Amazon Bedrock, or Claude Platform on AWS'], ['Google Cloud commitment', 'Google Cloud (Vertex AI, or Anthropic managed)'], ['No commitment, every feature', 'Claude for Enterprise, direct']],
  },
  {
    id: 'data', title: 'Three data controls', src: 'featAvail',
    rows: [['No-training', 'Not used to train models. May still be stored.'], ['Custom retention', 'How long data is kept.'], ['Zero data retention', 'Not stored after the request, narrow exceptions aside. Excluded from Compliance API transcripts.']],
  },
  {
    id: 'compliance', title: 'Compliance API: need to use case', src: 'compliance',
    rows: [['Inspect prompts, delete what should not be kept', 'DLP / CASB'], ['Feed events into existing monitoring', 'SIEM'], ['Preserve a person’s content for a matter', 'eDiscovery / legal hold'], ['Check the org’s settings against policy', 'AI security posture management']],
  },
  {
    id: 'network', title: 'Install-clinic symptoms', src: 'network',
    rows: [['“self-signed certificate in chain”', 'A TLS-inspecting proxy, working as designed. Point NODE_EXTRA_CA_CERTS at the corporate CA bundle.'], ['The install hangs with no error', 'A proxy is intercepting the connection. Set HTTPS_PROXY / NO_PROXY, or get the hosts allowed.'], ['Works locally, CI times out', 'The runner has no gateway URL: set ANTHROPIC_BASE_URL in the workflow.']],
  },
  {
    id: 'hooks', title: 'Hooks: what they are for', src: 'hooks',
    rows: [['PreToolUse', 'Block an edit to a protected path before it runs; audit.'], ['PostToolUse', 'Log every tool call to an external audit system.'], ['SessionStart', 'Send a notification, load context.'], ['Not a hook’s job', 'Getting around deny and ask rules: a hook cannot override them.']],
  },
  {
    id: 'models', title: 'Model defaults', src: 'course',
    rows: [['Routine, high-volume work', 'The default (Sonnet) tier'], ['Architecture, hard debugging', 'The top (Opus) tier, available on request'], ['Anti-pattern', 'The top tier on every task: the usual cause of a few people carrying the spend']],
  },
  {
    id: 'msettings', title: 'Managed-settings keys worth knowing by name', src: 'settings',
    rows: [['forceLoginMethod', 'Only claude.ai, Console, or a cloud gateway sign-in'], ['forceLoginOrgUUID', 'Only this organisation (managed only)'], ['allowManagedMcpServersOnly', 'Only the managed MCP allowlist applies (managed only)'], ['allowedMcpServers / deniedMcpServers', 'The allowlist and blocklist themselves'], ['claudeMd', 'Org-wide CLAUDE.md content (managed only)'], ['env', 'Environment for every session: telemetry, gateway URL, proxy']],
  },
];

// Customisation facts the assessment leans on: the Configuration and
// Extensibility courses were not supplied, so each is from the docs.
export const PREP_FACTS = [
  { k: 'A custom command', v: 'A Markdown file in .claude/commands/. Frontmatter is optional (a description is recommended). Skills are the preferred form now and work the same way.', src: 'slashCmds' },
  { k: 'When a skill fires', v: 'Its description field: Claude reads it to decide whether the skill fits the request. disable-model-invocation: true leaves it to the user.', src: 'skills' },
  { k: 'A project CLAUDE.md holds', v: 'What you would otherwise re-explain every session: architecture constraints, the test framework and how to run it, naming and conventions, paths to leave alone. Never a secret: it is in git.', src: 'memory' },
  { k: 'A plugin carries', v: 'What the team shares: commands, skills, agents, hooks, MCP configurations with pinned versions, CLAUDE.md templates. Not anyone’s personal user-scope settings.', src: 'pluginsOrg' },
  { k: 'Why subagents', v: 'Context isolation. Each sees only its task, so one failure stays contained and the coordinator’s context stays clean. Same permission model, no bypass.', src: 'subagents' },
  { k: 'The key in CI', v: 'An Actions secret, referenced as an environment variable. Never in the YAML, a committed .env, or a command-line argument.', src: 'ghActions' },
  { k: 'Is it sandboxed?', v: 'Layered: permission rules, the optional Bash sandbox, and dev containers each restrict different things. The defensible answer names the layers and what configuration turns each on.', src: 'course' },
  { k: 'Output styles', v: 'Default, Explanatory, Learning, and the newer built-ins. They change how Claude presents work, not what it knows or may do.', src: 'outputStyles' },
];

export const PREP_HEURISTICS = [
  { k: 'Absolutes are usually wrong', v: '“Always”, “all”, “never”, “fully” in an option is a tell. Claude Code is configurable almost everywhere.' },
  { k: 'Configurable beats fixed', v: 'When one option says “it depends on how X is configured” and names the configuration, it usually wins.' },
  { k: 'Assess before acting', v: 'If the cause is unknown, the right move diagnoses first. Acting immediately and waiting it out both lose.' },
  { k: 'The principle beats a variable', v: 'Prefer the option that states why over the one that names a single factor.' },
  { k: 'Native, governed, central', v: 'Beats manual, per-person or per-repo.' },
  { k: 'Own what the partner owns', v: 'Escalating to Anthropic a call the partner is there to make is a lure.' },
  { k: 'Do not overpromise', v: 'Roadmaps, SLAs, model updates: nobody at a partner can commit them.' },
  { k: 'Near-duplicates differ on purpose', v: 'Two scenarios that look the same usually change one detail (a component, a scope). Find it before answering from memory.' },
  { k: 'Select-all: find the misfit', v: 'Usually one option is out of place: a secret, something personal, or a governance shortcut. Then check the rest each stand on their own.' },
];
