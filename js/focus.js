// ── Focus: read one path, hide the others ────────────────────
// A "path" is a HALVES group that has an overview card section: How it
// works, Answer the questions, the partner track, the FDE track. Focusing
// one hides the other paths from the rail, the overview and the pager
// ([ / ] included). The overview ('map') and the site group are not paths,
// so they stay in every view.
//
// state.focus holds the path id or null, persisted with the rest of the
// shell state so a returning reader lands in the path they chose. Reaching
// a lab outside it some other way (its key, a #hash, a link inside a lab)
// drops the focus rather than leaving the open lab missing from the rail.
//
// The buttons only carry data-focus="<half id>" (focus that path) or
// data-focus="" (show all); events.js handles both wherever they sit.

import { HALVES, LABS } from './state.js';

export const PATHS = HALVES.filter((h) => h.title && h.cards !== false);

const isPath = (id) => PATHS.some((p) => p.id === id);

/** The focused path id, or null when every path shows. */
export function focusOf(s) {
  return s && isPath(s.focus) ? s.focus : null;
}

/** Does this half show under the current focus? */
export function halfVisible(halfId, s) {
  const f = focusOf(s);
  return !f || !isPath(halfId) || halfId === f;
}

/** Does this lab show under the current focus? */
export function labVisible(labId, s) {
  const lab = LABS.find((l) => l.id === labId);
  return !!lab && halfVisible(lab.half, s);
}

export function pathTitle(id) {
  const p = PATHS.find((h) => h.id === id);
  return p ? p.rail : '';
}

// Authored icons, one stroke weight: a target for "focus on this", an
// outward expand for "show everything again".
export const FOCUS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/></svg>';
export const ALL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
