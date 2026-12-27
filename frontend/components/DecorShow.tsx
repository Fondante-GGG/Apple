'use client';
import { useT } from './i18n';
import { useState } from 'react';
import { DecorImage } from './Render';
import type { Decor, Product } from '@/lib/types';

export function DecorShow({ product, decors }: { product: Product; decors: Decor[] }) {
  const t = useT();
  const [slug, setSlug] = useState((decors[1] ?? decors[0]).slug);
  return (
    <div className="decor-show">
      <div className="decor-stage">{decors.map(d => <DecorImage key={d.slug} product={product} decor={d} hidden={d.slug !== slug} />)}</div>
      <div><h2>{t('Один профиль, декоров: {n}', { n: decors.length })}</h2><p>{t('Нажмите на цвет и посмотрите, как меняется рама.')}</p>
        <div className="decor-list">{decors.map(d => (
          <button key={d.slug} aria-pressed={d.slug === slug} onClick={() => setSlug(d.slug)}>
            <span style={{ background: d.wood ? `repeating-linear-gradient(100deg, ${d.color} 0 5px, ${d.wood} 5px 6px)` : d.color }} />{d.name}</button>))}</div></div>
    </div>
  );
}
