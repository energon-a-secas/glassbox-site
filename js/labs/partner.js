// ── Partner: Claude Code delivery ────────────────────────────
// The in-between lab: after the Foundations exam, before the FDE track.
// What a consultant needs to scope, install and deploy Claude Code for a
// client, from the first three courses of the Claude Partner Badge: Claude
// Code path, reworked into Glass Box scenarios and checked against the docs.
// Install / isolation / headless sections live in the partial
// partner-install.js so this file stays under the line cap.
//
// State (decision picks, picker answers, bench toggles) is module-scoped so
// a tab switch does not wipe it; every interactive block has a stable id
// and is swapped by outerHTML from one delegated root listener.

import {
  PT_SURFACES, PT_TRUTHS, PT_TIERS, PT_MODEL_CASE, PT_EFFORT_RULE,
  PT_DRIVERS, PT_PATHS, pickPath, PT_SIM, PARTNER_FIXES,
} from '../data/partner.js';
import { escHtml } from '../utils.js';
import { pchip, psourcesHtml, decisionHtml, decisionClick, picks, POINTS } from './partner-common.js';
import { installHtml, isolationHtml, benchHtml, installClick } from './partner-install.js';

const answers = { cloud: 'none', gov: 'yes', scope: 'org' };

function headHtml() {
  return `
    <nav class="fde-track" aria-label="Where this sits">
      <span class="fde-track__label">In between · Partner track</span>
      <ol>
        <li><a href="#overview"><b>1</b>Foundations exam</a></li>
        <li><a href="#partner" class="is-current" aria-current="page"><b>2</b>Partner: Claude Code</a></li>
        <li><a href="#tracks"><b>3</b>Tracks &amp; badges</a></li>
        <li><a href="#fde"><b>4</b>FDE track</a></li>
      </ol>
    </nav>
    <header class="lab__head">
      <div>
        <h2 class="lab__title">Partner: delivering Claude Code</h2>
        <p class="lab__lead">The Foundations exam asks how the pieces work. A client engagement asks different questions first: which cloud the traffic runs through, whether the firewall lets the installer out, what the security review will accept. This lab works through them as scenarios, from the partner course for the Claude Partner Badge: Claude Code ${pchip('course')}, with every fact that can go stale checked against the current docs. Where the course is out of date, the last section says so.</p>
      </div>
    </header>`;
}

// ── 1. Surfaces ──────────────────────────────────────────────
function surfacesHtml() {
  return `
    <div class="lab-sub" data-section="One agent, many surfaces">
      <h3>One agent, many surfaces</h3>
      <p class="lab__lead">CLI, IDE, SDK and the hosted apps run the same model family and the same loop. What changes is access: native to the machine, or scoped to what the session is given. That is the axis to scope a deployment on. ${pchip('course')}</p>
      <div class="pt-surfaces">${PT_SURFACES.map((s) => `
        <div class="pt-surface pt-surface--${s.access}">
          <span class="pt-surface__access">${s.access === 'native' ? 'Native access' : 'Scoped access'}</span>
          <h4>${escHtml(s.name)}</h4>
          <p>${escHtml(s.text)}</p>
        </div>`).join('')}</div>
      <p class="fde-muted">True or false?</p>
      <div class="pt-decs">${PT_TRUTHS.map(decisionHtml).join('')}</div>
    </div>`;
}

// ── 2. Model mix ─────────────────────────────────────────────
function modelHtml() {
  return `
    <div class="lab-sub" data-section="Model mix">
      <h3>Match the model to the work, not to the ceiling</h3>
      <p class="lab__lead">Three tiers, one default. The version numbers move every few months, so learn the roles. ${pchip('course')}</p>
      <div class="pt-tiers">${PT_TIERS.map((t, i) => `
        <div class="pt-tier" style="--tier:${i}"><span class="pt-tier__role">${escHtml(t.role)}</span><h4>${escHtml(t.tier)}</h4><p>${escHtml(t.text)}</p></div>`).join('')}</div>
      <div class="fde-card fde-card--accent"><p><b>Effort before tier.</b> ${escHtml(PT_EFFORT_RULE)}</p></div>
      ${decisionHtml(PT_MODEL_CASE)}
    </div>`;
}

// ── 3. Path picker ───────────────────────────────────────────
function pathHtml() {
  const id = pickPath(answers);
  const p = PT_PATHS[id];
  return `
    <div class="lab-sub" id="ptPath" data-section="Pick the path">
      <h3>The path decision: cloud posture, then controls, then scope</h3>
      <p class="lab__lead">Where the traffic runs decides who bills the client, how users sign in, where audit lands and which features exist at all. Reversing it after rollout re-runs procurement, security and finance, so it is settled in pre-kickoff. Answer the discovery questions. ${pchip('course')}</p>
      <div class="pt-picker">
        <div class="pt-picker__qs">${PT_DRIVERS.map((d, n) => `
          <fieldset class="pt-q">
            <legend><span class="pt-q__n">${n + 1}</span>${escHtml(d.q)}<small>${escHtml(d.hint)}</small></legend>
            <div class="chip-row">${d.options.map((o) => `
              <button type="button" class="chip${answers[d.id] === o.id ? ' is-active' : ''}" data-drv="${d.id}" data-val="${o.id}" aria-pressed="${answers[d.id] === o.id}">${escHtml(o.label)}</button>`).join('')}</div>
          </fieldset>`).join('')}</div>
        <div class="fde-route fde-route--${p.tone}" aria-live="polite">
          <span class="fde-muted">Recommended path</span>
          <span class="fde-route__label">${escHtml(p.label)}</span>
          <span>${escHtml(p.why)} ${pchip('featAvail')}</span>
          <b class="pt-sub">What the client gives up: put it in writing</b>
          <ul class="fde-list">${p.gives.map((g) => `<li>${escHtml(g)}</li>`).join('')}</ul>
          <b class="pt-sub">Lands on the Day -14 checklist</b>
          <ul class="fde-list">${p.pre.map((g) => `<li>${escHtml(g)}</li>`).join('')}</ul>
        </div>
      </div>
      <p class="fde-muted">A guide, not a contract: procurement route, existing licences and security sign-off weigh in too. Cloud routing satisfies a commitment, not a security requirement; the governance gap to Enterprise is real and worth naming.</p>
    </div>`;
}

// ── 4. Simulation ────────────────────────────────────────────
function simHtml() {
  const steps = PT_SIM.steps;
  const firstOpen = steps.findIndex((s) => picks[s.id] === undefined);
  const shown = firstOpen === -1 ? steps : steps.slice(0, firstOpen + 1);
  const score = steps.reduce((a, s) => a + (picks[s.id] === undefined ? 0 : POINTS[s.options[picks[s.id]].tone]), 0);
  const lost = steps.reduce((a, s) => a + (picks[s.id] === undefined ? 0 : 2 - POINTS[s.options[picks[s.id]].tone]), 0);
  const max = steps.length * 2;
  const done = firstOpen === -1;
  return `
    <div class="lab-sub" id="ptSim" data-section="In the room">
      <h3>In the room: ${escHtml(PT_SIM.client)}</h3>
      <p class="lab__lead">${escHtml(PT_SIM.brief)} Four calls; each one locks. You start with full credibility and every weak call costs some. ${pchip('course')}</p>
      <div class="pt-meter" role="meter" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${max - lost}" aria-label="Credibility">
        <span>Credibility</span>
        <span class="pt-meter__bar"><span style="width:${((max - lost) / max) * 100}%"></span></span>
        <b>${max - lost} / ${max}</b>
      </div>
      <div class="pt-decs">${shown.map(decisionHtml).join('')}</div>
      ${done ? `
        <div class="fde-route fde-route--${score === max ? 'go' : score >= max - 2 ? 'wait' : 'stop'}">
          <span class="fde-route__label">${score === max ? 'Delivery ready' : score >= max - 2 ? 'Close: one call to revisit' : 'Rerun it'}: ${score} / ${max}</span>
          <span>The sequence the method wants: anchor on commitments, recommend with a condition, hold the line on retention, and put the gaps in writing before signature.</span>
          <button type="button" class="chip" data-sim-reset>Run it again</button>
        </div>` : ''}
    </div>`;
}

// ── 5. Fixes ─────────────────────────────────────────────────
function fixesHtml() {
  return `
    <div class="lab-sub" data-section="Where the course is dated">
      <h3>Where the course is dated or wrong</h3>
      <p class="lab__lead">Checked against code.claude.com in December 2026. The docs move faster than a course does; when they disagree, the docs win. Re-check these before quoting any of them to a client.</p>
      <div class="pt-fixes" role="table">
        <div class="pt-fix pt-fix--head" role="row"><span role="columnheader">Topic</span><span role="columnheader">The course says</span><span role="columnheader">The docs say now</span></div>
        ${PARTNER_FIXES.map((f) => `
        <div class="pt-fix" role="row">
          <b role="cell">${escHtml(f.topic)}</b>
          <span role="cell" class="pt-fix__was">${escHtml(f.course)}</span>
          <span role="cell">${escHtml(f.now)} ${pchip(f.src)}</span>
        </div>`).join('')}
      </div>
    </div>`;
}

export function mountPartner(root) {
  root.innerHTML = `
    <section class="lab lab-fde lab-partner">
      ${headHtml()}
      ${surfacesHtml()}
      ${modelHtml()}
      ${pathHtml()}
      ${simHtml()}
      ${installHtml()}
      ${isolationHtml()}
      ${benchHtml()}
      ${fixesHtml()}
      ${psourcesHtml(['course', 'featAvail', 'memory', 'managed', 'cli', 'envVars'], 'The course is partner-only; its scenarios are reworded here and its clients renamed.')}
    </section>`;

  root.addEventListener('click', (e) => {
    const drv = e.target.closest('[data-drv]');
    if (drv) {
      answers[drv.dataset.drv] = drv.dataset.val;
      root.querySelector('#ptPath').outerHTML = pathHtml();
      root.querySelector(`[data-drv="${drv.dataset.drv}"][data-val="${drv.dataset.val}"]`)?.focus();
      return;
    }
    if (e.target.closest('[data-sim-reset]')) {
      PT_SIM.steps.forEach((s) => delete picks[s.id]);
      root.querySelector('#ptSim').outerHTML = simHtml();
      root.querySelector('#ptSim [data-opt="0"]')?.focus();
      return;
    }
    if (installClick(e, root)) return;
    const changed = decisionClick(e, root);
    if (changed && PT_SIM.steps.some((s) => s.id === changed)) {
      root.querySelector('#ptSim').outerHTML = simHtml();
      root.querySelector(`#dec-${changed} button`)?.focus();
    }
  });
}
