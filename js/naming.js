import { createCopyField, matchesCopy } from './typing.js';
import { state, activityState, practiceCorrectedName, practiceOrchardName, activityComplete } from './state.js';
const form = document.getElementById('naming-form');
const input = document.getElementById('naming-input');
const feedback = document.getElementById('naming-feedback');
const target = document.getElementById('naming-target');
const copy = createCopyField(input);
let onProgress, onAttempt, renderedStep = -1, renderedName = '';
// Preserve intentional internal capitals and Unicode names. Only change initial letters.
export function capitalizeName(name) { return name.trim().replace(/(^|[\s-])(\p{L})/gu, (_,space,letter) => space + letter.toLocaleUpperCase()); }
function expected() { return `${activityState('naming').correctedName}'s Apple Orchard!`; }
function step() { return activityComplete('naming') ? 2 : activityState('naming').correctedName ? 1 : 0; }
export function renderNaming(force = false) {
  const n = step();
  document.getElementById('naming-count').textContent = `${n} / 2`;
  document.getElementById('naming-progress').value = n;
  document.getElementById('naming-stage').hidden = n === 2;
  document.getElementById('naming-completion').hidden = n !== 2;
  document.getElementById('naming-instruction').textContent = n === 2 ? 'All done! Click the Home tab.' : n === 0 ? 'Copy your name with capital letters.' : 'Copy the orchard name.';
  if (!force && renderedStep === n && renderedName === state.playerName) return;
  renderedStep = n; renderedName = state.playerName; input.value = ''; feedback.textContent = '';
  document.getElementById('naming-step').textContent = `STEP ${Math.min(n+1,2)} OF 2`;
  document.getElementById('naming-label').textContent = n === 0 ? 'Type your name' : 'Copy this name';
  target.textContent = n === 0 ? capitalizeName(state.playerName) : n === 1 ? expected() : '';
  copy.setTarget(n === 2 ? null : target.textContent);
}
export function namingHint() {
  if (activityComplete('naming')) return {element:document.getElementById('tab-home'),arrow:'↑',text:'Click Home',highlight:true};
  const ready=matchesCopy(input.value,step()===0?capitalizeName(state.playerName):expected());
  if (ready) return {element:document.getElementById('naming-ok'),arrow:'↑',text:'Click OK',highlight:true};
  copy.showHint(); return {element:input,arrow:'←',text:'⌨',highlight:true};
}
export function setupNaming(progress, attempt) {
  onProgress=progress; onAttempt=attempt;
  input.addEventListener('input',()=>{ feedback.textContent=''; onAttempt?.(); });
  form.addEventListener('submit',e=>{
    e.preventDefault(); if(activityComplete('naming')) return;
    const value=input.value.normalize('NFC');
    if(step()===0) {
      if(!matchesCopy(value,capitalizeName(state.playerName))) { input.focus(); copy.showHint(); return; }
      practiceCorrectedName(value); renderNaming(true); onProgress?.('Name capitalized. Copy the orchard name.'); input.focus();
    } else {
      if(!matchesCopy(value,expected())) { input.focus(); copy.showHint(); return; }
      practiceOrchardName(value); renderNaming(true); onProgress?.('Orchard named. Return to Home.');
    }
  });
  renderNaming(true);
}
