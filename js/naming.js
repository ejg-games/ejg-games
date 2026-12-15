import { state, activityState, practiceCorrectedName, practiceOrchardName, activityComplete } from './state.js';
const form = document.getElementById('naming-form');
const input = document.getElementById('naming-input');
const feedback = document.getElementById('naming-feedback');
const guide = document.getElementById('keyboard-guide');
const target = document.getElementById('naming-target');
let onProgress, onAttempt, renderedStep = -1, renderedName = '';
// Preserve intentional internal capitals and Unicode names. Only change initial letters.
export function capitalizeName(name) { return name.trim().replace(/(^|[\s-])(\p{L})/gu, (_,space,letter) => space + letter.toLocaleUpperCase()); }
function validName(name) { return /\p{L}/u.test(name) && name === capitalizeName(name); }
function expected() { return `${activityState('naming').correctedName}'s Apple Orchard`; }
function step() { return activityComplete('naming') ? 2 : activityState('naming').correctedName ? 1 : 0; }
export function renderNaming(force = false) {
  const n = step();
  document.getElementById('naming-count').textContent = `${n} / 2`;
  document.getElementById('naming-progress').value = n;
  document.getElementById('naming-stage').hidden = n === 2;
  document.getElementById('naming-completion').hidden = n !== 2;
  document.getElementById('naming-instruction').textContent = n === 2 ? 'All done! Click the Home tab.' : n === 0 ? 'Type your name with capital letters.' : 'Copy the orchard name.';
  if (!force && renderedStep === n && renderedName === state.playerName) return;
  renderedStep = n; renderedName = state.playerName; input.value = ''; feedback.textContent = ''; guide.hidden = true;
  document.getElementById('naming-step').textContent = `STEP ${Math.min(n+1,2)} OF 2`;
  document.getElementById('naming-label').textContent = n === 0 ? 'Type your name' : 'Copy this name';
  target.textContent = n === 0 ? capitalizeName(state.playerName) : expected();
}
function keyboardHint() {
  const wanted = step() === 0 ? capitalizeName(state.playerName) : expected();
  let i=0; while(i<input.value.length && input.value[i]===wanted[i]) i++;
  const char=wanted[i] || '';
  let keys, message;
  if (i < input.value.length) { keys=['Backspace']; message='Fix the letter, then try again.'; }
  else if (char === "'") { keys=['L','; / :',"' / \"",'Enter']; message="Press the apostrophe key. Do not hold Shift."; }
  else if (char === ' ') { keys=['Space']; message='Press Space.'; }
  else if (/[A-Z]/.test(char)) { keys=['Shift',char]; message=`Hold Shift and press ${char}.`; }
  else if (char) { keys=[char]; message=`Type ${char}.`; }
  else { guide.hidden=true; return; }
  document.getElementById('keyboard-instruction').textContent=message;
  const row=document.getElementById('keyboard-keys'); row.replaceChildren();
  keys.forEach((key,i)=>{ if(i && keys[0]==='Shift') row.append(document.createTextNode('+')); const k=document.createElement('kbd'); k.textContent=key; if(char==="'" && key!==keys[2]) k.classList.add('key-neighbor'); row.append(k); });
  guide.hidden=false;
}
export function namingHint() {
  if (activityComplete('naming')) return {element:document.getElementById('tab-home'),arrow:'↑',text:'Click Home',highlight:true};
  const value=input.value.trim();
  const ready=step()===0 ? validName(value) && value.toLocaleLowerCase()===state.playerName.trim().toLocaleLowerCase() : value===expected();
  if (ready) return {element:document.getElementById('naming-ok'),arrow:'↑',text:'Click OK',highlight:true};
  keyboardHint(); return {element:input,arrow:'←',text:'Type here',highlight:true};
}
export function setupNaming(progress, attempt) {
  onProgress=progress; onAttempt=attempt;
  input.addEventListener('input',()=>{ feedback.textContent=''; guide.hidden=true; onAttempt?.(); });
  form.addEventListener('submit',e=>{
    e.preventDefault(); if(activityComplete('naming')) return;
    const value=input.value.trim();
    if(step()===0) {
      if(!validName(value)) { feedback.textContent='Start each name with a capital letter.'; keyboardHint(); input.focus(); return; }
      if(value.toLocaleLowerCase()!==state.playerName.trim().toLocaleLowerCase() && value!==capitalizeName(state.playerName)) { feedback.textContent='Copy your name above.'; keyboardHint(); input.focus(); return; }
      practiceCorrectedName(value); renderNaming(true); onProgress?.('Name capitalized. Copy the orchard name.'); input.focus();
    } else {
      if(value!==expected()) { feedback.textContent='Make your typing match the name above.'; keyboardHint(); input.focus(); return; }
      practiceOrchardName(value); renderNaming(true); onProgress?.('Orchard named. Return to Home.');
    }
  });
  renderNaming(true);
}
