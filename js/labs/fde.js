// ── FDE track 1/4: Role and goals ────────────────────────────
// Beyond the exam: where the Foundations material gets used. This lab is
// the track's front door: the ladder from the exam to the FDE badges, the
// exam domains mapped onto the FDE method, the role as Anthropic posts it,
// the layered model an FDE works in, and the goals it is measured on.
// Provenance renders through fde-common.js: a numbered chip or "Our reading".

import {
  FDE_ROLE, FDE_LADDER, FDE_BRIDGE, FDE_LAYERS, FDE_GOALS, FDE_PHASES,
} from '../data/fde.js';
import { DOMAINS } from '../data/questions/index.js';
import { escHtml } from '../utils.js';
import { chip, ours, sourcedLi, fdeHead, sourcesHtml } from './fde-common.js';

const STEP_TITLE = Object.fromEntries(FDE_PHASES.flatMap((p) => p.steps.map((s) => [s.n, s.title])));
const DOMAIN = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));

function ladderHtml() {
  return `
    <div class="lab-sub" data-section="Beyond Foundations">
      <h3>From Foundations to the field</h3>
      <p class="lab__lead">The exam certifies that you know how the pieces work. Anthropic’s Frontier Academy trains the next step: using them inside a business, against a deadline, with someone else’s data and sign-off. ${chip('academy')}</p>
      <ol class="fde-ladder">
        ${FDE_LADDER.map((r, i) => `
          <li class="fde-ladder__rung" style="--rung:${i}">
            <span class="fde-ladder__n">${i + 1}</span>
            <div><b>${escHtml(r.label)}</b>
              <p>${escHtml(r.what)} ${r.ours ? ours('The Academy does not mention the exam; placing it on the first rung is our reading') : ''}${chip(r.src)}</p></div>
          </li>`).join('')}
      </ol>
    </div>`;
}

function bridgeHtml() {
  const maxPct = Math.max(...DOMAINS.map((d) => d.pct));
  return `
    <div class="lab-sub" data-section="What carries over">
      <h3>Every exam domain has a job in the field</h3>
      <p class="lab__lead">Each domain the exam weights, and the steps of the FDE method where it does the work. Step numbers are the method’s own ${chip('ideas')}; the mapping is ${ours()}</p>
      <div class="fde-bridge">
        ${FDE_BRIDGE.map((b) => {
          const d = DOMAIN[b.domain];
          return `
          <div class="fde-bridge__row">
            <div class="fde-bridge__domain">
              <span>${escHtml(d.label)}</span>
              <span class="fde-bridge__bar"><i style="width:${Math.round((d.pct / maxPct) * 100)}%"></i><em>${d.pct}%</em></span>
            </div>
            <span class="fde-bridge__arrow" aria-hidden="true">→</span>
            <div class="fde-bridge__use">
              <span class="fde-bridge__steps">${b.steps.map((n) => `<a href="#fde-method" title="${escHtml(STEP_TITLE[n])}">Step ${n}</a>`).join('')}</span>
              <p>${escHtml(b.use)}</p>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

function roleHtml() {
  const m = FDE_ROLE.measuredBy;
  return `
    <div class="lab-sub" data-section="The role">
      <h3>What an Anthropic FDE is hired to do</h3>
      <p class="lab__lead">FDEs sit in the Applied AI team and build inside the customer’s systems, not beside them. The postings read the same across variants (general, Custom Agents, Federal Civilian), so these lines hold for all of them.</p>
      <div class="fde-cols">
        <div class="fde-card"><h4>The mandate</h4><ul class="fde-list">${FDE_ROLE.mandate.map(sourcedLi).join('')}</ul></div>
        <div class="fde-card"><h4>What it asks for</h4><ul class="fde-list">${FDE_ROLE.requires.map(sourcedLi).join('')}</ul></div>
      </div>
      <div class="fde-card fde-card--accent">
        <h4>How the FDE organisation is measured</h4>
        <p>“${escHtml(m.quote)}” ${chip(m.src)}</p>
        <p class="fde-muted">${escHtml(m.note)}</p>
      </div>
    </div>`;
}

function layersHtml() {
  return `
    <div class="lab-sub" data-section="Where it sits">
      <h3>Where the FDE works: three layers, two directions</h3>
      <p class="lab__lead">FDEs don’t build from scratch. They assemble from a shared platform, keep what is specific to one customer in that customer’s layer, and promote whatever generalises upward. ${chip('talk')}</p>
      <figure class="fde-layers" aria-label="Three layers: Anthropic on top, the shared platform in the middle, the customer layer at the bottom">
        <div class="fde-layers__stack">
          ${[...FDE_LAYERS].reverse().map((l) => `
            <div class="fde-layer fde-layer--${l.id}">
              <span class="fde-layer__label">${escHtml(l.label)} ${chip(l.src)}</span>
              <ul>${l.items.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
            </div>`).join('')}
        </div>
        <div class="fde-layers__flows">
          <div class="fde-flow fde-flow--up"><b>↑ Promote</b><span>Patterns that generalise move from one customer into the platform, and from the platform back to Product and Engineering. ${chip('jdFde')}</span></div>
          <div class="fde-flow fde-flow--fde"><b>◆ FDE</b><span>Works across the bottom two layers: inside the customer’s systems, on the shared platform. ${chip('jdFde')}</span></div>
          <div class="fde-flow fde-flow--down"><b>↓ Assemble</b><span>Each engagement starts from the platform and the product rather than a blank repo. ${chip('talk')}</span></div>
        </div>
      </figure>
    </div>`;
}

function goalsHtml() {
  return `
    <div class="lab-sub" data-section="Goals">
      <h3>What the FDE is trying to move</h3>
      <p class="lab__lead">The FDE organisation is measured on the first four. The fifth is what makes the next engagement cheaper.</p>
      <div class="fde-goals">
        ${FDE_GOALS.map((g, i) => `
          <div class="fde-goal">
            <span class="fde-goal__n">${String(i + 1).padStart(2, '0')}</span>
            <b>${escHtml(g.k)}</b>
            <p>${escHtml(g.v)} ${chip(g.src)}</p>
          </div>`).join('')}
      </div>
      <div class="fde-card"><h4>The stance the method rests on</h4><ul class="fde-list">${FDE_ROLE.stance.map(sourcedLi).join('')}</ul></div>
    </div>`;
}

function scaleHtml() {
  return `
    <div class="lab-sub" data-section="Why now">
      <h3>Why this matters in 2026</h3>
      <ol class="fde-timeline">
        ${FDE_ROLE.scale.map((s) => `
          <li><span class="fde-timeline__when">${escHtml(s.when)}</span>
            <span>${escHtml(s.text)}${s.quote ? ` “${escHtml(s.quote)}”` : ''} ${chip(s.src)}</span></li>`).join('')}
      </ol>
    </div>`;
}

export function mountFde(root) {
  root.innerHTML = `
    <section class="lab lab-fde">
      ${fdeHead('fde', 'FDE track: the role and its goals', 'Beyond the exam. A <span data-tip="fde">forward deployed engineer</span> takes what Foundations teaches into a customer’s systems and has to prove it works there. Four labs: this one (who and why), then <a href="#fde-method">the engagement method</a>, <a href="#fde-evals">evals and the harness</a>, and <a href="#fde-expect">expectations and metrics</a>.')}
      ${ladderHtml()}
      ${bridgeHtml()}
      ${roleHtml()}
      ${layersHtml()}
      ${goalsHtml()}
      ${scaleHtml()}
      ${sourcesHtml(['jdFde', 'jdCustom', 'jdHead', 'ideas', 'academy', 'services', 'talk'])}
    </section>`;
}
