// ── FDE track: defining an eval task (a partial, not a lab) ──
// Sits in the grader section, just before the measured run whose tasks it
// teaches: the fields of a task, how strict a tool-call check should be
// (chips pick a strictness level; the grid scores whether each verdict was
// the right call), a five-query exercise with answers behind <details>,
// and the same parts across five frameworks. taskClick(e, root) returns
// whether it consumed the event; the chosen check lives at module scope.

import {
  TASK_EXAMPLE, TASK_FIELDS, TASK_GRADER_NOTE, PIN_QUERY, PIN_PATHS, PIN_CHECKS, PIN_RULE,
  EXERCISE, EXERCISE_EXTRA, FW_COLS, FW_ROWS, FW_NOTE,
} from '../data/fde-tasks.js';
import { escHtml, highlightCode } from '../utils.js';
import { chip, ours } from './fde-common.js';

let checkId = 'pinned';

const rightCalls = (c) => PIN_PATHS.filter((p) => c.v[p.id] === p.should).length;
const pf = (v) => `<span class="fde-pf ${v ? 'is-pass' : 'is-fail'}"><span aria-hidden="true">${v ? '✓' : '✕'}</span> ${v ? 'Pass' : 'Fail'}</span>`;

function pinHtml() {
  const c = PIN_CHECKS.find((x) => x.id === checkId);
  return `
    <div id="fdePin" class="fde-pin">
      <p class="fde-muted"><b>The query:</b> ${escHtml(PIN_QUERY)}</p>
      <div class="chip-row" role="group" aria-label="How strict the check is">
        ${PIN_CHECKS.map((x) => `<button type="button" class="chip${x.id === checkId ? ' is-active' : ''}" data-pin="${x.id}" aria-pressed="${x.id === checkId}">${escHtml(x.label)} <span class="chip__n">${rightCalls(x)}/${PIN_PATHS.length} right</span></button>`).join('')}
      </div>
      <code class="fde-pin__decl">${escHtml(c.decl)}</code>
      <div class="fde-gb__scroll">
        <table class="fde-table fde-pin__table">
          <thead><tr><th>What the agent did</th><th>This check</th><th>Right call?</th><th>Should pass?</th><th>What it said</th></tr></thead>
          <tbody>${PIN_PATHS.map((p) => {
            const got = c.v[p.id];
            const ok = got === p.should;
            return `<tr class="${ok ? '' : 'is-wrong'}"><td><b>${escHtml(p.name)}</b>${p.why ? `<span class="fde-muted">${escHtml(p.why)}</span>` : ''}</td>
              <td>${pf(got)}</td><td>${ok ? '<span class="fde-pin__ok">Right</span>' : '<span class="fde-pin__bad">Wrong call</span>'}</td>
              <td>${p.should ? 'Yes' : 'No'}</td><td>“${escHtml(p.says)}”</td></tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <p class="fde-run__note">${escHtml(c.note)}</p>
    </div>`;
}

export function tasksHtml() {
  return `
    <div class="lab-sub" data-section="Defining a task">
      <h3>Before any grader runs: writing the task down</h3>
      <p class="lab__lead">A task is a single test with an input and success criteria ${chip('evals')}. In practice it is a small record: a name, the input, a label to group results by, and the graders that will judge it, declared as data. This is the first task of the real run below, written the way that harness reads it.</p>
      <div class="fde-task">
        <div class="code-block fde-task__code"><div class="code-block__bar"><span class="code-block__lang">One task</span></div>
          <pre><code>${highlightCode(TASK_EXAMPLE, 'js')}</code></pre></div>
        <dl class="fde-task__fields">${TASK_FIELDS.map((x) => `
          <div><dt><code>${escHtml(x.f)}</code></dt><dd>${escHtml(x.v)} <span class="fde-task__rule">${escHtml(x.rule)}</span></dd></div>`).join('')}</dl>
      </div>
      <p class="fde-muted">${escHtml(TASK_GRADER_NOTE)} ${ours()}</p>

      <h4 class="fde-run__h">How strict should a tool-call check be?</h4>
      <p class="fde-muted">A tool-call check answers one question: did the answer come from a tool, or from the model’s memory? Make it stricter than that and it starts failing valid answers ${chip('evals')}. Pick a strictness and watch which verdicts go wrong. ${ours()}</p>
      ${pinHtml()}
      <p class="fde-muted">${escHtml(PIN_RULE)}</p>

      <h4 class="fde-run__h">Your turn: five queries</h4>
      <p class="fde-muted">The store sells 12 items, each with one price. The agent has a price lookup and a calculator. For each query, decide the category, the right answer, the graders, and whether a tool-call check is needed. Then open the answer our run used.</p>
      <ol class="fde-ex">${EXERCISE.map((x) => `
        <li class="fde-ex__item">
          <p class="fde-ex__q">“${escHtml(x.q)}”</p>
          <p class="fde-muted">${escHtml(x.think)}</p>
          <details><summary>Show the answer</summary>
            <dl class="fde-ex__a">
              <div><dt>Category</dt><dd><code>${escHtml(x.a.category)}</code></dd></div>
              <div><dt>Right answer</dt><dd>${escHtml(x.a.expect)}</dd></div>
              <div><dt>Graders</dt><dd><ul>${x.a.graders.map((g) => `<li>${escHtml(g)}</li>`).join('')}</ul></dd></div>
              <div><dt>Tool-call check?</dt><dd>${escHtml(x.a.tool)}</dd></div>
            </dl></details>
        </li>`).join('')}</ol>
      <p class="fde-muted">${escHtml(EXERCISE_EXTRA)} ${chip('evals')}</p>

      <h4 class="fde-run__h">The same task in five frameworks</h4>
      <div class="fde-gb__scroll">
        <table class="fde-table fde-fw">
          <thead><tr><th></th>${FW_COLS.map((c) => `<th>${escHtml(c.name)} ${chip(c.src)}</th>`).join('')}</tr></thead>
          <tbody>${FW_ROWS.map((r) => `<tr><td>${escHtml(r.part)}</td>${FW_COLS.map((c) => `<td>${r[c.id] ? escHtml(r[c.id]) : '<span class="fde-muted">not in the docs we read</span>'}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="fde-muted">${escHtml(FW_NOTE)} ${ours()}</p>
    </div>`;
}

/** Delegated click handler for the strictness chips. Returns true if it consumed the event. */
export function taskClick(e, root) {
  const b = e.target.closest('[data-pin]');
  if (!b || !root.contains(b)) return false;
  checkId = b.dataset.pin;
  root.querySelector('#fdePin').outerHTML = pinHtml();
  root.querySelector(`[data-pin="${checkId}"]`)?.focus({ preventScroll: true });
  return true;
}
