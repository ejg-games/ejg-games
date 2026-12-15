import { APPLES, activityState, collect, activityComplete } from './state.js';
import { appleImage, basketPositions } from './home.js';
const source = document.getElementById('basket-source');
const drop = document.getElementById('basket-drop');
const contained = document.getElementById('basket-contained');
let onCollect, onAttempt, drag;
function finish(id) { if (collect(id)) { renderBasket(); onCollect?.(); } }
export function cancelDrag() { if (!drag) return; drag.ghost.remove(); drag.button.classList.remove('dragging'); drag = null; drop.classList.remove('drop-ready'); }
export function renderBasket() {
  cancelDrag(); source.replaceChildren(); contained.replaceChildren();
  APPLES.filter(a => activityState('basket').picked.has(a.id) && !activityState('basket').collected.has(a.id)).forEach((a,i) => {
    const b = document.createElement('button'); b.type='button'; b.className='basket-apple'; b.dataset.id=a.id; b.setAttribute('aria-label', `Move apple ${i+1} to basket`);
    const img = document.createElement('img'); img.src='assets/apple.svg'; img.alt=''; img.draggable=false; b.append(img); source.append(b);
    b.addEventListener('pointerdown', e => {
      if (e.button !== 0 || drag) return;
      e.preventDefault(); onAttempt?.('start'); b.setPointerCapture(e.pointerId);
      const ghost=img.cloneNode(); ghost.className='drag-ghost'; ghost.style.width=`${b.offsetWidth}px`; document.body.append(ghost);
      drag={button:b,ghost,id:a.id,pointer:e.pointerId}; b.classList.add('dragging'); move(e);
    });
    b.addEventListener('pointermove', move);
    b.addEventListener('pointerup', e => {
      if (!drag || drag.pointer !== e.pointerId) return;
      const r=drop.getBoundingClientRect(); const inside=e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom;
      cancelDrag(); if (inside) finish(a.id); else onAttempt?.('end');
    });
    b.addEventListener('pointercancel', () => { if (drag) { cancelDrag(); onAttempt?.('end'); } });
    b.addEventListener('lostpointercapture', () => { if (drag) { cancelDrag(); onAttempt?.('end'); } });
    // Keyboard alternative; pointer clicks alone do not collect apples.
    b.addEventListener('click', e => { if (e.detail === 0) finish(a.id); });
  });
  [...activityState('basket').collected].forEach((_,i) => contained.append(appleImage('contained-apple', ...basketPositions[i])));
  document.getElementById('basket-count').textContent=`${activityState('basket').collected.size} / ${APPLES.length}`;
  document.getElementById('basket-progress').value=activityState('basket').collected.size;
  document.getElementById('basket-completion').hidden=!activityComplete('basket');
  document.getElementById('basket-stage').hidden=activityComplete('basket');
  document.getElementById('basket-instruction').textContent=activityComplete('basket')?'All done! Click the Home tab.':'Drag each apple into the basket.';
}
function move(e) {
  if (!drag || drag.pointer !== e.pointerId) return;
  drag.ghost.style.left=`${e.clientX}px`; drag.ghost.style.top=`${e.clientY}px`;
  const r=drop.getBoundingClientRect(); drop.classList.toggle('drop-ready',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
}
export function setupBasket(callback, attempt) { onCollect=callback; onAttempt=attempt; renderBasket(); }
export function basketHint() {
  if (activityComplete('basket')) return {element:document.getElementById('tab-home'),arrow:'↑',text:'Click Home',highlight:true};
  if (drag) return {element:drop,arrow:'↑',text:'Drop the apple here',highlight:true};
  const apple=source.querySelector('.basket-apple');
  return apple ? {element:apple,arrow:'↑',text:'Drag to the basket',highlight:true,dragTo:drop} : null;
}
