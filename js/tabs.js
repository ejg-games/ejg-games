export function setupTabs(onChange) {
  const buttons = [...document.querySelectorAll('[role="tab"]')];
  let active = 'home';
  function select(id, focus = false) {
    const target = buttons.find(b => b.getAttribute('aria-controls') === id);
    if (!target) return;
    active = id;
    for (const button of buttons) {
      const selected = button === target;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    }
    document.getElementById('address').textContent = `orchard.game/${id === 'harvest' ? 'pick-apples' : id}`;
    if (focus) target.focus();
    onChange(id);
  }
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(button.getAttribute('aria-controls')));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (i + 1) % buttons.length;
      else if (event.key === 'ArrowLeft') next = (i + buttons.length - 1) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault(); select(buttons[next].getAttribute('aria-controls'), true);
    });
  });
  return { select, get active() { return active; } };
}
