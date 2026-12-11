// ── FDE track 2/4: The engagement method ─────────────────────
// The FDE team's five phases and thirteen steps as a clickable track (the
// three decision gates drawn on it), the Step 1 fit check that routes a use
// case, and the documents the method produces: ARD, acceptance criteria,
// golden-set rules. Step and fit state live at module scope so they survive
// a tab switch. The closing section lists the agent skills each step maps to,
// and how an agent pulls them.

import {
  FDE_FIT, FDE_FIT_GROUPS, FDE_ROUTES, FDE_PHASES, FDE_GATES, FDE_ARD, FDE_ACCEPTANCE, FDE_GOLDEN,
  FDE_SKILL_PULL,
} from '../data/fde.js';
import { AGENT_SKILLS, SKILLS_REPO, SKILLS_COMMIT } from '../data/agent-skills.js';
import { escHtml } from '../utils.js';
import { chip, ours, fdeHead, sourcesHtml } from './fde-common.js';

const STEPS = FDE_PHASES.flatMap((p) => p.steps.map((s) => ({ ...s, phase: p.title })));
const GATE_AT = Object.fromEntries(FDE_GATES.map((g) => [g.at, g]));
const SKILL = Object.fromEntries(AGENT_SKILLS.map((k) => [k.name, k]));
const skillLink = (name) => (SKILL[name]
  ? `<a class="chip fde-skill" href="${escHtml(SKILL[name].url)}" target="_blank" rel="noopener" title="${escHtml(SKILL[name].description)}">${escHtml(name.replace(/^cerebrotrust-/, ''))}</a>`
  : '');
const fit = Object.fromEntries(FDE_FIT.map((f) => [f.id, true]));
let step = 1;

// ── The track ────────────────────────────────────────────────
function trackHtml() {
  const s = STEPS.find((x) => x.n === step);
  const gate = GATE_AT[s.n];
  return `
    <div class="lab-sub" id="fdeMethod" data-section="Thirteen steps">
      <h3>Idea to production: five phases, thirteen steps, three gates</h3>
      <p class="lab__lead">The FDE team’s own method for one agent ${chip('ideas')}. Click a step. The diamonds are the three points where a decision is written down; everything between them is work toward the next one.</p>
      <div class="fde-mtrack" role="list">
        ${FDE_PHASES.map((p) => `
          <div class="fde-mtrack__phase" style="flex:${p.steps.length}" role="listitem">
            <span class="fde-mtrack__name">${escHtml(p.title)}</span>
            <div class="fde-mtrack__dots">
              ${p.steps.map((x) => `
                <button type="button" class="fde-dot${GATE_AT[x.n] ? ' is-gate' : ''}${x.n === step ? ' is-on' : ''}${x.n < step ? ' is-past' : ''}"
                  data-step="${x.n}" aria-pressed="${x.n === step}" title="${escHtml(`${x.n}. ${x.title}`)}"><span>${x.n}</span></button>`).join('')}
            </div>
          </div>`).join('')}
      </div>
      <div class="fde-mstep" aria-live="polite">
        <div class="fde-mstep__head">
          <span class="fde-mstep__n">${String(s.n).padStart(2, '0')}</span>
          <div><span class="fde-muted">${escHtml(s.phase)}</span><h4>${escHtml(s.title)}</h4></div>
          <span class="fde-mstep__nav">
            <button type="button" class="chip" data-step-go="-1" ${s.n === 1 ? 'disabled' : ''}>← Prev</button>
            <button type="button" class="chip" data-step-go="1" ${s.n === STEPS.length ? 'disabled' : ''}>Next →</button>
          </span>
        </div>
        ${gate ? `<div class="fde-gate"><b>◆ Gate: ${escHtml(gate.label)}</b> ${escHtml(gate.text)} ${chip('ideas')}</div>` : ''}
        <p>${escHtml(s.does)} ${chip('ideas')}</p>
        <dl class="fde-mstep__meta">
          <div><dt>Produces</dt><dd>${escHtml(s.makes)}</dd></div>
          <div class="is-ours"><dt>What the tooling must do ${ours('The source names no tooling; this column is our brief for eval and observability tools built for FDEs')}</dt><dd>${escHtml(s.tool)}</dd></div>
          ${(s.skills || []).some((n) => SKILL[n]) ? `<div class="is-ours"><dt>Agent skill</dt><dd>${s.skills.map(skillLink).join(' ')}</dd></div>` : ''}
        </dl>
      </div>
    </div>`;
}

// ── Fit check ────────────────────────────────────────────────
const groupPass = (g) => FDE_FIT.filter((f) => f.group === g).every((f) => fit[f.id]);
function routeFor() {
  if (!groupPass('technical')) return 'redirect';
  if (!groupPass('commercial')) return 'backlog';
  return groupPass('ready') ? 'build' : 'delay';
}

function fitHtml() {
  const routeId = routeFor();
  const route = FDE_ROUTES[routeId];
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
  // The routing as a decision path: each gate lights pass/fail in order.
  const path = [['technical', 'Agent-shaped?', 'redirect'], ['commercial', 'Worth building?', 'backlog'], ['ready', 'Ready?', 'delay']];
  let stopped = false;
  const flow = path.map(([g, q, out]) => {
    const state = stopped ? 'is-skip' : groupPass(g) ? 'is-pass' : 'is-fail';
    if (!stopped && !groupPass(g)) stopped = true;
    return `<span class="fde-flowq ${state}">${escHtml(q)}<small>${state === 'is-fail' ? `no → ${escHtml(FDE_ROUTES[out].label)}` : state === 'is-pass' ? 'yes' : ''}</small></span>`;
  }).join('<span class="fde-flowq__sep" aria-hidden="true">→</span>');
  return `
    <div class="lab-sub" id="fdeFit" data-section="Is it agent-shaped?">
      <h3>Step 1 up close: is it agent-shaped, and is it ready?</h3>
      <p class="lab__lead">Every candidate passes two checkpoints and lands on one of four routes. Click a check to fail it and watch the path change. ${chip('ideas')}</p>
      <div class="fde-flowqs">${flow}<span class="fde-flowq__sep" aria-hidden="true">→</span><span class="fde-flowq fde-flowq--end fde-route--${route.tone}">${escHtml(route.label)}</span></div>
      <div class="fde-fit">${groups}</div>
      <div class="fde-route fde-route--${route.tone}" aria-live="polite">
        <span class="fde-route__label">Route: ${escHtml(route.label)}</span>
        <span>${escHtml(route.text)} ${route.ours ? ours('The source names this route but does not define when it applies; the condition is our reading') : ''}${chip(route.src)}</span>
        ${missing.length ? `<span class="fde-muted">Failing: ${missing.map((f) => escHtml(f.label)).join(', ')}</span>` : ''}
      </div>
    </div>`;
}

function docsHtml() {
  return `
    <div class="lab-sub" data-section="What gets written down">
      <h3>What gets written down, and when</h3>
      <p class="lab__lead">Three documents carry the engagement. The ARD starts on day one; the acceptance criteria are signed before the build; the golden set is locked before hillclimbing. ${chip('ideas')}</p>
      <div class="fde-docs">
        <div class="fde-doc"><span class="fde-doc__when">Step 2 · day one</span><h4>Agent Requirement Document</h4>
          <ol class="fde-list fde-list--num">${FDE_ARD.map((a) => `<li>${escHtml(a)}</li>`).join('')}</ol></div>
        <div class="fde-doc fde-doc--sign"><span class="fde-doc__when">Step 5 · signed before the build</span><h4>Acceptance criteria</h4>
          <dl class="fde-terms fde-terms--tight">${FDE_ACCEPTANCE.map((a) => `<div><dt>${escHtml(a.k)}</dt><dd>${escHtml(a.v)}</dd></div>`).join('')}</dl></div>
        <div class="fde-doc"><span class="fde-doc__when">Step 7 · versioned and locked</span><h4>Golden dataset</h4>
          <p class="fde-muted">Rules from the source; the reason beside each is ${ours()}</p>
          <ul class="fde-list">${FDE_GOLDEN.map((g) => `<li><b>${escHtml(g.rule)}</b> <span class="fde-muted">${escHtml(g.why)}</span></li>`).join('')}</ul></div>
      </div>
    </div>`;
}

function skillsHtml() {
  const stepsFor = (name) => STEPS.filter((s) => (s.skills || []).includes(name)).map((s) => s.n);
  return `
    <div class="lab-sub" data-section="For agents">
      <h3>For agents: the method as skills they can pull</h3>
      <p class="lab__lead">Each step’s tooling line is a <a href="${escHtml(SKILLS_REPO)}" target="_blank" rel="noopener">Cerebrotrust</a> skill: a <code>SKILL.md</code> an agent reads before doing that step’s work. Which skill serves which step is ${ours()}</p>
      <dl class="fde-terms">${FDE_SKILL_PULL.map((p) => `<div><dt>${escHtml(p.k)}</dt><dd>${escHtml(p.how)}<br><code>${escHtml(p.code)}</code></dd></div>`).join('')}</dl>
      <ul class="fde-list">${[...AGENT_SKILLS].sort((a, b) => (stepsFor(a.name)[0] || 0) - (stepsFor(b.name)[0] || 0)).map((k) => {
        const n = stepsFor(k.name);
        return `<li>${skillLink(k.name)} <span class="fde-muted">${n.length ? `Step${n.length > 1 ? 's' : ''} ${n.join(', ')}. ` : 'Every step. '}${escHtml(k.description)}</span></li>`;
      }).join('')}</ul>
      <p class="fde-muted">Published from Cerebrotrust${SKILLS_COMMIT ? ` at ${escHtml(SKILLS_COMMIT)}` : ''}.</p>
    </div>`;
}

export function mountFdeMethod(root) {
  root.innerHTML = `
    <section class="lab lab-fde">
      ${fdeHead('fde-method', 'FDE track: the engagement method', 'How one use case becomes a production agent, in the order Anthropic’s FDE team runs it: scoped, built, scored against a <span data-tip="golden_dataset">golden dataset</span>, proven in a <span data-tip="shadow_mode">shadow run</span>, then signed off. The build is rarely the long part: system access, expert time, scope and sign-off are. The method front-loads every one of those.')}
      ${trackHtml()}
      ${fitHtml()}
      ${docsHtml()}
      ${skillsHtml()}
      ${sourcesHtml(['ideas'])}
    </section>`;

  root.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-step], [data-step-go]');
    if (dot) {
      step = dot.dataset.step ? Number(dot.dataset.step) : Math.min(STEPS.length, Math.max(1, step + Number(dot.dataset.stepGo)));
      root.querySelector('#fdeMethod').outerHTML = trackHtml();
      root.querySelector(`[data-step="${step}"]`)?.focus();
      return;
    }
    const b = e.target.closest('[data-fit]');
    if (!b) return;
    fit[b.dataset.fit] = !fit[b.dataset.fit];
    root.querySelector('#fdeFit').outerHTML = fitHtml();
    root.querySelector(`[data-fit="${b.dataset.fit}"]`)?.focus();
  });
}
