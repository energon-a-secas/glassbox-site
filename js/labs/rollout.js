// ── Partner: Rollout ─────────────────────────────────────────
// The second partner lab: running and measuring a Claude Code activation,
// from the Administration and Measurement and Delivery Methodology courses
// and the capstone. This file holds the admin and measurement half; the
// delivery half (qualify, pilot, curve, failure modes, the 30 days, the
// close, the capstone walk) is the partial rollout-delivery.js.
//
// State (the routed question, the scorecard values) is module-scoped so a
// tab switch keeps it. Rebuilt blocks carry stable ids and are swapped by
// outerHTML from one delegated root listener.

import {
  PR_ROLES, PR_PREFLIGHT, PR_SURFACES, PR_ASKS, PR_COMPLIANCE_USES, PR_COMPLIANCE_LIMITS,
  PR_OTEL_CODE, PR_OTEL_NOTES, PR_LABEL_ROUTES, PR_SCORE, PR_SCORE_RULES, PR_SUPERUSER, PR_ROI,
} from '../data/partner-rollout.js';
import { escHtml } from '../utils.js';
import { partnerNavHtml, pchip, pours, psourcesHtml } from './partner-common.js';
import { deliveryHtml, deliveryClick } from './rollout-delivery.js';

let ask = 0;
const score = Object.fromEntries(PR_SCORE.map((m) => [m.id, m.val]));

const RATING = {
  green: { glyph: '●', label: 'Green' },
  amber: { glyph: '◆', label: 'Amber' },
  red: { glyph: '▲', label: 'Red' },
};

function rate(m, v) {
  const up = m.dir === 'up';
  if (up ? v >= m.target : v <= m.target) return 'green';
  if (up ? v >= m.amber : v <= m.amber) return 'amber';
  return 'red';
}

function fmt(m, v) {
  if (m.id === 'cost') return `$${v.toFixed(2)}`;
  if (m.id === 'spu') return v.toFixed(1);
  return `${Math.round(v)}%`;
}

function headHtml() {
  return `
    ${partnerNavHtml('rollout')}
    <header class="lab__head">
      <div>
        <h2 class="lab__title">Rollout: run it, measure it, hand it over</h2>
        <p class="lab__lead">The first partner lab gets Claude Code installed on the right path. This one runs the 30 days after: the admin work that has to land before anyone installs, the five places to look when someone asks a question about usage, the scorecard a sponsor reads, and the delivery method that decides whether the client renews. From the Administration and Measurement and Delivery Methodology courses and the capstone ${pchip('course')}, checked against the docs.</p>
      </div>
    </header>`;
}

// ── Admin before Day 1 ───────────────────────────────────────
function adminHtml() {
  return `
    <div class="lab-sub" data-section="Admin before Day 1">
      <h3>Admin posture starts before the kickoff deck</h3>
      <p class="lab__lead">Four roles, and the split matters: the person who can see usage is not always the person who can change policy, and only one person can switch on the Compliance API.</p>
      <div class="pt-roles">${PR_ROLES.map((r) => `
        <div class="pt-role">
          <span class="pt-surface__access">${escHtml(r.one)}</span>
          <h4>${escHtml(r.label)} ${pchip(r.src)}</h4>
          <ul class="fde-list">${r.can.map((c) => `<li>${escHtml(c)}</li>`).join('')}</ul>
          ${r.cannot ? `<p class="fde-muted">Not: ${r.cannot.map(escHtml).join('; ')}</p>` : ''}
        </div>`).join('')}</div>
      <h4 class="pt-h4">The pre-flight, in order</h4>
      <ol class="pt-steps">${PR_PREFLIGHT.map((s, i) => `
        <li class="pt-step">
          <span class="pt-step__n">${i + 1}</span>
          <div><b>${escHtml(s.label)}</b> ${pchip(s.src)}
            <p>${escHtml(s.do)}</p>
            <p class="fde-muted">${escHtml(s.why)}</p></div>
        </li>`).join('')}</ol>
    </div>`;
}

// ── Five surfaces ────────────────────────────────────────────
function surfacesHtml() {
  const to = PR_ASKS[ask].to;
  return `
    <div class="lab-sub" id="prSurf" data-section="Five surfaces">
      <h3>Five surfaces, five questions</h3>
      <p class="lab__lead">Each observability surface answers one kind of question. The common mistake is to reach for the one you already know. Pick a question a client asks and see which surface holds the answer.</p>
      <div class="chip-row pt-asks" role="group" aria-label="A client asks">${PR_ASKS.map((a, i) => `
        <button type="button" class="chip${i === ask ? ' is-active' : ''}" data-ask="${i}" aria-pressed="${i === ask}">${escHtml(a.q)}</button>`).join('')}</div>
      <div class="pt-surf5">${PR_SURFACES.map((s) => `
        <div class="pt-surf${s.id === to ? ' is-hit' : ''}">
          ${s.id === to ? '<span class="pt-surf__hit">✓ Answers this</span>' : ''}
          <h4>${escHtml(s.label)} ${pchip(s.src)}</h4>
          <p class="pt-surf__q">${escHtml(s.q)}</p>
          <p>${escHtml(s.holds)}</p>
          <p class="fde-muted">${escHtml(s.who)}</p>
        </div>`).join('')}</div>
      <h4 class="pt-h4">What security does with the Compliance API ${pchip('compliance')}</h4>
      <div class="pt-uses">${PR_COMPLIANCE_USES.map((u) => `
        <div class="pt-use"><span class="pt-use__fits">${escHtml(u.fits)}</span><b>${escHtml(u.use)}</b><p>${escHtml(u.text)}</p></div>`).join('')}</div>
      <div class="fde-card"><h4>What it does not see</h4><ul class="fde-list">${PR_COMPLIANCE_LIMITS.map((l) => `<li>${escHtml(l)}</li>`).join('')}</ul></div>
    </div>`;
}

// ── Telemetry ────────────────────────────────────────────────
function telemetryHtml() {
  return `
    <div class="lab-sub" data-section="Telemetry">
      <h3>Telemetry ships in managed settings, labelled at the source</h3>
      <p class="lab__lead">OpenTelemetry is opt-in per machine, which is exactly why it belongs in managed settings: every machine gets it, and nobody can switch it off. The label that makes chargeback possible goes in the same block. ${pchip('monitoring')}</p>
      <div class="fde-cols">
        <pre class="pt-cmd">${escHtml(PR_OTEL_CODE)}</pre>
        <dl class="pt-dl">${PR_OTEL_NOTES.map((n) => `<div><dt>${escHtml(n.k)}</dt><dd>${escHtml(n.v)}</dd></div>`).join('')}</dl>
      </div>
      <h4 class="pt-h4">Two ways to split cost by team</h4>
      <div class="fde-cols">${PR_LABEL_ROUTES.map((r) => `
        <div class="fde-card"><h4>${escHtml(r.label)} ${pchip(r.src)}</h4><p>${escHtml(r.text)}</p></div>`).join('')}</div>
      <p class="fde-muted">Not chargeback: reading a dashboard at month-end, per-user numbers with no team on them, or a separate organisation per business unit.</p>
    </div>`;
}

// ── Scorecard ────────────────────────────────────────────────
function scoreOutHtml() {
  const ratings = PR_SCORE.map((m) => rate(m, score[m.id]));
  const overall = ratings.includes('red') ? 'red' : ratings.includes('amber') ? 'amber' : 'green';
  const tone = { green: 'go', amber: 'wait', red: 'stop' }[overall];
  const text = {
    green: 'Lead with it, then the metric that carries the expansion decision.',
    amber: 'Name the gaps, then bring the push plan for each Amber.',
    red: 'Every Red comes with a remediation plan, or the meeting ends on a number and no next step.',
  }[overall];
  return `
    <div class="fde-route fde-route--${tone}" id="prScoreOut" aria-live="polite">
      <span class="fde-muted">Overall</span>
      <span class="fde-route__label">${RATING[overall].glyph} ${RATING[overall].label}</span>
      <span>${text}</span>
    </div>`;
}

function scoreRowHtml(m) {
  const v = score[m.id];
  const r = rate(m, v);
  return `
    <span class="pt-score__val">${fmt(m, v)}</span>
    <span class="pt-rate pt-rate--${r}">${RATING[r].glyph} ${RATING[r].label}</span>`;
}

function scoreHtml() {
  return `
    <div class="lab-sub" data-section="Scorecard">
      <h3>The adoption scorecard: four numbers, three colours</h3>
      <p class="lab__lead">Green at or above target, Amber close to it, Red below the line. Drag the week-3 numbers and watch the rating. The starting values are a realistic mixed result: two Ambers and two Greens. ${pchip('course')} ${pours('Our reading: the course says “within 15% of target” but rates 48% against 60% Amber, so for the percentage metrics we read the band as 15 points')}</p>
      <div class="pt-score">${PR_SCORE.map((m) => `
        <div class="pt-score__row">
          <label for="sc-${m.id}"><b>${escHtml(m.label)}</b><span class="fde-muted">${escHtml(m.means)} Source: ${escHtml(m.where)}.</span></label>
          <input type="range" id="sc-${m.id}" data-score="${m.id}" min="${m.min}" max="${m.max}" step="${m.step}" value="${score[m.id]}">
          <span class="pt-score__out" id="sco-${m.id}">${scoreRowHtml(m)}</span>
        </div>`).join('')}</div>
      ${scoreOutHtml()}
      <ul class="fde-list fde-list--rules">${PR_SCORE_RULES.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul>
      <div class="fde-cols">
        <div class="fde-card"><h4>The super-user pattern ${pchip(PR_SUPERUSER.src)}</h4><p>${escHtml(PR_SUPERUSER.sign)}</p><p>${escHtml(PR_SUPERUSER.read)}</p><p><b>Move:</b> ${escHtml(PR_SUPERUSER.move)}</p></div>
        <div class="fde-card fde-card--accent"><h4>The ROI frame finance can check ${pchip(PR_ROI.src)}</h4><p>${escHtml(PR_ROI.frame)}</p></div>
      </div>
    </div>`;
}

export function mountRollout(root) {
  root.innerHTML = `
    <section class="lab lab-fde lab-partner">
      ${headHtml()}
      ${adminHtml()}
      ${surfacesHtml()}
      ${telemetryHtml()}
      ${scoreHtml()}
      ${deliveryHtml()}
      ${psourcesHtml(['course', 'settings', 'serverManaged', 'managed', 'monitoring', 'analytics', 'compliance', 'gateway', 'gatewayProto'], 'The course is partner-only; its scenarios are reworded here, and the capstone walk is a new client.')}
    </section>`;

  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ask]');
    if (a) {
      ask = Number(a.dataset.ask);
      root.querySelector('#prSurf').outerHTML = surfacesHtml();
      root.querySelector(`[data-ask="${ask}"]`)?.focus();
      return;
    }
    deliveryClick(e, root);
  });

  root.addEventListener('input', (e) => {
    const r = e.target.closest('[data-score]');
    if (r) {
      const m = PR_SCORE.find((x) => x.id === r.dataset.score);
      score[m.id] = Number(r.value);
      root.querySelector(`#sco-${m.id}`).innerHTML = scoreRowHtml(m);
      root.querySelector('#prScoreOut').outerHTML = scoreOutHtml();
    }
  });
}
