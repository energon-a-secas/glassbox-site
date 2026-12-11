// ── Recency: which labs changed lately ───────────────────────
// Pure logic over data/changelog.js, shared by the rail, the overview cards
// and the changelog lab, so the three can never disagree about what counts
// as recent. No DOM.

import { CHANGES, RECENT_DAYS } from './data/changelog.js';

const DAY = 86400000;

// Never marked: the overview is the map of the marks, and the changelog is
// where they lead. A badge on either would only point at itself.
const UNMARKED = new Set(['overview', 'changelog']);

/** Parse 'YYYY-MM-DD' as a local date (new Date('2026-12-10') is UTC midnight,
 *  which reads as the 9th west of Greenwich). */
export function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isRecent(iso, now = new Date()) {
  return (now - parseDay(iso)) / DAY <= RECENT_DAYS;
}

/** labId → { mark: 'new' | 'updated', date } for labs with a recent
 *  `added` or `changed` entry. `added` wins: a lab that is new this period
 *  and has been edited since is still new to the reader. */
export function labMarks(now = new Date()) {
  const out = {};
  for (const c of CHANGES) {
    if (!isRecent(c.date, now)) continue;
    if (c.kind !== 'added' && c.kind !== 'changed') continue;
    const mark = c.kind === 'added' ? 'new' : 'updated';
    for (const id of c.labs) {
      if (UNMARKED.has(id)) continue;
      const prev = out[id];
      if (!prev || (prev.mark === 'updated' && mark === 'new')) out[id] = { mark, date: c.date };
    }
  }
  return out;
}

/** '10 Dec 2026', fixed to en-GB day-month order whatever the locale. */
export function fmtDay(iso) {
  return parseDay(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
