// ── Shell render + lab router ────────────────────────────────
import { $ } from './utils.js';
import { LABS } from './state.js';
import { refreshRail } from './rail.js';
import { renderPager, updateProgress } from './chrome.js';

import { mountLoop } from './labs/loop.js';
import { mountSdk } from './labs/sdk.js';
import { mountMcp } from './labs/mcp.js';
import { mountConfig } from './labs/config.js';
import { mountPlanning } from './labs/planning.js';
import { mountPatterns } from './labs/patterns.js';
import { mountTraps } from './labs/traps.js';
import { mountAntipatterns } from './labs/antipatterns.js';
import { mountDrill } from './labs/drill.js';
import { mountOverview } from './labs/overview.js';
import { mountContext } from './labs/context.js';
import { mountVocab } from './labs/vocab.js';
import { mountFoundations } from './labs/foundations.js';
import { mountPartner } from './labs/partner.js';
import { mountGovernance } from './labs/governance.js';
import { mountRollout } from './labs/rollout.js';
import { mountPartnerPrep } from './labs/partner-prep.js';
import { mountTracks } from './labs/tracks.js';
import { mountFde } from './labs/fde.js';
import { mountFdeMethod } from './labs/fde-method.js';
import { mountFdeEvals } from './labs/fde-evals.js';
import { mountFdeExpect } from './labs/fde-expect.js';
import { mountChangelog } from './labs/changelog.js';

const LAB_MOUNT = {
  overview: mountOverview,
  foundations: mountFoundations,
  loop: mountLoop,
  sdk: mountSdk,
  mcp: mountMcp,
  config: mountConfig,
  planning: mountPlanning,
  context: mountContext,
  patterns: mountPatterns,
  vocab: mountVocab,
  traps: mountTraps,
  antipatterns: mountAntipatterns,
  drill: mountDrill,
  partner: mountPartner,
  governance: mountGovernance,
  rollout: mountRollout,
  'partner-prep': mountPartnerPrep,
  tracks: mountTracks,
  fde: mountFde,
  'fde-method': mountFdeMethod,
  'fde-evals': mountFdeEvals,
  'fde-expect': mountFdeExpect,
  changelog: mountChangelog,
};

/** Mount the active lab into #labMount.
 *  A lab's mount(root) may return a teardown function; it runs before the
 *  next mount (lab switch or exam-mode re-render) so timers and observers
 *  never outlive their DOM. The rail is rebuilt *after* the mount, because
 *  its subsection view is scanned out of the markup the lab just wrote. */
let unmount = null;
export function mountLab(s) {
  const old = $('labMount');
  if (!old) return;
  if (typeof unmount === 'function') unmount();
  unmount = null;
  // A fresh, empty node per mount. Labs delegate with root.addEventListener,
  // and #labMount used to survive every mount, so each visit stacked one more
  // listener: on a second visit an Anti-patterns card toggled twice and never
  // flipped, a drill click ran twice. Swapping the node drops them all.
  const mount = old.cloneNode(false);
  old.replaceWith(mount);
  document.body.dataset.lab = s.activeLab;
  // The lab's group (state.js HALVES) picks its category colour in CSS.
  document.body.dataset.half = (LABS.find((l) => l.id === s.activeLab) || {}).half || '';
  document.body.dataset.capture = ''; // labs opt back in on mount (drill does)
  const ret = (LAB_MOUNT[s.activeLab] || (() => {}))(mount);
  unmount = typeof ret === 'function' ? ret : null;
  refreshRail(s);
  renderPager(s);
  updateProgress();
}

export function render(s) {
  mountLab(s);
}
