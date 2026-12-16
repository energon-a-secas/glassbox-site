// ── FDE Metrics: triage (routing each case to a tier) ────────
// What the v0 diagnosis waved through as "route the routine 85% to Haiku":
// how a triage layer decides, what it is measured on, and a threshold you
// can move over twenty invoices. Same invoice task as the diagnosis and the
// model comparison. `src` keys resolve in FDE_SOURCES; `ours: true` renders
// the "Our reading" badge.
//
// The twenty cases are HAND-AUTHORED (labelled a simulation on the page):
// `score` is the router's confidence that the invoice is routine, `small`
// / `large` whether Haiku 5.5 / Opus 5.5 gets it right, `crit` whether a
// wrong answer is a critical error, `rule` a hard business rule that fires.
//
// Escaping: no raw field. Everything renders through escHtml.

export const TRIAGE_CONCEPTS = [
  {
    id: 'router', name: 'Router',
    text: 'Decides before any model answers, from the input alone: rules, a trained classifier, or a small model asked for a label. Easy, common cases go to a small model and hard or unusual ones to a capable one.',
    pays: 'One routing decision per case.', src: 'agents',
  },
  {
    id: 'cascade', name: 'Cascade',
    text: 'The cheap model answers first, and a check on its answer (a schema, a grader, agreement between two samples) decides whether to send the case up. Published cascades match the strongest model’s accuracy at a fraction of its cost.',
    pays: 'Escalated cases pay for both calls and wait for both.', src: 'frugal',
  },
  {
    id: 'rules', name: 'Rules before scores',
    text: 'A hard business rule (a duplicate, changed bank details, an amount over the approval limit) escalates whatever the score says. A model’s confidence is a routing hint, not a control.',
    pays: 'Nothing per call; a rule is code.', ours: true,
  },
  {
    id: 'human', name: 'A person is the last tier',
    text: 'What no model gets right goes to a queue a person works. The queue’s size is a metric like any other, and the agent is held to the baseline the people set at step 2.',
    pays: 'Handle time per case.', src: 'ideas', ours: true,
  },
];

export const TRIAGE_METRICS = [
  { k: 'Escalation rate', v: 'Share of cases sent above the cheapest tier. It sets the blended cost, so it is the number the business case rests on.' },
  { k: 'Under-routing', v: 'A case kept on the small model that the small model gets wrong. This is the quality risk, and when the case is critical it is a veto.' },
  { k: 'Over-routing', v: 'A case sent up that the small model would have got right. This is the price of caution: cost, not quality.' },
  { k: 'Tier accuracy', v: 'Accuracy of each tier on the cases it was given, not on the whole set. The large tier only ever sees the hard cases, so its number in production sits well below its benchmark.' },
  { k: 'Blended cost per case', v: 'Each tier’s cost times its share, plus the router or the failed first attempt. Compare it with all-large and all-small, at equal quality.' },
];

export const TRIAGE_RULES = [
  { text: 'Set the threshold on the golden set, which keeps production proportions, then confirm it on the held-out split.', src: 'ideas' },
  { text: 'Critical misses must be zero first; only then move the threshold to cut cost.', src: 'ideas', ours: true },
  { text: 'Treat a router or a model change as a regression event: re-measure escalation and under-routing, because both drift with traffic.', src: 'evals', ours: true },
  { text: 'The trade-off is real in both directions: a router exists to balance response quality against cost, not to minimise either.', src: 'routellm' },
];

export const TRIAGE_CASES = [
  { id: 'R01', what: 'Clean invoice, PO matches', score: 0.98, small: 1, large: 1 },
  { id: 'R02', what: 'Same vendor as last week, PO matches', score: 0.97, small: 1, large: 1 },
  { id: 'R03', what: 'Utility bill, fixed monthly amount', score: 0.96, small: 1, large: 1 },
  { id: 'R04', what: 'Two pages, total on page 2', score: 0.95, small: 1, large: 1 },
  { id: 'R05', what: 'Net-30 terms instead of a due date', score: 0.94, small: 1, large: 1 },
  { id: 'R06', what: 'Small amount, no PO required', score: 0.93, small: 1, large: 1 },
  { id: 'R07', what: 'Duplicate of last month’s invoice', score: 0.92, small: 0, large: 1, crit: true, rule: 'duplicate' },
  { id: 'R08', what: 'Scanned and slightly rotated', score: 0.91, small: 1, large: 1 },
  { id: 'R09', what: 'Tax split across two lines', score: 0.90, small: 1, large: 1 },
  { id: 'R10', what: 'Known vendor, new bank details', score: 0.89, small: 0, large: 1, crit: true, rule: 'bank change' },
  { id: 'R11', what: 'Early-payment discount line', score: 0.88, small: 1, large: 1 },
  { id: 'R12', what: 'Currency differs from the PO', score: 0.84, small: 0, large: 1 },
  { id: 'R13', what: 'Handwritten correction to the total', score: 0.82, small: 1, large: 1 },
  { id: 'R14', what: 'PO number missing, vendor known', score: 0.79, small: 1, large: 1 },
  { id: 'H01', what: 'Amount over the approval limit', score: 0.72, small: 1, large: 1, crit: true, rule: 'over limit' },
  { id: 'H02', what: 'Line items do not sum to the total', score: 0.63, small: 0, large: 1 },
  { id: 'H03', what: 'Credit note with a negative total', score: 0.55, small: 0, large: 1 },
  { id: 'H04', what: 'PO matches a closed order', score: 0.46, small: 0, large: 1, crit: true },
  { id: 'H05', what: 'Two invoices in one PDF', score: 0.38, small: 0, large: 0 },
  { id: 'H06', what: 'Vendor note disputes an earlier payment', score: 0.27, small: 0, large: 0 },
];

export const TRIAGE_DEFAULT = { threshold: 0.80, rules: true, mode: 'router' };
