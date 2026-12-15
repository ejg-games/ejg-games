import { APPLES, state, complete } from './state.js';
function appleImage(className, x, y) {
  const img = document.createElement('img'); img.src = 'assets/apple.svg'; img.alt = ''; img.draggable = false;
  img.className = className; img.style.left = `${x}%`; img.style.top = `${y}%`;
  return img;
}
export function renderHome() {
  const tree = document.getElementById('home-apples'); const pile = document.getElementById('apple-pile');
  tree.replaceChildren(); pile.replaceChildren();
  APPLES.filter(a => !state.picked.has(a.id)).forEach(a => tree.append(appleImage('home-apple', a.x, a.y)));
  const positions = [[13,82],[34,83],[55,83],[77,83],[91,80],[24,52],[46,49],[67,50],[37,23],[59,21]];
  [...state.picked].forEach((_, i) => {
    const [x,y] = positions[i] || [50,50]; const img = appleImage('pile-apple', x, y);
    img.style.setProperty('--angle', `${(i * 17) % 50 - 25}deg`); pile.append(img);
  });
  document.getElementById('home-title').textContent = complete() ? 'Your harvest is ready!' : "It's apple season!";
  document.getElementById('home-message').textContent = complete() ? 'You picked all the apples. Well done!' : 'Click the Pick apples tab.';
  document.getElementById('home-count').textContent = `${state.picked.size} / ${APPLES.length} apples`;
  document.getElementById('home-footer').textContent = complete() ? 'Harvest complete. Your apples are ready for the next activity.' : 'A little orchard, one apple at a time.';
}
export function homeHint() {
  if (complete()) return null;
  return { element: document.getElementById('tab-harvest'), arrow: '↑', text: 'Click Pick apples', highlight: true };
}
