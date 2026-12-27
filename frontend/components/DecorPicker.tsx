'use client';
import { useT } from './i18n';
import type { Decor } from '@/lib/types';

export function DecorPicker({ decors, value, onChange, name }: { decors: Decor[]; value?: string; onChange: (slug: string) => void; name: string }) {
  const t = useT();
  return (
    <fieldset className="decors">
      <legend>{t('Декор')}: <b>{decors.find(d => d.slug === value)?.name}</b></legend>
      {decors.map(d => (
        <label key={d.slug} title={d.name}>
          <input type="radio" name={name} checked={d.slug === value} onChange={() => onChange(d.slug)} aria-label={d.name} />
          <span style={{ background: d.wood ? `repeating-linear-gradient(100deg, ${d.color} 0 5px, ${d.wood} 5px 6px)` : d.color }} />
        </label>
      ))}
    </fieldset>
  );
}
