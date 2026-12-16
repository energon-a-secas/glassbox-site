// ── Lab chrome: what frames every lab without belonging to one ──
//   pager      · previous / next lab under the mount (#labPager)
//   progress   · how far through the current lab, a 3px bar under the header
//   shortcuts  · the "?" sheet, built from LABS so it can never list a key
//                that does not exist
//
// Reading order is the rail's order: HALVES order, then LABS order inside
// each half. A lab added to a half (a new partner course, say) slots into
// the pager, the shortcuts sheet and the rail without touching this file.

import { LABS, HALVES, state } from './state.js';
import { $, escHtml } from './utils.js';
import { halfVisible } from './focus.js';

export const ORDER = HALVES.flatMap((h) => LABS.filter((l) => l.half === h.id));

/** The lab `step` places away from `id` in reading order, or null. With a
 *  path focused (js/focus.js) the order skips the hidden paths, so the
 *  pager and [ / ] stay inside what the rail shows. */
export function neighbour(id, step, s = state) {
  const order = ORDER.filter((l) => halfVisible(l.half, s));
  const i = order.findIndex((l) => l.id === id);
  return i < 0 ? null : order[i + step] || null;
}

function halfTitle(lab) {
  const h = HALVES.find((x) => x.id === lab.half);
  return h && h.rail ? h.rail : 'Start';
}

function pagerLink(lab, dir) {
  if (!lab) return '<span class="lab-pager__gap" aria-hidden="true"></span>';
  const arrow = dir === 'prev' ? '←' : '→';
  const word = dir === 'prev' ? 'Previous' : 'Next';
  const key = dir === 'prev' ? '[' : ']';
  return `
    <button type="button" class="lab-pager__link lab-pager__link--${dir}" data-goto="${lab.id}" data-half="${lab.half}" title="${word} lab (${key})">
      <span class="lab-pager__dir"><span aria-hidden="true">${arrow}</span> ${word} <span class="lab-pager__half">· ${escHtml(halfTitle(lab))}</span></span>
      <span class="lab-pager__title">${escHtml(lab.label)}</span>
      <span class="lab-pager__hint">${escHtml(lab.hint)}</span>
    </button>`;
}

export function renderPager(s) {
  const nav = $('labPager');
  if (!nav) return;
  nav.innerHTML = pagerLink(neighbour(s.activeLab, -1, s), 'prev') + pagerLink(neighbour(s.activeLab, 1, s), 'next');
}

// ── Reading progress ─────────────────────────────────────────
let raf = 0;
function paint() {
  raf = 0;
  const bar = $('readProgress');
  if (!bar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  // A lab shorter than the viewport has nothing to track.
  bar.hidden = max < 80;
  const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  bar.style.setProperty('--p', p.toFixed(4));
}
export function updateProgress() { if (!raf) raf = requestAnimationFrame(paint); }

export function initProgress() {
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  // Labs grow after mount (steppers, opened cards, the drill's views).
  if ('ResizeObserver' in window) new ResizeObserver(updateProgress).observe(document.body);
  updateProgress();
}

// ── Shortcuts sheet ──────────────────────────────────────────
export function shortcutsHtml() {
  const groups = HALVES.map((h) => {
    const labs = LABS.filter((l) => l.half === h.id);
    if (!labs.length) return '';
    const rows = labs.map((l) => `<li><kbd>${escHtml(l.key)}</kbd><span>${escHtml(l.label)}</span></li>`).join('');
    return `<section class="keys-group"><h3>${escHtml(h.rail || 'Start')}</h3><ul class="keys-list">${rows}</ul></section>`;
  }).join('');
  return `
    <section class="keys-group">
      <h3>Moving around</h3>
      <ul class="keys-list">
        <li><kbd>[</kbd><span>Previous lab</span></li>
        <li><kbd>]</kbd><span>Next lab</span></li>
        <li><kbd>?</kbd><span>This sheet</span></li>
        <li><kbd>Esc</kbd><span>Close a drawer</span></li>
      </ul>
      <p class="keys-note">A running drill keeps the keyboard for its answers; these keys work again once the run ends.</p>
    </section>
    ${groups}`;
}
