// One stable ID and one position (percent of the artwork) for each apple.
export const APPLES = [
  { id: 'a1', x: 34, y: 12 }, { id: 'a2', x: 63, y: 16 },
  { id: 'a3', x: 21, y: 29 }, { id: 'a4', x: 49, y: 31 },
  { id: 'a5', x: 75, y: 35 }, { id: 'a6', x: 30, y: 45 },
  { id: 'a7', x: 62, y: 49 }, { id: 'a8', x: 20, y: 62 },
  { id: 'a9', x: 46, y: 64 }, { id: 'a10', x: 73, y: 66 }
];
const KEY = 'apple-orchard-v1';
export const state = { picked: new Set() };
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (Array.isArray(saved)) state.picked = new Set(saved.filter(id => APPLES.some(a => a.id === id)));
} catch { /* Game still works if storage is blocked. */ }
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...state.picked])); } catch {}
}
export function pick(id) {
  if (state.picked.has(id) || !APPLES.some(a => a.id === id)) return false;
  state.picked.add(id); save(); return true;
}
export function reset() { state.picked.clear(); save(); }
export function complete() { return state.picked.size === APPLES.length; }
