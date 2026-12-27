import type { Shape } from './types';
export function profile(p: { shape: Shape }, opt?: {
  id?: string; size?: number; pad?: number; shadow?: boolean;
  decor?: { c: string; wood?: string }; logos?: { color: string; white: string };
}): string;
export function backdrop(): string;
export function svg(inner: string, label: string): string;
