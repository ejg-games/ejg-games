import { state, taskDone, save, isPracticing } from './state.js';
const ids = ['home','harvest','basket','naming','cooking'];
export function setupTabs(onChange) {
  let active = 'home';
  const button = id => document.getElementById(`tab-${id}`);
  const visible = id => id === 'home' || (!!state.playerName && state.unlocked.has(id) && !state.closed.has(id));
  function sync() {
    for (const id of ids) {
      const b = button(id);
      if (id !== 'home') {
        document.getElementById(`wrap-${id}`).hidden = !visible(id);
        const done = taskDone(id);
        b.querySelector('.tab-check').hidden = !done;
        b.classList.toggle('practicing', isPracticing(id));
        b.setAttribute('aria-label', `${({harvest:'Pick apples',basket:'Fill basket',naming:'Name orchard',cooking:'Make pie'}[id])}${done ? ', completed' : ''}${isPracticing(id) ? ', practicing again' : ''}`);
        document.getElementById(`close-${id}`).hidden = !done;
      }
      b.setAttribute('aria-selected', String(id === active));
      b.tabIndex = id === active ? 0 : -1;
      document.getElementById(id).hidden = id !== active;
    }
  }
  function select(id, focus = false) {
    if (!ids.includes(id) || !visible(id)) return;
    active = id; sync();
    document.getElementById('address').textContent = `orchard.game/${id === 'harvest' ? 'pick-apples' : id === 'basket' ? 'fill-basket' : id === 'naming' ? 'name-orchard' : id === 'cooking' ? 'make-pie' : id}`;
    onChange(id); sync();
    if (focus) button(id).focus();
  }
  function reopen(id) {
    if (!state.playerName || !state.unlocked.has(id)) return;
    state.closed.delete(id); save(); select(id, true);
  }
  for (const id of ids) {
    button(id).addEventListener('click', () => select(id));
    button(id).addEventListener('keydown', event => {
      const open = ids.filter(visible); const i = open.indexOf(id); let next;
      if (event.key === 'ArrowRight') next = open[(i+1)%open.length];
      else if (event.key === 'ArrowLeft') next = open[(i+open.length-1)%open.length];
      else if (event.key === 'Home') next = open[0];
      else if (event.key === 'End') next = open.at(-1);
      else return;
      event.preventDefault(); select(next, true);
    });
    if (id !== 'home') document.getElementById(`close-${id}`).addEventListener('click', () => {
      if (!taskDone(id)) return;
      state.closed.add(id); save();
      if (active === id) select('home', true); else { sync(); button(active).focus(); onChange(active); }
    });
  }
  return { select, sync, reopen, get active() { return active; } };
}
