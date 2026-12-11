// ── What's new: the site's changelog ─────────────────────────
// Renders data/changelog.js. Two parts: the last RECENT_DAYS days on top
// (with the labs they touched, as jump chips), then everything earlier
// grouped by month. Each block is a rail section with a stable id, and the
// kind filter only hides entries, never blocks, so the rail's drill-down
// never points at a section the filter removed.

import { LABS } from '../state.js';
import { CHANGES, CHANGE_KINDS, RECENT_DAYS, REPO_URL } from '../data/changelog.js';
import { isRecent, fmtDay, parseDay, labMarks } from '../recency.js';
import { escHtml } from '../utils.js';

const labById = Object.fromEntries(LABS.map((l) => [l.id, l]));

// Survives a remount (exam-mode toggle, or leaving and coming back).
let filter = 'all';

function chip(id) {
  const lab = labById[id];
  if (!lab || id === 'changelog') return '';
  return `<a class="ov-chip" href="#${lab.id}"><b>${escHtml(lab.key)}</b>${escHtml(lab.label)}</a>`;
}

function entryHtml(c) {
  const kind = CHANGE_KINDS.find((k) => k.id === c.kind);
  const chips = c.labs.map(chip).join('');
  const ref = c.ref
    ? `<a class="cl-ref" href="${REPO_URL}/commit/${escHtml(c.ref)}" target="_blank" rel="noopener noreferrer" title="The commit on GitHub">${escHtml(c.ref)}</a>`
    : '<span class="cl-ref cl-ref--pending">this release</span>';
  return `
    <li class="cl-entry" data-kind="${escHtml(c.kind)}">
      <time class="cl-entry__date" datetime="${escHtml(c.date)}">${escHtml(fmtDay(c.date))}</time>
      <div class="cl-entry__body">
        <div class="cl-entry__top">
          <span class="cl-kind cl-kind--${escHtml(c.kind)}">${escHtml(kind ? kind.label : c.kind)}</span>
          <h4>${escHtml(c.title)}</h4>
        </div>
        <p>${escHtml(c.body)}</p>
        <div class="cl-entry__foot">${chips ? `<div class="cl-entry__labs">${chips}</div>` : ''}${ref}</div>
      </div>
    </li>`;
}

function groupHtml(id, label, title, entries, lead = '') {
  return `
    <section class="cl-group" id="${id}" data-section="${escHtml(label)}">
      <header class="cl-group__head">
        <h3>${escHtml(title)}</h3>
        ${lead}
      </header>
      <ol class="cl-list">${entries.map(entryHtml).join('')}</ol>
      <p class="cl-empty" hidden>Nothing of this kind here.</p>
    </section>`;
}

function monthKey(iso) {
  const d = parseDay(iso);
  return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) };
}

function recentLead(recent) {
  const marks = labMarks();
  const touched = Object.keys(marks).filter((id) => labById[id] && id !== 'changelog');
  if (!recent.length) return '<p>Nothing changed in the last two months.</p>';
  const chips = touched.map((id) => {
    const lab = labById[id];
    return `<a class="ov-chip" href="#${lab.id}"><b>${escHtml(lab.key)}</b>${escHtml(lab.label)}<span class="fresh fresh--${marks[id].mark}">${marks[id].mark === 'new' ? 'New' : 'Updated'}</span></a>`;
  }).join('');
  return `<p>${recent.length} changes since ${escHtml(new Date(Date.now() - RECENT_DAYS * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))}. These labs are new or reworked in that window and carry the same mark in the menu:</p>
    ${chips ? `<div class="cl-touched">${chips}</div>` : ''}`;
}

function applyFilter(root) {
  root.querySelectorAll('.cl-filter button').forEach((b) => {
    const on = b.dataset.kind === filter;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  root.querySelectorAll('.cl-group').forEach((g) => {
    let shown = 0;
    g.querySelectorAll('.cl-entry').forEach((e) => {
      const on = filter === 'all' || e.dataset.kind === filter;
      e.hidden = !on;
      if (on) shown += 1;
    });
    g.querySelector('.cl-empty').hidden = shown > 0;
  });
}

export function mountChangelog(root) {
  const recent = CHANGES.filter((c) => isRecent(c.date));
  const earlier = CHANGES.filter((c) => !isRecent(c.date));
  const months = [];
  for (const c of earlier) {
    const m = monthKey(c.date);
    let g = months.find((x) => x.key === m.key);
    if (!g) months.push((g = { ...m, entries: [] }));
    g.entries.push(c);
  }
  const first = CHANGES[CHANGES.length - 1];
  const counts = Object.fromEntries(CHANGE_KINDS.map((k) => [k.id, CHANGES.filter((c) => c.kind === k.id).length]));
  const btn = (id, label, n) => `<button type="button" class="chip" data-kind="${id}" aria-pressed="false">${escHtml(label)} <span class="chip__n">${n}</span></button>`;

  root.innerHTML = `
    <section class="lab lab-changelog">
      <header class="lab__head">
        <div>
          <h2 class="lab__title">What’s new</h2>
          <p class="lab__lead">Every change a reader would notice since the site launched on ${escHtml(fmtDay(first.date))}, newest first. Each entry links to the labs it landed in and to the commit behind it.</p>
        </div>
      </header>

      <div class="cl-filter chip-row" role="group" aria-label="Filter changes by kind">
        ${btn('all', 'All', CHANGES.length)}
        ${CHANGE_KINDS.map((k) => btn(k.id, k.label, counts[k.id])).join('')}
      </div>

      ${groupHtml('clRecent', 'Last two months', 'The last two months', recent, `<div class="cl-group__lead">${recentLead(recent)}</div>`)}
      ${months.map((m) => groupHtml(`cl-${m.key}`, m.label, m.label, m.entries)).join('')}
    </section>`;

  applyFilter(root);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('.cl-filter button');
    if (!b) return;
    filter = b.dataset.kind;
    applyFilter(root);
  });
}
