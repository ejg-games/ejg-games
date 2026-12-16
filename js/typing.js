// Native text input with a visual, character-by-character copy guide.
// The actual input remains available to the keyboard, IME and assistive technology.
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
export const letters = text => segmenter ? [...segmenter.segment(text)].map(s=>s.segment) : Array.from(text);
export const matchesCopy = (value,target) => value.normalize('NFC') === target.normalize('NFC');
// Physical key legends use the standard US Chromebook keyboard layout.
const shifted = {"~": "`", "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", "\"": "'", "<": ",", ">": ".", "?": "/"};
const dual = Object.fromEntries(Object.entries(shifted).map(([upper,lower])=>[lower,upper]));
const key = (label, upper='', active='') => ({label,upper,active});
function keysFor(ch) {
  if(ch===' ') return [key('Space')];
  if(Object.hasOwn(shifted,ch)) return [key('⇧ Shift'), '+', key(shifted[ch],ch,'upper')];
  if(Object.hasOwn(dual,ch)) return [key(ch,dual[ch],'lower')];
  if(/^[A-Z]$/.test(ch)) return [key('⇧ Shift'), '+', key(ch)];
  return [key(/^[a-z]$/.test(ch)?ch.toUpperCase():ch)];
}
const isSpecial = ch => !!ch && (/^\p{Lu}$/u.test(ch) || /[\p{P}\p{S}]/u.test(ch));
export function createCopyField(input) {
  const shell=document.createElement('div'); shell.className='copy-field';
  const viewport=document.createElement('div'); viewport.className='copy-viewport'; viewport.setAttribute('aria-hidden','true');
  const line=document.createElement('div'); line.className='copy-line'; viewport.append(line);
  const description=document.createElement('span'); description.className='copy-sr'; description.id=`${input.id}-copy-description`;
  const originalDescription=input.getAttribute('aria-describedby') || '';
  const originalMaxLength=input.maxLength;
  const control=document.createElement('div'); control.className='copy-control';
  const guide=document.createElement('div'); guide.className='copy-key-guide'; guide.hidden=true;
  guide.setAttribute('role','img');
  input.before(shell); shell.append(control,guide,description); control.append(viewport,input); input.classList.add('copy-input');
  let target=null, frame=0, composing=false;
  function sync(){ viewport.scrollLeft=input.scrollLeft; }
  function updateGuide(force=false){
    guide.hidden=true;
    if(target===null || composing || matchesCopy(input.value,target)) return;
    const actual=letters(input.value), wanted=letters(target);
    let i=0; while(i<actual.length && i<wanted.length && matchesCopy(actual[i],wanted[i])) i++;
    const ch=wanted[i], wrong=i<actual.length;
    if(!force && !wrong && !isSpecial(ch)) return;
    const sequence=[];
    // A missing symbol is an insertion, not a replacement. Preserve letters typed after it.
    const missing=wrong && ch && /[\p{P}\p{S}]/u.test(ch) &&
      actual.slice(i).every((v,j)=>wanted[i+j+1]!==undefined && matchesCopy(v,wanted[i+j+1]));
    const start=input.selectionStart ?? input.value.length, end=input.selectionEnd ?? start;
    const offset=actual.slice(0,i).join('').length;
    const after=offset+(actual[i]?.length||0);
    if(wrong){
      if(missing){
        if(start!==offset || end!==offset) sequence.push(key(start>offset?'←':'→'),'→');
      } else if(start===offset && end===after) {
        if(!ch) sequence.push(key('⌫ Backspace'));
      } else {
        if(end!==after || start!==end) sequence.push(key(end>after?'←':'→'),'→');
        sequence.push(key('⌫ Backspace'));
        if(ch) sequence.push('→');
      }
    } else if(start!==input.value.length || start!==end) {
      sequence.push(key('→'),'→');
    }
    if(ch) sequence.push(...keysFor(ch));
    if(!sequence.length)return;
    guide.replaceChildren();
    for(const item of sequence){
      if(typeof item==='string'){
        const sep=document.createElement('span'); sep.className='copy-key-separator'; sep.textContent=item; guide.append(sep);
      }else{
        const cap=document.createElement('kbd'); cap.className='copy-key';
        if(item.upper){
          cap.classList.add('copy-key-dual');
          for(const [part,label] of [['upper',item.upper],['lower',item.label]]){
            const span=document.createElement('span'); span.textContent=label;
            if(part===item.active) span.className='copy-key-active'; cap.append(span);
          }
        } else { cap.textContent=item.label; }
        guide.append(cap);
      }
    }
    guide.setAttribute('aria-label','Keyboard hint: '+sequence.map(item=>typeof item==='string'?item==='+'?'plus':'then':item.active==='upper'?item.upper:item.label).join(' '));
    guide.hidden=false;
  }
  function paint(){
    if(target===null)return;
    const actual=letters(input.value), wanted=letters(target); const frag=document.createDocumentFragment();
    for(let i=0;i<Math.max(actual.length,wanted.length);i++){
      const ch=document.createElement('span'); const typed=i<actual.length;
      ch.textContent=typed?actual[i]:wanted[i];
      ch.className=typed?(i<wanted.length&&matchesCopy(actual[i],wanted[i])?'copy-correct':'copy-wrong'):'copy-pending';
      if(!typed&&i===actual.length)ch.classList.add('copy-next');
      if(typed&&ch.classList.contains('copy-wrong')&&actual[i]===' ')ch.classList.add('copy-wrong-space');
      frag.append(ch);
    }
    line.replaceChildren(frag); shell.classList.toggle('copy-matched',matchesCopy(input.value,target)); sync();
    cancelAnimationFrame(frame); frame=requestAnimationFrame(sync); updateGuide();
  }
  function setTarget(value){
    target=value; shell.classList.toggle('copy-enabled',value!==null); viewport.hidden=value===null;
    description.textContent=value===null?'':`Copy exactly: ${value}`;
    input.setAttribute('aria-describedby',[originalDescription,value===null?'':description.id].filter(Boolean).join(' '));
    if(value!==null){input.maxLength=Math.max(originalMaxLength, value.length+12);paint();}else{if(originalMaxLength>=0)input.maxLength=originalMaxLength;else input.removeAttribute('maxlength');line.replaceChildren();shell.classList.remove('copy-matched');guide.hidden=true;}
  }
  input.addEventListener('input',paint); input.addEventListener('scroll',sync); input.addEventListener('keyup',()=>{sync();updateGuide(!guide.hidden);}); input.addEventListener('click',()=>{sync();updateGuide(!guide.hidden);}); input.addEventListener('focus',paint); input.addEventListener('compositionstart',()=>{composing=true;guide.hidden=true;}); input.addEventListener('compositionend',()=>{composing=false;paint();});
  return {setTarget,paint,showHint:()=>updateGuide(true)};
}
