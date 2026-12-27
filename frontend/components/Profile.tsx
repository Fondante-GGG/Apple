import { useId } from 'react';
import { profile } from '@/lib/render.mjs';
import type { Decor, Shape } from '@/lib/types';

/** Объёмный рисунок профиля; боковые грани окрашиваются в выбранный декор. */
export function Profile({ shape, decor, label, pad = 60 }: { shape: Shape; decor?: Decor; label: string; pad?: number }) {
  const id = 'p' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const html = profile({ shape }, { id, pad, decor: decor && { c: decor.color, wood: decor.wood || undefined } });
  return <svg viewBox="0 0 1000 1000" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: html }} />;
}
