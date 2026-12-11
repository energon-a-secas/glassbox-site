// ── Tracks & badges ──────────────────────────────────────────
// What the Foundations exam covers, what the Claude Partner Badge: Claude
// Code adds, and what the Architect: Professional exam is about, side by
// side; then the gap that prompted the comparison (the org-wide CLAUDE.md)
// worked as an explorer. Coverage provenance is drawn, not just recorded:
// a partner cell implied only by a course title renders dashed, and every
// Professional cell carries "Our reading".

import { TRACK_BADGES, TRACK_LEVELS, TRACK_TOPICS, ORG_MD } from '../data/tracks.js';
import { EXAM_BRIEF } from '../data/exam-brief.js';
import { LABS } from '../state.js';
import { escHtml } from '../utils.js';
import { pchip, pours, psourcesHtml, decisionHtml, decisionClick } from './partner-common.js';

const LAB = Object.fromEntries(LABS.map((l) => [l.id, l]));
let filter = 'all';
let open = 'orgmd';
let os = 0;
let move = 'none';

const SECRETS_CASE = {
  id: 'org-secrets',
  ask: 'Security wants a rule that holds on every developer machine: Claude Code must never read .env files. Where does it go?',
  options: [
    { label: 'The org-wide CLAUDE.md', tone: 'ok', says: 'It reaches every machine, but it is guidance: a session started with CLAUDE.md loading off never sees it, and the model can still be talked out of an instruction.' },
    { label: 'A permissions.deny rule in managed settings', tone: 'strong', says: 'Enforced by the harness, above every other settings level, and a developer cannot override it locally. Put the reason in the managed CLAUDE.md if you like; put the rule here.' },
    { label: 'Each repo’s project CLAUDE.md', tone: 'weak', says: 'Only the repos someone remembered to edit, and still only guidance.' },
    { label: 'Each developer’s ~/.claude/CLAUDE.md', tone: 'weak', says: 'One laptop at a time, owned by the person the rule is meant to bind.' },
  ],
};

function headHtml() {
  return `
    <nav class="fde-track" aria-label="Where this sits">
      <span class="fde-track__label">In between · Partner track</span>
      <ol>
        <li><a href="#overview"><b>1</b>Foundations exam</a></li>
        <li><a href="#partner"><b>2</b>Partner: Claude Code</a></li>
        <li><a href="#tracks" class="is-current" aria-current="page"><b>3</b>Tracks &amp; badges</a></li>
        <li><a href="#fde"><b>4</b>FDE track</a></li>
      </ol>
    </nav>
    <header class="lab__head">
      <div>
        <h2 class="lab__title">Tracks &amp; badges: what each one covers</h2>
        <p class="lab__lead">Passing Foundations does not mean you have met everything a client rollout uses. The org-wide CLAUDE.md is the clearest case: it is not in the guide this site is built from, and it is the first thing an IT team deploying Claude Code reaches for. This page lays the three credentials side by side, marks the gaps, and ends on that file.</p>
      </div>
    </header>`;
}

function badgesHtml() {
  return `
    <div class="lab-sub" data-section="Three credentials">
      <h3>Three credentials, three different claims</h3>
      <p class="lab__lead">Two proctored certifications and one partner badge. They are separate: Foundations is not a prerequisite for Professional, and it does not convert into it. ${pchip('certFaq')} ${pchip('certs')}</p>
      <div class="pt-badges">${TRACK_BADGES.map((b, i) => `
        <div class="pt-badge pt-badge--${b.id}">
          <span class="pt-badge__n">${i + 1}</span>
          <span class="fde-muted">${escHtml(b.kind)}</span>
          <h4>${escHtml(b.label)}</h4>
          <p><b>For</b> ${escHtml(b.who)}</p>
          <p><b>Proves</b> ${escHtml(b.proves)} ${pchip(b.src)}</p>
          <b class="pt-sub">What earns it</b>
          <ul class="fde-list">${b.earn.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
          ${b.lab ? `<a class="chip" href="#${b.lab}">${b.lab === 'overview' ? 'Train for it: the rest of Glass Box' : 'Start it here: the Partner lab'}</a>` : '<span class="fde-muted">No Glass Box lab yet. The coverage map below is the outline for one.</span>'}
        </div>`).join('')}</div>
      <p class="fde-muted">Assumed: “architect professional, foundations and partner” means these three. Badge names, formats and prices are from Anthropic’s pages as of December 2026 ${pchip('credly')}; prices are list, before partner-tier discounts, and change. After them comes the <a href="#fde">FDE track</a>: the Academy’s Resident Engineer and Frontier Deployed Engineer badges.</p>
    </div>`;
}

const cell = (c, col) => {
  const lv = TRACK_LEVELS[c.lvl];
  const dashed = col === 'p' && c.basis === 'title';
  return `<span role="cell" class="pt-cov pt-cov--${c.lvl}${dashed ? ' is-title' : ''}${col === 'pro' ? ' is-ours' : ''}" title="${escHtml(lv.label)}${dashed ? ' (implied by a course title only)' : ''}">${lv.glyph}<span>${escHtml(lv.label)}</span></span>`;
};

function matrixHtml() {
  const rows = TRACK_TOPICS.filter((t) => filter === 'all' || (filter === 'gap' && t.gap) || (filter === 'partner' && t.p.lvl === 'core' && t.f.lvl !== 'core'));
  const t = rows.find((x) => x.id === open) || rows[0];
  const fNote = t.f.lvl === 'out' ? `The guide: “${escHtml(EXAM_BRIEF.outOfScope[t.f.outIdx])}”` : escHtml(t.f.note);
  return `
    <div class="lab-sub" id="ptMatrix" data-section="Coverage map">
      <h3>Who covers what</h3>
      <p class="lab__lead">One row per topic. Click a row for the detail. A dashed partner cell is implied only by the title of a course not read here (five of the eight); a Professional cell is always ${pours('Professional publishes a one-line scope (integration architecture, governance, evaluation); the per-topic reading is ours')}.</p>
      <div class="chip-row" role="group" aria-label="Filter">
        ${[['all', 'All topics'], ['gap', 'Foundations blind spots'], ['partner', 'Partner goes deeper']].map(([id, l]) => `
          <button type="button" class="chip${filter === id ? ' is-active' : ''}" data-tfilter="${id}" aria-pressed="${filter === id}">${l}</button>`).join('')}
      </div>
      <div class="pt-matrix" role="table" aria-label="Coverage by credential">
        <div class="pt-mrow pt-mrow--head" role="row"><span role="columnheader">Topic</span><span role="columnheader"><span class="pt-long">Foundations</span><span class="pt-short" aria-hidden="true">Found.</span></span><span role="columnheader"><span class="pt-long">Partner badge</span><span class="pt-short" aria-hidden="true">Partner</span></span><span role="columnheader"><span class="pt-long">Professional</span><span class="pt-short" aria-hidden="true">Pro</span></span></div>
        ${rows.map((r) => `
        <button type="button" class="pt-mrow${r.id === t.id ? ' is-open' : ''}${r.gap ? ' is-gap' : ''}" role="row" data-topic="${r.id}" aria-expanded="${r.id === t.id}">
          <span role="cell" class="pt-mrow__topic">${r.gap ? '<i class="pt-gapdot" title="Foundations blind spot"></i>' : ''}${escHtml(r.topic)}</span>
          ${cell(r.f, 'f')}${cell(r.p, 'p')}${cell(r.pro, 'pro')}
        </button>`).join('')}
      </div>
      <div class="pt-detail" aria-live="polite">
        <h4>${escHtml(t.topic)}${t.gap ? ' <span class="pt-gaptag">Foundations blind spot</span>' : ''}</h4>
        <dl class="fde-terms">
          <div><dt>Foundations</dt><dd>${fNote}</dd></div>
          <div><dt>Partner badge ${t.p.basis === 'title' ? '<span class="fde-muted">(from a course title)</span>' : ''}</dt><dd>${escHtml(t.p.note)} ${t.p.basis === 'seen' ? pchip('course') : ''}</dd></div>
          <div><dt>Professional ${pours()}</dt><dd>${escHtml(t.pro.note)}</dd></div>
          <div><dt>In Glass Box</dt><dd>${t.labs.map((id) => LAB[id] ? `<a class="ov-chip" href="#${id}"><b>${LAB[id].key}</b>${escHtml(LAB[id].label)}</a>` : '').join(' ')}</dd></div>
        </dl>
      </div>
    </div>`;
}

function orgHtml() {
  const m = ORG_MD.moves.find((x) => x.id === move);
  return `
    <div class="lab-sub" id="ptOrg" data-section="The org-wide CLAUDE.md">
      <h3>The gap that started this: the org-wide CLAUDE.md</h3>
      <p class="lab__lead">The guide teaches user, project and directory-level CLAUDE.md. Claude Code also reads one above all of them: a managed-policy CLAUDE.md that IT drops at a fixed OS path on every machine. It loads first, in every repo, for every user on the machine. ${pchip('memory')}</p>
      <div class="pt-org">
        <div class="pt-org__paths">
          <div class="chip-row" role="group" aria-label="Operating system">${ORG_MD.paths.map((p, i) => `
            <button type="button" class="chip${i === os ? ' is-active' : ''}" data-os="${i}" aria-pressed="${i === os}">${escHtml(p.os)}</button>`).join('')}</div>
          <pre class="pt-cmd"><code>${escHtml(ORG_MD.paths[os].path)}</code></pre>
          <p class="fde-muted">Shipped with MDM, Group Policy, Ansible or similar. Or skip the file: <code>managed-settings.json</code> takes the same content under its <code>claudeMd</code> key, next to the rest of the policy in the same directory. ${pchip('managed')}</p>
        </div>
        <ol class="pt-scopes" aria-label="Load order, broadest first">${ORG_MD.scopes.map((s, i) => `
          <li class="pt-scope${s.isNew ? ' is-new' : ''}${s.id === 'managed' && !m.loads ? ' is-off' : ''}">
            <span class="pt-scope__n">${i + 1}</span>
            <div><b>${escHtml(s.label)}</b>${s.isNew ? ' <span class="pt-gaptag">Not in Foundations</span>' : ''}
              <span class="fde-muted">${escHtml(s.id === 'managed' ? ORG_MD.paths[os].path : s.where)} · ${escHtml(s.who)} · ${escHtml(s.owner)}</span></div>
          </li>`).join('')}</ol>
      </div>
      <p class="fde-muted">Can a developer get rid of it?</p>
      <div class="chip-row" role="group" aria-label="Developer move">${ORG_MD.moves.map((x) => `
        <button type="button" class="chip${x.id === move ? ' is-active' : ''}" data-move="${x.id}" aria-pressed="${x.id === move}">${escHtml(x.label)}</button>`).join('')}</div>
      <div class="fde-route fde-route--${m.loads ? 'go' : 'stop'}" aria-live="polite">
        <span class="fde-route__label">${m.loads ? '✓ The managed CLAUDE.md still loads' : '✕ The managed CLAUDE.md does not load'}</span>
        <span>${escHtml(m.says)} ${pchip('memory')}</span>
      </div>
      <div class="fde-card fde-card--accent"><p><b>Guidance vs enforcement.</b> ${escHtml(ORG_MD.rule)} ${pchip('memory')}</p></div>
      ${decisionHtml(SECRETS_CASE)}
    </div>`;
}

export function mountTracks(root) {
  root.innerHTML = `
    <section class="lab lab-fde lab-partner">
      ${headHtml()}
      ${badgesHtml()}
      ${matrixHtml()}
      ${orgHtml()}
      ${psourcesHtml(['course', 'credly', 'certs', 'certFaq', 'memory', 'managed'], 'Foundations coverage is read from this site’s guide-built labs and the guide’s own out-of-scope list.')}
    </section>`;

  root.addEventListener('click', (e) => {
    const swap = (id, html, focusSel) => {
      root.querySelector(id).outerHTML = html;
      root.querySelector(focusSel)?.focus();
    };
    const f = e.target.closest('[data-tfilter]');
    if (f) { filter = f.dataset.tfilter; swap('#ptMatrix', matrixHtml(), `[data-tfilter="${filter}"]`); return; }
    const t = e.target.closest('[data-topic]');
    if (t) { open = t.dataset.topic; swap('#ptMatrix', matrixHtml(), `[data-topic="${open}"]`); return; }
    const o = e.target.closest('[data-os]');
    if (o) { os = Number(o.dataset.os); swap('#ptOrg', orgHtml(), `[data-os="${os}"]`); return; }
    const mv = e.target.closest('[data-move]');
    if (mv) { move = mv.dataset.move; swap('#ptOrg', orgHtml(), `[data-move="${move}"]`); return; }
    decisionClick(e, root);
  });
}
