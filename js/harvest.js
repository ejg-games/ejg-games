import { APPLES, activityState, pick, activityComplete } from './state.js';
const layer = document.getElementById('harvest-apples');
const scroll = document.getElementById('harvest-scroll');
let onPick;
export function renderHarvest() {
  layer.replaceChildren();
  for (const [index, apple] of APPLES.entries()) {
    if (activityState('harvest').picked.has(apple.id)) continue;
    const button = document.createElement('button');
    button.className = 'apple-button'; button.type = 'button';
    button.dataset.id = apple.id;
    button.style.setProperty('--x', `${apple.x}%`);
    button.style.setProperty('--y', `${apple.y}%`);
    button.setAttribute('aria-label', `Pick apple ${index + 1}`);
    const image = document.createElement('img'); image.src = 'assets/apple.svg'; image.alt = ''; image.draggable = false;
    button.append(image); layer.append(button);
    button.addEventListener('click', () => {
      if (!pick(apple.id)) return;
      button.disabled = true; button.classList.add('picked');
      setTimeout(() => button.remove(), 500);
      updateHarvest(); onPick?.();
    });
  }
  updateHarvest();
}
export function setupHarvest(callback, onScroll) {
  onPick = callback;
  let lastY = scroll.scrollTop;
  scroll.addEventListener('scroll', () => {
    if (Math.abs(scroll.scrollTop - lastY) >= 24) { lastY = scroll.scrollTop; onScroll(); }
  }, { passive: true });
  renderHarvest();
}
export function updateHarvest() {
  document.getElementById('harvest-count').textContent = `${activityState('harvest').picked.size} / ${APPLES.length}`;
  const progress = document.getElementById('progress'); progress.max = APPLES.length; progress.value = activityState('harvest').picked.size;
  document.getElementById('harvest-completion').hidden = !activityComplete('harvest');
  document.getElementById('harvest-scroll').hidden = activityComplete('harvest');
  document.getElementById('harvest-instruction').textContent = activityComplete('harvest') ? 'All done! Click the Home tab.' : 'Click each apple. Scroll to find more.';
}
export function harvestHint() {
  if (activityComplete('harvest')) return { element: document.getElementById('tab-home'), arrow: '↑', text: 'Click Home', highlight: true };
  const viewport = scroll.getBoundingClientRect();
  const remaining = [...layer.querySelectorAll('.apple-button:not(.picked)')];
  const visible = remaining.find(b => { const r = b.getBoundingClientRect(); return r.top >= viewport.top && r.bottom <= viewport.bottom; });
  if (visible) return { element: visible, arrow: '↑', text: 'Click the apple', highlight: true };
  const target = remaining.map(b => ({ b, r: b.getBoundingClientRect() })).sort((a,b) => Math.abs(a.r.top - viewport.top) - Math.abs(b.r.top - viewport.top))[0];
  if (!target) return null;
  const down = target.r.top >= viewport.top;
  return { element: scroll, arrow: down ? '↓' : '↑', text: down ? 'Scroll down' : 'Scroll up', highlight: false };
}
export function resetScroll() { scroll.scrollTop = 0; }
