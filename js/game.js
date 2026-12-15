import { APPLES, state, reset, complete, basketComplete, setName, unlockOnHome, namingComplete } from './state.js';
import { setupTabs } from './tabs.js';
import { createHints } from './hints.js';
import { setupHarvest, renderHarvest, harvestHint, resetScroll } from './harvest.js';
import { renderHome, homeHint } from './home.js';
import { setupBasket, renderBasket, basketHint } from './basket.js';
import { setupNaming, renderNaming, namingHint } from './naming.js';
import { setupAudio, tone, stopSpeech } from './audio.js';
const announce=document.getElementById('announcement');
const nameForm=document.getElementById('name-form'); const nameInput=document.getElementById('player-name');
const tabs=setupTabs(id => {
  if (id==='home') { unlockOnHome(); renderHome(); }
  if (id==='basket') renderBasket();
  if (id==='naming') renderNaming();
  stopSpeech();
  hints.restart();
});
const hints=createHints(() => ({home:homeHint,harvest:harvestHint,basket:basketHint,naming:namingHint}[tabs.active])(),6000);
function refreshProgress(message) { renderHome(); tabs.sync(); announce.textContent=message; hints.restart(); }
setupHarvest(() => {tone(complete()); refreshProgress(complete()?'All apples picked. Return to Home.':`${state.picked.size} of ${APPLES.length} apples picked.`);},()=>hints.restart());
setupBasket(() => {tone(basketComplete()); refreshProgress(basketComplete()?'Basket full. Return to Home.':`${state.collected.size} of ${APPLES.length} apples in basket.`);},phase=>phase==='start'?hints.pause():hints.restart(true));
setupNaming(message=>{tone(namingComplete());refreshProgress(message);},()=>hints.restart());
setupAudio(()=>{ const id=tabs.active; if(id==='home') return homeHint()?.text || 'All tasks complete. Well done!'; if(id==='harvest') return document.getElementById('harvest-instruction').textContent; if(id==='basket') return basketComplete()?'All done. Click Home.':'Click and hold an apple. Move it to the basket. Let go.'; return document.getElementById('naming-instruction').textContent; });
nameForm.addEventListener('submit', e => {
  e.preventDefault(); const name=nameInput.value.trim();
  if (!/\p{L}/u.test(name)) { nameInput.setCustomValidity('Type your name.'); nameInput.reportValidity(); nameInput.focus(); return; }
  setName(name); tone(true); renderNaming(true); unlockOnHome(); renderHome(); tabs.sync(); announce.textContent='Name saved. Pick apples tab is open.'; hints.restart();
});
nameInput.addEventListener('input',()=>{nameInput.setCustomValidity(''); hints.restart();});
document.getElementById('task-name').addEventListener('click',()=>{ nameForm.hidden=false; nameInput.value=state.playerName; nameInput.focus(); hints.restart(); });
for (const id of ['harvest','basket','naming']) document.getElementById(`task-${id}`).addEventListener('click',()=>tabs.reopen(id));
tabs.select('home');
document.getElementById('reset').addEventListener('click',()=>{
  if ((state.playerName || state.picked.size) && !window.confirm('Start over? This will clear your name and orchard progress.')) return;
  reset(); nameInput.value=''; renderHarvest(); renderBasket(); renderNaming(true); resetScroll(); tabs.select('home',true); announce.textContent='Orchard reset.';
});
const fullscreen=document.getElementById('fullscreen');
if (!document.fullscreenEnabled) fullscreen.hidden=true;
fullscreen.addEventListener('click',async()=>{ try { if(document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { announce.textContent='Full screen is unavailable. You can still play.'; } });
document.addEventListener('fullscreenchange',()=>{ const active=Boolean(document.fullscreenElement); fullscreen.title=active?'Exit full screen':'Full screen'; fullscreen.setAttribute('aria-label',active?'Exit full screen':'Enter full screen'); fullscreen.textContent=active?'⤢':'⛶'; hints.restart(); });
