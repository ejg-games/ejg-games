import { createCopyField, matchesCopy } from './typing.js';
import { APPLES, state, reset, setName, unlockOnHome, activityState, activityComplete, beginPractice, endPractice, isPracticing } from './state.js';
import { setupTabs } from './tabs.js';
import { createHints } from './hints.js';
import { setupHarvest, renderHarvest, harvestHint, resetScroll } from './harvest.js';
import { renderHome, homeHint } from './home.js';
import { setupBasket, renderBasket, basketHint, cancelDrag } from './basket.js';
import { setupNaming, renderNaming, namingHint } from './naming.js';
import { setupCooking, renderCooking, cookingHint, cookingInstruction, cancelCookingGesture } from './cooking.js';
import { setupAudio, tone, stopSpeech } from './audio.js';
const announce=document.getElementById('announcement');
const game=document.getElementById('game'), launchScreen=document.getElementById('launch-screen');
const nameForm=document.getElementById('name-form'), nameInput=document.getElementById('player-name');
const namePrompt=document.getElementById('name-practice-prompt'), nameFeedback=document.getElementById('name-feedback');
const cancelName=document.getElementById('cancel-name-practice');
const activities=['harvest','basket','naming','cooking'];
let namePractice=false;
const nameCopy=createCopyField(nameInput);
function showNameForm(show) {
  nameForm.hidden=!show;
  nameForm.closest('.paper').classList.toggle('name-active',show);
  nameForm.closest('.paper').querySelector('.task-list').inert=show;
  cancelName.hidden=!namePractice;
  namePrompt.hidden=true;
  nameCopy.setTarget(show && namePractice ? state.playerName : null);
  nameFeedback.hidden=true; nameFeedback.textContent=''; nameInput.setCustomValidity('');
}
function renderActivity(id, force=false) {
  if(id==='harvest') renderHarvest();
  if(id==='basket') renderBasket();
  if(id==='naming') renderNaming(force);
  if(id==='cooking') renderCooking(force);
  if(activities.includes(id)) document.getElementById(`stop-${id}`).hidden=!isPracticing(id);
}
const tabs=setupTabs(id => {
  if (id==='home') { unlockOnHome(); renderHome(); showNameForm(!state.playerName || namePractice); }
  if (id==='basket' || id==='naming' || id==='cooking') renderActivity(id);
  cancelDrag(); cancelCookingGesture(); stopSpeech(); hints.restart();
});
const hints=createHints(() => game.hidden ? null : ({home:homeHint,harvest:harvestHint,basket:basketHint,naming:namingHint,cooking:cookingHint}[tabs.active])(),6000);
function refreshProgress(message) { renderHome(); tabs.sync(); announce.textContent=message; hints.restart(); }
function activityProgress(id,message) {
  const done=activityComplete(id);
  tone(done);
  if(done && isPracticing(id)) {
    endPractice(id); renderActivity(id,true); message='Practice complete. Your orchard progress is unchanged.';
  }
  refreshProgress(message);
}
setupHarvest(() => activityProgress('harvest',activityComplete('harvest')?'All apples picked. Return to Home.':`${activityState('harvest').picked.size} of ${APPLES.length} apples picked.`),()=>hints.restart());
setupBasket(() => activityProgress('basket',activityComplete('basket')?'Basket full. Return to Home.':`${activityState('basket').collected.size} of ${APPLES.length} apples in basket.`),phase=>phase==='start'?hints.pause():hints.restart(true));
setupNaming(message=>activityProgress('naming',message),()=>hints.restart());
setupCooking(message=>activityProgress('cooking',message),phase=>phase==='start'?hints.pause():hints.restart(phase==='end'));
setupAudio(()=>{ const id=tabs.active; if(id==='home') return homeHint()?.text || 'All tasks complete. Well done!'; if(id==='harvest') return document.getElementById('harvest-instruction').textContent; if(id==='basket') return activityComplete('basket')?'All done. Click Home.':'Click and hold an apple. Move it to the basket. Let go.'; if(id==='cooking')return cookingInstruction(); return document.getElementById('naming-instruction').textContent; });
nameForm.addEventListener('submit', e => {
  e.preventDefault(); const name=nameInput.value.trim();
  if (!/\p{L}/u.test(name)) { nameInput.setCustomValidity('Type your name.'); nameInput.reportValidity(); nameInput.focus(); return; }
  if(namePractice) {
    if(!matchesCopy(nameInput.value,state.playerName)) { nameInput.focus(); nameCopy.showHint(); return; }
    namePractice=false; showNameForm(false); nameInput.value=''; tone(true); announce.textContent='Name practice complete.'; document.getElementById('task-name').focus(); hints.restart(); return;
  }
  setName(name); tone(true); renderNaming(true); unlockOnHome(); renderHome(); showNameForm(false); tabs.sync(); announce.textContent='Name saved. Pick apples tab is open.'; hints.restart();
});
nameInput.addEventListener('input',()=>{nameInput.setCustomValidity(''); nameFeedback.hidden=true; hints.restart();});
document.getElementById('task-name').addEventListener('click',()=>{ namePractice=!!state.playerName; nameInput.value=''; showNameForm(true); nameInput.focus(); hints.restart(); });
cancelName.addEventListener('click',()=>{namePractice=false; showNameForm(false); nameInput.value=''; document.getElementById('task-name').focus(); hints.restart();});
for (const id of activities) {
  document.getElementById(`task-${id}`).addEventListener('click',()=>tabs.reopen(id));
  document.getElementById(`replay-${id}`).addEventListener('click',()=>{
    if(!beginPractice(id)) return;
    renderActivity(id,true); if(id==='harvest') resetScroll();
    tabs.sync(); hints.restart(); announce.textContent='Practice again. Your completed progress is saved.';
    document.getElementById(id==='harvest'?'harvest-scroll':id==='naming'?'naming-input':id==='cooking'?'cooking-stage':'stop-basket').focus({preventScroll:true});
  });
  document.getElementById(`stop-${id}`).addEventListener('click',()=>{
    endPractice(id); renderActivity(id,true); tabs.sync(); hints.restart();
    document.getElementById(`replay-${id}`).focus();
  });
}
tabs.select('home');
document.getElementById('reset').addEventListener('click',()=>{
  if ((state.playerName || state.picked.size) && !window.confirm('Start over? This will clear your name and orchard progress.')) return;
  reset(); namePractice=false; nameInput.value=''; for(const id of activities) renderActivity(id,true); resetScroll(); tabs.select('home',true); announce.textContent='Orchard reset.';
});
// Fullscreen must be requested directly in a trusted click handler. Esc also pauses.
const launch=document.getElementById('launch'), windowed=document.getElementById('windowed-play'), fsMessage=document.getElementById('fullscreen-message');
let hasPlayed=false, fullscreenPlay=false, transitioning=false, savedFocus=null;
function showGame(fullscreen) {
  fullscreenPlay=fullscreen; hasPlayed=true;
  launchScreen.hidden=true; game.hidden=false; fsMessage.hidden=true; windowed.hidden=true;
  hints.restart();
  if(savedFocus && savedFocus.isConnected && !savedFocus.closest('[hidden]')) savedFocus.focus({preventScroll:true});
  else if(tabs.active==='home' && !nameForm.hidden) nameInput.focus({preventScroll:true});
  else document.getElementById(`tab-${tabs.active}`).focus({preventScroll:true});
}
function showPause() {
  if(!game.hidden) savedFocus=document.activeElement?.id==='fullscreen' ? null : document.activeElement;
  fullscreenPlay=false; cancelDrag(); cancelCookingGesture(); stopSpeech(); hints.pause();
  game.hidden=true; launchScreen.hidden=false; launch.textContent=hasPlayed?'Resume':'Play Now';
  fsMessage.hidden=true; windowed.hidden=true; launch.focus();
}
launch.addEventListener('click',async()=>{
  if(transitioning) return;
  transitioning=true; fsMessage.hidden=true; windowed.hidden=true;
  try {
    if(!document.fullscreenElement) {
      if(!document.fullscreenEnabled || !document.documentElement.requestFullscreen) throw new Error('Fullscreen not supported');
      await document.documentElement.requestFullscreen();
    }
    if(!document.fullscreenElement) throw new Error('Fullscreen not available');
    showGame(true);
  } catch { fsMessage.hidden=false; windowed.hidden=false; }
  finally { transitioning=false; }
});
windowed.addEventListener('click',()=>showGame(false));
document.getElementById('fullscreen').addEventListener('click',async()=>{
  showPause();
  try { if(document.fullscreenElement) await document.exitFullscreen(); } catch { /* Resume can still restore the game. */ }
});
document.addEventListener('fullscreenchange',()=>{
  if(fullscreenPlay && !document.fullscreenElement) showPause();
});
hints.pause();
