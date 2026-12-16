// ── State ────────────────────────────────────────────────────
// Shared app shell state. Per-lab ephemeral state lives inside
// each lab module. Only cross-session preferences are persisted.

const STORAGE_KEY = 'glassbox-state';

// key: the digit that jumps to the lab (0 = overview). half: which skill the
// lab trains, used by the overview map. "machinery" labs simulate Claude's
// internals, "questions" labs train the exam format itself, "partner" labs
// cover the client-rollout material between the exam and the field, "field" labs
// go beyond the exam into the job it certifies for. The id stays
// "machinery"; the overview renders it as "See how it works", which is the
// wording a first-time reader actually parses.
export const LABS = [
  { id: 'overview', key: '0', half: 'map', label: 'Overview', hint: 'The exam, mapped to the labs that train it' },
  { id: 'foundations', key: 'f', half: 'machinery', label: 'Foundations', hint: 'Tokens, prediction, temperature: the layer under every other lab' },
  { id: 'loop', key: '1', half: 'machinery', label: 'Agent Loop', hint: 'Watch a coordinator spin subagents, step by step' },
  { id: 'sdk', key: '2', half: 'machinery', label: 'Agent SDK', hint: 'Build one yourself: each level of setup and its caveats' },
  { id: 'mcp', key: '3', half: 'machinery', label: 'MCP', hint: 'Improvised integration vs a defined MCP server' },
  { id: 'config', key: '4', half: 'machinery', label: 'Config Explorer', hint: 'A repo from bare to fully outfitted' },
  { id: 'planning', key: '5', half: 'machinery', label: 'Plan vs Direct', hint: 'When Claude should plan before it edits' },
  // Digits 0-9 were taken when this lab landed; 'c' for context.
  { id: 'context', key: 'c', half: 'machinery', label: 'Context', hint: 'Sliding window, digests, case facts: what ships in the next request' },
  { id: 'patterns', key: '6', half: 'questions', label: 'Playbook', hint: 'The decision patterns that settle most questions' },
  { id: 'vocab', key: 'v', half: 'questions', label: 'Lexicon', hint: 'The exam’s verbs decoded: synthesize ≠ aggregate ≠ consolidate' },
  { id: 'traps', key: '7', half: 'questions', label: 'Traps', hint: 'Distractor lures and near-miss stems, side by side' },
  { id: 'antipatterns', key: '8', half: 'questions', label: 'Anti-patterns', hint: 'Named failure modes to spot in stems and in your own configs' },
  { id: 'drill', key: '9', half: 'questions', label: 'Drill', hint: 'Answer the question bank and score yourself' },
  // In between: the partner track. What a client rollout of Claude Code
  // needs that the exam leaves out, and which credential covers what.
  { id: 'partner', key: 'p', half: 'partner', label: 'Partner: Claude Code', short: 'Claude Code', hint: 'Deployment paths, install day, isolation layers and headless runs, as client scenarios' },
  // r(ollout), b(adge prep): courses 7 and 8, the capstone, and assessment prep.
  { id: 'governance', key: 'g', half: 'partner', label: 'Partner: Governance', short: 'Governance', hint: 'Configure, extend and secure: where settings live, which mechanism fits, allow / ask / deny, the Day 0 block' },
  { id: 'rollout', key: 'r', half: 'partner', label: 'Partner: Rollout', short: 'Rollout', hint: 'Admin before Day 1, five observability surfaces, the scorecard, and the 30-day delivery method' },
  { id: 'partner-prep', key: 'b', half: 'partner', label: 'Partner: Badge prep', short: 'Badge prep', hint: 'The rules under the Partner Badge assessment: twelve patterns, two testers, cheat sheets' },
  { id: 'tracks', key: 't', half: 'partner', label: 'Tracks & badges', hint: 'Foundations vs Partner badge vs Professional: what each covers, and the org-wide CLAUDE.md' },
  // Beyond the exam: the FDE track, the job the exam's skills are used in.
  // Keys: e(ngineer), m(ethod), h(arness), x (e-x-pectations).
  { id: 'fde', key: 'e', half: 'field', label: 'FDE: Role', short: 'Role', hint: 'Who forward deployed engineers are, what they are measured on, and how the exam carries over' },
  { id: 'fde-method', key: 'm', half: 'field', label: 'FDE: Method', short: 'Method', hint: 'Idea to production in thirteen steps, three gates and a fit check' },
  { id: 'fde-evals', key: 'h', half: 'field', label: 'FDE: Evals', short: 'Evals', hint: 'Eval anatomy, graders, hillclimbing, pass@k vs pass^k' },
  { id: 'fde-expect', key: 'x', half: 'field', label: 'FDE: Metrics', short: 'Metrics', hint: 'Success criteria, where numbers come from, what each call costs, comparing two models' },
  // About the site itself, not a lab that trains anything: 'n' for new.
  { id: 'changelog', key: 'n', half: 'site', label: 'What\u2019s new', hint: 'Every change to the site since launch, newest first' },
];

// The groups, in rail and overview order. `title` heads the overview
// section, `rail` heads the group in the lab menu, where the strip and the
// 240px column have no room for the long form. `short` on a LABS entry is
// the label inside its group (the group heading already says "FDE"), and
// falls back to `label` everywhere else. `cards: false` keeps a group off
// the overview's card grid. A new partner lab only needs `half: 'partner'`:
// the menu group, the overview section and the pager pick it up.
export const HALVES = [
  { id: 'map', title: '', rail: '' },
  { id: 'machinery', title: 'See how it works', rail: 'How it works' },
  { id: 'questions', title: 'Answer the questions', rail: 'Answer the questions' },
  { id: 'partner', title: 'In between: the partner track', rail: 'Partner track' },
  { id: 'field', title: 'Beyond Foundations: the FDE track', rail: 'FDE track' },
  { id: 'site', title: 'About the site', rail: 'Site', cards: false },
];

export const state = {
  activeLab: 'overview',
  examMode: false,
  // Rail view for the *current* lab: 'auto' shows its declared sections when
  // it has more than one, 'labs' is the reader having climbed back out. Never
  // persisted, so a new visit starts on the lab list.
  railView: 'auto',
  // One path shown, the others hidden (js/focus.js): a HALVES id, or null
  // for every path. Persisted, so a returning reader stays in their path.
  focus: null,
};

function labFromHash() {
  const h = (location.hash || '').replace('#', '');
  return LABS.some((l) => l.id === h) ? h : null;
}

export function loadSaved(s) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) Object.assign(s, JSON.parse(raw));
  } catch { /* ignore corrupted data */ }
  const h = labFromHash();
  if (h) s.activeLab = h;
  // A saved focus that hides the lab being opened (a shared #link into
  // another path) is dropped: the open lab must be in the menu. Same rule
  // as js/focus.js, inlined because focus.js imports this module.
  const paths = HALVES.filter((x) => x.title && x.cards !== false).map((x) => x.id);
  const half = (LABS.find((l) => l.id === s.activeLab) || {}).half;
  if (!paths.includes(s.focus) || (paths.includes(half) && half !== s.focus)) s.focus = null;
}

export function save(s) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ examMode: s.examMode, activeLab: s.activeLab, focus: s.focus || null }));
  } catch { /* quota or private mode */ }
}
