// Stable apple IDs and positions (percent of tree artwork).
export const APPLES = [
  { id: 'a1', x: 34, y: 12 }, { id: 'a2', x: 63, y: 16 },
  { id: 'a3', x: 21, y: 29 }, { id: 'a4', x: 49, y: 31 },
  { id: 'a5', x: 75, y: 35 }, { id: 'a6', x: 30, y: 45 },
  { id: 'a7', x: 62, y: 49 }, { id: 'a8', x: 20, y: 62 },
  { id: 'a9', x: 46, y: 64 }, { id: 'a10', x: 73, y: 66 }
];
const KEY = 'apple-orchard-v2';
const NAME_KEY = 'apple-orchard-name';
export const state = { playerName: '', picked: new Set(), collected: new Set(), unlocked: new Set(), closed: new Set(), correctedName: '', orchardName: '' };
const validIds = a => (Array.isArray(a) ? a : []).filter(id => APPLES.some(apple => apple.id === id));
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  state.picked = new Set(validIds(saved.picked ?? JSON.parse(localStorage.getItem('apple-orchard-v1') || '[]')));
  state.collected = new Set(validIds(saved.collected).filter(id => state.picked.has(id)));
  state.unlocked = new Set((Array.isArray(saved.unlocked) ? saved.unlocked : []).filter(id => ['harvest','basket','naming'].includes(id)));
  state.closed = new Set((Array.isArray(saved.closed) ? saved.closed : []).filter(id => ['harvest','basket','naming'].includes(id)));
} catch { /* Storage can be blocked; game still works. */ }
try { state.playerName = sessionStorage.getItem(NAME_KEY) || ''; state.correctedName = sessionStorage.getItem('apple-orchard-corrected') || ''; state.orchardName = sessionStorage.getItem('apple-orchard-sign') || ''; } catch {}
// Names and their related progress are scoped to the current browser tab.
if (!state.playerName) { state.picked.clear(); state.collected.clear(); state.unlocked.clear(); state.closed.clear(); state.correctedName = ''; state.orchardName = ''; }
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ picked: [...state.picked], collected: [...state.collected], unlocked: [...state.unlocked], closed: [...state.closed] })); } catch {}
}
export function setName(name) { const next = name.trim(); if (next !== state.playerName) { setCorrectedName(''); setOrchardName(''); state.closed.delete('naming'); } state.playerName = next; try { sessionStorage.setItem(NAME_KEY, next); } catch {} }
export function setCorrectedName(name) { state.correctedName = name; try { sessionStorage.setItem('apple-orchard-corrected', name); } catch {} }
export function setOrchardName(name) { state.orchardName = name; try { sessionStorage.setItem('apple-orchard-sign', name); } catch {} }
export function namingComplete() { return !!state.orchardName; }
export function pick(id) {
  if (state.picked.has(id) || !APPLES.some(a => a.id === id)) return false;
  state.picked.add(id); save(); return true;
}
export function collect(id) {
  if (!state.picked.has(id) || state.collected.has(id)) return false;
  state.collected.add(id); save(); return true;
}
export function complete() { return state.picked.size === APPLES.length; }
export function basketComplete() { return state.collected.size === APPLES.length; }
export function taskDone(id) { return id === 'name' ? !!state.playerName : id === 'harvest' ? complete() : id === 'basket' ? basketComplete() : id === 'naming' ? namingComplete() : false; }
// Only called on Home, never when the last apple is clicked in an activity.
export function unlockOnHome() {
  if (!state.playerName) return;
  state.unlocked.add('harvest');
  if (complete()) state.unlocked.add('basket');
  if (basketComplete()) state.unlocked.add('naming');
  save();
}
export function reset() { state.picked.clear(); state.collected.clear(); state.unlocked.clear(); state.closed.clear(); setName(''); save(); }
