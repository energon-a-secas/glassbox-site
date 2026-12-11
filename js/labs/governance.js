// ── Partner: Governance ──────────────────────────────────────
// The middle of the partner path: Configuration and Customization,
// Extensibility, and Security and Governance (courses 4 to 6), plus the
// network half of Deployment Architecture. Three sorters (file each item,
// see why), the Day 0 managed-settings block, and a four-call walk on a new
// client that reuses the partner decision primitive.
//
// Sorter answers and walk picks live at module scope so a tab switch keeps
// them. Rebuilt blocks carry stable ids and are swapped by outerHTML from
// one delegated root listener.

import {
  PG_SCOPE_SORT, PG_MEMORY_RULES, PG_PERM_ORDER, PG_COMMAND, PG_STYLES,
  PG_MECH_SORT, PG_SKILL_DESC, PG_HOOK_FACTS, PG_MCP_FLOW, PG_MCP_NOTES,
  PG_OP_SORT, PG_DAY0, PG_DAY0_NOTES, PG_POLICY_RULES, PG_OWNERS, PG_IDENTITY, PG_DATA,
  PG_NET, PG_GATEWAY, PG_WALK,
} from '../data/partner-govern.js';
import { escHtml } from '../utils.js';
import { partnerNavHtml, pchip, pours, psourcesHtml, decisionHtml, decisionClick, picks, POINTS } from './partner-common.js';

const SORTS = { scope: PG_SCOPE_SORT, mech: PG_MECH_SORT, ops: PG_OP_SORT };
const sorted = {}; // `${sortId}:${itemIndex}` → chosen choice index

const srcOf = (x) => (x.ours ? pours() : x.src ? pchip(x.src) : '');

// ── Sorter ───────────────────────────────────────────────────
function sortHtml(sort) {
  const answered = sort.items.filter((_, i) => sorted[`${sort.id}:${i}`] !== undefined);
  const right = sort.items.filter((it, i) => sorted[`${sort.id}:${i}`] === it.ans).length;
  return `
    <div class="pt-sort" id="sort-${sort.id}">
      <div class="pt-sort__head">
        <b>${escHtml(sort.label)}</b>
        <span class="fde-muted" aria-live="polite">${answered.length ? `${right} of ${answered.length} right` : `${sort.items.length} to file`}</span>
        ${answered.length ? `<button type="button" class="chip" data-sort-reset="${sort.id}">Start over</button>` : ''}
      </div>
      <ol class="pt-sort__list">${sort.items.map((it, i) => {
        const pick = sorted[`${sort.id}:${i}`];
        const done = pick !== undefined;
        return `
        <li class="pt-sort__item${done ? (pick === it.ans ? ' is-right' : ' is-wrong') : ''}">
          <p class="pt-sort__text">${escHtml(it.text)}</p>
          <div class="pt-sort__choices" role="group" aria-label="File it under">${sort.choices.map((c, ci) => `
            <button type="button" class="pt-sort__btn${done && ci === it.ans ? ' is-ans' : ''}${done && ci === pick && pick !== it.ans ? ' is-miss' : ''}" data-sort="${sort.id}" data-item="${i}" data-choice="${ci}" ${done ? 'disabled' : ''} aria-pressed="${ci === pick}">${escHtml(c)}</button>`).join('')}
          </div>
          ${done ? `<p class="pt-sort__why"><b>${pick === it.ans ? '✓' : `✕ ${escHtml(sort.choices[it.ans])}.`}</b> ${escHtml(it.why)} ${srcOf(it)}</p>` : ''}
        </li>`;
      }).join('')}</ol>
    </div>`;
}

const dl = (rows) => `<dl class="pt-dl">${rows.map((r) => `<div><dt>${escHtml(r.k)}</dt><dd>${escHtml(r.v)} ${srcOf(r)}</dd></div>`).join('')}</dl>`;

function headHtml() {
  return `
    ${partnerNavHtml('governance')}
    <header class="lab__head">
      <div>
        <h2 class="lab__title">Governance: configure it, extend it, lock it down</h2>
        <p class="lab__lead">The first partner lab gets Claude Code onto the right path; this one decides what it may do once it is there. Three courses in one place: Configuration and Customization (where each setting lives), Extensibility (which mechanism a need takes) and Security and Governance (what IT enforces before Day 1), plus the network lessons of Deployment Architecture ${pchip('course')}. Every course claim that can go stale was checked against the docs; the ones that failed are in the Partner lab’s corrections table.</p>
      </div>
    </header>`;
}

// ── Configure ────────────────────────────────────────────────
function configureHtml() {
  return `
    <div class="lab-sub" data-section="Configure">
      <h3>Configure: every setting has one right home</h3>
      <p class="lab__lead">Five places, from managed (IT, cannot be overridden) down to user (you, every project). The wrong home is the classic delivery bug: a personal preference committed for the team, or a company rule left in a file anyone can edit. File each one. ${pchip('settings')}</p>
      ${sortHtml(PG_SCOPE_SORT)}
      <div class="fde-cols">
        <div class="fde-card"><h4>CLAUDE.md, the rules that matter</h4>${dl(PG_MEMORY_RULES)}</div>
        <div class="fde-card"><h4>Permission rules, in the order they are read ${pchip('permissions')}</h4>${dl(PG_PERM_ORDER)}</div>
      </div>
      <h4 class="pt-h4">A command, read line by line ${pchip('skills')}</h4>
      <p class="fde-muted">A prompt typed for the third time is a command waiting to be written. Write it so someone in a hurry can run it without reading it twice.</p>
      <div class="fde-cols">
        <div><p class="fde-muted"><code>${escHtml(PG_COMMAND.path)}</code></p><pre class="pt-cmd">${escHtml(PG_COMMAND.code)}</pre></div>
        ${dl(PG_COMMAND.notes)}
      </div>
      <h4 class="pt-h4">Output style follows the phase of the activation ${pchip('outputStyles')}</h4>
      <p class="fde-muted">CLAUDE.md is what Claude knows; an output style is how it talks. Neither enforces anything.</p>
      <div class="pt-styles">${PG_STYLES.map((s) => `
        <div class="pt-style"><span class="fde-muted">${escHtml(s.when)}</span><b>${escHtml(s.pick)}</b><p>${escHtml(s.why)}</p></div>`).join('')}</div>
    </div>`;
}

// ── Extend ───────────────────────────────────────────────────
function extendHtml() {
  return `
    <div class="lab-sub" data-section="Extend">
      <h3>Extend: match the need to the mechanism</h3>
      <p class="lab__lead">Five mechanisms, and each answers a different kind of need. The tell is in the wording: “must always” is a hook, “reach a system” is MCP, “a procedure” is a skill, “without filling the context” is a subagent, “to every team” is a plugin.</p>
      ${sortHtml(PG_MECH_SORT)}
      <div class="fde-cols">
        <div class="fde-card">
          <h4>A skill description is its trigger ${pchip('skills')}</h4>
          <p class="pt-desc pt-desc--weak"><span>Never fires</span>${escHtml(PG_SKILL_DESC.weak)}</p>
          <p class="pt-desc pt-desc--strong"><span>Fires on the right request</span>${escHtml(PG_SKILL_DESC.strong)}</p>
          <ol class="fde-list">${PG_SKILL_DESC.parts.map((p) => `<li>${escHtml(p)}</li>`).join('')}</ol>
          <ul class="fde-list fde-list--rules">${PG_SKILL_DESC.rules.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul>
        </div>
        <div class="fde-card"><h4>Hook events worth knowing ${pchip('hooks')}</h4>${dl(PG_HOOK_FACTS)}</div>
      </div>
      <h4 class="pt-h4">Governing MCP without stalling the kickoff</h4>
      <ol class="pt-steps">${PG_MCP_FLOW.map((s, i) => `
        <li class="pt-step">
          <span class="pt-step__n">${i + 1}</span>
          <div><b>${escHtml(s.label)}</b> ${pchip(s.src)}
            <p>${escHtml(s.do)}</p>
            <p class="fde-muted">${escHtml(s.why)}</p></div>
        </li>`).join('')}</ol>
      ${dl(PG_MCP_NOTES)}
    </div>`;
}

// ── Secure ───────────────────────────────────────────────────
function secureHtml() {
  return `
    <div class="lab-sub" data-section="Secure">
      <h3>Secure: classify the operation, then enforce it centrally</h3>
      <p class="lab__lead">Before writing a single rule, sort what developers actually do into three buckets. Allow what is frequent and harmless (prompts on those train people to click yes), ask where something leaves the machine, deny the irreversible and the secret. ${pours('Our reading: the buckets are the course’s; the six operations and their reasons are ours')}</p>
      ${sortHtml(PG_OP_SORT)}
      <h4 class="pt-h4">The Day 0 block ${pchip('settings')} ${pchip('managed')}</h4>
      <p class="fde-muted">Managed settings sit above everything else and cannot be overridden. Ship this before the first install; every key below is in the settings reference.</p>
      <div class="fde-cols">
        <pre class="pt-cmd">${escHtml(PG_DAY0)}</pre>
        ${dl(PG_DAY0_NOTES)}
      </div>
      <div class="fde-cols">
        <div class="fde-card"><h4>Writing the org-wide CLAUDE.md ${pchip('course')}</h4><ul class="fde-list">${PG_POLICY_RULES.map((r) => `<li>${escHtml(r)}</li>`).join('')}</ul><p class="fde-muted">Where it loads and why it cannot be excluded: <a href="#tracks">Tracks &amp; badges</a>.</p></div>
        <div class="fde-card">
          <h4>Who owns what ${pchip('course')}</h4>
          <div class="pt-owners">
            <div><span class="pt-owners__who">Anthropic</span><ul class="fde-list">${PG_OWNERS.anthropic.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul></div>
            <div><span class="pt-owners__who">The client</span><ul class="fde-list">${PG_OWNERS.client.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul></div>
          </div>
          <p class="fde-muted">A security reviewer asking Anthropic to configure the client’s gating is asking the wrong party.</p>
        </div>
      </div>
      <h4 class="pt-h4">Identity before go-live ${pchip('course')}</h4>
      <ul class="pt-idlist">${PG_IDENTITY.map((x) => `
        <li><span class="pt-idlist__tag${x.must ? ' is-must' : ''}">${x.must ? 'Go-live' : 'Then'}</span><b>${escHtml(x.label)}</b> <span>${escHtml(x.note)}</span></li>`).join('')}</ul>
      <h4 class="pt-h4">The four data questions every security review asks</h4>
      ${dl(PG_DATA.map((d) => ({ k: d.q, v: d.a, src: d.src })))}
    </div>`;
}

// ── Network ──────────────────────────────────────────────────
function networkHtml() {
  return `
    <div class="lab-sub" data-section="Proxy or gateway">
      <h3>Proxy or gateway</h3>
      <p class="lab__lead">A proxy moves traffic through the corporate edge; a gateway also decides who may spend what. Most enterprises need the first; they need the second when the proxy speaks an auth scheme Claude Code does not, or when finance wants per-team budgets enforced rather than reported.</p>
      <div class="fde-cols">
        <div class="fde-card"><h4>The proxy questions ${pchip('network')}</h4>${dl(PG_NET)}</div>
        <div class="fde-card"><h4>What a gateway adds ${pchip('gateway')} ${pchip('gatewayProto')}</h4><ul class="fde-list">${PG_GATEWAY.map((g) => `<li>${escHtml(g)}</li>`).join('')}</ul></div>
      </div>
    </div>`;
}

// ── The walk ─────────────────────────────────────────────────
function walkHtml() {
  const firstOpen = PG_WALK.findIndex((s) => picks[s.id] === undefined);
  const shown = firstOpen === -1 ? PG_WALK : PG_WALK.slice(0, firstOpen + 1);
  const score = PG_WALK.reduce((a, s) => a + (picks[s.id] === undefined ? 0 : POINTS[s.options[picks[s.id]].tone]), 0);
  const max = PG_WALK.length * 2;
  const done = firstOpen === -1;
  return `
    <div class="lab-sub" id="pgWalk" data-section="Governance walk">
      <h3>Four calls at Halden Care</h3>
      <p class="lab__lead">A health-tech client, a pilot about to start, and four governance calls in the order they come up. ${pours('Our reading: a client and calls of our own, built on the three courses’ lessons')}</p>
      <div class="pt-decs">${shown.map(decisionHtml).join('')}</div>
      ${done ? `
        <div class="fde-route fde-route--${score === max ? 'go' : score >= max - 2 ? 'wait' : 'stop'}">
          <span class="fde-route__label">${score} / ${max}</span>
          <span>${score === max ? 'Controls in place and the pilot still starts on time. That is the job.' : 'Read the verdicts on the calls you lost: each one names what the strong option kept.'}</span>
          <button type="button" class="chip" data-walk-reset>Walk it again</button>
        </div>` : ''}
    </div>`;
}

export function mountGovernance(root) {
  root.innerHTML = `
    <section class="lab lab-fde lab-partner">
      ${headHtml()}
      ${configureHtml()}
      ${extendHtml()}
      ${secureHtml()}
      ${networkHtml()}
      ${walkHtml()}
      ${psourcesHtml(['course', 'settings', 'permissions', 'managed', 'memory', 'skills', 'outputStyles', 'hooks', 'subagents', 'pluginsOrg', 'mcp', 'managedMcp', 'zdr', 'compliance', 'network', 'gateway', 'gatewayProto'], 'The course is partner-only; its scenarios are reworded here, and the walk is a new client. The Extensibility copy we worked from was missing its skills lesson, so the skill material comes from the docs.')}
    </section>`;

  const swap = (sel, html, focusSel) => {
    root.querySelector(sel).outerHTML = html;
    if (focusSel) root.querySelector(focusSel)?.focus();
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sort][data-choice]');
    if (b) {
      const { sort, item, choice } = b.dataset;
      sorted[`${sort}:${item}`] = Number(choice);
      const next = SORTS[sort].items.findIndex((_, i) => sorted[`${sort}:${i}`] === undefined);
      swap(`#sort-${sort}`, sortHtml(SORTS[sort]), next === -1 ? `[data-sort-reset="${sort}"]` : `[data-sort="${sort}"][data-item="${next}"]`);
      return;
    }
    const r = e.target.closest('[data-sort-reset]');
    if (r) {
      const id = r.dataset.sortReset;
      SORTS[id].items.forEach((_, i) => delete sorted[`${id}:${i}`]);
      swap(`#sort-${id}`, sortHtml(SORTS[id]), `[data-sort="${id}"]`);
      return;
    }
    if (e.target.closest('[data-walk-reset]')) {
      PG_WALK.forEach((x) => delete picks[x.id]);
      swap('#pgWalk', walkHtml(), '#pgWalk [data-opt="0"]');
      return;
    }
    const changed = decisionClick(e, root);
    if (changed && PG_WALK.some((x) => x.id === changed)) swap('#pgWalk', walkHtml(), `#dec-${changed} button`);
  });
}
