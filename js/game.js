import { APPLES, state, reset, complete } from './state.js';
import { setupTabs } from './tabs.js';
import { createHints } from './hints.js';
import { setupHarvest, renderHarvest, harvestHint, resetScroll } from './harvest.js';
import { renderHome, homeHint } from './home.js';
const announce = document.getElementById('announcement');
const tabs = setupTabs(id => {
  if (id === 'home') renderHome();
  hints.restart();
});
const hints = createHints(() => tabs.active === 'home' ? homeHint() : harvestHint(), 6000);
setupHarvest(() => {
  renderHome();
  announce.textContent = complete() ? 'All apples picked. Return to Home.' : `${state.picked.size} of ${APPLES.length} apples picked.`;
  hints.restart();
}, () => hints.restart());
renderHome(); hints.restart();
document.getElementById('reset').addEventListener('click', () => {
  if (state.picked.size && !window.confirm('Start over? This will put the apples back on the tree.')) return;
  reset(); renderHarvest(); resetScroll(); tabs.select('home', true); announce.textContent = 'Orchard reset.';
});
const fullscreen = document.getElementById('fullscreen');
if (!document.fullscreenEnabled) fullscreen.hidden = true;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { announce.textContent = 'Full screen is unavailable. You can still play.'; }
});
document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);
  fullscreen.title = active ? 'Exit full screen' : 'Full screen';
  fullscreen.setAttribute('aria-label', active ? 'Exit full screen' : 'Enter full screen');
  fullscreen.textContent = active ? '⤢' : '⛶'; hints.restart();
});
