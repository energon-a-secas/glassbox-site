// ── FDE Metrics: what to measure at inference (a partial) ────
// Three builders placed between "Where numbers come from" and the model
// comparison: the nine families (a picker), one call opened up field by
// field, and what one task costs. Each rebuilds itself by id, so the lab's
// delegated click handler calls inferenceClick(e, root) first and stops if
// it returns true. Picks live at module scope to survive a remount.

import {
  INF_FAMILIES, INF_RULES, INF_CALL, INF_TASK, INF_PRICES, INF_MODIFIERS, INF_TASK_NOTES,
} from '../data/fde-inference.js';
import { LABS } from '../state.js';
import { escHtml } from '../utils.js';
import { chip, ours, sourcedLi } from './fde-common.js';

let fam = 'latency';
let field = 'first';
const calc = { model: 'claude-sonnet-5-5', cache: true, geo: false, batch: false };

const n = (x) => Math.round(x).toLocaleString('en-US');
const labLabel = (id) => LABS.find((l) => l.id === id)?.label || id;

// ── 1. The families ──────────────────────────────────────────
function familyPanel(f) {
  const row = (k, v) => (v ? `<div class="fde-inf__row"><dt>${k}</dt><dd>${v}</dd></div>` : '');
  const see = (f.see || []).map((s) => `<a href="#${escHtml(s.lab)}" title="${escHtml(labLabel(s.lab))}">${escHtml(s.label)}</a>`).join(' · ');
  return `
    <div class="fde-inf__panel" aria-live="polite">
      <h4>${escHtml(f.name)} ${f.src.map(chip).join('')}</h4>
      <ul class="fde-inf__measure">${f.measure.map((m) => `<li>${escHtml(m)}</li>`).join('')}</ul>
      <dl class="fde-inf__rows">
        ${row('Where it comes from', escHtml(f.how))}
        ${row('Watch for', `${escHtml(f.watch)}${f.oursOn ? ` ${ours(`Our reading: ${f.oursOn}`)}` : ''}`)}
        ${row('Standard name', f.std ? `<code>${escHtml(f.std)}</code>` : '')}
        ${row('Braintrust charts', f.bt ? escHtml(f.bt) : '')}
        ${row('Elsewhere here', see)}
      </dl>
    </div>`;
}

function familiesHtml() {
  const f = INF_FAMILIES.find((x) => x.id === fam) || INF_FAMILIES[0];
  return `
    <div class="lab-sub" id="fdeInfFam" data-section="What to measure">
      <h3>What to measure at inference: nine families</h3>
      <p class="lab__lead">Shadow mode and live are measured from the calls themselves. Every call reports more than its text: its usage, its <span data-tip="stop_reason">stop_reason</span>, rate-limit headers and a request id, and your client can time it. These are the families an engagement tracks from that, with the trap in each. Standard names are the OpenTelemetry GenAI conventions, still Development status ${chip('otel')}; the Braintrust column is what its monitor charts ${chip('btmonitor')}.</p>
      <div class="chip-row" role="group" aria-label="Metric family">
        ${INF_FAMILIES.map((x, i) => `<button type="button" class="chip${x.id === f.id ? ' is-active' : ''}" data-inf-fam="${x.id}" aria-pressed="${x.id === f.id}"><span class="chip__n">${i + 1}</span> ${escHtml(x.name)}</button>`).join('')}
      </div>
      ${familyPanel(f)}
      <h4 class="fde-inf__h">Rules across all nine</h4>
      <ol class="fde-list fde-list--rules">${INF_RULES.map(sourcedLi).join('')}</ol>
    </div>`;
}

// ── 2. One call, opened up ───────────────────────────────────
const PARTS = [
  { id: 'timing', label: 'Timed by your client' },
  { id: 'header', label: 'Response headers' },
  { id: 'body', label: 'Response body' },
];

function callHtml() {
  const sel = INF_CALL.find((x) => x.id === field) || INF_CALL[0];
  const lines = PARTS.map((p) => `
    <li class="fde-inf__part"><span>${escHtml(p.label)}</span>
      <ul>${INF_CALL.filter((x) => x.part === p.id).map((x) => `
        <li><button type="button" class="fde-inf__fld${x.id === sel.id ? ' is-on' : ''}" data-inf-field="${x.id}" aria-pressed="${x.id === sel.id}">
          <span class="fde-inf__k">${escHtml(x.key)}</span><span class="fde-inf__v">${escHtml(x.value)}</span></button></li>`).join('')}</ul>
    </li>`).join('');
  // The stream on a 0–2.31 s axis: waiting until the first token, then output.
  const total = 2.31; const first = 0.66;
  const pct = (t) => `${((t / total) * 100).toFixed(1)}%`;
  return `
    <div class="lab-sub" id="fdeInfCall" data-section="One call, opened up">
      <h3>One call, opened up</h3>
      <p class="lab__lead"><span class="fde-sim">Hand-authored example, not measured data</span> The refund agent’s last call on order 4471: Sonnet 5.5, streamed, with one cache breakpoint after the tools and system prompt. Pick a field to see which number it feeds.</p>
      <div class="fde-inf__time" role="img" aria-label="Time to first token 0.66 seconds, last token at 2.31 seconds">
        <span class="fde-inf__wait" style="width:${pct(first)}"><b><span data-tip="ttft">TTFT</span> 0.66 s</b></span>
        <span class="fde-inf__stream" style="width:${pct(total - first)}"><b>236 tokens · last at 2.31 s</b></span>
      </div>
      <div class="fde-inf__call">
        <ul class="fde-inf__fields" aria-label="The call’s fields">${lines}</ul>
        <div class="fde-inf__panel" aria-live="polite">
          <span class="fde-inf__feeds">Feeds</span>
          <h4>${escHtml(sel.metric)} ${chip(sel.src)}</h4>
          <code class="fde-inf__from">${escHtml(sel.key)}: ${escHtml(sel.value)}</code>
          <p>${escHtml(sel.how)}</p>
        </div>
      </div>
    </div>`;
}

// ── 3. What one task costs ───────────────────────────────────
function priced() {
  const p = INF_PRICES[calc.model];
  const mult = (calc.batch ? INF_MODIFIERS.batch : 1) * (calc.geo ? INF_MODIFIERS.usGeo : 1);
  const rows = INF_TASK.calls.map((c) => {
    const u = calc.cache ? c : { ...c, in: c.in + c.cw + c.cr, cw: 0, cr: 0 };
    const usd = ((u.in * p.in + u.cw * p.w5m + u.cr * p.read + u.out * p.out) / 1e6) * mult;
    return { ...u, usd };
  });
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  const totalIn = sum('in') + sum('cw') + sum('cr');
  return {
    rows, usd: sum('usd'), naive: sum('in'), totalIn, out: sum('out'),
    hit: totalIn ? sum('cr') / totalIn : 0, itpm: sum('in') + sum('cw'),
  };
}

const cents = (usd) => {
  const c = usd * 100;
  return `${c < 1 ? c.toFixed(3) : c.toFixed(2)}¢`;
};

function taskHtml() {
  const t = priced();
  const seg = (key, val, label) => `<button type="button" class="chip${calc[key] === val ? ' is-active' : ''}" data-inf-set="${key}" data-inf-val="${String(val)}" aria-pressed="${calc[key] === val}">${escHtml(label)}</button>`;
  const toggle = (key, label) => `<button type="button" class="chip${calc[key] ? ' is-active' : ''}" data-inf-set="${key}" aria-pressed="${calc[key]}">${escHtml(label)}</button>`;
  const notes = [
    !calc.cache && INF_TASK_NOTES.nocache,
    calc.batch && INF_TASK_NOTES.batch,
    calc.geo && INF_TASK_NOTES.geo,
  ].filter(Boolean);
  return `
    <div class="lab-sub" id="fdeInfTask" data-section="What one task costs">
      <h3>What one task costs: add up the loop</h3>
      <p class="lab__lead"><span class="fde-sim">Hand-authored token counts; list prices as published</span> One ticket takes the refund agent four calls: “${escHtml(INF_TASK.ask)}” Cost is each usage field times its own price ${chip('pricing')}, summed over the task. Change the model and the switches and watch which number moves.</p>
      <div class="fde-inf__ctrl">
        <div class="chip-row" role="group" aria-label="Model">${Object.entries(INF_PRICES).map(([id, p]) => seg('model', id, p.label)).join('')}</div>
        <div class="chip-row" role="group" aria-label="Options">
          ${toggle('cache', 'Prompt caching')}
          ${toggle('geo', 'US-only inference')}
          ${toggle('batch', 'Batch API')}
        </div>
      </div>
      <div class="fde-inf__scroll">
        <table class="fde-table fde-inf__table">
          <thead><tr><th>Call</th><th>stop_reason</th><th>input_tokens</th><th>cache write</th><th>cache read</th><th>output</th><th>Cost</th></tr></thead>
          <tbody>${t.rows.map((r) => `
            <tr><td><b>${r.n}</b> ${escHtml(r.does)}</td><td><code>${escHtml(r.stop)}</code></td>
              <td>${n(r.in)}</td><td>${n(r.cw)}</td><td>${n(r.cr)}</td><td>${n(r.out)}</td><td>${(r.usd * 100).toFixed(3)}¢</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="fde-inf__tally">
        <div class="is-on"><span>Cost per task</span><b>${cents(t.usd)}</b><i>${escHtml(`$${n(t.usd * 10000)} per 10,000 tickets`)}</i></div>
        <div><span>Input actually processed</span><b>${n(t.totalIn)}</b><i>${escHtml(`input_tokens alone says ${n(t.naive)}`)}</i></div>
        <div><span>Cache hit rate</span><b>${Math.round(t.hit * 100)}%</b><i>cache reads ÷ total input</i></div>
        <div><span>Counts toward <span data-tip="itpm">ITPM</span></span><b>${n(t.itpm)}</b><i>uncached input + cache writes ${chip('ratelimits')}</i></div>
      </div>
      ${notes.length ? `<ul class="fde-inf__notes">${notes.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>` : ''}
      <p class="fde-muted">Read the second tile first: a dashboard that sums <code>input_tokens</code> reports a fraction of what the agent processed, because that field stops at the last cache breakpoint. Prices change; these are the list prices read on 16 December 2026, and Haiku 5.5’s are its prices for prompts up to 100,000 tokens. Tool time is not in any of these numbers: the agent’s wall time is its calls plus its tools. ${ours()}</p>
    </div>`;
}

export function inferenceHtml() {
  return `${familiesHtml()}${callHtml()}${taskHtml()}`;
}

/** Delegated from the Metrics lab root. Returns true when it handled the click. */
export function inferenceClick(e, root) {
  const swap = (id, html, focusSel) => {
    root.querySelector(`#${id}`).outerHTML = html;
    if (focusSel) root.querySelector(focusSel)?.focus();
  };
  const f = e.target.closest('[data-inf-fam]');
  if (f) { fam = f.dataset.infFam; swap('fdeInfFam', familiesHtml(), `[data-inf-fam="${fam}"]`); return true; }
  const d = e.target.closest('[data-inf-field]');
  if (d) { field = d.dataset.infField; swap('fdeInfCall', callHtml(), `[data-inf-field="${field}"]`); return true; }
  const s = e.target.closest('[data-inf-set]');
  if (s) {
    const key = s.dataset.infSet;
    calc[key] = key === 'model' ? s.dataset.infVal : !calc[key];
    swap('fdeInfTask', taskHtml(), key === 'model' ? `[data-inf-set="model"][data-inf-val="${calc.model}"]` : `[data-inf-set="${key}"]`);
    return true;
  }
  return false;
}
