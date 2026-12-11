// ── Partner: Badge prep ──────────────────────────────────────
// Study material for the Claude Partner Badge: Claude Code assessment,
// built on the rules underneath it: twelve patterns (with a recall mode),
// a precedence tester, a permission-order tester, cheat sheets, the
// customisation facts and the reading heuristics.
//
// By design this lab carries none of the assessment's questions, answer
// options or answer key (see data/partner-prep.js). State is module-scoped
// and every rebuilt block has a stable id.

import {
  PREP_GROUPS, PREP_PATTERNS, PREP_SCOPES, PREP_CALL, PREP_RULES,
  PREP_SHEETS, PREP_FACTS, PREP_HEURISTICS,
} from '../data/partner-prep.js';
import { PARTNER_FIXES } from '../data/partner.js';
import { LABS } from '../state.js';
import { escHtml } from '../utils.js';
import { partnerNavHtml, pchip, pours, psourcesHtml } from './partner-common.js';

const LAB = Object.fromEntries(LABS.map((l) => [l.id, l]));
let group = 'all';
let recall = false;
const shown = new Set();
const setAt = new Set(['project', 'user']);
const SCOPE_VAL = { managed: 'sonnet, pinned by IT', cli: 'opus, from --model', local: 'haiku, a local experiment', project: 'sonnet, the team’s choice', user: 'opus, a personal preference' };
const rulesOn = new Set(['r1', 'r2']);

function headHtml() {
  return `
    ${partnerNavHtml('partner-prep')}
    <header class="lab__head">
      <div>
        <h2 class="lab__title">Badge prep: the rules under the assessment</h2>
        <p class="lab__lead">The Partner Badge assessment is 34 scenarios drawn from all eight courses. They reward a small set of rules applied carefully, and they punish options that sound senior and answer a different question. This lab teaches the rules, the words in a scenario that call for each, and the shape of the options that lose. It does not reproduce the assessment’s questions or answers, on purpose: learn the rule and the scenario takes care of itself. ${pchip('course')}</p>
      </div>
    </header>`;
}

// ── Patterns ─────────────────────────────────────────────────
function patternsBoxHtml() {
  const list = PREP_PATTERNS.filter((p) => group === 'all' || p.group === group);
  return `
    <div id="ppPat">
      <div class="pt-prepbar">
        <div class="chip-row" role="group" aria-label="Filter">${PREP_GROUPS.map((g) => `
          <button type="button" class="chip${g.id === group ? ' is-active' : ''}" data-pgroup="${g.id}" aria-pressed="${g.id === group}">${escHtml(g.label)}</button>`).join('')}</div>
        <button type="button" class="chip${recall ? ' is-active' : ''}" data-recall aria-pressed="${recall}">${recall ? '✓ ' : ''}Recall mode: hide the rules</button>
      </div>
      <div class="pt-pats">${list.map((p) => {
        const hidden = recall && !shown.has(p.id);
        const lab = LAB[p.lab];
        return `
        <article class="pt-pat${hidden ? ' is-hidden' : ''}">
          <header><span class="pt-pat__id">${p.id}</span><h4>${escHtml(p.name)}</h4></header>
          <p class="pt-pat__tells"><span class="pt-sub">The scenario says</span> ${p.tells.map((t) => `<span class="pt-tell">${escHtml(t)}</span>`).join(' ')}</p>
          ${hidden ? `<button type="button" class="chip" data-reveal="${p.id}">State the rule, then reveal</button>` : `
          <p class="pt-pat__rule">${escHtml(p.rule)} ${pchip(p.src)}</p>
          <div><span class="pt-sub">Sounds right, loses</span><ul class="fde-list">${p.lures.map((l) => `<li>${escHtml(l)}</li>`).join('')}</ul></div>
          <p class="fde-muted">${escHtml(p.example)}</p>
          ${lab ? `<a class="pt-pat__lab" href="#${lab.id}">Worked in ${escHtml(lab.label)} →</a>` : ''}`}
        </article>`;
      }).join('')}</div>
    </div>`;
}

function patternsHtml() {
  return `
    <div class="lab-sub" data-section="Twelve patterns">
      <h3>Twelve patterns that settle most scenarios</h3>
      <p class="lab__lead">Each card: the rule, the words in a scenario that point to it, and the options that sound right and lose. Turn on recall mode to see only the tells, say the rule out loud, then reveal. ${pours('Our reading: the patterns are a reader’s study notes, rewritten and checked against the docs; each rule carries its source')}</p>
      ${patternsBoxHtml()}
    </div>`;
}

// ── Precedence tester ────────────────────────────────────────
function precBoxHtml() {
  const winner = PREP_SCOPES.find((s) => setAt.has(s.id));
  return `
    <div class="pt-bench" id="ppPrec">
      <div class="pt-flags">${PREP_SCOPES.map((s, i) => `
        <button type="button" class="fde-check pt-prec${winner && winner.id === s.id ? ' is-win' : ''}" data-scope="${s.id}" aria-pressed="${setAt.has(s.id)}">
          <span class="fde-check__box" aria-hidden="true">${i + 1}</span>
          <span><b>${escHtml(s.label)}</b><span class="fde-check__ask">${escHtml(s.where)}${setAt.has(s.id) ? ` · sets <code>model</code>: ${escHtml(SCOPE_VAL[s.id])}` : ' · not set here'}</span></span>
        </button>`).join('')}</div>
      <div class="pt-bench__out">
        <div class="fde-route fde-route--${winner ? 'go' : 'wait'}" aria-live="polite">
          <span class="fde-muted">The session runs with</span>
          <span class="fde-route__label">${winner ? escHtml(SCOPE_VAL[winner.id]) : 'The default model'}</span>
          <span>${winner ? `${escHtml(winner.label)} is the highest scope that sets it. ${winner.id === 'managed' ? 'Nothing below can override it, not a flag and not the user.' : 'Add a managed value and watch it take over.'}` : 'No scope sets it, so the default applies.'}</span>
        </div>
        <p class="fde-muted">A single value: the highest scope wins. Lists such as permission rules merge across scopes instead, which is the next tester.</p>
      </div>
    </div>`;
}

// ── Permission tester ────────────────────────────────────────
function permBoxHtml() {
  const active = PREP_RULES.filter((r) => rulesOn.has(r.id) && r.matches);
  const decide = ['deny', 'ask', 'allow'].map((k) => active.find((r) => r.kind === k)).find(Boolean);
  const out = !decide
    ? { tone: 'wait', label: 'Asks (no rule matches)', text: 'With no matching rule, the permission mode decides; in default mode a shell command asks first.' }
    : decide.kind === 'deny'
      ? { tone: 'stop', label: 'Denied', text: `${decide.rule} in ${decide.scope} matches. Deny is checked first, and a deny at any scope beats an allow at another.` }
      : decide.kind === 'ask'
        ? { tone: 'wait', label: 'Asks the developer', text: `${decide.rule} in ${decide.scope} matches. Ask is checked before allow, so the broader allow never gets a say.` }
        : { tone: 'go', label: 'Runs without a prompt', text: `${decide.rule} in ${decide.scope} matches, and nothing ahead of it does.` };
  return `
    <div class="pt-bench" id="ppPerm">
      <div class="pt-flags">
        <p class="fde-muted">Claude wants to run <code>${escHtml(PREP_CALL)}</code>. Switch rules on and off.</p>
        ${PREP_RULES.map((r) => `
        <button type="button" class="fde-check" data-rule="${r.id}" aria-pressed="${rulesOn.has(r.id)}">
          <span class="fde-check__box" aria-hidden="true">${rulesOn.has(r.id) ? '✓' : ''}</span>
          <span><b><span class="pt-kind pt-kind--${r.kind}">${r.kind}</span> <code>${escHtml(r.rule)}</code></b><span class="fde-check__ask">${escHtml(r.scope)}${r.matches ? '' : ' · does not match this call'}</span></span>
        </button>`).join('')}
      </div>
      <div class="pt-bench__out">
        <div class="fde-route fde-route--${out.tone}" aria-live="polite">
          <span class="fde-muted">Deny → Ask → Allow</span>
          <span class="fde-route__label">${out.label}</span>
          <span>${escHtml(out.text)}</span>
        </div>
      </div>
    </div>`;
}

function rulesHtml() {
  return `
    <div class="lab-sub" data-section="Precedence and permissions">
      <h3>Which setting wins, and which rule decides</h3>
      <p class="lab__lead">Two orders the assessment leans on, and the two most common lures: “the user’s own setting wins” and “the most recent change wins”. Both are wrong. ${pchip('settings')} ${pchip('permissions')}</p>
      <h4 class="pt-h4">Settings precedence: switch scopes on to set the model there</h4>
      ${precBoxHtml()}
      <h4 class="pt-h4">Permission rules: deny, then ask, then allow</h4>
      ${permBoxHtml()}
    </div>`;
}

// ── Cheat sheets, facts, heuristics ──────────────────────────
function sheetsHtml() {
  return `
    <div class="lab-sub" data-section="Cheat sheets">
      <h3>Cheat sheets</h3>
      <p class="lab__lead">The lookups worth knowing cold. Each one carries its source.</p>
      <div class="pt-sheets">${PREP_SHEETS.map((s) => `
        <div class="fde-card pt-sheet"><h4>${escHtml(s.title)} ${pchip(s.src)}</h4>
          <dl class="pt-dl">${s.rows.map(([k, v]) => `<div><dt>${escHtml(k)}</dt><dd>${escHtml(v)}</dd></div>`).join('')}</dl></div>`).join('')}</div>
    </div>`;
}

function factsHtml() {
  return `
    <div class="lab-sub" data-section="Customisation facts">
      <h3>Customisation: commands, skills, CLAUDE.md, plugins, subagents, CI</h3>
      <p class="lab__lead">What the Configuration and Extensibility courses lean on, stated as the docs state it today (where the course disagrees, the docs win). The <a href="#governance">Governance lab</a> works the same material as exercises. ${pchip('skills')} ${pchip('pluginsOrg')}</p>
      <dl class="pt-dl pt-dl--wide">${PREP_FACTS.map((f) => `<div><dt>${escHtml(f.k)}</dt><dd>${escHtml(f.v)} ${pchip(f.src)}</dd></div>`).join('')}</dl>
    </div>`;
}

function heuristicsHtml() {
  return `
    <div class="lab-sub" data-section="Reading heuristics">
      <h3>Nine ways to read a scenario</h3>
      <p class="lab__lead">When two options both look right, these break the tie. ${pours()}</p>
      <div class="pt-heur">${PREP_HEURISTICS.map((h, i) => `
        <div class="pt-use"><span class="pt-use__fits">${i + 1}</span><b>${escHtml(h.k)}</b><p>${escHtml(h.v)}</p></div>`).join('')}</div>
      <div class="fde-card fde-card--accent"><h4>When the course and the docs disagree</h4><p>The course dates quickly. ${PARTNER_FIXES.length} of its claims are wrong or stale against the December 2026 docs; they are listed at the end of <a href="#partner">Partner: Claude Code</a>. A scenario is written against the course, so know both: what the course teaches, and what is true now.</p></div>
    </div>`;
}

export function mountPartnerPrep(root) {
  root.innerHTML = `
    <section class="lab lab-fde lab-partner">
      ${headHtml()}
      ${patternsHtml()}
      ${rulesHtml()}
      ${sheetsHtml()}
      ${factsHtml()}
      ${heuristicsHtml()}
      ${psourcesHtml(['course', 'featAvail', 'memory', 'settings', 'permissions', 'monitoring', 'compliance', 'pluginsOrg', 'pluginsAdmin', 'skills', 'slashCmds', 'outputStyles', 'hooks', 'subagents', 'ghActions', 'network'], 'The patterns started as a reader’s own study notes; the assessment itself is not reproduced.')}
    </section>`;

  root.addEventListener('click', (e) => {
    const t = (sel) => e.target.closest(sel);
    let el;
    if ((el = t('[data-pgroup]'))) { group = el.dataset.pgroup; rebuild(root, '#ppPat', patternsBoxHtml(), `[data-pgroup="${group}"]`); return; }
    if (t('[data-recall]')) { recall = !recall; shown.clear(); rebuild(root, '#ppPat', patternsBoxHtml(), '[data-recall]'); return; }
    if ((el = t('[data-reveal]'))) { shown.add(el.dataset.reveal); rebuild(root, '#ppPat', patternsBoxHtml()); return; }
    if ((el = t('[data-scope]'))) {
      const id = el.dataset.scope;
      if (setAt.has(id)) setAt.delete(id); else setAt.add(id);
      rebuild(root, '#ppPrec', precBoxHtml(), `[data-scope="${id}"]`);
      return;
    }
    if ((el = t('[data-rule]'))) {
      const id = el.dataset.rule;
      if (rulesOn.has(id)) rulesOn.delete(id); else rulesOn.add(id);
      rebuild(root, '#ppPerm', permBoxHtml(), `[data-rule="${id}"]`);
    }
  });
}

function rebuild(root, sel, html, focusSel) {
  root.querySelector(sel).outerHTML = html;
  if (focusSel) root.querySelector(focusSel)?.focus();
}
