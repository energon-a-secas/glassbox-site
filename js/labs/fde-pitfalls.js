// ── FDE track: evaluating the evals (a partial, not a lab) ───
// Six ways an eval misleads, each paired with the unit-testing failure it
// resembles (the pairing is ours), how you would see it and the fix. A
// symptom picker routes what you are seeing to the likely pitfall and
// lights its row; then where the unit-test analogy stops holding.
// pitfallClick(e, root) returns whether it consumed the event; the chosen
// symptom lives at module scope so it survives the #fdePit rebuild.

import { ANALOGY, PITFALLS, SYMPTOMS, ANALOGY_LIMITS } from '../data/fde-pitfalls.js';
import { escHtml } from '../utils.js';
import { chip, ours } from './fde-common.js';

let symId = 0;

function routeHtml() {
  const s = SYMPTOMS[symId];
  const p = PITFALLS.find((x) => x.id === s.p);
  return `
    <div class="fde-pit__route" aria-live="polite">
      <span class="store__tag">Most likely</span>
      <button type="button" class="fde-pit__jump" data-pit-jump="${p.id}">${escHtml(p.name)}</button>
      <p>${escHtml(s.why)}</p>
    </div>`;
}

function pitHtml() {
  const on = SYMPTOMS[symId].p;
  return `
    <div id="fdePit">
      <div class="fde-pit__ask">
        <h4 class="fde-run__h">Start from what you are seeing ${ours('Our routing: a first place to look, not a diagnosis')}</h4>
        <div class="chip-row fde-pit__chips" role="group" aria-label="Symptom">
          ${SYMPTOMS.map((s, i) => `<button type="button" class="chip${i === symId ? ' is-active' : ''}" data-pit-sym="${i}" aria-pressed="${i === symId}">${escHtml(s.s)}</button>`).join('')}
        </div>
        ${routeHtml()}
      </div>
      <div class="fde-pit__head" aria-hidden="true"><span>In an eval</span><span>In a unit-test suite ${ours('Our analogy, not the sources’')}</span></div>
      <ol class="fde-pit__list">
        ${PITFALLS.map((p, i) => `
          <li class="fde-pit${p.id === on ? ' is-on' : ''}" id="fdePit-${p.id}">
            <div class="fde-pit__eval">
              <h4><span class="fde-pit__n">${i + 1}</span>${escHtml(p.name)}</h4>
              <p>${escHtml(p.what)} ${chip(p.src)}</p>
            </div>
            <div class="fde-pit__twin">
              <span class="fde-pit__twinlabel">Its twin</span>
              <b>${escHtml(p.twin)}</b>
              <p>${escHtml(p.twinWhy)}</p>
            </div>
            <div class="fde-pit__see"><span class="store__tag">How you’d see it</span>
              <ul class="fde-list">${p.see.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul></div>
            <p class="fde-pit__fix"><span class="store__tag">Fix</span>${escHtml(p.fix)}</p>
          </li>`).join('')}
      </ol>
    </div>`;
}

export function pitfallsHtml() {
  return `
    <div class="lab-sub" data-section="Evaluating the evals">
      <h3>Evaluating the evals: when the number lies</h3>
      <p class="lab__lead">Anthropic’s advice is to own and iterate on evals as routinely as you maintain unit tests ${chip(ANALOGY.src)}. The comparison goes further than upkeep: each way an eval misleads has a twin in a test suite you have probably already debugged, and the twin is the quicker way to recognise it. Before you act on a score, check it against these six.</p>
      ${pitHtml()}
      <div class="fde-card fde-pit__limits">
        <h4>Where the analogy stops holding ${ours()}</h4>
        <dl>${ANALOGY_LIMITS.map((x) => `<div><dt>${escHtml(x.k)}</dt><dd>${escHtml(x.v)} ${chip(x.src)}</dd></div>`).join('')}</dl>
      </div>
    </div>`;
}

/** Delegated click handler for the symptom picker. Returns true if it consumed the event. */
export function pitfallClick(e, root) {
  const j = e.target.closest('[data-pit-jump]');
  if (j && root.contains(j)) {
    root.querySelector(`#fdePit-${j.dataset.pitJump}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
  }
  const b = e.target.closest('[data-pit-sym]');
  if (!b || !root.contains(b)) return false;
  symId = Number(b.dataset.pitSym);
  root.querySelector('#fdePit').outerHTML = pitHtml();
  root.querySelector(`[data-pit-sym="${symId}"]`)?.focus({ preventScroll: true });
  return true;
}
