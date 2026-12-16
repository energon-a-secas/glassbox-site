// ── Global events ────────────────────────────────────────────
import { state, save, LABS } from './state.js';
import { mountLab } from './render.js';
import { setRailView, jumpToSection, refreshRail } from './rail.js';
import { $, showToast } from './utils.js';
import { PATHS, focusOf, labVisible, pathTitle } from './focus.js';
import { closeInspector, openInspector, initTooltips } from './ui.js';
import { neighbour, shortcutsHtml, renderPager } from './chrome.js';

/** Arriving at a lab the focus hides (its key, a #hash, a link inside a
 *  lab) ends the focus: the open lab must always be in the menu. */
function leaveFocusFor(id) {
  const was = focusOf(state);
  if (!was || labVisible(id, state)) return;
  state.focus = null;
  showToast(`Showing all paths again (left ${pathTitle(was)})`);
}

/** Focus one path (an id) or show them all (''). The open lab stays put
 *  when it is still shown; when the new focus hides it, the reader goes to
 *  the overview, which shows the path they just chose. */
function setFocus(id) {
  const next = PATHS.some((p) => p.id === id) ? id : null;
  if (next === focusOf(state)) return;
  state.focus = next;
  save(state);
  // The overview changes length under the reader, so it starts again at
  // the top, where the path they chose (or all of them) now begins.
  if (state.activeLab === 'overview') { mountLab(state); window.scrollTo({ top: 0 }); return; }
  if (!labVisible(state.activeLab, state)) {
    // Not setLab: the overview is in every path, and the toast there would
    // be wrong (nothing was left).
    state.activeLab = 'overview';
    state.railView = 'auto';
    save(state);
    history.replaceState(null, '', '#overview');
    mountLab(state);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  refreshRail(state);
  renderPager(state);
}

function setLab(id) {
  if (!id || id === state.activeLab) return;
  leaveFocusFor(id);
  state.activeLab = id;
  // Entering a lab offers its sections again, even if the reader climbed
  // back out of the previous one.
  state.railView = 'auto';
  save(state);
  if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
  mountLab(state);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setExam(on) {
  state.examMode = on;
  document.body.classList.toggle('exam-mode', on);
  const btn = $('examToggle');
  if (btn) btn.setAttribute('aria-pressed', String(on));
  save(state);
  mountLab(state); // re-render so exam notes appear/disappear
}

export function bindEvents() {
  // Focus one path / show all: the menu's group headings and the overview's
  // section headings both carry data-focus, so one delegated listener.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-focus]');
    if (b) setFocus(b.dataset.focus);
  });

  // Lab rail: labs, the drill-down into one lab's sections, and back out
  $('labRail')?.addEventListener('click', (e) => {
    if (e.target.closest('[data-rail-back]')) { setRailView('labs'); return; }
    if (e.target.closest('[data-rail-sections]')) { setRailView('auto'); return; }
    if (e.target.closest('[data-focus]')) return; // the document listener has it
    const sub = e.target.closest('.lab-tab--sub');
    if (sub) { jumpToSection(sub.dataset.jump); return; }
    const tab = e.target.closest('.lab-tab');
    if (tab) setLab(tab.dataset.lab);
  });

  // Previous / next lab under every lab
  $('labPager')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto]');
    if (b) setLab(b.dataset.goto);
  });

  // Exam mode toggle
  $('examToggle')?.addEventListener('click', () => setExam(!state.examMode));

  // Inspector close (backdrop / close buttons)
  $('inspector')?.addEventListener('click', (e) => {
    if (e.target.closest('[data-inspector-close]')) closeInspector();
  });

  // Keyboard: Esc closes inspector; a lab's key jumps to it; [ ] step
  // through the labs in reading order; ? opens the shortcuts sheet
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeInspector(); return; }
    if (e.target.matches('input, textarea, select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // A running drill claims the digit keys to answer questions.
    if (document.body.dataset.capture === 'keys') return;
    if (e.key === '?') { openInspector('Keyboard shortcuts', shortcutsHtml()); return; }
    if (e.key === '[' || e.key === ']') {
      const next = neighbour(state.activeLab, e.key === '[' ? -1 : 1);
      if (next) setLab(next.id);
      return;
    }
    const lab = LABS.find((l) => l.key === e.key);
    if (lab) setLab(lab.id);
  });

  // Back/forward hash nav
  window.addEventListener('hashchange', () => {
    const id = location.hash.replace('#', '');
    if (id && id !== state.activeLab && LABS.some((l) => l.id === id)) {
      leaveFocusFor(id);
      state.activeLab = id;
      state.railView = 'auto';
      save(state);
      mountLab(state);
    }
  });

  // Apply persisted exam mode on load
  if (state.examMode) {
    document.body.classList.add('exam-mode');
    $('examToggle')?.setAttribute('aria-pressed', 'true');
  }

  initTooltips();
}
