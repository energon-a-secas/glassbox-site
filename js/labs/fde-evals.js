// ── FDE track 3/4: Evals and the harness ─────────────────────
// The anatomy of one eval run (clickable, each node resolving to its
// glossary entry), the three grader kinds, capability vs regression as a
// lifecycle, the hillclimbing loop, and pass@k vs pass^k as a live curve.
// Sliders are patched in place, never rebuilt: replacing a range input
// mid-drag drops the pointer capture.

import {
  EVAL_TERMS, GRADERS, EVAL_RULES, EVAL_ANATOMY, HILLCLIMB, HILLCLIMB_NOTE, EVAL_KINDS, EVAL_GRADUATE,
} from '../data/fde-evals.js';
import { escHtml } from '../utils.js';
import { chip, sourcedLi, fdeHead, sourcesHtml } from './fde-common.js';

const TERM = Object.fromEntries(EVAL_TERMS.map((t) => [t.term, t.def]));
let node = 'transcript';
let passP = 0.75;
let passK = 3;

// ── Anatomy ──────────────────────────────────────────────────
function anatomyHtml() {
  const n = EVAL_ANATOMY.find((x) => x.id === node);
  const box = (x) => `
    <button type="button" class="fde-anat__node${x.id === node ? ' is-on' : ''}" data-node="${x.id}" aria-pressed="${x.id === node}">
      <b>${escHtml(x.term)}</b><span>${escHtml(x.shows)}</span></button>`;
  const by = Object.fromEntries(EVAL_ANATOMY.map((x) => [x.id, x]));
  const arrow = '<span class="fde-anat__arrow" aria-hidden="true">→</span>';
  return `
    <div class="lab-sub" id="fdeAnat" data-section="Anatomy of an eval">
      <h3>Anatomy of one eval run</h3>
      <p class="lab__lead">The words Anthropic uses for agent evals, in the order a run passes through them ${chip('evals')}. The fork in the middle is the point: a grader can read what the agent <em>said</em> (transcript) or what actually <em>changed</em> (outcome), and an agent that claims a booking it never made only fails the second. Click a box.</p>
      <div class="fde-anat">
        ${box(by.task)}${arrow}${box(by.trial)}${arrow}${box(by.agent)}${arrow}
        <div class="fde-anat__fork">${box(by.transcript)}${box(by.outcome)}</div>${arrow}
        ${box(by.grader)}${arrow}${box(by.suite)}
      </div>
      <div class="fde-anat__def" aria-live="polite"><b>${escHtml(n.term)}</b> ${escHtml(TERM[n.term] || '')} ${chip('evals')}</div>
      <p class="fde-muted">Two harnesses, easy to confuse: the <b>evaluation harness</b> runs the tasks, records and grades them; the <b>agent harness</b> (model, prompt, tools) is the thing under test. A score belongs to the pair, never to the model alone. ${chip('evals')}</p>
    </div>`;
}

function gradersHtml() {
  return `
    <div class="lab-sub" data-section="Graders">
      <h3>Three kinds of grader, one rule for choosing</h3>
      <p class="lab__lead">Pick the fastest, most reliable, most scalable method that can judge the thing ${chip('success')}. In practice: code wherever an answer can be matched, a model on an expert-written rubric for judgment calls, and humans to calibrate the model ${chip('ideas')}.</p>
      <div class="fde-graders">
        ${GRADERS.map((g, i) => `
          <div class="fde-card fde-grader fde-grader--${i}">
            <h4>${escHtml(g.kind)} graders</h4>
            <p class="fde-muted">${escHtml(g.examples)}</p>
            <p><span class="store__tag">Good</span>${escHtml(g.good)}</p>
            <p><span class="store__tag">Costs</span>${escHtml(g.bad)}</p>
          </div>`).join('')}
      </div>
      <p class="fde-muted">Read across: speed and repeatability fall left to right, nuance rises. That is why the three get combined rather than chosen between. ${chip('evals')}</p>
    </div>`;
}

function kindsHtml() {
  const [cap, reg] = EVAL_KINDS;
  return `
    <div class="lab-sub" data-section="Capability vs regression">
      <h3>Capability evals climb; regression evals guard</h3>
      <div class="fde-kinds">
        <div class="fde-kind fde-kind--cap"><b>${escHtml(cap.k)}</b><span class="fde-kind__target">${escHtml(cap.target)}</span><p>${escHtml(cap.v)}</p>
          <div class="fde-kind__bars" aria-hidden="true"><i style="height:22%"></i><i style="height:38%"></i><i style="height:55%"></i><i style="height:71%"></i><i style="height:88%"></i><i style="height:97%"></i></div></div>
        <div class="fde-kind__grad" aria-hidden="true">graduates →</div>
        <div class="fde-kind fde-kind--reg"><b>${escHtml(reg.k)}</b><span class="fde-kind__target">${escHtml(reg.target)}</span><p>${escHtml(reg.v)}</p>
          <div class="fde-kind__bars" aria-hidden="true"><i style="height:98%"></i><i style="height:99%"></i><i style="height:97%"></i><i style="height:99%"></i><i style="height:84%" class="is-drop"></i><i style="height:99%"></i></div></div>
      </div>
      <p class="fde-muted">${escHtml(EVAL_GRADUATE)} ${chip('evals')} The bars are illustrative shapes, not data; the dip on the right is what a regression suite exists to catch.</p>
    </div>`;
}

function hillclimbHtml() {
  // Four nodes on a circle, drawn as SVG so the arrows can curve.
  const R = 92; const C = 130;
  const pos = HILLCLIMB.map((_, i) => {
    const a = (-90 + i * 90) * (Math.PI / 180);
    return [C + R * Math.cos(a), C + R * Math.sin(a)];
  });
  const arcs = pos.map(([x1, y1], i) => {
    const [x2, y2] = pos[(i + 1) % pos.length];
    return `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${R},${R} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)}" class="fde-loop__arc" marker-end="url(#fdeArrow)"/>`;
  }).join('');
  return `
    <div class="lab-sub" data-section="Hillclimbing">
      <h3>Step 8: the hillclimbing loop</h3>
      <p class="lab__lead">How the FDE team gets from a prototype to an agent that meets the criteria. Clustering before patching is the move that matters: it tunes the agent to the workflow rather than to whichever case failed last. ${chip('ideas')}</p>
      <div class="fde-loop">
        <svg viewBox="0 0 260 260" class="fde-loop__svg" role="img" aria-label="A loop: run, read, cluster, patch, then run again">
          <defs><marker id="fdeArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fde-loop__head"/></marker></defs>
          ${arcs}
          ${pos.map(([x, y], i) => `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30" class="fde-loop__node"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" class="fde-loop__txt">${escHtml(HILLCLIMB[i].k)}</text></g>`).join('')}
          <text x="${C}" y="${C - 4}" text-anchor="middle" class="fde-loop__mid">until the</text>
          <text x="${C}" y="${C + 12}" text-anchor="middle" class="fde-loop__mid">criteria pass</text>
        </svg>
        <ol class="fde-loop__steps">${HILLCLIMB.map((h) => `<li><b>${escHtml(h.k)}</b> ${escHtml(h.v)}</li>`).join('')}</ol>
      </div>
      <p class="fde-muted">${escHtml(HILLCLIMB_NOTE.text)} ${chip(HILLCLIMB_NOTE.src)}</p>
    </div>`;
}

// ── pass@k vs pass^k ─────────────────────────────────────────
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const atK = (p, k) => 1 - (1 - p) ** k;
const allK = (p, k) => p ** k;

function curveSvg() {
  const W = 520; const H = 236; const L = 40; const B = 40; const T = 12; const Rp = 70;
  const x = (k) => L + ((k - 1) / 9) * (W - L - Rp);
  const y = (v) => T + (1 - v) * (H - T - B);
  const ks = Array.from({ length: 10 }, (_, i) => i + 1);
  const line = (f) => ks.map((k, i) => `${i ? 'L' : 'M'}${x(k).toFixed(1)},${y(f(passP, k)).toFixed(1)}`).join(' ');
  const grid = [0, 0.5, 1].map((v) => `<line x1="${L}" x2="${W - Rp}" y1="${y(v)}" y2="${y(v)}" class="fde-curve__grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="fde-curve__tick">${v * 100}%</text>`).join('');
  const xt = ks.map((k) => `<text x="${x(k)}" y="${H - B + 16}" text-anchor="middle" class="fde-curve__tick">${k}</text>`).join('');
  const dots = (f, cls, name) => ks.map((k) => `<circle cx="${x(k).toFixed(1)}" cy="${y(f(passP, k)).toFixed(1)}" r="${k === passK ? 5 : 3}" class="${cls}${k === passK ? ' is-k' : ''}"><title>${name} at k=${k}: ${pct(f(passP, k))}</title></circle>`).join('');
  return `
    <svg viewBox="0 0 ${W} ${H}" class="fde-curve" role="img" aria-label="pass@k rises and pass^k falls as k grows, at ${pct(passP)} per trial">
      ${grid}${xt}
      <line x1="${x(passK)}" x2="${x(passK)}" y1="${T}" y2="${H - B}" class="fde-curve__k"/>
      <path d="${line(atK)}" class="fde-curve__at"/>
      <path d="${line(allK)}" class="fde-curve__all"/>
      ${dots(atK, 'fde-curve__dot-at', 'pass@k')}${dots(allK, 'fde-curve__dot-all', 'pass^k')}
      <text x="${W - Rp + 8}" y="${y(atK(passP, 10)) + 4}" class="fde-curve__lbl">pass@k</text>
      <text x="${W - Rp + 8}" y="${Math.min(H - B, y(allK(passP, 10)) + 4)}" class="fde-curve__lbl">pass^k</text>
      <text x="${(L + W - Rp) / 2}" y="${H - 4}" text-anchor="middle" class="fde-curve__tick">trials k</text>
    </svg>`;
}

function passOutHtml() {
  return `
    <div class="fde-pass__out">
      <div><span>pass@${passK}: at least one of ${passK} succeeds</span><b>${pct(atK(passP, passK))}</b></div>
      <div class="is-strict"><span>pass^${passK}: all ${passK} succeed</span><b>${pct(allK(passP, passK))}</b></div>
    </div>
    ${curveSvg()}`;
}

function passHtml() {
  return `
    <div class="lab-sub" id="fdePass" data-section="pass@k vs pass^k">
      <h3>pass@k vs pass^k: one success rate, two promises</h3>
      <p class="lab__lead">pass@k fits when one good answer out of several is enough (a coding agent proposing fixes). pass^k fits when every customer gets the answer, every time. Same model, same per-trial rate, opposite directions as k grows. ${chip('evals')}</p>
      <div class="fde-pass">
        <div class="fde-pass__ctrl">
          <label>Per-trial success rate <b data-pass-show="p">${pct(passP)}</b>
            <input type="range" min="0.05" max="0.99" step="0.01" value="${passP}" data-pass="p"></label>
          <label>Trials k <b data-pass-show="k">${passK}</b>
            <input type="range" min="1" max="10" step="1" value="${passK}" data-pass="k"></label>
        </div>
        <div data-pass-out>${passOutHtml()}</div>
        <p class="fde-muted">The source’s own example: 75% per trial over three trials is about 42% pass^3. At k = 1 the two are identical.</p>
      </div>
    </div>`;
}

function rulesHtml() {
  return `
    <div class="lab-sub" data-section="Rules that hold">
      <h3>Rules that hold across every engagement</h3>
      <ul class="fde-list fde-list--rules">${EVAL_RULES.map(sourcedLi).join('')}</ul>
    </div>`;
}

export function mountFdeEvals(root) {
  root.innerHTML = `
    <section class="lab lab-fde">
      ${fdeHead('fde-evals', 'FDE track: evals and the harness', 'An eval is the only thing that turns “it seems better” into a number a customer can sign off on. This lab is the vocabulary, the graders, and the loop an FDE runs with them. On the exam this sits under reliability; in the field it decides go-live.')}
      ${anatomyHtml()}
      ${gradersHtml()}
      ${kindsHtml()}
      ${hillclimbHtml()}
      ${passHtml()}
      ${rulesHtml()}
      ${sourcesHtml(['evals', 'ideas', 'success'])}
    </section>`;

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-node]');
    if (!b) return;
    node = b.dataset.node;
    root.querySelector('#fdeAnat').outerHTML = anatomyHtml();
    root.querySelector(`[data-node="${node}"]`)?.focus();
  });
  root.addEventListener('input', (e) => {
    const r = e.target.closest('[data-pass]');
    if (!r) return;
    if (r.dataset.pass === 'p') passP = Number(r.value); else passK = Number(r.value);
    root.querySelector('[data-pass-show="p"]').textContent = pct(passP);
    root.querySelector('[data-pass-show="k"]').textContent = String(passK);
    root.querySelector('[data-pass-out]').innerHTML = passOutHtml();
  });
}
