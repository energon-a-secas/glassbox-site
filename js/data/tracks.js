// ── Tracks: what each credential covers ──────────────────────
// The comparison between the exam this site trains for (Claude Certified
// Architect: Foundations), the Claude Partner Badge: Claude Code, and the
// Claude Certified Architect: Professional exam, with the FDE track as the
// rung after. Provenance keys index PARTNER_SOURCES in data/partner.js.
//
// What is sourced and what is ours:
// - The credentials' names, audiences, formats and requirements: sourced.
// - Foundations coverage: read from this site's own guide-built content and
//   EXAM_BRIEF.outOfScope (referenced by index, so the quote stays single-
//   sourced in data/exam-brief.js).
// - Partner coverage: `basis: 'seen'` means it is in one of the courses
//   read for the partner labs (all eight and the capstone, since Dec 2026);
//   `basis: 'title'` means it is only implied by the title of a course we
//   have not read. No row uses it today; the renderer keeps the distinction
//   for any course that changes.
// - Professional coverage: always ours, inferred from its one-line scope
//   ("integration architecture, governance, and evaluation").
//
// Pure data, no DOM. Plain text everywhere, through escHtml.

export const TRACK_BADGES = [
  {
    id: 'found', short: 'Foundations', label: 'Claude Certified Architect: Foundations',
    kind: 'Certification · proctored exam',
    who: 'Solution architects who design and build agent systems with Claude.',
    proves: 'That you can build with Claude: the agent loop, tools and MCP, Claude Code configuration, prompting, context.',
    earn: ['Proctored, identity-verified exam through Pearson; 120 minutes', 'Open to people at Claude Partner Network organisations (a partner email is required)', 'USD 125 list price in 2026'],
    lab: 'overview', src: 'certFaq',
  },
  {
    id: 'partner', short: 'Partner badge', label: 'Claude Partner Badge: Claude Code',
    kind: 'Partner badge · learning path + capstone',
    who: 'Consultants who have the foundation and need the operational playbook.',
    proves: 'That you are ready to scope, deploy, configure and run Claude Code activations end to end.',
    earn: ['Eight courses: Product Foundations, Installation and Environments, Deployment Architecture, Configuration and Customization, Extensibility, Security and Governance, Administration and Measurement, Delivery Methodology', 'A capstone of four guided exercises (multi-file refactoring, test generation, CI/CD integration, troubleshooting), submitted as code, a decision log and a metrics snapshot', 'A 34-question scenario assessment drawn from all eight courses'],
    lab: 'partner', src: 'course',
  },
  {
    id: 'pro', short: 'Professional', label: 'Claude Certified Architect: Professional',
    kind: 'Certification · proctored exam',
    who: 'People working on large enterprise deployments.',
    proves: 'That you can design and govern Claude solutions at enterprise scale: integration architecture, governance and evaluation.',
    earn: ['A separate exam: Foundations does not convert or upgrade to it', 'No formal prerequisite; you can sit it without Foundations', 'USD 175 list price in 2026'],
    lab: null, src: 'certFaq',
  },
];

// Coverage levels per column. 'out' is Foundations only: the guide names
// the topic as out of scope.
export const TRACK_LEVELS = {
  core: { label: 'Core', glyph: '●' },
  part: { label: 'Touches', glyph: '≈' },
  none: { label: 'Not covered', glyph: '○' },
  out: { label: 'Out of scope', glyph: '⊘' },
};

// One row per topic. f / p / pro: { lvl, note }. p.basis: 'seen' | 'title'.
// f.outIdx points into EXAM_BRIEF.outOfScope when lvl is 'out'.
// `gap: true` marks the rows where a Foundations holder has a blind spot
// the partner material fills. `labs` are where Glass Box covers it today.
export const TRACK_TOPICS = [
  {
    id: 'loop', topic: 'The agent loop, stop_reason, tool_choice',
    f: { lvl: 'core', note: 'Domain 1, the largest: 27% of the exam.' },
    p: { lvl: 'part', basis: 'seen', note: 'Product Foundations frames it for a client: observe, plan, act, verify, every step logged.' },
    pro: { lvl: 'core', note: 'Assumed knowledge for integration architecture.' },
    labs: ['loop', 'sdk'],
  },
  {
    id: 'mcp', topic: 'Tools and MCP: tools, resources, prompts',
    f: { lvl: 'core', note: 'Domain 2: tool design and MCP integration.' },
    p: { lvl: 'core', basis: 'seen', note: 'Extensibility: scopes, a laptop-only network, user-added vs org-deployed servers, the Day 0 allowlist and a weekly approval slot. Access is only what the server defines.' },
    pro: { lvl: 'core', note: 'Integration architecture is mostly this.' },
    labs: ['mcp', 'governance'],
  },
  {
    id: 'claudemd', topic: 'CLAUDE.md: project, user and directory scope, .claude/rules',
    f: { lvl: 'core', note: 'Domain 3. The guide’s hierarchy is user, project and directory level.' },
    p: { lvl: 'core', basis: 'seen', note: 'The capstone’s first exercise: four fields (architecture constraints, test framework, conventions, off-limits paths). Configuration and Customization: files concatenate, stay under 200 lines, prune what would not cause a mistake. Delivery Methodology makes keeping it current the champion’s job.' },
    pro: { lvl: 'part', note: 'As a governance mechanism, not a how-to.' },
    labs: ['config', 'governance'],
  },
  {
    id: 'orgmd', topic: 'Org-wide CLAUDE.md (managed policy scope)', gap: true,
    f: { lvl: 'none', note: 'Not in the guide material this site is built from: the Config Explorer covers user, project and directory scope only.' },
    p: { lvl: 'core', basis: 'seen', note: 'Security and Governance: the claudeMd key in managed settings and how to write org instructions (policy, not preferences, each with its reason). The OS paths and the exclusion rule are confirmed from the docs below.' },
    pro: { lvl: 'core', note: 'Fleet-wide guidance is a governance control.' },
    labs: ['tracks', 'governance'],
  },
  {
    id: 'managed', topic: 'Managed settings: managed-settings.json, MDM, server-managed', gap: true,
    f: { lvl: 'none', note: 'The guide teaches settings and permissions at project and user level; the managed tier above them is not in it.' },
    p: { lvl: 'core', basis: 'seen', note: 'Installation and Environments: deny rules shipped in managed settings cannot be overridden locally. Deployment Architecture: pin model IDs there before rollout. Administration and Measurement: ship telemetry and sign-in locks there before the first install. Security and Governance: the Day 0 controls and what comes after.' },
    pro: { lvl: 'core', note: 'The enforcement half of governance.' },
    labs: ['partner', 'governance'],
  },
  {
    id: 'path', topic: 'Deployment path: Enterprise, Bedrock, Google Cloud, Foundry, API', gap: true,
    f: { lvl: 'out', outIdx: 12, note: 'Named out of scope.' },
    p: { lvl: 'core', basis: 'seen', note: 'Deployment Architecture, the whole first lesson: drivers, parity gaps, pre-kickoff blockers per path.' },
    pro: { lvl: 'core', note: 'The first architecture decision of an enterprise rollout.' },
    labs: ['partner'],
  },
  {
    id: 'auth', topic: 'Authentication, plans and seat types', gap: true,
    f: { lvl: 'out', outIdx: 1, note: 'Named out of scope.' },
    p: { lvl: 'core', basis: 'seen', note: 'Browser sign-in vs API key vs cloud IAM; seat types; Administration and Measurement adds roles and spend limits; Security and Governance adds SSO, domain capture, SCIM vs JIT, IP allowlisting and custom roles.' },
    pro: { lvl: 'part', note: 'Identity and provisioning (SSO, SCIM) as controls.' },
    labs: ['partner', 'governance'],
  },
  {
    id: 'net', topic: 'Network: egress allowlist, proxy, custom CA, mTLS', gap: true,
    f: { lvl: 'none', note: 'Not in the guide.' },
    p: { lvl: 'core', basis: 'seen', note: 'Installation and Environments: the hosts to open, HTTPS_PROXY, NODE_EXTRA_CA_CERTS, client certificates. Deployment Architecture: when a proxy is enough and when it takes a gateway.' },
    pro: { lvl: 'part', note: 'Gateway and network topology.' },
    labs: ['partner', 'governance'],
  },
  {
    id: 'isolate', topic: 'Isolation: Bash sandbox vs sandbox runtime vs container', gap: true,
    f: { lvl: 'part', note: 'Permissions and hooks as enforcement are in; containers are named out of scope for MCP hosting.' },
    p: { lvl: 'core', basis: 'seen', note: 'Installation and Environments: which surface each layer actually restricts, for the security questionnaire. Security and Governance: allow / ask / deny per operation and the sandbox’s file and network fences.' },
    pro: { lvl: 'core', note: 'Security architecture.' },
    labs: ['partner'],
  },
  {
    id: 'headless', topic: 'Headless runs and CI: -p, output format, GitHub Actions',
    f: { lvl: 'core', note: 'The guide’s CI scenario: -p, structured output, fresh-context review.' },
    p: { lvl: 'core', basis: 'seen', note: 'Installation and Environments: flags, the three pipeline patterns, secrets in CI.' },
    pro: { lvl: 'part', note: 'Pipelines as part of the integration.' },
    labs: ['partner', 'drill'],
  },
  {
    id: 'model', topic: 'Model selection and effort',
    f: { lvl: 'part', note: 'Appears inside scenarios (a cheaper model for a subagent, batch vs sync), not as a topic.' },
    p: { lvl: 'core', basis: 'seen', note: 'Product Foundations: the tiering recommendation and effort as the cheaper lever.' },
    pro: { lvl: 'part', note: 'Cost and capability trade-offs at scale.' },
    labs: ['partner'],
  },
  {
    id: 'prompt', topic: 'Prompting and structured output',
    f: { lvl: 'core', note: 'Domain 4: 20% of the exam.' },
    p: { lvl: 'part', basis: 'seen', note: 'Only as pipeline output (JSON for a dashboard).' },
    pro: { lvl: 'part', note: 'Assumed.' },
    labs: ['patterns', 'foundations'],
  },
  {
    id: 'context', topic: 'Context management and reliability',
    f: { lvl: 'core', note: 'Domain 5: 15% of the exam.' },
    p: { lvl: 'part', basis: 'seen', note: '/clear, /compact, /context, taught in week two once developers hit the limit.' },
    pro: { lvl: 'part', note: 'Assumed.' },
    labs: ['context'],
  },
  {
    id: 'measure', topic: 'Measurement and evaluation', gap: true,
    f: { lvl: 'part', note: 'Reliability patterns, not eval design.' },
    p: { lvl: 'core', basis: 'seen', note: 'Administration and Measurement: the four-metric scorecard. Delivery Methodology: baseline before Day 1, four metric categories, one headline number.' },
    pro: { lvl: 'core', note: 'Evaluation is one of its three named areas.' },
    labs: ['rollout', 'fde-evals', 'fde-expect'],
  },
  {
    id: 'delivery', topic: 'Delivery: activation plan, pre-kickoff, client conversations', gap: true,
    f: { lvl: 'none', note: 'Not in the guide.' },
    p: { lvl: 'core', basis: 'seen', note: 'Delivery Methodology: qualifying use cases, pilot design, the adoption curve, six failure modes, the five-phase 30 days and a clean close. The capstone walks it.' },
    pro: { lvl: 'part', note: 'Rollout design rather than delivery mechanics.' },
    labs: ['partner', 'rollout', 'fde-method'],
  },
  {
    id: 'observe', topic: 'Observability and compliance: audit logs, OTel, Compliance API, analytics', gap: true,
    f: { lvl: 'none', note: 'Not in the guide.' },
    p: { lvl: 'core', basis: 'seen', note: 'Administration and Measurement: five surfaces, each answering one question, and the Compliance API use cases (DLP, SIEM, eDiscovery, posture).' },
    pro: { lvl: 'core', note: 'Governance needs evidence, and this is where it comes from.' },
    labs: ['rollout'],
  },
  {
    id: 'custom', topic: 'Customisation: commands, skills, plugins, hooks, subagents',
    f: { lvl: 'part', note: 'Commands, skills and hooks appear as Claude Code configuration; plugins as a distribution unit do not.' },
    p: { lvl: 'core', basis: 'seen', note: 'Configuration and Customization: scopes, commands, output styles. Extensibility: skill descriptions, hook events, subagents, and plugins as the unit an organisation ships.' },
    pro: { lvl: 'part', note: 'Distribution and governance of shared configuration.' },
    labs: ['config', 'governance', 'partner-prep'],
  },
  {
    id: 'data', topic: 'Data controls: training, retention, ZDR, HIPAA', gap: true,
    f: { lvl: 'out', outIdx: 1, note: 'Account management is named out of scope, and data terms with it.' },
    p: { lvl: 'core', basis: 'seen', note: 'Security and Governance: the three data controls, the HIPAA path, the certification stack and who owns what. Deployment Architecture: what changes on a cloud path.' },
    pro: { lvl: 'core', note: 'The question every enterprise security review opens with.' },
    labs: ['governance'],
  },
];

// The org-wide CLAUDE.md explorer. Sourced from the memory docs.
export const ORG_MD = {
  paths: [
    { os: 'macOS', path: '/Library/Application Support/ClaudeCode/CLAUDE.md' },
    { os: 'Linux and WSL', path: '/etc/claude-code/CLAUDE.md' },
    { os: 'Windows', path: 'C:\\Program Files\\ClaudeCode\\CLAUDE.md' },
  ],
  // Load order, broadest first, per the docs' scope table.
  scopes: [
    { id: 'managed', label: 'Managed policy', where: 'The OS path on the left', who: 'Everyone on the machine, every repo', owner: 'IT / DevOps, via MDM, Group Policy, Ansible', isNew: true },
    { id: 'user', label: 'User', where: '~/.claude/CLAUDE.md', who: 'Only you, every repo', owner: 'You' },
    { id: 'project', label: 'Project', where: './CLAUDE.md or ./.claude/CLAUDE.md', who: 'The team, through git', owner: 'The repo' },
    { id: 'local', label: 'Local', where: './CLAUDE.local.md (gitignored)', who: 'Only you, this repo', owner: 'You' },
  ],
  // What a developer can do about it. `loads` = does the managed file still load.
  moves: [
    { id: 'none', label: 'Nothing: a normal session', loads: true, says: 'Loads first, before user and project instructions.' },
    { id: 'exclude', label: 'List it in claudeMdExcludes', loads: true, says: 'claudeMdExcludes skips other CLAUDE.md files, never the managed one.' },
    { id: 'bare', label: 'Start with CLAUDE.md loading off (e.g. --bare)', loads: false, says: 'With CLAUDE.md loading off altogether, the managed content does not load either. That is why it is guidance, not enforcement.' },
  ],
  rule: 'Use the managed CLAUDE.md for guidance and managed settings (permissions.deny and friends) for anything that must hold. The same instruction can live inside managed-settings.json under the claudeMd key instead of as a separate file.',
};
