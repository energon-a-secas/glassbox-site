// ── FDE Metrics: diagnose a correct but wasteful v0 (a partial) ──
// One section after "What one task costs": the six sins of a pipeline that
// passes its evals, a fix switch on each, and four meters (cost per invoice,
// the clerk's wait, backlog cost, backlog wall clock) recomputed from
// TUNE_* and INF_PRICES on every switch. Rebuilds #fdeTune by outerHTML,
// so fde-expect.js delegates clicks here (tuneClick returns whether it
// consumed the event). The set of fixes lives at module scope.

import {
  TUNE_SETUP, TUNE_TOKENS, TUNE_SPEED, TUNE_CACHE_TTFT, TUNE_BATCH_HIT, TUNE_SINS,
} from '../data/fde-tuning.js';
import { INF_PRICES } from '../data/fde-inference.js';
import { escHtml } from '../utils.js';
import { chip, ours } from './fde-common.js';

const fixed = new Set();

// One invoice on one model. batch: priced and cached as a batch request.
function run(model, on, batch) {
  const t = TUNE_TOKENS; const p = INF_PRICES[model]; const s = TUNE_SPEED[model];
  const out = on.has('verbose') ? t.outTerse : t.outVerbose;
  const hit = on.has('cache') ? (batch ? TUNE_BATCH_HIT : 1) : 0;
  const base = t.policy + t.invoice + t.instr;
  const calls = on.has('roundtrip')
    ? [{ in: base, out }]
    : [{ in: base, out: t.brief }, { in: base + t.brief, out }];
  let usd = 0; const times = [];
  calls.forEach((c) => {
    const read = t.policy * hit;
    usd += ((c.in - read) * p.in + read * p.read + c.out * p.out) / 1e6;
    const ttft = s.ttft * (on.has('cache') ? TUNE_CACHE_TTFT : 1);
    times.push({ ttft, full: ttft + c.out / s.tps });
  });
  const total = times.reduce((a, x) => a + x.full, 0);
  const last = times[times.length - 1];
  const wait = on.has('stream') ? total - last.full + last.ttft : total;
  return { usd: usd * (batch ? 0.5 : 1), total, wait, calls: calls.length };
}

// The model mix: all Opus in v0, routine share on Haiku once routed.
function meter(on) {
  const mix = on.has('model')
    ? [['claude-haiku-5-5', TUNE_SETUP.routineShare], ['claude-opus-5-5', 1 - TUNE_SETUP.routineShare]]
    : [['claude-opus-5-5', 1]];
  const avg = (batch, k) => mix.reduce((a, [m, w]) => a + w * run(m, on, batch)[k], 0);
  const batch = on.has('batch');
  return {
    usd: avg(false, 'usd'),
    wait: avg(false, 'wait'),
    calls: run('claude-opus-5-5', on, false).calls,
    backlogUsd: TUNE_SETUP.backlog * avg(batch, 'usd'),
    backlogSecs: batch ? null : TUNE_SETUP.backlog * avg(false, 'total'),
  };
}

const money = (usd) => (usd >= 100 ? `$${Math.round(usd).toLocaleString('en-US')}` : usd >= 1 ? `$${usd.toFixed(2)}` : `${(usd * 100).toFixed(usd * 100 < 1 ? 3 : 2)}¢`);
const secs = (x) => `${x.toFixed(1)} s`;
const clock = (x) => (x == null ? '≤ 24 h' : x >= 86400 ? `${(x / 86400).toFixed(0)} days` : `${(x / 3600).toFixed(1)} h`);
const factor = (was, now) => (now > 0 && was / now >= 1.05 ? `${(was / now).toFixed(was / now >= 10 ? 0 : 1)}× less` : '');

function tile(label, now, was, fmt, sub) {
  const f = was != null && now != null ? factor(was, now) : '';
  const lit = f || (now == null && was != null);
  return `<div class="${lit ? 'is-on' : ''}"><span>${escHtml(label)}</span><b>${escHtml(fmt(now))}</b>
    <i>${escHtml(`v0 ${fmt(was)}${f ? ` · ${f}` : ''}`)}</i>${sub ? `<i>${escHtml(sub)}</i>` : ''}</div>`;
}

function sinHtml(s, i) {
  const on = fixed.has(s.id);
  const next = TUNE_SINS.find((x) => !fixed.has(x.id));
  return `
    <li class="fde-tune__sin${on ? ' is-fixed' : ''}${s.kind === 'delete' ? ' is-delete' : ''}">
      <div class="fde-tune__top">
        <span class="fde-tune__n">${i + 1}</span>
        <span class="fde-tune__kind">${s.kind === 'delete' ? 'Delete a call' : 'Lever'}</span>
        <b>${escHtml(s.name)}</b>
        <button type="button" class="chip${on ? ' is-active' : ''}${next && next.id === s.id ? ' is-next' : ''}" data-tune="${s.id}" aria-pressed="${on}">${on ? 'Fixed' : 'Fix it'}</button>
      </div>
      <dl class="fde-tune__rows">
        <div><dt>v0</dt><dd>${escHtml(s.v0)}</dd></div>
        <div><dt>What it costs</dt><dd>${escHtml(s.cost)} ${s.src ? chip(s.src) : ''}${s.ours ? ours() : ''}</dd></div>
        <div><dt>Fix</dt><dd>${escHtml(s.fix)}</dd></div>
      </dl>
    </li>`;
}

export function tuneHtml() {
  const v0 = meter(new Set());
  const now = meter(fixed);
  const left = TUNE_SINS.filter((s) => !fixed.has(s.id)).length;
  return `
    <div class="lab-sub" id="fdeTune" data-section="Diagnose a v0">
      <h3>Diagnose a v0 that works</h3>
      <p class="lab__lead"><span class="fde-sim">Hand-authored pipeline, illustrative timings; list prices as published</span> ${escHtml(TUNE_SETUP.task)} ${escHtml(TUNE_SETUP.correct)}</p>
      <p class="fde-muted">Name the sins, then fix them in order. Five are levers that make the surviving calls cheaper or faster. The first is different: it is a call you delete before you tune the rest, because tuning a call you will delete is wasted work. ${ours()}</p>
      <div class="fde-tune__dash">
      <div class="fde-inf__tally fde-tune__meters" aria-live="polite">
        ${tile('Cost per invoice', now.usd, v0.usd, money, `${now.calls} call${now.calls === 1 ? '' : 's'} per invoice`)}
        ${tile('The clerk waits', now.wait, v0.wait, secs, fixed.has('stream') ? 'until the first words appear' : 'for a blank screen to fill')}
        ${tile(`Backlog cost (${TUNE_SETUP.backlog.toLocaleString('en-US')})`, now.backlogUsd, v0.backlogUsd, money)}
        ${tile('Backlog wall clock', now.backlogSecs, v0.backlogSecs, clock, fixed.has('batch') ? 'most batches finish within an hour' : 'one invoice after another')}
      </div>
      <div class="fde-tune__ctrl">
        <button type="button" class="chip" data-tune-step ${left ? '' : 'disabled'}>${left ? 'Fix the next one' : 'All six fixed'}</button>
        <button type="button" class="chip" data-tune-reset ${fixed.size ? '' : 'disabled'}>Back to v0</button>
      </div>
      </div>
      <ol class="fde-tune__sins">${TUNE_SINS.map(sinHtml).join('')}</ol>
      <p class="fde-muted">How the meter counts: tokens per invoice are ${TUNE_TOKENS.policy.toLocaleString('en-US')} of policy, ${TUNE_TOKENS.invoice.toLocaleString('en-US')} of invoice and ${TUNE_TOKENS.outVerbose} or ${TUNE_TOKENS.outTerse} of output; routing sends ${Math.round(TUNE_SETUP.routineShare * 100)}% to Haiku 5.5; inside a batch the cache is assumed to hit ${Math.round(TUNE_BATCH_HIT * 100)}% of the time; cache writes are left out because 180,000 invoices amortise them. Timings are made up to show the shape, not benchmarks. No fix here is free of risk: each one ships only after the eval set passes again, the routing one above all. ${chip('latency')}</p>
    </div>`;
}

/** Delegated from the Metrics lab root. Returns true when it handled the click. */
export function tuneClick(e, root) {
  const t = e.target.closest('[data-tune], [data-tune-step], [data-tune-reset]');
  if (!t) return false;
  let focus = '';
  if (t.dataset.tune) {
    const id = t.dataset.tune;
    if (fixed.has(id)) fixed.delete(id); else fixed.add(id);
    focus = `[data-tune="${id}"]`;
  } else if (t.hasAttribute('data-tune-step')) {
    const next = TUNE_SINS.find((x) => !fixed.has(x.id));
    if (next) fixed.add(next.id);
    focus = fixed.size < TUNE_SINS.length ? '[data-tune-step]' : '[data-tune-reset]';
  } else {
    fixed.clear();
    focus = '[data-tune-step]';
  }
  root.querySelector('#fdeTune').outerHTML = tuneHtml();
  root.querySelector(focus)?.focus();
  return true;
}
