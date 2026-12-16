// ── FDE Metrics: triage (a partial) ──────────────────────────
// After "Diagnose a v0": the four triage concepts, the five numbers a
// triage layer is measured on, and a threshold you move over twenty
// hand-authored invoices (router or cascade, rules on or off). Every
// meter is recomputed from TRIAGE_CASES; per-invoice prices come from the
// tuned pipeline (one call, cached policy, terse output) so the two
// sections agree. Rebuilds #fdeTriage; triageClick / triageInput are
// delegated from fde-expect.js and return whether they consumed the event.

import {
  TRIAGE_CONCEPTS, TRIAGE_METRICS, TRIAGE_RULES, TRIAGE_CASES, TRIAGE_DEFAULT,
} from '../data/fde-triage.js';
import { TUNE_TOKENS } from '../data/fde-tuning.js';
import { INF_PRICES } from '../data/fde-inference.js';
import { escHtml } from '../utils.js';
import { chip, ours, sourcedLi } from './fde-common.js';

const T = { ...TRIAGE_DEFAULT };

// One tuned invoice on one model: a single call, policy read from cache, JSON only.
function perInvoice(model) {
  const t = TUNE_TOKENS; const p = INF_PRICES[model];
  return ((t.invoice + t.instr) * p.in + t.policy * p.read + t.outTerse * p.out) / 1e6;
}
const SMALL = perInvoice('claude-haiku-5-5');
const LARGE = perInvoice('claude-opus-5-5');

const kept = (c) => c.score >= T.threshold && !(T.rules && c.rule);

function tally() {
  const n = TRIAGE_CASES.length;
  let up = 0; let right = 0; let under = 0; let crit = 0; let over = 0; let usd = 0; let human = 0;
  TRIAGE_CASES.forEach((c) => {
    if (kept(c)) {
      usd += SMALL; right += c.small;
      if (!c.small) { under += 1; if (c.crit) crit += 1; }
    } else {
      up += 1; usd += LARGE + (T.mode === 'cascade' ? SMALL : 0); right += c.large;
      if (c.small) over += 1;
      if (!c.large) human += 1;
    }
  });
  return {
    n, up, right, under, crit, over, human, usd: usd / n,
    allLarge: TRIAGE_CASES.reduce((a, c) => a + c.large, 0),
    allSmall: TRIAGE_CASES.reduce((a, c) => a + c.small, 0),
  };
}

const cents = (usd) => `${(usd * 100).toFixed(usd * 100 < 1 ? 3 : 2)}¢`;

function conceptsHtml() {
  return `
    <div class="fde-cols fde-tri__concepts">${TRIAGE_CONCEPTS.map((c) => `
      <div class="fde-card">
        <h4>${escHtml(c.name)} ${c.src ? chip(c.src) : ''}${c.ours ? ours() : ''}</h4>
        <p>${escHtml(c.text)}</p>
        <p class="fde-muted"><b>Pays:</b> ${escHtml(c.pays)}</p>
      </div>`).join('')}
    </div>`;
}

function rowsHtml() {
  let lined = false;
  const line = `<tr class="fde-tri__line"><td colspan="5">Threshold ${T.threshold.toFixed(2)}: above stays on Haiku 5.5, below goes to Opus 5.5</td></tr>`;
  return TRIAGE_CASES.map((c) => {
    let pre = '';
    if (!lined && c.score < T.threshold) { pre = line; lined = true; }
    const k = kept(c);
    const ok = k ? c.small : c.large;
    let tag = '';
    if (k && !c.small) tag = `<span class="fde-flip is-broke">${c.crit ? 'critical miss' : 'under-routed'}</span>`;
    else if (!k && c.small) tag = '<span class="fde-tri__over">over-routed</span>';
    else if (!k && !c.large) tag = '<span class="fde-tri__over">to a person</span>';
    return `${pre}
      <tr class="${k && !c.small ? 'is-broke' : ''}">
        <td><b>${escHtml(c.id)}</b> ${escHtml(c.what)}${c.crit ? ' <span class="fde-crit">critical</span>' : ''}</td>
        <td><span class="fde-tri__score"><i style="width:${Math.round(c.score * 100)}%"></i></span><span class="fde-tri__num">${c.score.toFixed(2)}</span></td>
        <td>${c.rule ? `<span class="fde-tri__rule${T.rules ? ' is-on' : ''}">${escHtml(c.rule)}</span>` : ''}</td>
        <td>${k ? 'Haiku' : `Opus${T.mode === 'cascade' ? ' (after Haiku)' : ''}`} <span class="fde-pf ${ok ? 'is-pass' : 'is-fail'}" aria-label="${ok ? 'right' : 'wrong'}">${ok ? '✓' : '✕'}</span></td>
        <td>${tag}</td>
      </tr>`;
  }).join('') + (lined ? '' : line);
}

export function triageHtml() {
  const t = tally();
  const pct = (x) => `${Math.round((x / t.n) * 100)}%`;
  const seg = (key, val, label) => `<button type="button" class="chip${T[key] === val ? ' is-active' : ''}" data-tri-set="${key}" data-tri-val="${val}" aria-pressed="${T[key] === val}">${escHtml(label)}</button>`;
  return `
    <div class="lab-sub" id="fdeTriage" data-section="Triage">
      <h3>Triage: send each case to the cheapest tier that gets it right</h3>
      <p class="lab__lead">The v0 fix said “route the routine 85% to Haiku”. A triage layer is what decides which 85%, and it can be wrong in two directions: keeping a hard case on the small model costs quality, and sending an easy one up costs money. Routing easy questions to a small model and hard ones to a capable one is one of the workflows Anthropic describes ${chip('agents')}; cascades and learned routers are the published versions of the same trade ${chip('frugal')}${chip('routellm')}.</p>
      ${conceptsHtml()}
      <h4 class="fde-inf__h">What a triage layer is measured on ${ours()}</h4>
      <dl class="fde-inf__rows fde-tri__metrics">${TRIAGE_METRICS.map((m) => `<div class="fde-inf__row"><dt>${escHtml(m.k)}</dt><dd>${escHtml(m.v)}</dd></div>`).join('')}</dl>
      <h4 class="fde-inf__h">Move the threshold</h4>
      <p class="lab__lead"><span class="fde-sim">Hand-authored cases, not measured data</span> Twenty invoices, mostly routine as production is. The score is the router’s confidence that an invoice is routine. Per-invoice prices are the tuned pipeline’s from the section above.</p>
      <div class="fde-tri__ctrl">
        <label class="fde-cmp__w">Threshold <b>${T.threshold.toFixed(2)}</b>
          <input type="range" min="0.20" max="1" step="0.01" value="${T.threshold}" data-tri-threshold></label>
        <div class="chip-row" role="group" aria-label="Triage shape">${seg('mode', 'router', 'Router')}${seg('mode', 'cascade', 'Cascade')}</div>
        <div class="chip-row" role="group" aria-label="Rules"><button type="button" class="chip${T.rules ? ' is-active' : ''}" data-tri-rules aria-pressed="${T.rules}">Business rules first</button></div>
      </div>
      <div class="fde-inf__tally fde-tri__meters" aria-live="polite">
        <div><span>Escalated</span><b>${t.up} · ${pct(t.up)}</b><i>${escHtml(`over-routed ${t.over}`)}</i></div>
        <div class="${t.crit ? 'is-bad' : ''}"><span>Critical misses</span><b>${t.crit}</b><i>${escHtml(`under-routed ${t.under} in all`)}</i></div>
        <div><span>Right</span><b>${t.right} / ${t.n}</b><i>${escHtml(`all-Opus ${t.allLarge} · all-Haiku ${t.allSmall}`)}</i></div>
        <div class="is-on"><span>Cost per invoice</span><b>${cents(t.usd)}</b><i>${escHtml(`all-Opus ${cents(LARGE)} · all-Haiku ${cents(SMALL)}`)}</i></div>
      </div>
      <p class="fde-muted">${t.crit ? 'A critical invoice is sitting on the small model. Whatever the cost saving, this setting fails the acceptance criteria.' : t.human ? `${t.human} invoice${t.human === 1 ? '' : 's'} neither model gets right: those belong in a person’s queue, and no threshold changes that.` : ''} Compare the escalation rate with the 15% the v0 diagnosis assumed. Switch the rules off at the default threshold to see why a score alone is not a control: the duplicate and the changed bank details both look routine. ${T.mode === 'cascade' ? 'In a cascade every escalated invoice also paid for the failed Haiku attempt and waited for it.' : ''}</p>
      <div class="fde-inf__scroll">
        <table class="fde-table fde-tri__table">
          <thead><tr><th>Invoice</th><th>Router score</th><th>Rule</th><th>Handled by</th><th></th></tr></thead>
          <tbody>${rowsHtml()}</tbody>
        </table>
      </div>
      <h4 class="fde-inf__h">Setting the threshold</h4>
      <ol class="fde-list fde-list--rules">${TRIAGE_RULES.map(sourcedLi).join('')}</ol>
    </div>`;
}

function redraw(root, focusSel) {
  root.querySelector('#fdeTriage').outerHTML = triageHtml();
  if (focusSel) root.querySelector(focusSel)?.focus();
}

/** Delegated click from the Metrics lab root. */
export function triageClick(e, root) {
  const s = e.target.closest('[data-tri-set]');
  if (s) { T[s.dataset.triSet] = s.dataset.triVal; redraw(root, `[data-tri-set="${s.dataset.triSet}"][data-tri-val="${s.dataset.triVal}"]`); return true; }
  if (e.target.closest('[data-tri-rules]')) { T.rules = !T.rules; redraw(root, '[data-tri-rules]'); return true; }
  return false;
}

/** Delegated `input` (relabel only) and `change` (redraw) for the threshold. */
export function triageInput(e, root, commit) {
  const r = e.target.closest('[data-tri-threshold]');
  if (!r) return false;
  if (commit) { T.threshold = Number(r.value); redraw(root, '[data-tri-threshold]'); } else r.previousElementSibling.textContent = Number(r.value).toFixed(2);
  return true;
}
