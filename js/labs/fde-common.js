// ── FDE track: shared builders (a partial, not a lab) ────────
// Source chips, the "Our reading" badge, the cross-lab step strip and the
// sources list. Every FDE lab renders provenance the same way, through here.

import { LABS } from '../state.js';
import { FDE_SOURCES } from '../data/fde.js';
import { escHtml } from '../utils.js';

const SRC_ORDER = Object.keys(FDE_SOURCES);

/** A numbered link to FDE_SOURCES[key]; the number is stable site-wide. */
export function chip(key) {
  const s = FDE_SOURCES[key];
  if (!s) return '';
  return `<a class="fde-src" href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer" title="${escHtml(s.label)}">[${SRC_ORDER.indexOf(key) + 1}]</a>`;
}

export const ours = (title = 'Our reading: assembled from the cited sources, not stated by them') =>
  `<span class="trap-beyond fde-ours" title="${escHtml(title)}">Our reading</span>`;

/** One list item from a { quote | text, src, ours } record. */
export function sourcedLi(item) {
  const body = item.quote ? `“${escHtml(item.quote)}”` : escHtml(item.text);
  return `<li>${body} ${item.ours ? ours() : ''}${chip(item.src)}</li>`;
}

/** The track nav: the four FDE labs as numbered stops, current one lit.
 *  Plain #hash anchors, so the shell's hashchange mounts the target. */
export function trackNav(current) {
  const stops = LABS.filter((l) => l.half === 'field');
  return `
    <nav class="fde-track" aria-label="FDE track">
      <span class="fde-track__label">Beyond Foundations · FDE track</span>
      <ol>${stops.map((l, i) => `
        <li><a href="#${l.id}" class="${l.id === current ? 'is-current' : ''}"${l.id === current ? ' aria-current="page"' : ''}>
          <b>${i + 1}</b>${escHtml(l.label)}</a></li>`).join('')}</ol>
    </nav>`;
}

/** Lab masthead with the track nav above it. `lead` is trusted lab copy. */
export function fdeHead(current, title, lead) {
  return `
    ${trackNav(current)}
    <header class="lab__head">
      <div>
        <h2 class="lab__title">${escHtml(title)}</h2>
        <p class="lab__lead">${lead}</p>
      </div>
    </header>`;
}

/** The sources the given lab cites, as a numbered list (numbers match chips). */
export function sourcesHtml(keys) {
  const list = (keys.length ? keys : SRC_ORDER).slice().sort((a, b) => SRC_ORDER.indexOf(a) - SRC_ORDER.indexOf(b));
  return `
    <div class="lab-sub" data-section="Sources">
      <h3>Sources</h3>
      <p class="lab__lead">Researched December 2026. Anthropic’s own pages unless marked secondary or framework docs; closed or removed postings were read from archived copies. ${ours()} marks a claim we assembled from these rather than one they make.</p>
      <ol class="fde-sources">${list.map((k) => {
        const s = FDE_SOURCES[k];
        return `<li value="${SRC_ORDER.indexOf(k) + 1}"><a href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escHtml(s.label)}</a> <span class="fde-muted">${escHtml(s.date)}${s.kind === 'secondary' ? ' · secondary' : s.kind === 'framework' ? ' · framework docs' : ''}</span></li>`;
      }).join('')}</ol>
    </div>`;
}
