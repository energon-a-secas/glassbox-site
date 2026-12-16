// ── FDE track: a measured run (a partial, not a lab) ─────────
// The grader section's real example: one evals build-along run against
// the live API. Stage chips switch the per-task trial dots between the
// baseline, the fixed agent and the fixed task; everything else is
// static. runClick(e, root) returns whether it consumed the event; the
// stage lives at module scope so it survives the rebuild and a remount.

import {
  RUN_META, RUN_HIDDEN, RUN_GRADERS, RUN_TASKS, RUN_STAGES, RUN_CAUSES, RUN_JUDGE, RUN_JUDGE_SETUP, RUN_LESSONS,
} from '../data/fde-run.js';
import { escHtml } from '../utils.js';
import { chip, ours } from './fde-common.js';

let stage = 0;
const G = Object.fromEntries(RUN_GRADERS.map((g) => [g.id, g]));
const total = (i) => RUN_TASKS.reduce((s, t) => s + t.runs[i], 0) + RUN_HIDDEN.runs[i];
const max = (RUN_TASKS.length + RUN_HIDDEN.tasks) * RUN_META.trials;
const runBadge = () => `<span class="fde-sim fde-sim--run" title="Measured on our own run of the lab, not a sourced claim">Our run · ${escHtml(RUN_META.date)} · live API</span>`;
const kindTag = (kind) => `<span class="fde-gb__kind fde-gb__kind--${kind.toLowerCase()}">${escHtml(kind)}</span>`;

function dots(n) {
  const k = RUN_META.trials;
  return `<span class="fde-run__dots" role="img" aria-label="${n} of ${k} trials passed">${Array.from({ length: k }, (_, i) => `<i class="${i < n ? 'is-pass' : 'is-fail'}"></i>`).join('')}</span>`;
}

function tasksHtml() {
  const s = RUN_STAGES[stage];
  const rows = RUN_TASKS.map((t) => {
    const checks = (stage < 2 && t.checksBefore) || t.checks;
    const n = t.runs[stage];
    return `
      <tr class="${n === RUN_META.trials ? '' : 'is-red'}">
        <td><b>${escHtml(t.q)}</b><span class="fde-muted">${escHtml(t.expect)}</span></td>
        <td class="fde-run__res">${dots(n)}<b>${n}/${RUN_META.trials}</b>
          ${stage === 0 && n < RUN_META.trials ? `<span class="fde-run__seen">${escHtml(t.seen)}</span>` : ''}</td>
        <td><ul class="fde-run__checks">${checks.map(([g, v]) => `<li>${kindTag(G[g].kind)}<code>${escHtml(G[g].name)}</code> ${escHtml(v)}</li>`).join('')}</ul>
          <span class="fde-muted">${escHtml(t.why)}</span></td>
      </tr>`;
  }).join('');
  return `
    <div id="fdeRunTasks" class="fde-run__tasks">
      <div class="fde-run__ctrl">
        <div class="chip-row" role="group" aria-label="Stage of the run">
          ${RUN_STAGES.map((x, i) => `<button type="button" class="chip${i === stage ? ' is-active' : ''}" data-run-stage="${i}" aria-pressed="${i === stage}">${escHtml(x.label)} <span class="chip__n">${Math.round((total(i) / max) * 100)}%</span></button>`).join('')}
        </div>
      </div>
      <p class="fde-run__note">${escHtml(s.note)}</p>
      <p class="fde-muted">One more task, the lab’s own worked example (a plain price lookup), passed ${RUN_META.trials} of ${RUN_META.trials} at every stage. It is not shown here; the percentages include it.</p>
      <div class="fde-gb__scroll">
        <table class="fde-table fde-run__table">
          <thead><tr><th>Customer asks · right answer</th><th>${RUN_META.trials} trials</th><th>Graders</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

export function runHtml() {
  return `
    <div class="lab-sub" data-section="A real run">
      <h3>A real run: grading a shopping agent</h3>
      <p class="lab__lead">${runBadge()} The bench above is invented. This one is not: an evals build-along run end to end against the live API, ${RUN_META.trials} trials per task, the agent on <code>${escHtml(RUN_META.agent)}</code> and the judge on <code>${escHtml(RUN_META.judge)}</code>. ${escHtml(RUN_META.setup)}</p>
      <div class="fde-run__kinds">${RUN_GRADERS.map((g) => `<div>${kindTag(g.kind)}<code>${escHtml(g.name)}</code><span>${escHtml(g.v)}</span></div>`).join('')}</div>
      <p class="fde-muted">Three of the four are code. The format and the facts that have one right answer (a price, a total, which tool was called) are checked by code; only the open-ended answers go to the judge.</p>
      ${tasksHtml()}
      <h4 class="fde-run__h">What the failing transcripts had in common</h4>
      <div class="fde-gb__scroll">
        <table class="fde-table fde-run__causes"><thead><tr><th>Cause</th><th>What it looked like</th><th>Fix</th></tr></thead>
          <tbody>${RUN_CAUSES.map((c) => `<tr><td>${escHtml(c.cause)}</td><td>${escHtml(c.detail)}</td><td>${escHtml(c.fix)}</td></tr>`).join('')}</tbody></table>
      </div>
      <p class="fde-muted">That is the hillclimbing loop as it actually ran: run the baseline five times, read every failing transcript, cluster the failures into these four, patch the tool specs, the lookup and the prompt, then rerun everything.</p>
      <h4 class="fde-run__h">Then the answers only a model can grade</h4>
      <p class="fde-muted">${escHtml(RUN_JUDGE_SETUP)}</p>
      <div class="fde-run__judge">${RUN_JUDGE.map((j) => `
        <div class="fde-card"><h4>“${escHtml(j.q)}”</h4><ul class="fde-list">${j.checks.map((c) => `<li>${escHtml(c)}</li>`).join('')}</ul></div>`).join('')}
      </div>
      <p class="fde-muted">All five passed on one run, and with them the whole suite scored 11 of 12 (the miss was the piano task’s wrong check, fixed above). One run of a judge task is a smoke test, not a guard: it needs five trials like the rest before it joins the regression suite.</p>
      <h4 class="fde-run__h">What the run taught about grading ${ours('Our reading, from our own run of the lab')}</h4>
      <dl class="fde-run__lessons">${RUN_LESSONS.map((l) => `<div><dt>${escHtml(l.k)}</dt><dd>${escHtml(l.v)}</dd></div>`).join('')}</dl>
      <p class="fde-muted">Each of these restates a rule from the cards above, this time with a number behind it: read the transcripts, grade the outcome rather than a fixed sequence, test both directions, calibrate the judge ${chip('evals')}.</p>
    </div>`;
}

/** Delegated click handler for the stage chips. Returns true if it consumed the event. */
export function runClick(e, root) {
  const b = e.target.closest('[data-run-stage]');
  if (!b || !root.contains(b)) return false;
  stage = Number(b.dataset.runStage);
  root.querySelector('#fdeRunTasks').outerHTML = tasksHtml();
  root.querySelector(`[data-run-stage="${stage}"]`)?.focus({ preventScroll: true });
  return true;
}
