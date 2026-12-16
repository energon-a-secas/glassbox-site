// ── Lab 0: Overview ──────────────────────────────────────────
// The landing map: one title row naming the exam, then the labs by half,
// the domain-weight map and the portable bank. No hero and no stat tiles:
// the page opens on the lab cards (fleet design pass, 2026-11-14).
// Cards are plain #hash anchors: the shell's hashchange handler mounts
// the target lab, so this file needs no navigation code of its own.
//
// Every count below is derived from the data modules, never hardcoded:
// add a question or a pattern and the cards update themselves.

import { LABS, HALVES, state } from '../state.js';
import { DOMAINS, QUESTIONS, SCENARIOS } from '../data/questions/index.js';
import { RUN_ORDER } from '../data/runs.js';
import { PROMPT_TECHNIQUES } from '../data/foundations.js';
import { SDK_LEVELS } from '../data/sdk.js';
import { MCP_FLOWS } from '../data/mcp.js';
import { CONFIG_LEVELS } from '../data/config.js';
import { PLANNING_CASES } from '../data/planning.js';
import { CW_SCENARIOS } from '../data/context.js';
import { VERB_GROUPS, DISTINCTIONS } from '../data/vocab.js';
import { PATTERNS } from '../data/patterns.js';
import { LURES, PAIRS } from '../data/traps/index.js';
import { ANTIPATTERNS } from '../data/antipatterns.js';
import { FDE_PHASES, FDE_GATES, FDE_BRIDGE, FDE_LADDER } from '../data/fde.js';
import { EVAL_TERMS, EVAL_RULES } from '../data/fde-evals.js';
import { COMPARE_CASES } from '../data/fde-expect.js';
import { PT_SIM, PARTNER_FIXES } from '../data/partner.js';
import { PG_SCOPE_SORT, PG_MECH_SORT, PG_OP_SORT, PG_WALK } from '../data/partner-govern.js';
import { PR_SURFACES, PR_SCORE } from '../data/partner-rollout.js';
import { PD_FAILS, PD_CAPSTONE } from '../data/partner-delivery.js';
import { PREP_PATTERNS, PREP_SHEETS } from '../data/partner-prep.js';
import { TRACK_TOPICS, TRACK_BADGES } from '../data/tracks.js';
import { CHANGES } from '../data/changelog.js';
import { labMarks, isRecent, fmtDay } from '../recency.js';
import { escHtml } from '../utils.js';
import { PATHS, focusOf, halfVisible, FOCUS_ICON, ALL_ICON } from '../focus.js';

// Editorial card copy, keyed by lab id. Falls back to the rail hint so a
// new lab never renders an empty card.
const CARDS = {
  foundations: {
    desc: 'The layer under every other lab: what a token is, how text chunks into them, how the next one is picked, and what temperature actually changes.',
    fact: `Live demos + ${PROMPT_TECHNIQUES.length} prompt techniques`,
  },
  loop: {
    desc: 'Replay a full agent run node by node: stop_reason, tool_choice, the Task tool, subagents, and the context meter filling as it works.',
    fact: `${RUN_ORDER.length} runs to replay`,
  },
  sdk: {
    desc: 'Build the same agent level by level, from a bare stateless call to sessions and subagents. Each level names the config keys it adds and what still breaks without the next one.',
    fact: `${SDK_LEVELS.length} levels + a config bench`,
  },
  mcp: {
    desc: 'The same task twice: an improvised integration, then a defined MCP server. Watch the token cost and the error shape change.',
    fact: `${Object.keys(MCP_FLOWS).length} flows, side by side`,
  },
  config: {
    desc: 'Walk a repo from bare to fully outfitted: CLAUDE.md, rules, skills, hooks, .mcp.json, each file annotated with what it buys.',
    fact: `${CONFIG_LEVELS.length} maturity levels`,
  },
  planning: {
    desc: 'Read the signals in a task and make the call: plan first, or go straight to edits. The console decides from the same signals you were shown.',
    fact: `${PLANNING_CASES.length} cases to call`,
  },
  context: {
    desc: 'The same conversation replayed under different memory strategies: the chat on one side, the request the model actually receives on the other. Watch a window drop the order number, a digest blur $129.99, a persona drift.',
    fact: `${Object.values(CW_SCENARIOS).reduce((a, s) => a + s.strategies.length, 0)} playouts, side by side`,
  },
  patterns: {
    desc: 'The decision patterns that settle most <span data-tip="stem">stems</span>: the tell in the question, the winning option shape, the distractor shapes.',
    fact: `${PATTERNS.length} patterns`,
  },
  vocab: {
    desc: 'The exam’s verbs are signals, not synonyms: synthesize means judgment, aggregate means code, enforce means a hook. Each term with its <span data-tip="stem">stem</span>-tell, its trap, and the near-miss pairs split apart.',
    fact: `${VERB_GROUPS.reduce((a, g) => a + g.verbs.length, 0)} terms · ${DISTINCTIONS.length} pairs split`,
  },
  traps: {
    desc: 'Distractor lures with their genuine exceptions, near-miss stems with the discriminator stated, and the checks to run before answering.',
    fact: `${LURES.length} lures · ${PAIRS.length} near-misses`,
  },
  antipatterns: {
    desc: 'The failure modes the exam loves, named and flagged. Spot them in <span data-tip="stem">stems</span> and in your own configs.',
    fact: `${Object.keys(ANTIPATTERNS).length} named anti-patterns`,
  },
  drill: {
    desc: 'Sit a weighted slice of the bank in exam format, then read the reasoning for every option, right or wrong.',
    fact: `${QUESTIONS.length} questions · ${SCENARIOS.length} scenarios`,
  },
  partner: {
    desc: 'What a client rollout of Claude Code asks before any prompt is written: which cloud the traffic runs through, what the firewall must let out, which isolation layer the security review gets, how CI calls it. Worked as scenarios.',
    fact: `${PT_SIM.steps.length}-call simulation · ${PARTNER_FIXES.length} course claims corrected`,
  },
  rollout: {
    desc: 'The 30 days after install: the admin pre-flight, which of five observability surfaces answers which question, an adoption scorecard you can drag, and the delivery method from qualifying the use case to a clean close.',
    fact: `${PR_SURFACES.length} surfaces · ${PR_SCORE.length}-metric scorecard · ${PD_FAILS.length} failure modes · ${PD_CAPSTONE.steps.length}-call capstone walk`,
  },
  governance: {
    desc: 'Configuration, Extensibility and Security and Governance as calls you make: where a setting lives, which mechanism a need takes, allow / ask / deny per operation, the Day 0 managed-settings block, and a four-call governance walk.',
    fact: `${PG_SCOPE_SORT.items.length + PG_MECH_SORT.items.length + PG_OP_SORT.items.length} items to sort · ${PG_WALK.length}-call walk`,
  },
  'partner-prep': {
    desc: 'The rules under the Partner Badge assessment, taught as patterns with their tells and lures, plus testers for settings precedence and permission order. No questions or answer key, on purpose.',
    fact: `${PREP_PATTERNS.length} patterns · ${PREP_SHEETS.length} cheat sheets`,
  },
  tracks: {
    desc: 'Foundations, the Claude Partner Badge: Claude Code, and Architect: Professional side by side: what each covers, what earns it, and the org-wide CLAUDE.md the exam never mentions.',
    fact: `${TRACK_BADGES.length} credentials · ${TRACK_TOPICS.filter((t) => t.gap).length} Foundations blind spots`,
  },
  fde: {
    desc: 'Beyond the exam: who Anthropic’s forward deployed engineers are, what they are measured on, and where each exam domain does its work in the field.',
    fact: `${FDE_BRIDGE.length} domains mapped · ${FDE_LADDER.length} rungs`,
  },
  'fde-method': {
    desc: 'The FDE team’s own idea-to-production method as a clickable track, with the fit check that routes a use case and the three documents that carry it.',
    fact: `${FDE_PHASES.reduce((a, p) => a + p.steps.length, 0)} steps · ${FDE_GATES.length} gates`,
  },
  'fde-evals': {
    desc: 'The anatomy of an eval run, three grader kinds, capability vs regression, the hillclimbing loop, and pass@k against pass^k on a live curve.',
    fact: `${EVAL_TERMS.length} terms · ${EVAL_RULES.length} rules`,
  },
  'fde-expect': {
    desc: 'Success criteria set before the build, the four stages every number comes from, and a model comparison where the better average hides a critical regression.',
    fact: `${COMPARE_CASES.length} cases to compare`,
  },
};

// Which labs train each weighted domain. Orientation metadata: DOMAINS
// holds the official weights, this is the site map on top.
const DOMAIN_LABS = {
  d1: ['loop', 'sdk'],
  d2: ['mcp', 'sdk'],
  d3: ['config', 'planning'],
  d4: ['foundations', 'patterns', 'vocab', 'traps'],
  d5: ['context', 'loop', 'antipatterns'],
};

// A line under a section heading, where the group needs one. The partner
// track names which badge-path material is in; update it if a course changes.
const HALF_NOTES = {
  partner: 'All eight Partner Badge courses and the capstone. One gap in the copy we worked from: the Extensibility lesson on skills was missing, so skills come from the docs.',
};

const labById = Object.fromEntries(LABS.map((l) => [l.id, l]));

function cardHtml(id, marks) {
  const lab = labById[id];
  const card = CARDS[id];
  if (!lab || !card) return '';
  const m = marks[id];
  const fresh = m ? `<span class="fresh fresh--${m.mark}" title="${m.mark === 'new' ? 'New' : 'Updated'} on ${escHtml(fmtDay(m.date))}"><span>${m.mark === 'new' ? 'New' : 'Updated'}</span></span>` : '';
  return `
    <a class="ov-card" href="#${lab.id}" data-half="${lab.half}">
      <div class="ov-card__top">
        <span class="ov-card__key" title="Press ${lab.key}">${lab.key}</span>
        <h4>${escHtml(lab.label)}</h4>
        ${fresh}
      </div>
      <p>${card.desc}</p>
      <span class="ov-card__fact">${card.fact}</span>
    </a>`;
}

/** The focus control in a path's heading: focus this path, or, on the one
 *  path left showing, bring the others back. Handled in events.js. */
function focusBtn(half, focus) {
  if (!PATHS.some((p) => p.id === half.id)) return '';
  const on = focus === half.id;
  return on
    ? `<button type="button" class="ov-focus is-on" data-focus="" aria-pressed="true">${ALL_ICON}<span>Show all ${PATHS.length} paths</span></button>`
    : `<button type="button" class="ov-focus" data-focus="${half.id}" aria-pressed="false" aria-label="Focus on ${escHtml(half.rail)}: hide the other paths">${FOCUS_ICON}<span>Focus on this path</span></button>`;
}

function halfHtml(half, marks, focus) {
  const ids = LABS.filter((l) => l.half === half.id).map((l) => l.id);
  const note = HALF_NOTES[half.id];
  const hidden = focus === half.id ? PATHS.length - 1 : 0;
  return `
    <section class="ov-sec${focus === half.id ? ' is-focused' : ''}" data-half="${half.id}">
      <header class="ov-sec__head">
        <div class="ov-sec__title">
          <h3>${escHtml(half.title)}</h3>
          ${focusBtn(half, focus)}
        </div>
        ${hidden ? `<p class="ov-focus__note">The other ${hidden} paths are hidden here, in the menu and in the previous / next links.</p>` : ''}
        ${note ? `<p>${escHtml(note)}</p>` : ''}
      </header>
      <div class="ov-cards">${ids.map((id) => cardHtml(id, marks)).join('')}</div>
    </section>`;
}

/** One row under the title: the latest change, and the way to all of them.
 *  Not a hero: it is a single line, and it disappears when nothing changed
 *  in the recent window. */
function newsHtml() {
  const recent = CHANGES.filter((c) => isRecent(c.date) && c.kind !== 'site');
  if (!recent.length) return '';
  const latest = recent[0];
  return `
    <a class="ov-news" href="#changelog">
      <span class="ov-news__tag">Updated ${escHtml(fmtDay(latest.date))}</span>
      <span class="ov-news__text">${escHtml(latest.title)}${recent.length > 1 ? ` <span class="ov-news__more">and ${recent.length - 1} more in the last two months</span>` : ''}</span>
      <span class="ov-news__go">What\u2019s new <span aria-hidden="true">\u2192</span></span>
    </a>`;
}

function domainHtml(d) {
  const maxPct = Math.max(...DOMAINS.map((x) => x.pct));
  const chips = (DOMAIN_LABS[d.id] || []).map((id) => {
    const lab = labById[id];
    return lab ? `<a class="ov-chip" href="#${lab.id}" data-half="${lab.half}"><b>${lab.key}</b>${escHtml(lab.label)}</a>` : '';
  }).join('');
  return `
    <div class="ov-domain">
      <div class="ov-domain__meta">
        <span class="ov-domain__label">${escHtml(d.label)}</span>
        <span class="ov-domain__pct">${d.pct}%</span>
      </div>
      <div class="ov-domain__bar"><i style="width:${Math.round((d.pct / maxPct) * 100)}%"></i></div>
      <div class="ov-domain__labs">${chips}</div>
    </div>`;
}

export function mountOverview(root) {
  const marks = labMarks();
  const focus = focusOf(state);
  // The domain map and the bank are the exam's: they stay with the two exam
  // paths and go when the reader focuses the partner or FDE track.
  const examShown = !focus || focus === 'machinery' || focus === 'questions';
  root.innerHTML = `
    <section class="lab lab-overview">
      <header class="lab__head">
        <h2 class="lab__title">Study labs for the Claude Certified Architect (Foundations) exam</h2>
      </header>

      ${newsHtml()}

      ${HALVES.filter((h) => h.title && h.cards !== false && halfVisible(h.id, state)).map((h) => halfHtml(h, marks, focus)).join('')}

      ${examShown ? `<section class="ov-sec">
        <header class="ov-sec__head">
          <h3>Where the points are</h3>
          <p>Bars are the official weights relative to the biggest; chips are the labs that train each one.</p>
        </header>
        <div class="ov-map">
          ${DOMAINS.map(domainHtml).join('')}
          <p class="ov-map__note">The <a href="#drill">Drill</a> samples every domain and estimates a scaled score on the 100-1000 scale from these weights.</p>
        </div>
      </section>

      <section class="ov-sec">
        <header class="ov-sec__head">
          <h3>Take the bank with you</h3>
          <p>Get the bank as a <a href="proctor-drill.json">Proctor test file</a> (${QUESTIONS.length} questions, every option reasoned), or open it in <a href="https://proctor.neorgon.com/" target="_blank" rel="noopener noreferrer">Proctor</a> for the timed simulator, PDF export and notes.</p>
        </header>
        <iframe class="ov-proctor" loading="lazy"
          src="https://proctor.neorgon.com/?embed=1&mode=study&src=${encodeURIComponent('https://glassbox.neorgon.com/proctor-drill.json')}"
          title="Glass Box drill bank in Proctor, study mode"></iframe>
      </section>` : ''}
    </section>`;
}
