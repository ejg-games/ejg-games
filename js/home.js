import { matchesCopy } from './typing.js';
import { APPLES, state, taskDone, namingComplete } from './state.js';
export function appleImage(className, x, y) {
  const img = document.createElement('img'); img.src = 'assets/apple.svg'; img.alt = ''; img.draggable = false;
  img.className = className; img.style.left = `${x}%`; img.style.top = `${y}%`; return img;
}
export const pilePositions = [[13,82],[34,83],[55,83],[77,83],[91,80],[24,52],[46,49],[67,50],[37,23],[59,21]];
export const basketPositions = [[25,37],[40,35],[55,36],[70,38],[34,27],[49,25],[64,26],[42,19],[57,18],[49,11]];
export function renderHome() {
  const tree = document.getElementById('home-apples'); const pile = document.getElementById('apple-pile'); const basket = document.getElementById('home-basket-apples');
  tree.replaceChildren(); pile.replaceChildren(); basket.replaceChildren();
  APPLES.filter(a => !state.picked.has(a.id)).forEach(a => tree.append(appleImage('home-apple', a.x, a.y)));
  [...state.picked].filter(id => !state.collected.has(id)).forEach((_, i) => {
    const [x,y] = pilePositions[i]; const img = appleImage('pile-apple', x, y); img.style.setProperty('--angle', `${(i*17)%50-25}deg`); pile.append(img);
  });
  [...state.collected].forEach((_, i) => basket.append(appleImage('contained-apple', ...basketPositions[i])));
  document.getElementById('home-basket').hidden = !state.collected.size;
  document.getElementById('home-pie').hidden = !taskDone('cooking');

  document.getElementById('home-title').textContent = state.orchardName || (state.playerName ? `Welcome, ${state.correctedName || state.playerName}!` : 'My apple orchard');
  document.getElementById('orchard-sign').hidden = !namingComplete();
  document.getElementById('sign-text').textContent = state.orchardName;
  for (const id of ['name','harvest','basket','naming','cooking']) {
    const task = document.getElementById(`task-${id}`); const done = taskDone(id);
    task.disabled = id !== 'name' && (!state.playerName || !state.unlocked.has(id));
    task.classList.toggle('done', done); task.querySelector('.task-box').textContent = done ? '✓' : '';
    task.setAttribute('aria-label', `${task.querySelector('span').textContent}${done ? ', completed' : ''}`);
  }
  const next = ['name','harvest','basket','naming','cooking'].find(id => !taskDone(id));
  document.querySelectorAll('.task').forEach(t => t.classList.toggle('current', t.id === `task-${next}`));
  document.getElementById('home-message').textContent = !state.playerName ? 'Start with your name.' : taskDone('cooking') ? 'All tasks complete!' : namingComplete() ? 'Bonus: make an apple pie!' : 'Choose your next task.';
  document.getElementById('home-footer').textContent = taskDone('cooking') ? 'Well done! Your apple pie is ready.' : state.playerName && namingComplete() ? 'Your orchard is ready. Try the bonus!' : 'A little orchard, one apple at a time.';
}
export function homeHint() {
  if (!state.playerName || !document.getElementById('name-form').hidden) {
    const input = document.getElementById('player-name');
    const ready=state.playerName ? matchesCopy(input.value,state.playerName) : !!input.value.trim();
    return { element: ready ? document.getElementById('save-name') : input, arrow: '↑', text: ready ? 'Click OK' : 'Type your name', highlight: true };
  }
  const next = ['harvest','basket','naming','cooking'].find(id => !taskDone(id));
  if (!next) return null;
  return { element: document.getElementById(`tab-${next}`), arrow: '↑', text: ({harvest:'Click Pick apples',basket:'Click Fill basket',naming:'Click Name orchard',cooking:'Click Make pie'}[next]), highlight: true };
}
