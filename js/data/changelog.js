// ── Changelog: what changed on the site, newest first ────────
// Hand-authored from the git history (`git log --no-merges`), rewritten for
// a reader rather than a maintainer: one entry per change someone using the
// site would notice. Pure kit syncs that change nothing visible here are
// folded into one "site" entry per batch, or left out.
//
// Fields (all plain text, rendered through escHtml; no raw field):
//   date   'YYYY-MM-DD', the commit date
//   kind   'added' | 'changed' | 'fixed' | 'site'
//   title  one line
//   body   one or two sentences
//   labs   LABS ids the change lands in (chips on the page, and the
//          "New" / "Updated" marks on the rail and the overview cards)
//   ref    short commit hash, linked to GitHub; null for this branch's work
//
// Adding a reader-visible change? Add its entry at the top in the same PR.
// The rail marks a lab "New" for an `added` entry and "Updated" for a
// `changed` one dated within RECENT_DAYS of today; fixes and site entries
// never mark a lab, because a badge for every typo would mean nothing.

export const RECENT_DAYS = 60;

export const REPO_URL = 'https://github.com/energon-a-secas/glassbox-site';

export const CHANGE_KINDS = [
  { id: 'added', label: 'Added' },
  { id: 'changed', label: 'Changed' },
  { id: 'fixed', label: 'Fixed' },
  { id: 'site', label: 'Site' },
];

export const CHANGES = [
  {
    date: '2026-12-16', kind: 'site', ref: '7b11956',
    title: 'Palette: a clay header, and Answer the questions turns magenta',
    body: 'The header bar is now the clay of the buttons beneath it instead of a separate rust orange with an amber trim. Answer the questions changes from gold to magenta: the gold was the same colour as amber “careful” marks, so in Traps and the Drill the group colour and the verdict colour could not be told apart, and every amber “Updated” mark in the menu looked like it belonged to that group. On the overview the cards run four to a row (three and two for the five-lab groups) so titles stop breaking beside their marks, and their facts are set in the reading font. Agent Loop’s Part 1 / Part 2 labels take the path colour.',
    labs: ['overview', 'loop', 'traps', 'drill'],
  },
  {
    date: '2026-12-16', kind: 'added', ref: 'b830a99',
    title: 'Metrics: what to measure at inference',
    body: 'The FDE Metrics lab now covers what every model call reports and costs. Nine families (latency, tokens, cost, cache, capacity, errors and retries, stop reasons, agent shape, quality on live traffic) each name what to record, where it comes from, the trap, the OpenTelemetry name and what Braintrust charts. One refund-agent call is opened up field by field, and a calculator adds up what a four-call task costs by model, with caching, US-only inference and the Batch API. A “Diagnose a v0” section takes a working but wasteful invoice pipeline through its six sins (an extra serial call, the largest model for everything, an uncached static policy, verbose output, no streaming, a sequential backlog) with the cost and wait meters running as each is fixed. A Triage section follows: routers, cascades, business rules before scores and a person as the last tier, the five numbers a triage layer is measured on, and a threshold to move over twenty invoices. The stop_reason glossary entry also lists the values the current API returns beyond the guide.',
    labs: ['fde-expect'],
  },
  {
    date: '2026-12-16', kind: 'changed', ref: '0d423f6',
    title: 'Focus on one path',
    body: 'Each path (How it works, Answer the questions, the partner track, the FDE track) now has a Focus button, beside its name in the menu and its heading on the overview. Focusing one hides the other paths from the menu, the overview and the previous / next links, and is remembered on your next visit; "All paths" brings them back. Opening a lab from another path by its key or a link shows everything again.',
    labs: ['overview'],
  },
  {
    date: '2026-12-16', kind: 'changed', ref: '3d1999a',
    title: 'Evals: evaluating the evals, and a reworked task section',
    body: 'A new part near the end of the Evals lab: six ways an eval misleads (an underspecified task, a contaminated environment, infrastructure failures counted as agent failures, an unfair grader, noise read as signal, and silent saturation), each set beside the unit-test failure it resembles, with how you would spot it and the fix. Pick a symptom you are seeing to light the pitfall most likely behind it; a closing box says where the unit-test comparison stops holding. The grader section also reads in a new order: the refund task is written down first, then graded, then checked for how strict its tool check should be, followed by an exercise of five requests to the same support agent. The task example and the exercise are now the site’s own, and the real run no longer shows the course’s worked example (its trials still count in the totals).',
    labs: ['fde-evals'],
  },
  {
    date: '2026-12-16', kind: 'changed', ref: '393104f',
    title: 'Evals: how to write an eval task down',
    body: 'A new part of the grader section, before the real run: the fields of a task and what each is for, a grid showing how strict a tool-call check should be (one query, four ways to answer it, three strictness levels, and which verdicts go wrong), five queries to write tasks for with the answers behind a click, and the same parts of a task across Anthropic’s example, Inspect, promptfoo, Braintrust and Harbor.',
    labs: ['fde-evals'],
  },
  {
    date: '2026-12-16', kind: 'changed', ref: '7f59983',
    title: 'Evals: graders, with worked examples',
    body: 'The grader section now starts with the difference between an eval and a grader, gives code, model and human graders their own rules, and follows four invoice extractions through a code format gate, a model judge and a human spot check. Then one refund task runs through seven trials, each breaking a different grader: pick binary, weighted or hybrid scoring and open a trial to see what each grader saw. A real run follows: a shopping agent graded by code checks and an LLM judge on the live API, from 31% to 100% across three stages, with what the failing transcripts showed and what fixed them. Then the three kinds written as code, which grader to use for which check, and published cases where the grader was the bug.',
    labs: ['fde-evals'],
  },
  {
    date: '2026-12-16', kind: 'fixed', ref: 'a9cf544',
    title: 'Agent graph, side menu and code samples no longer break',
    body: 'Agent Loop nodes wrap into rows instead of piling on top of each other, and stack on a phone. On a short lab the side menu fades and scrolls where it is cut off instead of silently ending, and a phone strip opens at its start. Code samples in Context and Agent Loop lost their striped per-line boxes, apostrophes in samples no longer show as "&#39;", the Foundations "pays off next" labels no longer spill over their text, and the Partner lab lists all fifteen sources it cites.',
    labs: ['loop', 'context', 'foundations', 'partner'],
  },
  {
    date: '2026-12-11', kind: 'site', ref: null,
    title: 'Agent skills: intake and expectations refreshed',
    body: 'The skills served at /.well-known/agent-skills now match Cerebrotrust: the intake skill runs the fifteen questions as a form (cerebro intake) and loads the current process as a baseline experiment, and the expectations skill posts the gate result on the pull request.',
    labs: [],
  },
  {
    date: '2026-12-11', kind: 'site', ref: '4446e54',
    title: 'Each group of labs has its own colour, and text is easier to read',
    body: 'How it works is teal, Answer the questions gold, the partner track violet and the FDE track blue, in the menu, on the overview cards and chips, along each lab’s title rule and reading bar, and on the previous / next cards. Body text in cards and tables went from 14px to 15px, and the small labels that fell under the contrast floor (red tags on red tints, clay numbers on dark chips) now pass it.',
    labs: [],
  },
  {
    date: '2026-12-11', kind: 'changed', ref: '78e373e',
    title: 'Code samples and agent runs use the current models',
    body: 'Every model id on the site moves from the 4.x names to Opus 5.5, Sonnet 5.5 and Haiku 5.5, as the models overview lists them today. Because current models think by default, the first SDK sample now picks the text block by type instead of reading content[0]. The tool_choice tip adds that Opus 5.5, Sonnet 5.5 and Fable 5.1 and 5.2 reject forced tool use: the exam still tests it, the newest models do not accept it.',
    labs: ['sdk', 'loop', 'mcp'],
  },
  {
    date: '2026-12-11', kind: 'fixed', ref: '78e373e',
    title: 'Prompt-caching minimums match the docs again',
    body: 'The caching tip, the Lexicon and two near-miss pairs said 1,024 tokens on Sonnet and Opus and 2,048 on Haiku. The docs now give 512 on the current models and up to 4,096 on Opus 4.6 and Haiku 4.5, so each place gives both the figure banks quote and the one that holds. A cache read on Opus 5.5 and Sonnet 5.5 is 0.05× base input, not 0.1×.',
    labs: ['traps', 'vocab'],
  },
  {
    date: '2026-12-11', kind: 'fixed', ref: '78e373e',
    title: 'Partner: the model-names correction names the current models',
    body: 'The row on the course’s dated model names said the docs reference Opus 5 and Sonnet 5. They now reference Opus 5.5 and Sonnet 5.5.',
    labs: ['partner'],
  },
  {
    date: '2026-12-11', kind: 'site', ref: '78e373e',
    title: 'Architecture diagram and README cover the whole site',
    body: 'The diagram and the README were last drawn at twelve labs. Both now show the partner and FDE tracks, What’s new, the pager, and the skills published for other agents at /.well-known/agent-skills/.',
    labs: [],
  },
  {
    date: '2026-12-11', kind: 'fixed', ref: 'e7be8d9',
    title: 'No more empty band above the footer, and steadier spacing',
    body: 'On a wide screen the lab menu made every page at least a screen tall, so short labs such as the Drill ended in a band of empty page before the footer. The menu now follows the lab’s own height. Sections get more room above them than blocks inside a section, the doubled rule under each lab title is gone, two lists lost a second bullet, and the previous / next cards sit clear of the lab and line up with it on phones.',
    labs: [],
  },
  {
    date: '2026-12-11', kind: 'added', ref: '01edeb9',
    title: 'Partner: Governance, configure, extend and lock it down',
    body: 'Courses 4 to 6 of the Partner Badge path (Configuration and Customization, Extensibility, Security and Governance) and the network lessons of Deployment Architecture: three sorters (where a setting lives, which mechanism a need takes, allow / ask / deny), the Day 0 managed-settings block, skill descriptions as triggers, MCP governance, identity and data controls, proxy vs gateway, and a four-call walk on a new client.',
    labs: ['governance'],
  },
  {
    date: '2026-12-11', kind: 'changed', ref: '01edeb9',
    title: 'All eight partner courses are now in the coverage map',
    body: 'Tracks & badges no longer marks any partner cell as implied by a course title: MCP, customisation and the org-wide CLAUDE.md are now read from the courses, and a data-controls row is new. The Partner lab gains eight corrections where the newer courses disagree with today’s docs (HIPAA and ZDR, proxy variables, the MCP allowlist, plugin.json, SSE). One earlier correction was wrong and is gone: Claude Code does send session headers to a gateway, and Rollout now says so.',
    labs: ['tracks', 'partner', 'rollout'],
  },
  {
    date: '2026-12-11', kind: 'added', ref: '93a404e',
    title: 'Partner: Rollout, the 30 days after install',
    body: 'Courses 7 and 8 of the Partner Badge path and its capstone: the admin pre-flight, five observability surfaces and the question each answers, telemetry in managed settings, a draggable adoption scorecard, then the delivery method from qualifying a use case to a clean close, and a four-call capstone walk on a new client.',
    labs: ['rollout'],
  },
  {
    date: '2026-12-11', kind: 'added', ref: '93a404e',
    title: 'Partner: Badge prep, the rules under the assessment',
    body: 'Twelve patterns with the words that call for them and the options that lose, a recall mode, testers for settings precedence and permission order, cheat sheets and reading heuristics. It teaches the rules; it does not reproduce the assessment’s questions or answers.',
    labs: ['partner-prep'],
  },
  {
    date: '2026-12-11', kind: 'changed', ref: '93a404e',
    title: 'Six more course claims corrected, and the coverage map updated',
    body: 'Partner: Claude Code now lists fifteen course claims the docs contradict, including the telemetry settings key and the Analytics API’s Claude Code coverage. Tracks & badges reads the new courses into its coverage map and adds rows for observability and customisation.',
    labs: ['partner', 'tracks'],
  },
  {
    date: '2026-12-11', kind: 'added', ref: 'd6fc0e8',
    title: 'The FDE method as skills an agent can pull',
    body: 'Each step of the Method lab now links the Cerebrotrust agent skill that does its work, and a new For agents section lists all ten. Agents fetch them from /.well-known/agent-skills/index.json on this site, from the Claude Code plugin, or through the Cerebrotrust MCP server.',
    labs: ['fde-method'],
  },
  {
    date: '2026-12-11', kind: 'added', ref: '37cc4df',
    title: 'A changelog for the whole site',
    body: 'Every change a reader would notice since launch on 5 Aug 2026, newest first, with the labs each one landed in. Labs changed in the last two months carry a New or Updated mark in the side menu and on the overview.',
    labs: ['changelog'],
  },
  {
    date: '2026-12-11', kind: 'changed', ref: '37cc4df',
    title: 'Navigation: grouped menu, next and previous lab, shortcuts sheet',
    body: 'The lab menu is grouped by track, the same groups the overview uses. Every lab ends with links to the previous and next lab, [ and ] step between them, ? lists every shortcut, a thin bar under the header shows how far through the lab you are, and a jump to a section briefly marks where it landed.',
    labs: [],
  },
  {
    date: '2026-12-10', kind: 'added', ref: '7529619',
    title: 'The partner track, between the exam and the FDE track',
    body: 'Partner: Claude Code works the first three courses of the Claude Partner Badge: Claude Code path as client scenarios: deployment paths, install day, isolation layers and a headless flag bench, closing on nine course claims the current docs contradict.',
    labs: ['partner'],
  },
  {
    date: '2026-12-10', kind: 'added', ref: '7529619',
    title: 'Tracks & badges: three credentials side by side',
    body: 'Architect: Foundations, the Partner Badge and Architect: Professional compared on what each covers and what earns it, with a coverage map of Foundations blind spots and an explorer for the org-wide (managed policy) CLAUDE.md.',
    labs: ['tracks'],
  },
  {
    date: '2026-12-10', kind: 'added', ref: 'ef72706',
    title: 'The FDE track: four labs beyond the exam',
    body: 'How Anthropic’s forward deployed engineers take an agent to production: the role and its ladder, the thirteen-step method with its gates and fit check, evals with a live pass@k against pass^k curve, and metrics with a model comparison where the better average hides a critical regression.',
    labs: ['fde', 'fde-method', 'fde-evals', 'fde-expect'],
  },
  {
    date: '2026-12-10', kind: 'fixed', ref: 'ef72706',
    title: 'A second visit to a lab no longer doubles every click',
    body: 'Each visit to a lab used to add another copy of its click handling, so on a return visit an anti-pattern card flipped twice and stayed put, and a drill answer registered twice.',
    labs: ['antipatterns', 'drill'],
  },
  {
    date: '2026-11-14', kind: 'changed', ref: '386c177',
    title: 'The overview opens on the lab cards',
    body: 'The hero, slogan, stat tiles and hand-typed counts are gone. One title row names the exam, and every count on a card is computed from the content it counts.',
    labs: ['overview'],
  },
  {
    date: '2026-11-12', kind: 'site', ref: '24c05b5',
    title: 'Header and footer: phone menu, focus rings, type floor',
    body: 'Icon-only controls in the phone menu gained labels, focus rings follow the header colour, the footer keeps text at 12px or larger, and back to top rides above the footer instead of over it.',
    labs: [],
  },
  {
    date: '2026-10-16', kind: 'fixed', ref: '39b1a31',
    title: 'Reduced motion turns transitions off instead of shortening them',
    body: 'With the system setting on, every property of every element used to transition for a fraction of a millisecond, which made layout settle one level per frame. Transitions are now simply off.',
    labs: [],
  },
  {
    date: '2026-10-01', kind: 'fixed', ref: 'd5e02fc',
    title: 'Back to top no longer covers the drill’s Next button on phones',
    body: 'The button hides while something pressable sits under it and comes back once the corner is clear.',
    labs: ['drill'],
  },
  {
    date: '2026-09-26', kind: 'site', ref: 'dd63ea5',
    title: 'Internal notes stop being published as pages',
    body: 'The repository’s Markdown files (notes for maintainers, not study material) were being served as live, indexable pages. They are excluded from the published site now, and the analytics script is pinned to a checked hash.',
    labs: [],
  },
  {
    date: '2026-09-21', kind: 'fixed', ref: '1a1c772',
    title: 'Keyboard users can reach the header’s ⋯ menu',
    body: 'Tab now enters the open panel and leaves it at either end, and a greyed-out item no longer swallows the first focus.',
    labs: [],
  },
  {
    date: '2026-09-05', kind: 'fixed', ref: 'd445717',
    title: 'The site installs as an app and opens on the home page',
    body: 'An installed copy used to open on whichever page it was installed from, including the 404 page.',
    labs: [],
  },
  {
    date: '2026-08-30', kind: 'site', ref: '7c67721',
    title: 'New favicon and header mark',
    body: 'A hexagon icon set replaces the old shared favicon, and the logo and title became one link home.',
    labs: [],
  },
  {
    date: '2026-08-29', kind: 'changed', ref: '1fe6923',
    title: 'MCP: STDIO walkthrough copy-edited',
    body: 'Clearer sentences in the three-stream walkthrough and its code comments. The content and the verdicts are unchanged.',
    labs: ['mcp'],
  },
  {
    date: '2026-08-21', kind: 'site', ref: 'f633973',
    title: 'Analytics: Google Analytics and Plausible tags removed',
    body: 'Page counts come from GoatCounter and Cloudflare’s beacon instead, under a tightened content security policy.',
    labs: [],
  },
  {
    date: '2026-08-18', kind: 'added', ref: '365a764',
    title: 'MCP: what the STDIO transport actually is',
    body: 'The three POSIX streams with the spec’s obligations on each, the one-message-per-line rule, one reply written three ways (two of them fatal), and how the host shuts a server down.',
    labs: ['mcp'],
  },
  {
    date: '2026-08-18', kind: 'fixed', ref: '5ad6d4c',
    title: 'Toasts are announced to screen readers, and a real 404 page',
    body: 'Confirmation toasts such as “Copied” were silent to assistive technology. A mistyped address now lands on the site’s own 404 page instead of the host’s generic one.',
    labs: [],
  },
  {
    date: '2026-08-16', kind: 'added', ref: 'fd36386',
    title: 'Foundations lab, and sections you can jump to',
    body: 'A new first lab on tokens, next-token prediction and temperature. Long labs now list their sections in the side menu, highlighted as you read.',
    labs: ['foundations'],
  },
  {
    date: '2026-08-16', kind: 'added', ref: 'fd36386',
    title: 'Theory halves for the Loop, SDK, MCP and Context labs',
    body: 'Agent Loop gained the concept ledger, hub and spoke and the built-in toolset. Agent SDK gained custom tools, TypeScript variants, a sessions demo and the config bench. MCP gained the server lifecycle, transports and server code in two languages. Context gained the eight places a fact can live.',
    labs: ['loop', 'sdk', 'mcp', 'context'],
  },
  {
    date: '2026-08-13', kind: 'added', ref: '70a8c8d',
    title: 'Drill remembers your runs; Traps gains its checklist',
    body: 'The drill keeps a log of finished runs and opens on a “Since last time” card with per-domain accuracy and a button for your weakest domain. Traps split into lures, near-miss pairs and the checks to run before answering.',
    labs: ['drill', 'traps'],
  },
  {
    date: '2026-08-11', kind: 'added', ref: '87fb618',
    title: 'Take the question bank with you',
    body: 'The whole bank exports to Proctor’s format, and the overview embeds it for study mode, a timed simulator and PDF export.',
    labs: ['overview', 'drill'],
  },
  {
    date: '2026-08-06', kind: 'added', ref: '6bbedd5',
    title: 'Lexicon: the exam’s verbs, decoded',
    body: 'The operational verbs in three families, each with its stem tell and its trap, a ten-second test, and near-synonym pairs split by the one difference that decides the question.',
    labs: ['vocab'],
  },
  {
    date: '2026-08-06', kind: 'changed', ref: 'f902730',
    title: 'Config Explorer shows when Claude reads each file',
    body: 'Every file carries a read-order chip (session start, on edit, on command, if asked), and selecting a level replays the session-start reads in order.',
    labs: ['config'],
  },
  {
    date: '2026-08-05', kind: 'added', ref: '729d151',
    title: 'Glass Box launches',
    body: 'Interactive study labs for the Claude Certified Architect: Foundations exam: agent runs to click through, MCP, Claude Code config, plan vs direct, an answer playbook, anti-patterns and a scored drill.',
    labs: [],
  },
];
