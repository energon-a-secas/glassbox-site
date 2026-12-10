// ── Partner track: install, isolate, automate ────────────────
// The Installation and Environments half of the partner lab: the pre-kickoff
// IT call, two install-day diagnoses, the isolation layers a security review
// asks about, and a headless command bench. Split from data/partner.js on a
// real boundary (environment work vs path selection). Provenance keys index
// PARTNER_SOURCES in data/partner.js.
//
// Pure data, no DOM. Rendered by labs/partner-install.js. Every field is
// plain text through escHtml.

// ── Pre-kickoff ──────────────────────────────────────────────
// Hosts the course lists for egress filtering. The doc pages carry the
// current list; this one is the course's, and is labelled as such.
export const PT_ENDPOINTS = [
  { host: 'api.anthropic.com', why: 'The Claude API' },
  { host: 'claude.ai, platform.claude.com', why: 'Sign-in' },
  { host: 'downloads.claude.ai', why: 'Installer and auto-updater' },
  { host: 'raw.githubusercontent.com', why: 'Changelog' },
];

export const PT_KICKOFF = [
  {
    id: 'kick-1', stage: 'The IT call',
    ask: 'The client’s IT lead has 30 minutes next Thursday and opens with “what do you need from us?” What do you ask first?',
    options: [
      { label: 'Which endpoints the network lets out', tone: 'strong', says: 'Egress gates everything, and a firewall change takes days. Ask it first so the ticket is open before the call ends.' },
      { label: 'How many developers, on what timeline', tone: 'ok', says: 'Planning context. It does not tell you whether the install will work.' },
      { label: 'Whether WSL is enabled on their images', tone: 'weak', says: 'Only matters if they pick the WSL path, and you do not know that yet.' },
    ],
  },
  {
    id: 'kick-2', stage: 'Install day',
    ask: 'A developer runs the installer on a Mac and gets: curl: (7) Failed to connect to claude.ai port 443: Connection refused',
    options: [
      { label: 'Egress to claude.ai is blocked', tone: 'strong', says: 'The blocker the IT call should have caught. Hand IT the hostname and the error; it is their ticket now.' },
      { label: 'Their internet is down', tone: 'weak', says: 'Rare on a corporate network when colleagues are online. A distraction.' },
      { label: 'The installer host is down', tone: 'ok', says: 'Possible, and testable: if a teammate on the same network fails too, it is the network.' },
    ],
  },
  {
    id: 'kick-3', stage: 'Right after install',
    ask: 'Install and sign-in succeeded. Now claude --version says: command not found: claude',
    options: [
      { label: 'The shell has not picked up the new PATH', tone: 'strong', says: 'The installer edits PATH; the open shell never reloads it. A new terminal (or sourcing the profile) fixes it almost every time.' },
      { label: 'Sign-in failed silently', tone: 'weak', says: 'Authentication has nothing to do with whether the shell can find the binary.' },
      { label: 'They ran the installer from the wrong folder', tone: 'weak', says: 'The installer does not depend on the working directory. A plausible guess that wastes the call.' },
    ],
  },
];

// Auth paths after install, from the course.
export const PT_AUTH = [
  { k: 'Browser sign-in', v: 'Interactive developers on Team or Enterprise. No keys to distribute; IT is not involved.' },
  { k: 'API key', v: 'CI, headless, scripts. Created in the Console, kept in a secrets store, rotated. When set, ANTHROPIC_API_KEY wins over the subscription login, which is the silent first-run surprise.' },
  { k: 'Cloud credentials', v: 'Bedrock, Google Cloud or Foundry: the cloud’s own IAM, switched on with CLAUDE_CODE_USE_BEDROCK, CLAUDE_CODE_USE_VERTEX or CLAUDE_CODE_USE_FOUNDRY.' },
];

// ── Isolation layers ─────────────────────────────────────────
// The course's coverage matrix. Rows are what Claude Code can touch;
// columns are the boundary in place. true = restricted by that layer.
export const PT_LAYERS = [
  { id: 'bash', label: 'Built-in Bash sandbox' },
  { id: 'runtime', label: 'Sandbox runtime' },
  { id: 'box', label: 'Container or VM' },
];
export const PT_SURFACE_ROWS = [
  { label: 'Bash commands', bash: true, runtime: true, box: true },
  { label: 'File tools (Read, Write, Edit)', bash: false, runtime: true, box: true },
  { label: 'Web access', bash: false, runtime: true, box: true },
  { label: 'MCP servers', bash: false, runtime: false, box: true },
  { label: 'Hooks', bash: false, runtime: false, box: true },
];

export const PT_SSH_CASE = {
  id: 'ssh',
  ask: 'The security lead asks: “Could Claude Code read a developer’s ~/.ssh keys?” Only the built-in Bash sandbox is on. What do you say?',
  options: [
    { label: '“No, it is sandboxed”', tone: 'weak', says: 'The Bash sandbox covers shell commands. The Read tool is not a shell command, so this answer is wrong for the exact file they asked about.' },
    { label: '“Not once we add a deny rule for ~/.ssh in managed settings, and we test it before rollout”', tone: 'strong', says: 'Active configuration, tested. permissions.deny in managed settings cannot be overridden locally, and it covers the file tools the Bash sandbox does not.' },
    { label: '“Only what is open in the editor”', tone: 'weak', says: 'Not how it works on any surface. Claude Code reads the repository with its own tools.' },
  ],
};

// ── Headless bench ───────────────────────────────────────────
// Flags the bench can toggle. `cmd` is the literal text added to the line.
export const PT_FLAGS = [
  { id: 'p', cmd: '-p', what: 'Non-interactive: run the prompt, print, exit.' },
  { id: 'json', cmd: '--output-format json', what: 'Wrap the reply as JSON. Does not enforce a shape.' },
  { id: 'schema', cmd: "--json-schema '{…}'", what: 'Validated JSON matching a schema, after the run. Print mode only.' },
  { id: 'allowed', cmd: '--allowedTools "Read,Grep"', what: 'Tools that run without a permission prompt. Does not remove the others.' },
  { id: 'tools', cmd: '--tools "Read,Grep,Glob"', what: 'Restrict which built-in tools exist for this run.' },
  { id: 'bare', cmd: '--bare', what: 'Skip auto-discovery of hooks, skills, MCP servers, auto memory and CLAUDE.md.' },
  { id: 'turns', cmd: '--max-turns 8', what: 'Cap agentic turns. Print mode only.' },
];

// Each goal: `need` lists flag ids that must be on; `warn` maps a flag id to
// a note shown when that flag is on (a near-miss the course itself made).
export const PT_GOALS = [
  {
    id: 'dash', label: 'PR review a dashboard can parse', pipe: 'gh pr diff "$PR" |',
    prompt: 'Review this diff for security issues.',
    need: ['p', 'schema'],
    warn: { json: 'On its own, --output-format json gives a JSON envelope with free text inside. The dashboard needs a shape: --json-schema validates one.' },
  },
  {
    id: 'readonly', label: 'Audit job that must not run shell commands', pipe: '',
    prompt: 'List every place this repo reads environment variables.',
    need: ['p', 'tools'],
    warn: { allowed: '--allowedTools only skips the prompt for the tools it names. Bash still exists for the run, and whether it executes depends on the permission mode. --tools removes it.' },
  },
  {
    id: 'repro', label: 'Same result on every CI runner', pipe: '',
    prompt: 'Summarise the failing tests.',
    need: ['p', 'bare'],
    warn: {},
  },
  {
    id: 'budget', label: 'Pilot job with a hard stop', pipe: '',
    prompt: 'Fix the lint errors in src/.',
    need: ['p', 'turns'],
    warn: {},
  },
];
