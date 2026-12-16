// ── FDE track 4/4: Expectations and metrics ──────────────────
// Setting expectations before the build (success criteria), where each
// number is measured across the engagement (four stages), what every model
// call reports and what a task costs (the fde-inference partial), a v0 to
// diagnose and tune with the meter running (fde-tuning), triage across
// model tiers (fde-triage), and a model
// comparison to run the recipe on: twelve hand-authored cases where the
// aggregate says "upgrade" and the per-case view says "not yet".

import {
  SUCCESS_SMAR, SUCCESS_CRITERIA, MODEL_COMPARE, METRIC_STAGES,
  COMPARE_SETUP, COMPARE_CASES, COMPARE_OPS, COMPARE_TARGETS,
} from '../data/fde-expect.js';
import { escHtml } from '../utils.js';
import { chip, ours, sourcedLi, fdeHead, sourcesHtml } from './fde-common.js';
import { inferenceHtml, inferenceClick } from './fde-inference.js';
import { tuneHtml, tuneClick } from './fde-tuning.js';
import { triageHtml, triageClick, triageInput } from './fde-triage.js';

let view = 'aggregate';
let critWeight = 1;

function criteriaHtml() {
  return `
    <div class="lab-sub" data-section="Success criteria">
      <h3>Expectations are set before anything is measured</h3>
      <p class="lab__lead">Good criteria are specific, measurable, achievable and relevant, and most use cases need several at once ${chip('success')}. In an FDE engagement they become the acceptance criteria signed at step 5, which is why go-live can be near-mechanical ${chip('ideas')}.</p>
      <div class="fde-cols">
        <dl class="fde-smar">${SUCCESS_SMAR.map((s) => `<div><dt>${escHtml(s.k[0])}</dt><dd><b>${escHtml(s.k)}</b> ${escHtml(s.v)}</dd></div>`).join('')}</dl>
        <table class="fde-table"><thead><tr><th>Criterion</th><th>One way to measure it</th></tr></thead>
          <tbody>${SUCCESS_CRITERIA.map((c) => `<tr><td>${escHtml(c.k)}</td><td>${escHtml(c.how)}</td></tr>`).join('')}</tbody></table>
      </div>
    </div>`;
}

function stagesHtml() {
  return `
    <div class="lab-sub" data-section="Where numbers come from">
      <h3>Four stages, four sources of truth</h3>
      <p class="lab__lead">Every number in an engagement is measured at one of these stages, and each stage is compared to the one before it. The human baseline from step 2 is what the agent is eventually held to. ${chip('ideas')}</p>
      <ol class="fde-stages">
        ${METRIC_STAGES.map((s) => `
          <li class="fde-stage fde-stage--${s.id}">
            <span class="fde-stage__when">${escHtml(s.when)}</span>
            <b>${escHtml(s.label)}</b>
            <span class="fde-muted">${escHtml(s.who)}</span>
            <ul>${s.metrics.map((m) => `<li>${escHtml(m)}</li>`).join('')}</ul>
          </li>`).join('')}
      </ol>
    </div>`;
}

// ── The comparison ───────────────────────────────────────────
function score(m) {
  let num = 0; let den = 0; let crit = 0; let raw = 0;
  COMPARE_CASES.forEach((c) => {
    const w = c.crit ? critWeight : 1;
    den += w; num += w * c[m]; raw += c[m];
    if (c.crit && !c[m]) crit += 1;
  });
  return { acc: raw / COMPARE_CASES.length, weighted: num / den, crit, ...COMPARE_OPS[m] };
}

function verdictRows(a, b) {
  const t = COMPARE_TARGETS;
  const pct = (x) => `${Math.round(x * 100)}%`;
  const rows = [
    ['Accuracy', `≥ ${pct(t.accuracy)}`, pct(a.acc), pct(b.acc), (s) => s.acc >= t.accuracy],
    ['Critical errors', `${t.critical}`, a.crit, b.crit, (s) => s.crit <= t.critical],
    ['Cost per case', `≤ ${t.cost.toFixed(1)}¢`, `${a.cost.toFixed(1)}¢`, `${b.cost.toFixed(1)}¢`, (s) => s.cost <= t.cost],
    ['Latency', `≤ ${(t.ms / 1000).toFixed(1)} s`, `${(a.ms / 1000).toFixed(1)} s`, `${(b.ms / 1000).toFixed(1)} s`, (s) => s.ms <= t.ms],
  ];
  const cell = (v, ok) => `<td class="${ok ? 'is-pass' : 'is-fail'}"><span aria-hidden="true">${ok ? '✓' : '✕'}</span> ${escHtml(String(v))}</td>`;
  const allA = rows.every((r) => r[4](a));
  const allB = rows.every((r) => r[4](b));
  return {
    html: rows.map((r) => `<tr><td>${escHtml(r[0])}</td><td class="fde-muted">${escHtml(r[1])}</td>${cell(r[2], r[4](a))}${cell(r[3], r[4](b))}</tr>`).join(''),
    allA, allB,
  };
}

function aggregateHtml(a, b) {
  const bar = (label, v, cls) => `
    <div class="fde-agg__row"><span>${escHtml(label)}</span>
      <span class="fde-agg__track"><i class="${cls}" style="width:${(v * 100).toFixed(1)}%"></i></span><b>${(v * 100).toFixed(0)}%</b></div>`;
  return `
    <div class="fde-agg">
      <h4>${critWeight === 1 ? 'Accuracy, every case counted once' : `Weighted accuracy, a critical case counts ×${critWeight}`}</h4>
      ${bar(COMPARE_SETUP.models.a, a.weighted, 'is-a')}
      ${bar(COMPARE_SETUP.models.b, b.weighted, 'is-b')}
      <p class="fde-muted">${b.weighted > a.weighted ? 'On this view, B wins.' : b.weighted < a.weighted ? 'Weighted by the cost of the error, A is ahead.' : 'Weighted by the cost of the error, it is a tie.'}</p>
    </div>`;
}

function perCaseHtml() {
  const tag = (c) => {
    if (c.a === c.b) return '';
    return c.b ? '<span class="fde-flip is-fixed">fixed by B</span>' : `<span class="fde-flip is-broke">broken by B${c.crit ? ', critical' : ''}</span>`;
  };
  const mark = (v) => `<span class="fde-pf ${v ? 'is-pass' : 'is-fail'}" aria-label="${v ? 'pass' : 'fail'}">${v ? '✓' : '✕'}</span>`;
  return `
    <table class="fde-table fde-cases">
      <thead><tr><th>Case</th><th>A</th><th>B</th><th>Change</th></tr></thead>
      <tbody>${COMPARE_CASES.map((c) => `
        <tr class="${c.a !== c.b ? (c.b ? 'is-fixed' : 'is-broke') : ''}">
          <td><b>${escHtml(c.id)}</b> ${escHtml(c.what)}${c.crit ? ' <span class="fde-crit" title="A failure here is a critical error">critical</span>' : ''}</td>
          <td>${mark(c.a)}</td><td>${mark(c.b)}</td><td>${tag(c)}</td></tr>`).join('')}</tbody>
    </table>`;
}

function compareHtml() {
  const a = score('a'); const b = score('b');
  const v = verdictRows(a, b);
  const fixed = COMPARE_CASES.filter((c) => !c.a && c.b).length;
  const broke = COMPARE_CASES.filter((c) => c.a && !c.b);
  return `
    <div class="lab-sub" id="fdeCompare" data-section="Run a comparison">
      <h3>Run the recipe: should the customer move to Model B?</h3>
      <p class="lab__lead"><span class="fde-sim">Hand-authored example, not measured data</span> ${escHtml(COMPARE_SETUP.task)} Critical error: ${escHtml(COMPARE_SETUP.critical)}</p>
      <div class="fde-cmp__ctrl">
        <div class="chip-row" role="group" aria-label="View">
          <button type="button" class="chip${view === 'aggregate' ? ' is-active' : ''}" data-cmp-view="aggregate">Aggregate</button>
          <button type="button" class="chip${view === 'cases' ? ' is-active' : ''}" data-cmp-view="cases">Per case</button>
        </div>
        <label class="fde-cmp__w">Weight of a critical case <b>×${critWeight}</b>
          <input type="range" min="1" max="10" step="1" value="${critWeight}" data-cmp-weight></label>
      </div>
      <div class="fde-cmp">
        <div class="fde-cmp__main">${view === 'aggregate' ? aggregateHtml(a, b) : perCaseHtml()}</div>
        <div class="fde-cmp__side">
          <h4>Against the acceptance criteria</h4>
          <table class="fde-table fde-verdict"><thead><tr><th></th><th>Target</th><th>A</th><th>B</th></tr></thead><tbody>${v.html}</tbody></table>
          <div class="fde-route fde-route--${v.allB ? 'go' : 'stop'}">
            <span class="fde-route__label">${v.allB ? 'Adopt B' : 'Do not adopt B yet'}</span>
            <span>B fixes ${fixed} case${fixed === 1 ? '' : 's'} and breaks ${broke.length} (${broke.map((c) => escHtml(c.id)).join(', ')})${broke.some((c) => c.crit) ? ', one of them critical' : ''}. ${v.allB ? '' : 'Next: read the transcripts of the broken cases, patch, rerun the locked set.'}</span>
          </div>
        </div>
      </div>
      <p class="fde-muted">Graders are weighted by the cost of each error type; in regulated workflows a missed error usually costs more than a false alarm ${chip('ideas')}. Drag the weight: at ×4 the two models tie, and from ×5 the “better” model is behind. That is the whole argument for weighting. The verdict ignores the weight on purpose, because a critical-error ceiling is a veto, not a term in an average. ${ours()}</p>
    </div>`;
}

function recipeHtml() {
  return `
    <div class="lab-sub" data-section="The recipe">
      <h3>Comparing two models, step by step</h3>
      <p class="lab__lead">Anthropic’s Applied AI team runs a session on this question, opening with “Most teams shipping AI agents can’t tell whether a new model actually improves their product.” ${chip('webinar')} The procedure is ${ours()}: each step is sourced, the order is ours. The comparison above walks steps 4, 5 and 7.</p>
      <ol class="fde-list fde-list--num">${MODEL_COMPARE.map(sourcedLi).join('')}</ol>
    </div>`;
}

export function mountFdeExpect(root) {
  root.innerHTML = `
    <section class="lab lab-fde">
      ${fdeHead('fde-expect', 'FDE track: expectations and metrics', 'A customer trusts an agent when the numbers were agreed before anyone saw a result. This lab covers how those numbers are set, where each one is measured, what every model call reports and costs, and how to read them when a new model arrives promising to be better.')}
      ${criteriaHtml()}
      ${stagesHtml()}
      ${inferenceHtml()}
      ${tuneHtml()}
      ${triageHtml()}
      ${compareHtml()}
      ${recipeHtml()}
      ${sourcesHtml(['success', 'ideas', 'evals', 'webinar', 'latency', 'ratelimits', 'apierrors', 'stops', 'pricing', 'batch', 'thinking', 'releases', 'agents', 'frugal', 'routellm', 'otel', 'btmonitor'])}
    </section>`;

  const redraw = (focusSel) => {
    root.querySelector('#fdeCompare').outerHTML = compareHtml();
    if (focusSel) root.querySelector(focusSel)?.focus();
  };
  root.addEventListener('click', (e) => {
    if (inferenceClick(e, root) || tuneClick(e, root) || triageClick(e, root)) return;
    const b = e.target.closest('[data-cmp-view]');
    if (!b) return;
    view = b.dataset.cmpView;
    redraw(`[data-cmp-view="${view}"]`);
  });
  // A range rebuilt mid-drag loses the pointer, so the weight redraws on
  // `change` (release / keyboard step) and only relabels on `input`.
  root.addEventListener('input', (e) => {
    if (triageInput(e, root, false)) return;
    const r = e.target.closest('[data-cmp-weight]');
    if (r) r.previousElementSibling.textContent = `×${r.value}`;
  });
  root.addEventListener('change', (e) => {
    if (triageInput(e, root, true)) return;
    const r = e.target.closest('[data-cmp-weight]');
    if (!r) return;
    critWeight = Number(r.value);
    redraw('[data-cmp-weight]');
  });
}
