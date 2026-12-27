'use client';
import { useSyncExternalStore } from 'react';

export type Line = { product: string; decor: string | null; quantity: number };
const KEY = 'apple-request', EMPTY: Line[] = [];
const listeners = new Set<() => void>();
let lines: Line[] | null = null;

function read(): Line[] {
  if (lines) return lines;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    lines = Array.isArray(raw) ? raw.filter(l => typeof l?.product === 'string' && l.quantity > 0) : [];
  } catch { lines = []; }
  return lines!;
}
function write(next: Line[]) {
  lines = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* приватный режим: список живёт до закрытия вкладки */ }
  listeners.forEach(l => l());
}
function subscribe(cb: () => void) {
  const other = (e: StorageEvent) => { if (e.key === KEY) { lines = null; cb(); } };
  listeners.add(cb); window.addEventListener('storage', other);
  return () => { listeners.delete(cb); window.removeEventListener('storage', other); };
}
const same = (a: Line, b: Line) => a.product === b.product && a.decor === b.decor;

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const clampQty = (n: number) => Math.min(100000, Math.max(1, Math.round(n) || 1));
export function addLine(line: Line) {
  const now = read(), found = now.find(l => same(l, line));
  write(found ? now.map(l => l === found ? { ...l, quantity: clampQty(l.quantity + line.quantity) } : l) : [...now, line]);
}
export const setQty = (line: Line, quantity: number) => write(read().map(l => same(l, line) ? { ...l, quantity: clampQty(quantity) } : l));
export const removeLine = (line: Line) => write(read().filter(l => !same(l, line)));
export const clearCart = () => write([]);
