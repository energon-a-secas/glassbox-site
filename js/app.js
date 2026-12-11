// ── Entry point ──────────────────────────────────────────────
import { state, loadSaved } from './state.js';
import { render } from './render.js';
import { bindEvents } from './events.js';
import { initProgress } from './chrome.js';

function init() {
  loadSaved(state);
  render(state);
  bindEvents();
  initProgress();
}

init();
