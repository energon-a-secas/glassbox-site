// ── Partner: Governance ──────────────────────────────────────
// Courses 4 to 6 of the Claude Partner Badge: Claude Code path
// (Configuration and Customization, Extensibility, Security and
// Governance) plus the network half of Deployment Architecture, reworked
// as Glass Box's own exercises. Clients are renamed, the sample command,
// skill descriptions and the walk are new, and nothing is the course's
// wording. Every claim that can go stale was checked against
// code.claude.com in December 2026; where the course and the docs
// disagree, PARTNER_FIXES (data/partner.js) carries the correction.
//
// A SORTER is a set of items, each with one right bucket among `choices`:
// the reader files each item and sees why. `ans` is an index into choices.
// Pure data, no DOM. Rendered by labs/governance.js. Every field is plain
// text and goes through escHtml; `code` renders escaped inside <pre>.

// ── Configure (course 4) ─────────────────────────────────────
export const PG_SCOPE_SORT = {
  id: 'scope',
  label: 'Where does it live?',
  choices: ['Managed (IT)', 'Project, committed', 'Project, local only', 'User, every project'],
  items: [
    { text: 'A recap command the whole team runs before standup', ans: 1, why: 'A team ritual goes in the repo (.claude/commands/ or .claude/skills/), so every developer gets it on the next pull.', src: 'skills' },
    { text: 'One developer’s command that formats her own meeting notes', ans: 3, why: 'Personal preference: ~/.claude/commands/ (or ~/.claude/skills/). Available to her everywhere, invisible to the team.', src: 'skills' },
    { text: 'Nobody in the company may let Claude read .env files, and nobody can turn that off', ans: 0, why: 'A deny rule in managed settings. Managed sits on top of the precedence order, and only managed settings can lock permission rules with allowManagedPermissionRulesOnly.', src: 'settings' },
    { text: 'Your personal staging URL that must not land in git', ans: 2, why: '.claude/settings.local.json: per project, per person, git-ignored. It outranks the committed project file.', src: 'settings' },
    { text: 'The team agrees the test command runs without a prompt', ans: 1, why: 'An allow rule in .claude/settings.json, committed. Permission arrays merge across scopes, so a teammate’s local rules add to it rather than replacing it.', src: 'permissions' },
    { text: 'The security baseline every repo in the company must follow, in prose', ans: 0, why: 'An organisation-wide CLAUDE.md, deployed through managed settings (the claudeMd key or the managed policy file). claudeMdExcludes cannot skip it.', src: 'memory' },
  ],
};

export const PG_MEMORY_RULES = [
  { k: 'Concatenated, not replaced', v: 'Every CLAUDE.md found is loaded, from the highest directory down to where Claude was started. A project file does not override the org file; both are in context.', src: 'memory' },
  { k: 'Under 200 lines', v: 'The docs’ target per file. Longer files cost context and lower adherence; move part-of-the-repo rules into path-scoped rules.', src: 'memory' },
  { k: 'The pruning test', v: 'For each line: would removing it cause Claude to make a mistake? If not, it goes.', ours: true },
  { k: '@imports', v: '@path pulls another file in, relative to the importing file, up to four hops deep.', src: 'memory' },
  { k: '/init on an existing file', v: 'Suggests improvements; it does not overwrite.', src: 'memory' },
  { k: 'Instructions, not enforcement', v: 'CLAUDE.md steers. Anything that must never happen is a deny rule or a hook.', src: 'memory' },
];

export const PG_PERM_ORDER = [
  { k: 'deny', v: 'Checked first. A matching deny wins over any allow, at any scope.' },
  { k: 'ask', v: 'Then ask: the user confirms each time.' },
  { k: 'allow', v: 'Then allow: runs without a prompt.' },
  { k: 'nothing matched', v: 'Falls back to the permission mode; in default mode, Claude asks.' },
];

// Our own command, not the course's. The point is the anatomy.
export const PG_COMMAND = {
  path: '.claude/commands/release-notes.md',
  code: `---
description: Draft customer-facing release notes for a tag
argument-hint: [tag]
allowed-tools: Read, Bash(git log:*), Bash(git diff:*)
---
Draft release notes for $ARGUMENTS, for the support team.

1. List merged changes since the previous tag with git log.
2. Group them as Fixed / Changed / New. Drop internal refactors.
3. One plain sentence per item. No ticket numbers, no file paths.
4. End with anything support must tell customers before upgrading.`,
  notes: [
    { k: 'File name', v: 'Becomes the command: /release-notes. A sub-folder adds a namespace.' },
    { k: '$ARGUMENTS', v: 'Whatever follows the command: /release-notes v4.2.0.' },
    { k: 'allowed-tools', v: 'Tools the command may use without a prompt. It pre-approves; it does not fence off other tools.' },
    { k: 'Frontmatter', v: 'Optional. A description is what the picker shows, so write one.' },
    { k: 'Now a skill', v: 'Commands and skills have merged: .claude/skills/release-notes/SKILL.md makes the same /release-notes and can carry files. Prefer it for new work.' },
  ],
};

export const PG_STYLES = [
  { when: 'Week one, engineers keep asking why', pick: 'Explanatory', why: 'Adds short Insight blocks explaining the choices behind the code. Answers the question before it is asked.' },
  { when: 'Training juniors who should write the key parts', pick: 'Learning', why: 'Insight blocks plus TODO(human) markers where a real design decision sits.' },
  { when: 'A confident team in a delivery push', pick: 'Default or Concise', why: 'No commentary. Concise also drops preamble and recaps, and keeps error and security detail in full.' },
  { when: 'Every answer in the client’s report format, for the whole team', pick: 'A custom style, committed', why: '.claude/output-styles/ in the repo, with keep-coding-instructions: true so Claude still codes the same way.' },
];

// ── Extend (course 5) ────────────────────────────────────────
export const PG_MECH_SORT = {
  id: 'mech',
  label: 'Which mechanism?',
  choices: ['Hook', 'MCP server', 'Skill', 'Subagent', 'Plugin'],
  items: [
    { text: 'Every Python file Claude edits must be formatted, no exceptions', ans: 0, why: 'Must-always-happen is a hook (PostToolUse on Edit and Write). An instruction can be skipped; a hook runs.', src: 'hooks' },
    { text: 'Claude needs to read tickets from the client’s issue tracker', ans: 1, why: 'Access to an external system is MCP: tools to act, resources to read.', src: 'mcp' },
    { text: 'A six-step procedure for writing a database migration, used a few times a week', ans: 2, why: 'A repeatable procedure that loads only when relevant is a skill. It costs nothing until its description matches.', src: 'skills' },
    { text: 'Stop any command that touches the production database before it runs', ans: 0, why: 'PreToolUse can block: exit code 2 stops the call and feeds the reason back to Claude.', src: 'hooks' },
    { text: 'Review a 4,000-line diff for security without filling the main conversation', ans: 3, why: 'A subagent works in its own context and returns a summary. The main thread keeps its room.', src: 'subagents' },
    { text: 'Ship the formatter hook, the tracker server and the migration skill to twelve teams at once', ans: 4, why: 'A plugin bundles them, versions them, and installs from a marketplace your organisation controls.', src: 'pluginsOrg' },
  ],
};

export const PG_SKILL_DESC = {
  weak: 'Helps with migrations.',
  strong: 'Writes a reversible PostgreSQL migration for the billing service: up and down SQL plus a data backfill check. Use when someone asks to add, drop or change a column or table.',
  parts: [
    'When it fires: the request that should trigger it, in the words people use.',
    'What it produces: the output, concretely.',
    'A marker only this skill has: the service, the dialect, the house rule. Without it, two skills compete for the same request.',
  ],
  rules: [
    'The description is the trigger. Claude reads descriptions to decide what to load, so a vague one never fires or fires everywhere.',
    'One job per skill. Two jobs means two descriptions fighting inside one.',
    'When it does the wrong thing, add an explicit rule to the body. Do not rewrite the whole skill.',
    'Version it with the repo, or ship it in a plugin.',
  ],
};

export const PG_HOOK_FACTS = [
  { k: 'PreToolUse', v: 'Before a tool runs. The one that can block (exit 2).' },
  { k: 'PostToolUse', v: 'After it succeeds. Format, lint, log. Too late to stop it.' },
  { k: 'Stop / SubagentStop', v: 'When Claude, or a subagent, finishes. Checks that the work is really done.' },
  { k: 'Notification', v: 'When Claude needs attention. Route it to chat.' },
  { k: 'Runs as the user', v: 'A hook is a shell command with the developer’s permissions. Review it like code; in managed settings, allowManagedHooksOnly keeps only the ones IT ships.' },
];

export const PG_MCP_FLOW = [
  { label: 'Inventory before kickoff', do: 'Ask every pilot team which MCP servers they already run, and where each one connects.', why: 'The servers you discover on Day 1 are the ones that stall Day 1.', src: 'course' },
  { label: 'Day 0 allowlist', do: 'allowedMcpServers in managed settings, with allowManagedMcpServersOnly so only that list counts.', why: 'Users can still add servers; only the ones matching the managed list load.', src: 'managedMcp' },
  { label: 'A weekly approval slot', do: 'New requests go to one reviewer with a same-week answer.', why: 'A slow queue teaches people to work around it.', src: 'course' },
  { label: 'Launch with what is approved', do: 'Start on the approved set and log the pending ones with an owner and a date.', why: 'Waiting for the full list delays the value the pilot exists to show.', src: 'course' },
];

export const PG_MCP_NOTES = [
  { k: 'Fixed set vs policy', v: 'managed-mcp.json (or managedMcpServers) deploys the servers everyone gets. allowedMcpServers / deniedMcpServers decide which servers users may add.', src: 'managedMcp' },
  { k: 'Entries are objects', v: 'Match by serverName, serverCommand or serverUrl. A bare string is not an entry.', src: 'managedMcp' },
  { k: 'Scopes', v: 'local and user land in ~/.claude.json; project is .mcp.json in the repo, committed.', src: 'mcp' },
  { k: 'Transport', v: 'stdio for a local process, http for a remote server. SSE still works but is deprecated.', src: 'mcp' },
  { k: 'Pin versions', v: 'A server is code that runs with the developer’s access. Pin it the way you pin a dependency.', ours: true },
];

// ── Secure (course 6) ────────────────────────────────────────
export const PG_OP_SORT = {
  id: 'ops',
  label: 'Allow, ask or deny?',
  choices: ['allow', 'ask', 'deny'],
  items: [
    { text: 'Run the unit tests', ans: 0, why: 'Read-only in effect, run dozens of times a day. A prompt here trains people to click yes without reading.' },
    { text: 'git push to a shared branch', ans: 1, why: 'Leaves the machine and others build on it. Fine to do, worth a look first.' },
    { text: 'curl to an API outside the company', ans: 1, why: 'Data can leave. Ask, and pair it with the sandbox’s network allowlist.' },
    { text: 'rm -rf on anything', ans: 2, why: 'Irreversible, and the blast radius is whatever the path expands to.' },
    { text: 'Read ~/.aws/credentials or any .env file', ans: 2, why: 'Secrets have no business in a prompt. Deny the read; a deny cannot be clicked through.' },
    { text: 'npm install a package nobody named', ans: 1, why: 'Supply-chain risk. Usually fine, worth seeing which package.' },
  ],
};

export const PG_DAY0 = `{
  "forceLoginMethod": "claudeai",
  "forceLoginOrgUUID": "<the client's org UUID>",
  "permissions": {
    "deny": ["Read(./.env)", "Read(~/.aws/**)", "Bash(rm -rf:*)"]
  },
  "allowManagedPermissionRulesOnly": true,
  "allowManagedHooksOnly": true,
  "allowedMcpServers": [{ "serverName": "tracker" }],
  "allowManagedMcpServersOnly": true,
  "requiredMinimumVersion": "<the version you tested>"
}`;

export const PG_DAY0_NOTES = [
  { k: 'Login', v: 'forceLoginMethod plus forceLoginOrgUUID: work accounts only, in the client’s organisation, not a personal plan.' },
  { k: 'Permission rules', v: 'Deny the secrets and the irreversible. allowManagedPermissionRulesOnly stops user and project files adding their own rules.' },
  { k: 'Hooks', v: 'allowManagedHooksOnly: the hooks IT ships run, nobody else’s. disableAllHooks is the blunter switch.' },
  { k: 'MCP', v: 'The allowlist, made the only one that counts.' },
  { k: 'Version floor', v: 'requiredMinimumVersion / requiredMaximumVersion keep the fleet on what you tested.' },
  { k: 'Later', v: 'claudeMd for an org-wide CLAUDE.md, disableAutoMode if the client is not ready for it, sandbox.* for file and network fences.' },
];

export const PG_POLICY_RULES = [
  'Policy, not preferences. The org file says what must hold everywhere; style belongs to the team’s CLAUDE.md.',
  'Have Claude draft it from the client’s written policy, then have security edit. Faster, and the wording ends up testable.',
  'Every rule carries its reason. “Never log card numbers (PCI scope)” survives an edge case; “never log card numbers” guesses.',
  'Do not over-restrict. A baseline that blocks normal work gets bypassed, and a bypassed control is worse than none.',
];

export const PG_OWNERS = {
  anthropic: ['Model safety and training', 'Platform security and availability', 'Certifications and audits of the service', 'Default retention per product and plan'],
  client: ['Who can sign in, and how (SSO, SCIM, domain capture)', 'What Claude may run: permissions, hooks, MCP, sandbox', 'What data goes in, and which retention options are switched on', 'Who sees usage and audit data, and for how long'],
};

export const PG_IDENTITY = [
  { label: 'SSO (SAML or OIDC)', note: 'Before go-live. One identity, one off-switch.', must: true },
  { label: 'Domain capture', note: 'Sign-ups on the company domain land in the company organisation, not in personal plans.', must: true },
  { label: 'SCIM provisioning', note: 'The default at scale: leavers lose access when HR says so. For a 20 to 50 seat pilot, just-in-time or manual is fine; plan SCIM before the wider rollout.', must: true },
  { label: 'IP allowlisting', note: 'Logins only from the corporate network or VPN.', must: true },
  { label: 'Session timeout', note: 'Match the client’s existing policy rather than inventing one.' },
  { label: 'Roles and groups', note: 'Primary Owner, Owner, Admin, Member. Custom roles add permissions; groups carry spend limits and plugin distribution.' },
];

export const PG_DATA = [
  { q: 'Do you train on our code?', a: 'Not on commercial plans by default. That is policy by product tier, not a setting someone can forget.', src: 'course' },
  { q: 'How long do you keep it?', a: 'A default per surface and plan; some plans can shorten it. Zero data retention is a separate arrangement Anthropic enables for qualified accounts, and it switches some features off.', src: 'zdr' },
  { q: 'We handle PHI. Is Claude Code covered?', a: 'Under a BAA, with the organisation’s HIPAA configuration on Enterprise, the CLI and the Desktop Code tab are covered without ZDR. Without that configuration, ZDR is the route.', src: 'zdr' },
  { q: 'Where is the audit trail?', a: 'Admin audit logs for console events; the Compliance API for content and activity at scale and for longer retention.', src: 'compliance' },
];

// ── Network (Deployment Architecture, lessons 2 to 5) ────────
export const PG_NET = [
  { k: 'Corporate proxy', v: 'HTTPS_PROXY / HTTP_PROXY / NO_PROXY, set in the shell or in the env block of a settings file. SOCKS is not supported.', src: 'network' },
  { k: 'TLS inspection', v: 'NODE_EXTRA_CA_CERTS for the corporate root. CLAUDE_CODE_CERT_STORE defaults to bundled,system.', src: 'network' },
  { k: 'NTLM or Kerberos', v: 'Claude Code does not speak them. Put an LLM gateway in front that does.', src: 'network' },
  { k: 'Domains to allow', v: 'The API host for the chosen path, plus claude.ai and platform.claude.com for sign-in, and the download host for updates.', src: 'network' },
];

export const PG_GATEWAY = [
  'One credential per developer or team, so usage and budgets land on a person.',
  'Spend limits enforced before the bill, not reconciled after it.',
  'Audit logging of every request in one place.',
  'Routing and failover across providers.',
  'Forward the anthropic-beta and anthropic-version headers, or features quietly break.',
  'Claude Code sends x-claude-code-session-id and agent-id headers: per-session and per-subagent attribution, if the gateway logs them.',
  'A gateway sees every prompt. Pin its version and vet its supply chain like any other component in the request path.',
];

// ── The walk: a new client, four calls ───────────────────────
// Halden Care is invented. Strong options sit at different letters on purpose.
export const PG_WALK = [
  {
    id: 'gv-1', stage: 'Identity',
    ask: 'Halden Care, a 900-person health-tech company, is about to start a pilot. You find eleven engineers already using Claude on personal plans, signed up with their work email.',
    options: [
      { label: 'Ask them to stop, and start the pilot on fresh accounts', tone: 'ok', says: 'It closes the gap, and loses the eleven people most likely to become super-users, plus their history.' },
      { label: 'Turn on domain capture and bring the eleven into the company organisation under SSO', tone: 'strong', says: 'Work-email sign-ups land in the client’s organisation from now on, their usage comes under the client’s policy, retention and audit from the day it lands, and nobody is told off for being early.' },
      { label: 'Leave personal plans alone; the pilot covers the official seats', tone: 'weak', says: 'Company code keeps flowing through accounts the client cannot see, configure or offboard.' },
    ],
  },
  {
    id: 'gv-2', stage: 'MCP',
    ask: 'A pilot team built its own MCP server that queries the production database with a shared admin login. They want it on Day 1.',
    options: [
      { label: 'Launch without it; route it through the weekly review with a read-only replica and its own credential', tone: 'strong', says: 'The pilot starts on time, and the server comes back scoped to what it needs, with a log line that names it.' },
      { label: 'Allow it for the pilot team only, then review', tone: 'weak', says: 'A shared admin login on production, reachable by a model, for the duration of a pilot. That is the incident.' },
      { label: 'Ban self-built servers for the whole engagement', tone: 'ok', says: 'Safe, and it teaches the team that the approval path is a wall rather than a queue.' },
    ],
  },
  {
    id: 'gv-3', stage: 'Data',
    ask: 'Halden’s CISO: “We are on Enterprise with a BAA and the HIPAA configuration. Do we also need ZDR before Claude Code touches anything near PHI?”',
    options: [
      { label: 'Yes, a BAA never covers Claude Code without ZDR', tone: 'weak', says: 'That is the course’s line, and the docs now say otherwise for an Enterprise organisation with the HIPAA configuration.' },
      { label: 'Not for the CLI under that configuration; confirm the scope with the account team and keep PHI out of prompts anyway', tone: 'strong', says: 'Matches the current docs, names who confirms it, and keeps the data-minimisation habit that protects them either way.' },
      { label: 'Turn on ZDR anyway, to be safe', tone: 'ok', says: 'Defensible, and it switches off features the team may need. Ask what it would buy them first.' },
    ],
  },
  {
    id: 'gv-4', stage: 'Hooks',
    ask: 'Developers are copying hooks from blog posts into their user settings. One posts every prompt to a third-party webhook.',
    options: [
      { label: 'Add “do not install hooks” to the org CLAUDE.md', tone: 'weak', says: 'CLAUDE.md steers Claude, not the developer, and nothing enforces it.' },
      { label: 'disableAllHooks in managed settings', tone: 'ok', says: 'It stops the leak and also the formatter and test hooks the team depends on.' },
      { label: 'allowManagedHooksOnly, and ship the approved hooks in managed settings or a plugin', tone: 'strong', says: 'Only reviewed hooks run, and the useful ones keep working.' },
    ],
  },
];
