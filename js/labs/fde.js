// ── Lab: Field Guide (Anthropic's forward deployed engineers) ─
// Not exam material: the role the exam's skills are used in. Two
// interactive pieces (the fit check that routes a use case, and the
// pass@k / pass^k calculator); the rest is read, and every block shows
// its source chip, or the "Our reading" badge where the claim is ours.

import {
  FDE_SOURCES, FDE_ROLE, FDE_FIT, FDE_FIT_GROUPS, FDE_ROUTES, FDE_PHASES, FDE_ARD,
  FDE_GOLDEN, EVAL_TERMS, GRADERS, EVAL_RULES, SUCCESS_SMAR, SUCCESS_CRITERIA, MODEL_COMPARE,
} from '../data/fde.js';
import { escHtml } from '../utils.js';

// Fit answers survive a remount (tab switch), like the drill's state.
const fit = Object.fromEntries(FDE_FIT.map((f) => [f.id, true]));
let passP = 0.75;
let passK = 3;

const SRC_ORDER = Object.keys(FDE_SOURCES);
const srcN = (key) => SRC_ORDER.indexOf(key) + 1;

function chip(key) {
  const s = FDE_SOURCES[key];
  if (!s) return '';
  return `<a class="fde-src" href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer" title="${escHtml(s.label)}">[${srcN(key)}]</a>`;
}
const ours = (title = 'Our reading: assembled from the cited sources, not stated by them') =>
  `<span class="trap-beyond fde-ours" title="${escHtml(title)}">Our reading</span>`;

function quoteOrText(item) {
  const body = item.quote ? `“${escHtml(item.quote)}”` : escHtml(item.text);
  return `<li>${body} ${item.ours ? ours() : ''}${chip(item.src)}</li>`;
}

// ── The role ─────────────────────────────────────────────────
function roleHtml() {
  const m = FDE_ROLE.measuredBy;
  return `
    <div class="lab-sub" data-section="The role">
      <h3>What an Anthropic FDE is hired to do</h3>
      <p class="lab__lead">Forward deployed engineers sit in the Applied AI team and build inside the customer’s systems, not beside them. The postings are consistent across variants (general, Custom Agents, Federal Civilian), so the lines below hold for all of them.</p>
      <div class="fde-cols">
        <div class="fde-card"><h4>The mandate</h4><ul class="fde-list">${FDE_ROLE.mandate.map(quoteOrText).join('')}</ul></div>
        <div class="fde-card"><h4>What it asks for</h4><ul class="fde-list">${FDE_ROLE.requires.map(quoteOrText).join('')}</ul></div>
      </div>
      <div class="fde-card fde-card--accent">
        <h4>How the FDE organisation is measured</h4>
        <p>“${escHtml(m.quote)}” ${chip(m.src)}</p>
        <p class="fde-muted">${escHtml(m.note)}</p>
      </div>
      <div class="fde-card"><h4>The stance the method rests on</h4><ul class="fde-list">${FDE_ROLE.stance.map(quoteOrText).join('')}</ul></div>
      <ol class="fde-timeline">
        ${FDE_ROLE.scale.map((s) => `
          <li><span class="fde-timeline__when">${escHtml(s.when)}</span>
            <span>${escHtml(s.text)}${s.quote ? ` “${escHtml(s.quote)}”` : ''} ${chip(s.src)}</span></li>`).join('')}
      </ol>
    </div>`;
}

// ── Fit check ────────────────────────────────────────────────
function groupPass(g) { return FDE_FIT.filter((f) => f.group === g).every((f) => fit[f.id]); }

function routeFor() {
  const tech = groupPass('technical');
  const comm = groupPass('commercial');
  const ready = groupPass('ready');
  if (!tech) return 'redirect';
  if (!comm) return 'backlog';
  return ready ? 'build' : 'delay';
}

function fitHtml() {
  const route = FDE_ROUTES[routeFor()];
  const missing = FDE_FIT.filter((f) => !fit[f.id]);
  const groups = FDE_FIT_GROUPS.map((g) => `
    <fieldset class="fde-fit__group ${groupPass(g.id) ? 'is-pass' : 'is-fail'}">
      <legend>${escHtml(g.title)} <span>${escHtml(g.sub)}</span></legend>
      ${FDE_FIT.filter((f) => f.group === g.id).map((f) => `
        <button type="button" class="fde-check" data-fit="${f.id}" aria-pressed="${fit[f.id]}">
          <span class="fde-check__box" aria-hidden="true">${fit[f.id] ? '✓' : '✕'}</span>
          <span><b>${escHtml(f.label)}</b><span class="fde-check__ask">${escHtml(f.ask)}</span></span>
        </button>`).join('')}
    </fieldset>`).join('');
  return `
    <div class="lab-sub" id="fdeFit" data-section="Is it agent-shaped?">
      <h3>Is it agent-shaped, and is it ready?</h3>
      <p class="lab__lead">Step 1 of the method: every candidate use case passes two checkpoints and lands on one of four routes. Click a check to fail it and watch the route change. ${chip('ideas')}</p>
      <div class="fde-fit">${groups}</div>
      <div class="fde-route fde-route--${route.tone}" aria-live="polite">
        <span class="fde-route__label">Route: ${escHtml(route.label)}</span>
        <span>${escHtml(route.text)} ${route.ours ? ours('The source names this route but does not define when it applies; the condition is our reading') : ''}${chip(route.src)}</span>
        ${missing.length ? `<span class="fde-muted">Failing: ${missing.map((f) => escHtml(f.label)).join(', ')}</span>` : ''}
      </div>
    </div>`;
}

// ── The thirteen steps ───────────────────────────────────────
function phasesHtml() {
  return `
    <div class="lab-sub" data-section="Thirteen steps">
      <h3>Idea to production in five phases, thirteen steps</h3>
      <p class="lab__lead">Anthropic’s FDE team’s own method for one agent ${chip('ideas')}. Each step shows what it produces and, under ${ours()}, what an eval and observability tool has to provide at that point. That column is the brief for tooling built for FDEs.</p>
      <div class="fde-phases">
        ${FDE_PHASES.map((p) => `
          <section class="fde-phase">
            <h4 class="fde-phase__title">${escHtml(p.title)}</h4>
            ${p.steps.map((s) => `
              <div class="fde-step">
                <span class="fde-step__n">${String(s.n).padStart(2, '0')}</span>
                <div class="fde-step__body">
                  <b>${escHtml(s.title)}</b>
                  <p>${escHtml(s.does)}</p>
                  <dl class="store__meta">
                    <dt>Makes</dt><dd>${escHtml(s.makes)}</dd>
                    <dt>Tooling</dt><dd>${escHtml(s.tool)}</dd>
                  </dl>
                </div>
              </div>`).join('')}
          </section>`).join('')}
      </div>
      <div class="fde-cols">
        <div class="fde-card"><h4>The Agent Requirement Document</h4><p class="fde-muted">Started on day one of discovery. ${chip('ideas')}</p>
          <ul class="fde-list">${FDE_ARD.map((a) => `<li>${escHtml(a)}</li>`).join('')}</ul></div>
        <div class="fde-card"><h4>Golden dataset rules</h4><p class="fde-muted">Rules from the source ${chip('ideas')}; the reasons are ${ours()}</p>
          <ul class="fde-list">${FDE_GOLDEN.map((g) => `<li><b>${escHtml(g.rule)}</b> <span class="fde-muted">${escHtml(g.why)}</span></li>`).join('')}</ul></div>
      </div>
    </div>`;
}

// ── Evals ────────────────────────────────────────────────────
function evalsHtml() {
  return `
    <div class="lab-sub" data-section="Eval vocabulary">
      <h3>The eval vocabulary</h3>
      <p class="lab__lead">The terms Anthropic uses for agent evals ${chip('evals')}. Most confusion in a customer conversation comes from collapsing two of these: the transcript (what the agent said) and the outcome (what actually changed).</p>
      <dl class="fde-terms">${EVAL_TERMS.map((t) => `<div><dt>${escHtml(t.term)}</dt><dd>${escHtml(t.def)}</dd></div>`).join('')}</dl>
      <div class="fde-graders">
        ${GRADERS.map((g) => `
          <div class="fde-card">
            <h4>${escHtml(g.kind)} graders</h4>
            <p class="fde-muted">${escHtml(g.examples)}</p>
            <p><span class="store__tag">Good</span>${escHtml(g.good)}</p>
            <p><span class="store__tag">Costs</span>${escHtml(g.bad)}</p>
          </div>`).join('')}
      </div>
      <ul class="fde-list fde-list--rules">${EVAL_RULES.map(quoteOrText).join('')}</ul>
    </div>`;
}

const pct = (x) => `${(x * 100).toFixed(1)}%`;

function passOutHtml() {
  const at = 1 - (1 - passP) ** passK;
  const all = passP ** passK;
  return `
    <div><span>pass@${passK}</span><b>${pct(at)}</b><i style="width:${(at * 100).toFixed(1)}%"></i></div>
    <div class="is-strict"><span>pass^${passK}</span><b>${pct(all)}</b><i style="width:${(all * 100).toFixed(1)}%"></i></div>`;
}

function passHtml() {
  return `
    <div class="lab-sub" id="fdePass" data-section="pass@k vs pass^k">
      <h3>pass@k vs pass^k: one number, two promises</h3>
      <p class="lab__lead">pass@k is the chance at least one of k trials succeeds: right when one good answer is enough. pass^k is the chance all k succeed: right when every customer gets the agent\u2019s answer. ${chip('evals')}</p>
      <div class="fde-pass">
        <label>Per-trial success rate <b data-pass-show="p">${pct(passP)}</b>
          <input type="range" min="0.05" max="0.99" step="0.01" value="${passP}" data-pass="p"></label>
        <label>Trials k <b data-pass-show="k">${passK}</b>
          <input type="range" min="1" max="10" step="1" value="${passK}" data-pass="k"></label>
        <div class="fde-pass__out" aria-live="polite">${passOutHtml()}</div>
        <p class="fde-muted">The source\u2019s own example: 75% per trial over three trials is about 42% pass^3. At k = 1 the two are identical; by k = 10 they have nothing to do with each other.</p>
      </div>
    </div>`;
}

function criteriaHtml() {
  return `
    <div class="lab-sub" data-section="Success criteria">
      <h3>Setting expectations: success criteria first</h3>
      <p class="lab__lead">Before any eval, the criteria it measures. Good criteria are specific, measurable, achievable and relevant, and most use cases need several at once. ${chip('success')}</p>
      <div class="fde-cols">
        <dl class="fde-terms fde-terms--tight">${SUCCESS_SMAR.map((s) => `<div><dt>${escHtml(s.k)}</dt><dd>${escHtml(s.v)}</dd></div>`).join('')}</dl>
        <table class="fde-table"><thead><tr><th>Criterion</th><th>One way to measure it</th></tr></thead>
          <tbody>${SUCCESS_CRITERIA.map((c) => `<tr><td>${escHtml(c.k)}</td><td>${escHtml(c.how)}</td></tr>`).join('')}</tbody></table>
      </div>
    </div>`;
}

function compareHtml() {
  return `
    <div class="lab-sub" data-section="Compare two models">
      <h3>Comparing two models, or the same model after an upgrade</h3>
      <p class="lab__lead">Anthropic’s Applied AI team runs a whole session on this question, opening with “Most teams shipping AI agents can’t tell whether a new model actually improves their product.” ${chip('webinar')} The procedure below is ${ours()}: each step is sourced, the order is ours.</p>
      <ol class="fde-list fde-list--num">${MODEL_COMPARE.map(quoteOrText).join('')}</ol>
    </div>`;
}

function sourcesHtml() {
  return `
    <div class="lab-sub" data-section="Sources">
      <h3>Sources</h3>
      <p class="lab__lead">Researched December 2026. Anthropic’s own pages unless marked secondary. Postings marked closed or removed were read from archived copies.</p>
      <ol class="fde-sources">${SRC_ORDER.map((k) => {
        const s = FDE_SOURCES[k];
        return `<li><a href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escHtml(s.label)}</a> <span class="fde-muted">${escHtml(s.date)}${s.kind === 'secondary' ? ' · secondary' : ''}</span></li>`;
      }).join('')}</ol>
    </div>`;
}

export function mountFde(root) {
  root.innerHTML = `
    <section class="lab lab-fde">
      <header class="lab__head">
        <div>
          <h2 class="lab__title">Field Guide: how Anthropic’s forward deployed engineers work</h2>
          <p class="lab__lead">Beyond the exam. The <span data-tip="fde">FDE</span> role is where the exam’s skills get used: inside a customer’s systems, with a <span data-tip="golden_dataset">golden dataset</span>, a <span data-tip="shadow_mode">shadow run</span> and a sign-off to earn. Bracketed numbers link the source; ${ours()} marks what is ours.</p>
        </div>
      </header>
      ${roleHtml()}
      ${fitHtml()}
      ${phasesHtml()}
      ${evalsHtml()}
      ${passHtml()}
      ${criteriaHtml()}
      ${compareHtml()}
      ${sourcesHtml()}
    </section>`;

  // Listeners go on the lab's own <section>, not on root: #labMount outlives
  // every mount, so a listener added there stacks once per visit and a
  // second visit would toggle each check twice. The fit check rebuilds by
  // outerHTML under its stable id, so the click is delegated.
  const lab = root.querySelector('.lab-fde');
  lab.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fit]');
    if (!b) return;
    fit[b.dataset.fit] = !fit[b.dataset.fit];
    lab.querySelector('#fdeFit').outerHTML = fitHtml();
    lab.querySelector(`[data-fit="${b.dataset.fit}"]`)?.focus();
  });
  // The sliders are patched in place, never rebuilt: replacing a range
  // input mid-drag drops the pointer capture.
  lab.addEventListener('input', (e) => {
    const r = e.target.closest('[data-pass]');
    if (!r) return;
    if (r.dataset.pass === 'p') passP = Number(r.value); else passK = Number(r.value);
    lab.querySelector('[data-pass-show="p"]').textContent = pct(passP);
    lab.querySelector('[data-pass-show="k"]').textContent = String(passK);
    lab.querySelector('.fde-pass__out').innerHTML = passOutHtml();
  });
}
