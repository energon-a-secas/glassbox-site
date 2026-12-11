// ── Partner track: shared builders (a partial, not a lab) ────
// Source chips and the sources list for PARTNER_SOURCES (same look as the
// FDE track's, separate registry and numbering), plus the one interactive
// primitive both partner-side labs use: a decision. A decision is a
// question with options; picking one locks it, reveals every option's
// verdict, and the reader can reset it. Picks live at module scope so they
// survive a tab switch, like the FDE labs' step state.

import { PARTNER_SOURCES } from '../data/partner.js';
import { escHtml } from '../utils.js';

// The partner track's place in the reading order, shown at the top of each
// partner lab. One list, so a new partner lab is added here once.
const TRACK_NAV = [
  { href: 'overview', label: 'Foundations exam' },
  { href: 'partner', label: 'Partner: Claude Code' },
  { href: 'governance', label: 'Governance' },
  { href: 'rollout', label: 'Rollout' },
  { href: 'partner-prep', label: 'Badge prep' },
  { href: 'tracks', label: 'Tracks &amp; badges' },
  { href: 'fde', label: 'FDE track' },
];

export function partnerNavHtml(current) {
  return `
    <nav class="fde-track" aria-label="Where this sits">
      <span class="fde-track__label">In between · Partner track</span>
      <ol>${TRACK_NAV.map((t, i) => `
        <li><a href="#${t.href}"${t.href === current ? ' class="is-current" aria-current="page"' : ''}><b>${i + 1}</b>${t.label}</a></li>`).join('')}
      </ol>
    </nav>`;
}

const SRC_ORDER = Object.keys(PARTNER_SOURCES);

/** A numbered link to PARTNER_SOURCES[key]. */
export function pchip(key) {
  const s = PARTNER_SOURCES[key];
  if (!s) return '';
  return `<a class="fde-src" href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer" title="${escHtml(s.label)}">[${SRC_ORDER.indexOf(key) + 1}]</a>`;
}

export const pours = (title = 'Our reading: assembled from the cited sources, not stated by them') =>
  `<span class="trap-beyond fde-ours" title="${escHtml(title)}">Our reading</span>`;

export function psourcesHtml(keys, note = '') {
  const list = keys.slice().sort((a, b) => SRC_ORDER.indexOf(a) - SRC_ORDER.indexOf(b));
  return `
    <div class="lab-sub" data-section="Sources">
      <h3>Sources</h3>
      <p class="lab__lead">Researched December 2026. ${note} ${pours()} marks a claim we assembled rather than one a source makes.</p>
      <ol class="fde-sources">${list.map((k) => {
        const s = PARTNER_SOURCES[k];
        return `<li value="${SRC_ORDER.indexOf(k) + 1}"><a href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escHtml(s.label)}</a> <span class="fde-muted">${escHtml(s.date)}</span></li>`;
      }).join('')}</ol>
    </div>`;
}

// ── Decisions ────────────────────────────────────────────────
export const picks = {};
const REGISTRY = new Map();
const TONE = {
  strong: { cls: 'is-strong', tag: '✓ Strong call' },
  ok: { cls: 'is-ok', tag: '≈ Defensible' },
  weak: { cls: 'is-weak', tag: '✕ Costs you the room' },
};
export const POINTS = { strong: 2, ok: 1, weak: 0 };

/** One decision. `item`: { id, ask, options: [{ label, tone, says }], stage? }.
 *  The block carries a stable id so it can be swapped by outerHTML. */
export function decisionHtml(item) {
  REGISTRY.set(item.id, item);
  const picked = picks[item.id];
  const done = picked !== undefined;
  return `
    <div class="pt-dec${done ? ' is-done' : ''}" id="dec-${item.id}">
      ${item.stage ? `<span class="pt-dec__stage">${escHtml(item.stage)}</span>` : ''}
      <p class="pt-dec__ask">${escHtml(item.ask)}</p>
      <div class="pt-opts">
        ${item.options.map((o, i) => {
          const t = TONE[o.tone];
          const cls = done ? `${t.cls}${i === picked ? ' is-picked' : ' is-other'}` : '';
          return `
          <button type="button" class="pt-opt ${cls}" data-dec="${item.id}" data-opt="${i}" ${done ? 'disabled' : ''} aria-pressed="${i === picked}">
            <span class="pt-opt__letter">${String.fromCharCode(65 + i)}</span>
            <span class="pt-opt__body"><b>${escHtml(o.label)}</b>
              ${done ? `<span class="pt-opt__tag">${t.tag}</span><span class="pt-opt__says">${escHtml(o.says)}</span>` : ''}
            </span>
          </button>`;
        }).join('')}
      </div>
      ${done ? `<button type="button" class="chip pt-dec__reset" data-dec-reset="${item.id}">Try again</button>` : ''}
    </div>`;
}

/** Delegated click handler. Returns the decision id it changed, or null.
 *  Callers re-render anything that depends on the pick (a score, a meter). */
export function decisionClick(e, root) {
  const reset = e.target.closest('[data-dec-reset]');
  const opt = e.target.closest('[data-dec][data-opt]');
  if (!reset && !opt) return null;
  const id = reset ? reset.dataset.decReset : opt.dataset.dec;
  if (reset) delete picks[id];
  else picks[id] = Number(opt.dataset.opt);
  const node = root.querySelector(`#dec-${id}`);
  if (node && REGISTRY.has(id)) {
    node.outerHTML = decisionHtml(REGISTRY.get(id));
    root.querySelector(reset ? `#dec-${id} [data-opt="0"]` : `#dec-${id} [data-dec-reset]`)?.focus();
  }
  return id;
}
