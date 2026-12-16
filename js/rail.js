// ── Lab rail: the lab list, and the drill-down into one lab's sections ──
// Two views in the same container (#labRailInner), so the sidebar (≥1024px)
// and the horizontal strip (below it) share every style:
//
//   labs · every lab, plus a "N sections" drill button under the active one
//   lab  · that lab's sections, headed by "All labs" to climb back out
//
// A lab opts a block in by putting data-section="Short label" on it. The
// scan runs after mount, in DOM order, and assigns an id when the element
// has none, so a lab declares a label and nothing else. Nothing here is
// hardcoded per lab: a lab with fewer than two declared sections simply
// never shows the drill-down.
//
// Centring the active tab is `keepInScroller` (utils.js), shared with the SDK
// lab's stepper: `scrollIntoView` scrolls the *page* when the strip is out of
// sight, which threw the reader to the top on reaching a lab's last section.

import { LABS, HALVES, state } from './state.js';
import { $, el, escHtml, keepInScroller } from './utils.js';
import { labMarks } from './recency.js';
import { PATHS, focusOf, halfVisible, FOCUS_ICON, ALL_ICON } from './focus.js';

const HOUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>';
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

/** Sections the mounted lab declared, in DOM order. Ids are minted here. */
export function scanSections() {
  const mount = $('labMount');
  if (!mount) return [];
  return [...mount.querySelectorAll('[data-section]')].map((node, i) => {
    if (!node.id) node.id = `sec-${state.activeLab}-${i + 1}`;
    return { id: node.id, label: node.dataset.section };
  });
}

function freshHtml(mark) {
  if (!mark) return '';
  const word = mark.mark === 'new' ? 'New' : 'Updated';
  return `<span class="fresh fresh--${mark.mark}" title="${word} in the last two months, see What\u2019s new"><span>${word}</span></span>`;
}

function labTab(lab, mark) {
  const btn = el('button', 'lab-tab');
  btn.type = 'button';
  btn.dataset.lab = lab.id;
  btn.dataset.half = lab.half;
  const chip = lab.id === 'overview' ? HOUSE : lab.key;
  // Inside its group the short label is enough ("FDE track" > "Evals");
  // the tooltip and the screen-reader name keep the full one.
  const text = lab.short || lab.label;
  btn.innerHTML = `<span class="lab-tab__num">${chip}</span><span class="lab-tab__label">${escHtml(text)}</span>${freshHtml(mark)}`;
  btn.title = `${lab.label}: ${lab.hint} (key ${lab.key})`;
  if (lab.short) btn.setAttribute('aria-label', lab.label + (mark ? ` (${mark.mark})` : ''));
  return btn;
}

/** A group heading. The name is aria-hidden (each tab names its own lab);
 *  a path's heading also carries the focus button: "Focus" while every
 *  path shows, "All paths" on the one path left once it is focused. */
function groupHead(half, focus) {
  const head = el('div', 'rail-group');
  head.dataset.half = half.id;
  head.innerHTML = `<span class="rail-group__name" aria-hidden="true">${escHtml(half.rail)}</span>`;
  if (!PATHS.some((p) => p.id === half.id)) return head;
  const on = focus === half.id;
  const btn = el('button', 'rail-focus');
  btn.type = 'button';
  btn.dataset.focus = on ? '' : half.id;
  btn.setAttribute('aria-pressed', String(on));
  btn.setAttribute('aria-label', on ? `Show all ${PATHS.length} paths again` : `Focus on ${half.rail}: hide the other paths`);
  btn.title = on ? `Showing only ${half.rail}. Show all ${PATHS.length} paths` : `Show only ${half.rail}`;
  btn.innerHTML = on ? `${ALL_ICON}<span>All paths</span>` : `${FOCUS_ICON}<span>Focus</span>`;
  head.appendChild(btn);
  if (on) head.classList.add('is-focused');
  return head;
}

/** The lab list, grouped by half in HALVES order: the same groups, in the
 *  same order, as the overview's sections. A half with no heading (the
 *  overview's own 'map') sits above the first group. */
function renderLabList(sections) {
  const inner = $('labRailInner');
  if (!inner) return;
  inner.innerHTML = '';
  const marks = labMarks();
  const focus = focusOf(state);
  HALVES.forEach((half) => {
    const labs = LABS.filter((l) => l.half === half.id);
    if (!labs.length || !halfVisible(half.id, state)) return;
    if (half.rail) inner.appendChild(groupHead(half, focus));
    labs.forEach((lab) => {
      inner.appendChild(labTab(lab, marks[lab.id]));
      if (lab.id === state.activeLab && sections.length > 1) {
        const drill = el('button', 'rail-drill');
        drill.type = 'button';
        drill.dataset.railSections = '';
        drill.innerHTML = `<span>${sections.length} sections</span>${CHEV}`;
        drill.title = `Jump inside ${lab.label}`;
        inner.appendChild(drill);
      }
    });
  });
}

function renderSubList(sections) {
  const inner = $('labRailInner');
  if (!inner) return;
  const lab = LABS.find((l) => l.id === state.activeLab);
  inner.innerHTML = '';

  const back = el('button', 'rail-back');
  back.type = 'button';
  back.dataset.railBack = '';
  back.innerHTML = `${BACK}<span>All labs</span>`;
  inner.appendChild(back);

  const head = el('div', 'rail-head');
  const half = lab && HALVES.find((h) => h.id === lab.half);
  if (half) head.dataset.half = half.id;
  head.innerHTML = `${half && half.rail ? `<small>${escHtml(half.rail)}</small>` : ''}${lab ? escHtml(lab.label) : ''}`;
  inner.appendChild(head);

  sections.forEach((s) => {
    const btn = el('button', 'lab-tab lab-tab--sub');
    btn.type = 'button';
    btn.dataset.jump = s.id;
    btn.innerHTML = `<span class="lab-tab__dot"></span><span class="lab-tab__label">${escHtml(s.label)}</span>`;
    btn.title = s.label;
    inner.appendChild(btn);
  });
}

/** Where the content starts, taken from the one place that already knows:
 *  `html { scroll-padding-top }` is what the browser itself subtracts when it
 *  lands a jump, so reading it keeps the highlight line and the landing spot
 *  the same number at every breakpoint. The fallback measures the chrome. */
function topOffset() {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  if (Number.isFinite(pad)) return pad;
  const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 68;
  const r = document.querySelector('.lab-rail')?.getBoundingClientRect();
  if (r && r.width > r.height * 3) return Math.max(headerH, r.bottom);
  return headerH;
}

/** The scroll position at which a section is "the one you are reading":
 *  its top under the chrome, clamped to what the page can actually scroll.
 *  The jump and the highlight both go through here, which is what makes them
 *  agree: the last section sits inside the final viewport and can never reach
 *  the top of the page, so anything comparing raw offsets leaves its tab unlit
 *  no matter how far down the reader goes. */
function sectionTarget(node) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const abs = window.scrollY + node.getBoundingClientRect().top - topOffset();
  return Math.max(0, Math.min(abs, max));
}

/** Highlight the section the reader is actually looking at. */
function trackSections(sections) {
  if (!sections.length) return null;
  let raf = 0;
  let last = null;
  const pick = () => {
    raf = 0;
    // The line must be the same number a jump lands on, or the tab for the
    // previous section stays lit after every jump. topOffset() reads the
    // browser's own scroll-padding, so the two cannot drift apart.
    // The 32px slack is not cosmetic: `scrollHeight - innerHeight` is not
    // always reachable (this viewport stops 15px short of it, and a mobile
    // browser with a collapsing toolbar is worse), so a clamped target for the
    // last section can sit just beyond where the page will actually stop.
    let active = sections[0].id;
    for (const s of sections) {
      const node = document.getElementById(s.id);
      if (node && window.scrollY >= sectionTarget(node) - 32) active = s.id;
    }
    if (active === last) return;
    last = active;
    document.querySelectorAll('.lab-tab--sub').forEach((b) => {
      const on = b.dataset.jump === active;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
    keepInScroller(document.querySelector('.lab-tab--sub.is-active'));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(pick); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  pick();
  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (raf) cancelAnimationFrame(raf);
  };
}

/** Reflect the active lab on the rail (lab view only). */
export function syncRail(s) {
  document.querySelectorAll('.lab-tab[data-lab]').forEach((b) => {
    const on = b.dataset.lab === s.activeLab;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-current', on ? 'page' : 'false');
  });
  // 20 tabs overflow the strip at every width; keep the active one inside
  // the fade mask (the rail's scroller only, never the page).
  keepInScroller(document.querySelector('.lab-tab.is-active'));
}

let stopTracking = null;
let sections = [];

// ── Overflow cue (the ≥1024px column) ────────────────────────
// The column caps itself at the smaller of the screen and the lab, so on a
// short lab (Drill setup, Config, Plan vs Direct) the list is cut off at
// the pager with nothing saying it scrolls: the FDE track and What's new
// simply looked absent. data-more names the ends with content past them
// ('start' / 'end' / 'both'); the stylesheet fades that end and shows a
// thin scrollbar. The strip below 1024px scrolls sideways and keeps its
// own fixed edge fade, so this only ever reports the vertical axis.
function markOverflow() {
  const inner = $('labRailInner');
  if (!inner) return;
  const room = inner.scrollHeight - inner.clientHeight;
  const vertical = inner.scrollWidth <= inner.clientWidth + 1;
  let more = '';
  if (vertical && room > 1) {
    const top = inner.scrollTop > 1;
    const bottom = inner.scrollTop < room - 1;
    more = top && bottom ? 'both' : top ? 'start' : bottom ? 'end' : '';
  }
  if (more) inner.dataset.more = more; else delete inner.dataset.more;
}
let overflowWired = false;
function wireOverflow() {
  const inner = $('labRailInner');
  if (!inner || overflowWired) return;
  overflowWired = true;
  inner.addEventListener('scroll', markOverflow, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(markOverflow).observe(inner);
  window.addEventListener('resize', markOverflow, { passive: true });
}

/** Rebuild the rail for the lab that was just mounted. */
export function refreshRail(s) {
  if (typeof stopTracking === 'function') stopTracking();
  stopTracking = null;
  sections = scanSections();
  const sub = s.railView !== 'labs' && sections.length > 1;
  const view = sub ? 'lab' : 'labs';
  const swapped = document.body.dataset.railView && document.body.dataset.railView !== view;
  document.body.dataset.railView = view;
  // A fresh list starts at its own beginning. The scroller node outlives
  // the list, so without this a section list inherited the lab list's
  // offset (scrolled out to, say, Partner) and opened with "All labs" and
  // the lab's name cut off the left edge of the phone strip.
  const box = $('labRailInner');
  if (box) { box.scrollLeft = 0; box.scrollTop = 0; }
  if (sub) {
    renderSubList(sections);
    stopTracking = trackSections(sections);
  } else {
    renderLabList(sections);
    syncRail(s);
  }
  // Climbing in or out of a lab's sections slides the list in from the side
  // it came from, so the two views read as one menu going a level deeper.
  // A plain lab switch inside the same view does not animate.
  wireOverflow();
  markOverflow();
  const inner = $('labRailInner');
  if (inner && swapped) {
    inner.classList.remove('rail-in', 'rail-out');
    void inner.offsetWidth; // restart the animation
    inner.classList.add(sub ? 'rail-in' : 'rail-out');
  }
}

/** "All labs" / "N sections": switch view without remounting the lab. */
export function setRailView(view) {
  state.railView = view;
  refreshRail(state);
}

/** Scroll to a section, then mark where it landed: a smooth scroll over a
 *  long lab leaves the eye behind, and the brief ring says "here". The class
 *  goes on after the scroll settles (scrollend where supported, a timeout
 *  where not) and comes off when its animation ends. */
export function jumpToSection(id) {
  const node = document.getElementById(id);
  if (!node) return;
  window.scrollTo({ top: sectionTarget(node), behavior: 'smooth' });
  let done = false;
  const mark = () => {
    if (done) return;
    done = true;
    window.removeEventListener('scrollend', mark);
    node.classList.remove('is-landed');
    void node.offsetWidth;
    node.classList.add('is-landed');
    node.addEventListener('animationend', () => node.classList.remove('is-landed'), { once: true });
  };
  window.addEventListener('scrollend', mark, { once: true });
  setTimeout(mark, 900);
}
