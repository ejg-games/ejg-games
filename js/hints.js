// Reset the timer after real progress, tab changes or meaningful scrolling.
export function createHints(getTarget, delay = 6000) {
  const hint = document.getElementById('hint');
  const arrow = document.getElementById('hint-arrow');
  const label = document.getElementById('hint-text');
  let timer, target;
  function hide() {
    hint.hidden = true;
    target?.classList.remove('hint-target');
    target = null;
  }
  function show() {
    hide();
    if (document.hidden) return;
    const info = getTarget();
    if (!info) return;
    const r = info.element.getBoundingClientRect();
    target = info.highlight ? info.element : null;
    target?.classList.add('hint-target');
    arrow.textContent = info.arrow;
    label.textContent = info.text;
    hint.hidden = false;
    const w = hint.offsetWidth, h = hint.offsetHeight;
    let x = r.left + r.width / 2 - w / 2;
    let y = r.bottom + 8;
    if (info.arrow === '↓') y = r.top - h - 8;
    if (info.arrow === '←') { x = r.right + 8; y = r.top + r.height / 2 - h / 2; }
    if (info.arrow === '→') { x = r.left - w - 8; y = r.top + r.height / 2 - h / 2; }
    hint.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x))}px`;
    hint.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, y))}px`;
  }
  function restart() { clearTimeout(timer); hide(); timer = setTimeout(show, delay); }
  window.addEventListener('resize', restart);
  document.addEventListener('visibilitychange', restart);
  return { restart, hide };
}
