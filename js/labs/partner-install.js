// ── Partner lab partial: install, isolate, automate ──────────
// Not a lab: HTML builders plus installClick(e, root), which returns true
// when it consumed the click. Imported by labs/partner.js. Isolation layer
// and bench state are module-scoped so they survive a remount.

import {
  PT_ENDPOINTS, PT_KICKOFF, PT_AUTH, PT_LAYERS, PT_SURFACE_ROWS, PT_SSH_CASE, PT_FLAGS, PT_GOALS,
} from '../data/partner-install.js';
import { escHtml } from '../utils.js';
import { pchip, decisionHtml } from './partner-common.js';

let layer = 'bash';
let goal = PT_GOALS[0].id;
const on = { p: true };

// ── Pre-kickoff and install day ──────────────────────────────
export function installHtml() {
  return `
    <div class="lab-sub" data-section="Install day">
      <h3>Install day is decided the week before</h3>
      <p class="lab__lead">The install is one command per OS. What breaks it is the environment, and all of that can be confirmed with IT before a developer is in the room: supported OS, network egress, and how the cohort signs in. ${pchip('course')}</p>
      <div class="fde-cols">
        <div class="fde-card">
          <h4>Hosts to open before Day 0</h4>
          <dl class="pt-hosts">${PT_ENDPOINTS.map((h) => `<div><dt><code>${escHtml(h.host)}</code></dt><dd>${escHtml(h.why)}</dd></div>`).join('')}</dl>
          <p class="fde-muted">Behind a TLS-inspecting proxy: <code>HTTPS_PROXY</code> and <code>NODE_EXTRA_CA_CERTS</code>. After install: <code>claude --version</code>, then <code>claude doctor</code> on one representative machine before the cohort, then <code>/status</code> in a session to see the proxy or gateway applied.</p>
        </div>
        <div class="fde-card">
          <h4>Three ways in</h4>
          <dl class="fde-terms fde-terms--tight">${PT_AUTH.map((a) => `<div><dt>${escHtml(a.k)}</dt><dd>${escHtml(a.v)}</dd></div>`).join('')}</dl>
        </div>
      </div>
      <div class="pt-decs">${PT_KICKOFF.map(decisionHtml).join('')}</div>
    </div>`;
}

// ── Isolation layers ─────────────────────────────────────────
export function isolationHtml() {
  const cur = PT_LAYERS.find((l) => l.id === layer);
  const open = PT_SURFACE_ROWS.filter((r) => !r[layer]);
  return `
    <div class="lab-sub" id="ptIso" data-section="Isolation layers">
      <h3>“It’s sandboxed” is not an answer</h3>
      <p class="lab__lead">Each isolation layer restricts a different set of surfaces. Pick the boundary the client actually has and read what is still open. ${pchip('course')}</p>
      <div class="chip-row" role="group" aria-label="Isolation boundary">${PT_LAYERS.map((l) => `
        <button type="button" class="chip${l.id === layer ? ' is-active' : ''}" data-layer="${l.id}" aria-pressed="${l.id === layer}">${escHtml(l.label)}</button>`).join('')}</div>
      <div class="pt-iso" role="table" aria-label="What each layer restricts">
        <div class="pt-iso__row pt-iso__row--head" role="row"><span role="columnheader">Surface</span>${PT_LAYERS.map((l) => `<span role="columnheader" class="${l.id === layer ? 'is-on' : ''}">${escHtml(l.label)}</span>`).join('')}</div>
        ${PT_SURFACE_ROWS.map((r) => `
        <div class="pt-iso__row" role="row"><span role="cell">${escHtml(r.label)}</span>${PT_LAYERS.map((l) => `
          <span role="cell" class="pt-iso__cell ${r[l.id] ? 'is-shut' : 'is-open'}${l.id === layer ? ' is-on' : ''}">${r[l.id] ? '✓ restricted' : '✕ open'}</span>`).join('')}</div>`).join('')}
      </div>
      <div class="fde-route fde-route--${open.length ? 'wait' : 'go'}" aria-live="polite">
        <span class="fde-route__label">${escHtml(cur.label)}: ${open.length ? `${open.length} surface${open.length > 1 ? 's' : ''} still open` : 'every surface bounded'}</span>
        <span>${open.length ? `Still open: ${open.map((r) => escHtml(r.label)).join(', ')}. Close them with permission deny rules in managed settings, or move out a layer.` : 'The container is the boundary; Claude Code’s own sandbox and permissions still apply inside it.'}</span>
      </div>
      ${decisionHtml(PT_SSH_CASE)}
    </div>`;
}

// ── Headless bench ───────────────────────────────────────────
function benchVerdict(g) {
  const missing = g.need.filter((f) => !on[f]);
  const warns = Object.entries(g.warn).filter(([f]) => on[f] && missing.length).map(([, w]) => w);
  return { missing, warns };
}

export function benchHtml() {
  const g = PT_GOALS.find((x) => x.id === goal);
  const { missing, warns } = benchVerdict(g);
  const flags = PT_FLAGS.filter((f) => on[f.id]).map((f) => f.cmd).join(' ');
  const line = `${g.pipe ? `${g.pipe} ` : ''}claude ${flags} "${g.prompt}"`.replace(/\s+/g, ' ');
  const byId = Object.fromEntries(PT_FLAGS.map((f) => [f.id, f]));
  return `
    <div class="lab-sub" id="ptBench" data-section="Headless bench">
      <h3>Build the pipeline command</h3>
      <p class="lab__lead">Headless is not a separate product: it is <code>-p</code> plus the flags that shape the run. Pick a job, toggle flags, and see whether the line does the job. Flag meanings are from the current CLI reference ${pchip('cli')}, which corrects the course in two places.</p>
      <div class="chip-row" role="group" aria-label="Job">${PT_GOALS.map((x) => `
        <button type="button" class="chip${x.id === goal ? ' is-active' : ''}" data-goal="${x.id}" aria-pressed="${x.id === goal}">${escHtml(x.label)}</button>`).join('')}</div>
      <div class="pt-bench">
        <div class="pt-flags">${PT_FLAGS.map((f) => `
          <button type="button" class="fde-check" data-flag="${f.id}" aria-pressed="${!!on[f.id]}">
            <span class="fde-check__box pt-flagbox" aria-hidden="true">${on[f.id] ? '✓' : ''}</span>
            <span><b><code>${escHtml(f.cmd)}</code></b><span class="fde-check__ask">${escHtml(f.what)}</span></span>
          </button>`).join('')}</div>
        <div class="pt-bench__out">
          <pre class="pt-cmd"><code>${escHtml(line)}</code></pre>
          <div class="fde-route fde-route--${missing.length ? 'stop' : 'go'}" aria-live="polite">
            <span class="fde-route__label">${missing.length ? '✕ Does not do the job yet' : '✓ Does the job'}</span>
            ${missing.length ? `<span>Missing: ${missing.map((m) => `<code>${escHtml(byId[m].cmd)}</code>`).join(', ')}</span>` : '<span>Extra flags are fine as long as they do not change the job.</span>'}
            ${warns.map((w) => `<span class="pt-warn">${escHtml(w)}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

/** Returns true when the click belonged to this partial. */
export function installClick(e, root) {
  const l = e.target.closest('[data-layer]');
  if (l) {
    layer = l.dataset.layer;
    root.querySelector('#ptIso').outerHTML = isolationHtml();
    root.querySelector(`[data-layer="${layer}"]`)?.focus();
    return true;
  }
  const g = e.target.closest('[data-goal]');
  const f = e.target.closest('[data-flag]');
  if (!g && !f) return false;
  if (g) goal = g.dataset.goal;
  if (f) on[f.dataset.flag] = !on[f.dataset.flag];
  root.querySelector('#ptBench').outerHTML = benchHtml();
  root.querySelector(g ? `[data-goal="${goal}"]` : `[data-flag="${f.dataset.flag}"]`)?.focus();
  return true;
}
