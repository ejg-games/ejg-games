// Reset the timer after real progress, tab changes or meaningful scrolling.
export function createHints(getTarget, delay = 6000) {
  const hint = document.getElementById('hint');
  const arrow = document.getElementById('hint-arrow');
  const label = document.getElementById('hint-text');
  let timer, target, level=0;
  const demo=document.getElementById('drag-demo');
  const trackpad=demo.querySelector('.demo-trackpad');
  function demonstrate(info) {
    if (!info.dragTo || level===0) return;
    const a=info.element.getBoundingClientRect(), b=info.dragTo.getBoundingClientRect();
    demo.style.setProperty('--sx',`${a.left+a.width/2}px`); demo.style.setProperty('--sy',`${a.top+a.height/2}px`);
    demo.style.setProperty('--dx',`${b.left+b.width/2-a.left-a.width/2}px`); demo.style.setProperty('--dy',`${b.top+b.height*.38-a.top-a.height/2}px`);
    demo.style.setProperty('--apple-size',`${Math.min(a.width,120)}px`); demo.querySelector('.demo-apple img').src=info.demoImage || 'assets/apple.svg'; demo.querySelector('.demo-apple').hidden=!!info.cursorOnly; trackpad.querySelector('span').textContent=info.demoRelease || 'Release over the basket'; trackpad.hidden=level<2; demo.hidden=false;
  }
  function hide() {
    hint.hidden = true; demo.hidden=true;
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
    if (info.arrow === '←') { x = r.right + 8; y = r.top + r.height / 2 - h / 2; if(x+w>innerWidth-8){x=r.left+r.width/2-w/2;y=r.top-h-8;arrow.textContent='↓';} }
    if (info.arrow === '→') { x = r.left - w - 8; y = r.top + r.height / 2 - h / 2; }
    hint.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x))}px`;
    hint.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, y))}px`;
    demonstrate(info);
    if(info.dragTo && level<2) timer=setTimeout(()=>{level++;show();},level===0?8000:10000);
  }
  function restart(preserve=false) { clearTimeout(timer); hide(); if(preserve!==true) level=0; timer = setTimeout(show, delay); }
  function pause(){clearTimeout(timer);hide();}
  window.addEventListener('resize', restart);
  document.addEventListener('visibilitychange', restart);
  return { restart, hide, pause };
}
