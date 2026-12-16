// ── FDE track: graders, worked (a partial, not a lab) ────────
// Everything the Evals lab says about graders, in reading order (see
// gradersHtml): eval vs grader, the task written down (fde-tasks.js), the
// three kinds with their rules, a format-gate-then-judge walk, a bench
// where the refund task is graded by the source's own stack across seven
// hand-authored trials (pick a scoring mode, add a naive string check,
// open a trial), the bench's graders as code, how strict a tool check
// should be plus an exercise (fde-tasks.js), a measured run (fde-run.js),
// a lookup by agent type, the frameworks table, and the published cases
// where the grader was the bug.
// State lives at module scope so it survives the #fdeBench rebuild and a
// lab remount; graderClick(e) returns whether it consumed the event.

import { GRADERS } from '../data/fde-evals.js';
import {
  EVAL_VS_GRADER, EVAL_VS_GRADER_NOTE, GRADER_RULES, LAYER_TASK, LAYER_STAGES, LAYER_OUTPUTS, LAYER_NOTE,
  BENCH_TASK, BENCH_YAML, BENCH_GRADERS, BENCH_CRITICAL, BENCH_THRESHOLD, BENCH_MODES, BENCH_TRIALS,
  GRADER_CODE, GRADER_PICKS, GRADER_BUGS,
} from '../data/fde-graders.js';
import { escHtml, highlightCode } from '../utils.js';
import { chip, ours, sourcedLi } from './fde-common.js';
import { runHtml, runClick } from './fde-run.js';
import { taskDefHtml, taskChecksHtml, frameworksHtml, taskClick } from './fde-tasks.js';

let mode = 'binary';
let naive = false;
let trialId = 'T2';
let layerId = 'format';

const activeGraders = () => BENCH_GRADERS.filter((g) => naive || !g.naive);
const pct = (x) => `${Math.round(x * 100)}%`;

/** Score one trial under the current mode. Unknown verdicts are left out
 *  of the score and flag the trial for human review. */
function score(t, m = mode) {
  const gs = activeGraders();
  const known = gs.filter((g) => t.g[g.id] !== 'unknown');
  const review = known.length < gs.length;
  const avg = (list) => {
    const w = list.reduce((s, g) => s + g.weight, 0);
    return w ? list.reduce((s, g) => s + (t.g[g.id] === true ? g.weight : 0), 0) / w : 1;
  };
  const all = avg(known);
  if (m === 'binary') return { pass: known.every((g) => t.g[g.id] === true), score: all, review };
  if (m === 'weighted') return { pass: all >= BENCH_THRESHOLD.weighted, score: all, review };
  const crit = known.filter((g) => BENCH_CRITICAL.includes(g.id));
  const rest = avg(known.filter((g) => !BENCH_CRITICAL.includes(g.id)));
  return { pass: crit.every((g) => t.g[g.id] === true) && rest >= BENCH_THRESHOLD.hybrid, score: rest, review, crit: true };
}

// ── 1. Eval vs grader, the three kinds and their rules ───────
function evalVsGraderHtml() {
  return `
    <div class="lab-sub" data-section="Eval vs grader">
      <h3>An eval is the test; a grader is one way of marking it</h3>
      <div class="fde-cols">
        ${EVAL_VS_GRADER.map((x) => `
          <div class="fde-card"><h4>${escHtml(x.k)}</h4><p>${escHtml(x.v)} ${chip(x.src)}</p></div>`).join('')}
      </div>
      <p class="fde-muted">${escHtml(EVAL_VS_GRADER_NOTE.text)} ${ours()}</p>
    </div>`;
}

function kindsHtml() {
  const rules = Object.fromEntries(GRADER_RULES.map((r) => [r.kind, r]));
  return `
    <div class="lab-sub" data-section="Graders">
      <h3>Three kinds of grader, and the rules for each</h3>
      <p class="lab__lead">Every grader reads either the <em>transcript</em> (what the agent said and called) or the <em>outcome</em> (what changed in the world) ${chip('evals')}. Pick the fastest, most reliable, most scalable method that can judge the thing ${chip('success')}: code wherever an answer can be matched, a model on an expert-written rubric for judgment calls, and humans to calibrate the model ${chip('ideas')}.</p>
      <div class="fde-graders">
        ${GRADERS.map((g, i) => {
          const r = rules[g.kind];
          return `
          <div class="fde-card fde-grader fde-grader--${i}">
            <h4><span class="fde-gb__kind fde-gb__kind--${g.kind.toLowerCase()}">${escHtml(g.kind)}</span> graders</h4>
            <p class="fde-grader__use"><span class="store__tag">Use it for</span>${escHtml(r.use)}</p>
            <p class="fde-muted">${escHtml(g.examples)}</p>
            <p><span class="store__tag">Good</span>${escHtml(g.good)}</p>
            <p><span class="store__tag">Costs</span>${escHtml(g.bad)}</p>
            <div class="fde-grader__rules"><span class="store__tag">Rules</span>
              <ul class="fde-list">${r.rules.map(sourcedLi).join('')}</ul></div>
          </div>`;
        }).join('')}
      </div>
      <p class="fde-muted">Read across: speed and repeatability fall left to right, nuance rises. That is why the three get combined rather than chosen between. ${chip('evals')}</p>
    </div>`;
}

const stageMark = (v) => (v === null
  ? '<span class="fde-glayer__state is-skip">Never ran</span>'
  : `<span class="fde-glayer__state ${v ? 'is-pass' : 'is-fail'}"><span aria-hidden="true">${v ? '✓' : '✕'}</span> ${v ? 'Pass' : 'Fail'}</span>`);

function layersHtml() {
  const o = LAYER_OUTPUTS.find((x) => x.id === layerId);
  return `
    <div class="lab-sub" id="fdeLayers" data-section="Format, then judgment">
      <h3>Code checks the format, a model checks the content</h3>
      <p class="lab__lead"><span class="fde-sim">Hand-authored example, not measured data</span> ${escHtml(LAYER_TASK)} Pick an output and follow it through the three layers.</p>
      <div class="chip-row" role="group" aria-label="Output">
        ${LAYER_OUTPUTS.map((x) => `<button type="button" class="chip${x.id === layerId ? ' is-active' : ''}" data-layer="${x.id}" aria-pressed="${x.id === layerId}">${escHtml(x.name)}</button>`).join('')}
      </div>
      <div class="fde-glayer">
        <div class="code-block fde-glayer__out"><div class="code-block__bar"><span class="code-block__lang">Agent output</span></div>
          <pre><code>${highlightCode(o.json, 'js')}</code></pre></div>
        <ol class="fde-glayer__stages">
          ${LAYER_STAGES.map((st) => `
            <li class="fde-glayer__stage${o.v[st.id] === null ? ' is-skip' : ''}">
              <div class="fde-glayer__head"><span class="fde-gb__kind fde-gb__kind--${st.kind.toLowerCase()}">${escHtml(st.kind)}</span><b>${escHtml(st.name)}</b>${stageMark(o.v[st.id])}</div>
              <p class="fde-muted">${st.checks.map(escHtml).join(' · ')}</p>
              <p>${escHtml(o.note[st.id])}</p>
            </li>`).join('')}
        </ol>
      </div>
      <p class="fde-gb__lesson">${escHtml(o.lesson)}</p>
      <p class="fde-muted">${escHtml(LAYER_NOTE.text)} ${ours()}${chip(LAYER_NOTE.src)}</p>
    </div>`;
}

// ── 2. The bench ─────────────────────────────────────────────
const mark = (v) => {
  if (v === 'unknown') return '<span class="fde-pf is-unk" aria-label="unknown">?</span>';
  return `<span class="fde-pf ${v ? 'is-pass' : 'is-fail'}" aria-label="${v ? 'pass' : 'fail'}">${v ? '✓' : '✕'}</span>`;
};
const verdictTag = (r) => `
  <span class="fde-gb__verdict ${r.pass ? 'is-pass' : 'is-fail'}"><span aria-hidden="true">${r.pass ? '✓' : '✕'}</span> ${r.pass ? 'Pass' : 'Fail'}</span>${r.review ? '<span class="fde-gb__review">review</span>' : ''}`;

function matrixHtml() {
  const gs = activeGraders();
  const head = gs.map((g) => `
    <th scope="col" title="${escHtml(g.check)}" class="fde-gb__col${g.naive ? ' is-naive' : ''}">
      <span class="fde-gb__kind fde-gb__kind--${g.kind.toLowerCase()}">${escHtml(g.kind)}</span>
      ${escHtml(g.short)}${g.reads === 'outcome' ? '<span class="fde-gb__reads">outcome</span>' : ''}</th>`).join('');
  const rows = BENCH_TRIALS.map((t) => {
    const r = score(t);
    const on = t.id === trialId;
    return `
      <tr class="${on ? 'is-on' : ''}">
        <th scope="row"><button type="button" class="fde-gb__trial" data-gb-trial="${t.id}" aria-pressed="${on}">
          <b>${escHtml(t.id)}</b> ${escHtml(t.name)}</button></th>
        ${gs.map((g) => `<td class="fde-gb__cell${g.naive ? ' is-naive' : ''}">${mark(t.g[g.id])}</td>`).join('')}
        <td class="fde-gb__score"><span class="fde-gb__pct">${mode === 'binary' ? '' : pct(r.score)}</span>${verdictTag(r)}</td>
      </tr>`;
  }).join('');
  return `
    <div class="fde-gb__scroll">
      <table class="fde-table fde-gb__table">
        <thead><tr><th scope="col">Trial</th>${head}<th scope="col">${escHtml(BENCH_MODES.find((m) => m.id === mode).label)}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function tallyHtml() {
  const n = BENCH_TRIALS.length;
  return `
    <div class="fde-gb__tally" aria-live="polite">
      ${BENCH_MODES.map((m) => {
        const rs = BENCH_TRIALS.map((t) => score(t, m.id));
        const p = rs.filter((r) => r.pass).length;
        return `<div class="${m.id === mode ? 'is-on' : ''}"><span>${escHtml(m.label)}</span><b>${p} of ${n}</b><i>pass</i></div>`;
      }).join('')}
    </div>`;
}

function detailHtml() {
  const t = BENCH_TRIALS.find((x) => x.id === trialId);
  const gs = activeGraders();
  const who = { user: 'Customer', agent: 'Agent', tool: 'Tools' };
  return `
    <div class="fde-gb__detail">
      <div class="fde-gb__convo">
        <h4>${escHtml(t.id)} · ${escHtml(t.name)}</h4>
        <ol class="fde-gb__lines">${t.lines.map(([r, txt]) => `
          <li class="fde-gb__line fde-gb__line--${r}"><span>${who[r]}</span>${escHtml(txt)}</li>`).join('')}</ol>
        <p class="fde-gb__outcome"><span>Outcome in the database</span>${escHtml(t.outcome)}</p>
      </div>
      <div class="fde-gb__why">
        <h4>What each grader saw</h4>
        <ul>${gs.map((g) => `
          <li>${mark(t.g[g.id])}<div><b>${escHtml(g.short)}</b> <span class="fde-muted">${escHtml(g.check)}</span>
            ${t.why[g.id] ? `<p>${escHtml(t.why[g.id])}</p>` : ''}</div></li>`).join('')}</ul>
        <p class="fde-gb__lesson">${escHtml(t.lesson)} ${chip(t.src)}</p>
      </div>
    </div>`;
}

function benchHtml() {
  const m = BENCH_MODES.find((x) => x.id === mode);
  return `
    <div class="lab-sub" id="fdeBench" data-section="Grader bench">
      <h3>One task, seven trials, every grader</h3>
      <p class="lab__lead"><span class="fde-sim">Hand-authored example, not measured data</span> The refund task from the top of this section, now graded by the fuller stack Anthropic sketches for exactly this kind of task ${chip('evals')}: a state check on the database, a tool-call check, a turn limit, and a model rubric with three assertions. Each trial below breaks a different grader. Open one to read the transcript and see why each grader decided as it did.</p>
      <div class="fde-cols fde-gb__setup">
        <div class="fde-card">
          <h4>${escHtml(BENCH_TASK.title)}</h4>
          <p>${escHtml(BENCH_TASK.prompt)}</p>
          <p class="fde-muted">${escHtml(BENCH_TASK.policy)}</p>
        </div>
        <div class="code-block"><div class="code-block__bar"><span class="code-block__lang">The grader stack</span>${chip('evals')}</div>
          <pre><code>${highlightCode(BENCH_YAML, 'yaml')}</code></pre></div>
      </div>
      <div class="fde-gb__ctrl">
        <div class="chip-row" role="group" aria-label="Scoring mode">
          ${BENCH_MODES.map((x) => `<button type="button" class="chip${x.id === mode ? ' is-active' : ''}" data-gb-mode="${x.id}" aria-pressed="${x.id === mode}">${escHtml(x.label)}</button>`).join('')}
        </div>
        <button type="button" class="chip${naive ? ' is-active' : ''}" data-gb-naive aria-pressed="${naive}">${naive ? 'Remove' : 'Add'} a naive string check</button>
      </div>
      <p class="fde-muted fde-gb__mode">${escHtml(m.v)} ${chip(m.src)} ${mode === 'binary' ? '' : 'The weights are ours: state and tool checks 3, grounding 2, everything else 1.'} An Unknown is left out of the score and sends the trial to a human. ${ours()}</p>
      ${matrixHtml()}
      ${tallyHtml()}
      ${detailHtml()}
      <p class="fde-muted">Same seven transcripts, three different pass rates. The scoring mode is a decision about which failures you can live with: a plain weighted average lets T5’s cold reply through, and the hybrid’s floor on the softer graders is what stops it. Turn on the naive string check and watch it fail T3’s correct answer while passing T2’s refund that never happened. ${ours()}</p>
    </div>`;
}

// ── 3. Written down ──────────────────────────────────────────
function codeHtml() {
  return `
    <div class="lab-sub" data-section="Graders in code">
      <h3>The three kinds, written down</h3>
      <p class="lab__lead">The bench’s graders as you would actually write them. Our code, for the refund task above; the practice each one encodes is sourced underneath.</p>
      <div class="fde-gcode">
        ${GRADER_CODE.map((c) => `
          <div class="fde-gcode__item">
            <div class="code-block"><div class="code-block__bar"><span class="code-block__lang">${escHtml(c.kind)} · ${escHtml(c.title)}</span></div>
              <pre><code>${highlightCode(c.code, c.lang)}</code></pre></div>
            <ul class="fde-list">${c.notes.map(sourcedLi).join('')}</ul>
          </div>`).join('')}
      </div>
    </div>`;
}

// ── 4. Which grader for which check ──────────────────────────
function picksHtml() {
  let last = '';
  const rows = GRADER_PICKS.map((p) => {
    const first = p.agent !== last; last = p.agent;
    return `<tr class="${first ? 'is-first' : ''}"><td>${first ? escHtml(p.agent) : ''}</td><td>${escHtml(p.check)}</td>
      <td><span class="fde-gb__kind fde-gb__kind--${p.grader.split(' ')[0].toLowerCase()}">${escHtml(p.grader)}</span></td>
      <td>${escHtml(p.how)} ${chip(p.src)}</td></tr>`;
  }).join('');
  return `
    <div class="lab-sub" data-section="Which grader">
      <h3>Which grader for which check</h3>
      <p class="lab__lead">The checks Anthropic pairs with each kind of agent ${chip('evals')}. The pattern under all of them: if the thing you care about leaves a record, a code grader reads the record; if it is a judgment, a model grades it on a rubric; and a human checks the model.</p>
      <div class="fde-gb__scroll">
        <table class="fde-table fde-picks"><thead><tr><th>Agent</th><th>You want to know</th><th>Grader</th><th>How</th></tr></thead><tbody>${rows}</tbody></table>
      </div>
    </div>`;
}

// ── 5. When the grader is the bug ────────────────────────────
function bugsHtml() {
  return `
    <div class="lab-sub" data-section="When the grader is wrong">
      <h3>When the grader is the bug</h3>
      <p class="lab__lead">A low score is a claim about the agent only if the grader is right. These are published cases where it was not ${chip('evals')}. Each is a reason to read failing transcripts before you believe the number.</p>
      <div class="fde-gbugs">
        ${GRADER_BUGS.map((b) => `
          <div class="fde-card">
            <h4>${escHtml(b.name)}</h4>
            <p>${escHtml(b.what)} ${chip(b.src)}</p>
            ${b.before ? `<div class="fde-gbugs__diff">
              <code class="is-before"><span aria-hidden="true">✕</span> ${escHtml(b.before)}</code>
              <code class="is-after"><span aria-hidden="true">✓</span> ${escHtml(b.after)}</code></div>` : ''}
            <p class="fde-gbugs__fix"><b>Fix</b> ${escHtml(b.fix)}</p>
          </div>`).join('')}
      </div>
    </div>`;
}

export function gradersHtml() {
  // Reading order: what an eval is → the task → the graders that judge it →
  // the bench grading that task → its graders as code → how strict to be,
  // and your turn → a measured run → lookups → when the grader is wrong.
  return evalVsGraderHtml() + taskDefHtml() + kindsHtml() + layersHtml() + benchHtml() + codeHtml()
    + taskChecksHtml() + runHtml() + picksHtml() + frameworksHtml() + bugsHtml();
}

/** Delegated click handler for the bench. Returns true if it consumed the event. */
export function graderClick(e, root) {
  if (runClick(e, root) || taskClick(e, root)) return true;
  const l = e.target.closest('[data-layer]');
  if (l && root.contains(l)) {
    layerId = l.dataset.layer;
    root.querySelector('#fdeLayers').outerHTML = layersHtml();
    root.querySelector(`[data-layer="${layerId}"]`)?.focus({ preventScroll: true });
    return true;
  }
  const b = e.target.closest('[data-gb-mode], [data-gb-naive], [data-gb-trial]');
  if (!b || !root.contains(b)) return false;
  let focus;
  if (b.dataset.gbMode) { mode = b.dataset.gbMode; focus = `[data-gb-mode="${mode}"]`; }
  else if (b.hasAttribute('data-gb-naive')) { naive = !naive; focus = '[data-gb-naive]'; }
  else { trialId = b.dataset.gbTrial; focus = `[data-gb-trial="${trialId}"]`; }
  root.querySelector('#fdeBench').outerHTML = benchHtml();
  root.querySelector(focus)?.focus({ preventScroll: true });
  return true;
}
