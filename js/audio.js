// No downloads or remote assets. Audio is optional, and speech is user initiated.
let context, enabled=true;
try { enabled=localStorage.getItem('orchard-sound')!=='off'; } catch {}
const button=document.getElementById('sound'), listen=document.getElementById('listen');
function sync(){ button.setAttribute('aria-pressed',String(enabled)); button.querySelector('span').textContent=enabled?'Sound on':'Sound off'; }
export function tone(done=false) {
  if(!enabled) return;
  try {
    const Audio=window.AudioContext||window.webkitAudioContext; if(!Audio) return;
    context ||= new Audio(); if(context.state==='suspended') context.resume().catch(()=>{});
    const t=context.currentTime; (done?[523.25,659.25,783.99]:[660]).forEach((freq,i)=>{
      const osc=context.createOscillator(), gain=context.createGain(), start=t+i*.105;
      osc.type='sine'; osc.frequency.value=freq; gain.gain.setValueAtTime(.0001,start); gain.gain.exponentialRampToValueAtTime(.075,start+.018); gain.gain.exponentialRampToValueAtTime(.0001,start+.18); osc.connect(gain); gain.connect(context.destination); osc.start(start); osc.stop(start+.2);
    });
  } catch {}
}
export function stopSpeech(){ if('speechSynthesis' in window) window.speechSynthesis.cancel(); }
export function setupAudio(getInstruction){
  sync(); button.addEventListener('click',()=>{ enabled=!enabled; try{localStorage.setItem('orchard-sound',enabled?'on':'off');}catch{} sync(); if(enabled) tone(); });
  if(!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)){ listen.disabled=true; listen.title='Spoken instructions are unavailable'; return; }
  listen.addEventListener('click',()=>{
    stopSpeech(); const utterance=new SpeechSynthesisUtterance(getInstruction()); utterance.lang='en-US'; utterance.rate=.82;
    const voice=window.speechSynthesis.getVoices().find(v=>v.localService && /^en-US/i.test(v.lang)) || window.speechSynthesis.getVoices().find(v=>v.localService && /^en/i.test(v.lang));
    if(voice) utterance.voice=voice;
    utterance.onerror=e=>{ if(!['canceled','interrupted'].includes(e.error)) document.getElementById('announcement').textContent='Spoken instructions are unavailable on this device.'; };
    window.speechSynthesis.speak(utterance);
  });
}
