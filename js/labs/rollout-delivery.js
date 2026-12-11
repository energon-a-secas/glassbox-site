// ── Rollout: the delivery half (a partial, not a lab) ────────
// Qualify the use case, design the pilot, read the adoption curve, preempt
// the six failure modes, walk the 30 days, close clean, then the capstone
// walk. Imported by labs/rollout.js, which delegates its root click
// listener here first; deliveryClick returns whether it consumed the event.
//
// State is module-scoped (survives a remount); each interactive block has
// a stable id and is swapped by outerHTML.

import {
  PD_GAIN, PD_WINS, PD_CRITERIA, qualify, PD_MODES, PD_PILOT, PD_METRICS, PD_HEADLINE,
  PD_CURVE, PD_DYNAMICS, PD_STUCK, PD_FAILS, PD_PHASES, PD_CLOSE, PD_NOT_CLOSE, PD_READY, PD_CAPSTONE,
} from '../data/partner-delivery.js';
import { escHtml } from '../utils.js';
import { pchip, pours, decisionHtml, decisionClick, picks, POINTS } from './partner-common.js';

let structural = true;
const met = new Set(['volume', 'complexity', 'measure']);
let stage = 0;
let phase = 0;

// ── Qualify ──────────────────────────────────────────────────
function qualifyBoxHtml() {
  const v = qualify(structural, [...met]);
  return `
    <div class="pt-bench" id="pdQual">
      <div class="pt-flags">
        <div class="chip-row" role="group" aria-label="Kind of gain">${PD_GAIN.map((g) => `
          <button type="button" class="chip${(g.id === 'structural') === structural ? ' is-active' : ''}" data-gain="${g.id}" aria-pressed="${(g.id === 'structural') === structural}">${escHtml(g.label)}</button>`).join('')}</div>
        ${PD_CRITERIA.map((c) => `
          <button type="button" class="fde-check" data-crit="${c.id}" aria-pressed="${met.has(c.id)}">
            <span class="fde-check__box" aria-hidden="true">${met.has(c.id) ? '✓' : '✕'}</span>
            <span><b>${escHtml(c.label)}</b><span class="fde-check__ask">${escHtml(c.test)}</span></span>
          </button>`).join('')}
      </div>
      <div class="pt-bench__out">
        <div class="fde-route fde-route--${v.tone}" aria-live="polite">
          <span class="fde-muted">Verdict ${pours('Our reading: the course gives the four criteria and the supporting-example rule; the routing between them is ours')}</span>
          <span class="fde-route__label">${escHtml(v.label)}</span>
          <span>${escHtml(v.text)}</span>
        </div>
      </div>
    </div>`;
}

function qualifyHtml() {
  return `
    <div class="lab-sub" data-section="Qualify the use case">
      <h3>Not every use case earns a pilot</h3>
      <p class="lab__lead">The first question is the kind of gain. One kind survives a CIO readout. ${pchip('course')}</p>
      <div class="fde-cols">${PD_GAIN.map((g) => `
        <div class="fde-card${g.id === 'structural' ? ' fde-card--accent' : ''}"><span class="pt-surface__access">${escHtml(g.tag)}</span><h4>${escHtml(g.label)}</h4><p>${escHtml(g.text)}</p></div>`).join('')}</div>
      <p class="fde-muted">Where structural gain usually is: ${PD_WINS.map((w) => `<b>${escHtml(w.label)}</b> (${escHtml(w.text)})`).join(' · ')}</p>
      <h4 class="pt-h4">Score a candidate</h4>
      ${qualifyBoxHtml()}
      <div class="fde-cols">${PD_MODES.map((m) => `<div class="fde-card"><h4>${escHtml(m.label)}</h4><p>${escHtml(m.text)}</p></div>`).join('')}</div>
    </div>`;
}

// ── Pilot ────────────────────────────────────────────────────
function pilotHtml() {
  return `
    <div class="lab-sub" data-section="Pilot and baseline">
      <h3>Pilot design: the data is decided before Day 1</h3>
      <p class="lab__lead">${escHtml(PD_HEADLINE)} ${pchip('course')}</p>
      <dl class="pt-dl pt-dl--wide">${PD_PILOT.map((p) => `<div><dt>${escHtml(p.k)}</dt><dd>${escHtml(p.v)}</dd></div>`).join('')}</dl>
      <h4 class="pt-h4">Four metric categories, for the baseline and the Day 30 scorecard</h4>
      <div class="pt-uses">${PD_METRICS.map((m) => `<div class="pt-use"><b>${escHtml(m.label)}</b><p>${escHtml(m.text)}</p></div>`).join('')}</div>
    </div>`;
}

// ── Curve ────────────────────────────────────────────────────
function curveBoxHtml() {
  const s = PD_CURVE[stage];
  return `
    <div id="pdCurve" class="pt-curve">
      <div class="pt-curve__steps" role="group" aria-label="Stage">${PD_CURVE.map((c, i) => `
        <button type="button" class="pt-curve__step${i === stage ? ' is-active' : ''}" data-stage="${i}" aria-pressed="${i === stage}" style="--h:${30 + i * 22}%">
          <span class="pt-curve__bar" aria-hidden="true"></span>
          <span class="pt-curve__when">${escHtml(c.when)}</span><b>${escHtml(c.label)}</b>
        </button>`).join('')}</div>
      <div class="fde-card" aria-live="polite"><h4>${escHtml(s.when)}: ${escHtml(s.label)}</h4><p>${escHtml(s.text)}</p><p><b>What helps here:</b> ${escHtml(s.help)}</p></div>
    </div>`;
}

function curveHtml() {
  return `
    <div class="lab-sub" data-section="Adoption curve">
      <h3>The adoption curve, and when to step in</h3>
      <p class="lab__lead">Every rollout walks the same four stages; only the pace differs. Read the data against the stage, not against a SaaS launch. ${pchip('course')}</p>
      ${curveBoxHtml()}
      <div class="fde-cols">${PD_DYNAMICS.map((d) => `<div class="fde-card"><h4>${escHtml(d.label)}</h4><p>${escHtml(d.text)}</p></div>`).join('')}</div>
      <div class="fde-card fde-card--accent"><h4>Someone is stuck: the test</h4><p>${escHtml(PD_STUCK.rule)}</p><p>${escHtml(PD_STUCK.loop)}</p></div>
    </div>`;
}

// ── Failure modes + phases + close ───────────────────────────
function failsHtml() {
  return `
    <div class="lab-sub" data-section="Six failure modes">
      <h3>Six failure modes, none of them technical</h3>
      <p class="lab__lead">Each shows up before Day 30 and compounds after the partner leaves. Each has a preemption you can schedule now. ${pchip('course')}</p>
      <div class="pt-fails">${PD_FAILS.map((f, i) => `
        <div class="pt-fail"><span class="pt-step__n">${i + 1}</span><div><b>${escHtml(f.label)}</b><p class="fde-muted">${escHtml(f.sign)}</p><p><span class="pt-sub">Preempt</span> ${escHtml(f.pre)}</p></div></div>`).join('')}</div>
    </div>`;
}

function phasesBoxHtml() {
  const p = PD_PHASES[phase];
  return `
    <div id="pdPhase" class="pt-phases">
      <div class="pt-phases__rail" role="group" aria-label="Phase">${PD_PHASES.map((x, i) => `
        <button type="button" class="pt-phase${i === phase ? ' is-active' : ''}${i < phase ? ' is-past' : ''}" data-phase="${i}" aria-pressed="${i === phase}">
          <span class="pt-curve__when">${escHtml(x.when)}</span><b>${escHtml(x.label)}</b></button>`).join('')}</div>
      <div class="pt-phase__body" aria-live="polite">
        <p>${escHtml(p.does)}</p>
        <p class="pt-exit"><span class="pt-sub">Exit condition</span> ${escHtml(p.exit)}</p>
        ${phase < PD_PHASES.length - 1 ? `<button type="button" class="chip" data-phase="${phase + 1}">Exit met: next phase →</button>` : '<button type="button" class="chip" data-phase="0">Back to the start</button>'}
      </div>
    </div>`;
}

function phasesHtml() {
  return `
    <div class="lab-sub" data-section="The 30 days">
      <h3>The 30 days: five phases, each with an exit condition</h3>
      <p class="lab__lead">A rhythm with gates, not a task list. Two touchpoints sit on the calendar before Day 1: the CoE review on Day 8 and Day 15 (30 minutes, with the champion candidate, ending in one action per stalled developer), and office hours from Day 3. ${pchip('course')}</p>
      ${phasesBoxHtml()}
    </div>`;
}

function closeHtml() {
  return `
    <div class="lab-sub" data-section="A clean close">
      <h3>A clean close leaves four things behind</h3>
      <p class="lab__lead">The list is short on purpose: each item answers at least one of the six failure modes. If one is missing at Day 30, the 90-day health of the deployment is at risk. ${pchip('course')}</p>
      <div class="pt-uses">${PD_CLOSE.map((c, i) => `<div class="pt-use pt-use--ok"><span class="pt-use__fits">✓ ${i + 1}</span><b>${escHtml(c.label)}</b><p>${escHtml(c.text)}</p></div>`).join('')}</div>
      <h4 class="pt-h4">Things that look like they belong, and do not ${pours()}</h4>
      <div class="pt-uses pt-uses--3">${PD_NOT_CLOSE.map((c) => `<div class="pt-use pt-use--no"><span class="pt-use__fits">✕ Not part of it</span><b>${escHtml(c.label)}</b><p>${escHtml(c.why)}</p></div>`).join('')}</div>
      <div class="fde-cols">
        <div class="fde-card"><h4>Champion: not ready yet</h4><p>${escHtml(PD_READY.not)}</p></div>
        <div class="fde-card fde-card--accent"><h4>Champion: ready to hand off</h4><p>${escHtml(PD_READY.yes)}</p></div>
      </div>
    </div>`;
}

// ── Capstone walk ────────────────────────────────────────────
function capHtml() {
  const steps = PD_CAPSTONE.steps;
  const firstOpen = steps.findIndex((s) => picks[s.id] === undefined);
  const shown = firstOpen === -1 ? steps : steps.slice(0, firstOpen + 1);
  const score = steps.reduce((a, s) => a + (picks[s.id] === undefined ? 0 : POINTS[s.options[picks[s.id]].tone]), 0);
  const max = steps.length * 2;
  const done = firstOpen === -1;
  return `
    <div class="lab-sub" id="pdCap" data-section="Capstone walk">
      <h3>The capstone, walked: ${escHtml(PD_CAPSTONE.client)}</h3>
      <p class="lab__lead">${escHtml(PD_CAPSTONE.brief)} The capstone’s four exercises, as four calls on a client of our own. ${pours('Our reading: new scenarios built on the capstone’s lessons, not the capstone’s own')}</p>
      <div class="pt-decs">${shown.map(decisionHtml).join('')}</div>
      ${done ? `
        <div class="fde-route fde-route--${score === max ? 'go' : score >= max - 2 ? 'wait' : 'stop'}">
          <span class="fde-route__label">${score} / ${max}</span>
          <span>Then watch for the quiet ones in the last stretch:</span>
          <ul class="fde-list">${PD_CAPSTONE.late.map((l) => `<li><b>${escHtml(l.label)}.</b> ${escHtml(l.text)}</li>`).join('')}</ul>
          <button type="button" class="chip" data-cap-reset>Walk it again</button>
        </div>` : ''}
    </div>`;
}

export function deliveryHtml() {
  return qualifyHtml() + pilotHtml() + curveHtml() + failsHtml() + phasesHtml() + closeHtml() + capHtml();
}

function swap(root, sel, html, focusSel) {
  root.querySelector(sel).outerHTML = html;
  if (focusSel) root.querySelector(focusSel)?.focus();
}

/** Returns true when the click was for the delivery half. */
export function deliveryClick(e, root) {
  const g = e.target.closest('[data-gain]');
  if (g) { structural = g.dataset.gain === 'structural'; swap(root, '#pdQual', qualifyBoxHtml(), `[data-gain="${g.dataset.gain}"]`); return true; }
  const c = e.target.closest('[data-crit]');
  if (c) {
    const id = c.dataset.crit;
    if (met.has(id)) met.delete(id); else met.add(id);
    swap(root, '#pdQual', qualifyBoxHtml(), `[data-crit="${id}"]`);
    return true;
  }
  const s = e.target.closest('[data-stage]');
  if (s) { stage = Number(s.dataset.stage); swap(root, '#pdCurve', curveBoxHtml(), `[data-stage="${stage}"]`); return true; }
  const p = e.target.closest('[data-phase]');
  if (p) { phase = Number(p.dataset.phase); swap(root, '#pdPhase', phasesBoxHtml(), `.pt-phase[data-phase="${phase}"]`); return true; }
  if (e.target.closest('[data-cap-reset]')) {
    PD_CAPSTONE.steps.forEach((x) => delete picks[x.id]);
    swap(root, '#pdCap', capHtml(), '#pdCap [data-opt="0"]');
    return true;
  }
  const changed = decisionClick(e, root);
  if (changed && PD_CAPSTONE.steps.some((x) => x.id === changed)) {
    swap(root, '#pdCap', capHtml(), `#dec-${changed} button`);
  }
  return !!changed;
}
