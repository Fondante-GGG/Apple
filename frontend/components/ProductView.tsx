'use client';
import { Link, useT } from './i18n';
import { useState } from 'react';
import { DecorPicker } from './DecorPicker';
import { Profile } from './Profile';
import { Drawing } from './Drawing';
import { ProductPhoto, hasCatalogPhoto, hasRender } from './ProductPhoto';
import { addLine, clampQty } from '@/lib/cart';
import { som } from '@/lib/market';
import type { Decor, Product } from '@/lib/types';

export function ProductView({ product: p, decors, category }: { product: Product; decors: Decor[]; category?: string }) {
  const t = useT();
  const paintable = p.paintable && decors.length > 0;
  const [slug, setSlug] = useState(decors[0]?.slug);
  const [qty, setQty] = useState('10');
  const [added, setAdded] = useState(false);
  const photograph = !!p.image || hasCatalogPhoto(p) || hasRender(p);
  const [view, setView] = useState<'photo' | 'model' | 'drawing'>(photograph ? 'photo' : 'model');
  const xs = p.shape.outer.map(q => q[0]), ys = p.shape.outer.map(q => q[1]);
  const size = (a: number[]) => Math.round(Math.max(...a) - Math.min(...a));

  function add(e: React.FormEvent) {
    e.preventDefault();
    const quantity = clampQty(Number(qty));
    setQty(String(quantity));
    addLine({ product: p.slug, decor: paintable ? slug ?? null : null, quantity });
    setAdded(true);
  }
  return (
    <div className="product">
      <div>
        <div className="photo-tabs" role="group" aria-label={t('Вид товара')}>
          {([...(photograph ? [['photo', t(hasRender(p) ? 'Вид товара' : 'Фото')]] : []), ['model', t('Подбор декора')], ['drawing', t('Чертёж')]] as const).map(([v, name]) =>
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v as typeof view)}>{name}</button>)}
        </div>
        <div className={`stage${view === 'photo' ? ' stage-photo' : view === 'drawing' ? ' stage-drawing' : ''}`}>
          {view === 'photo' ? <ProductPhoto product={p} eager sizes="(max-width: 900px) 100vw, 55vw" />
            : view === 'drawing' ? <Drawing shape={p.shape} label={p.name} />
            : <Profile shape={p.shape} decor={paintable ? decors.find(d => d.slug === slug) : undefined} label={p.name} />}
        </div>
        {view !== 'photo' && <p className="photo-note">{t('Размеры в миллиметрах, справочные. Точные значения подтвердит менеджер.')}</p>}
      </div>
      <div className="info">
        <h1>{p.name}</h1>
        <p className="lead">{p.text}</p>
        <p className="price">{p.price ? `${som(p.price)} ${t('сом')} / ${p.unit}` : t('Цена по запросу')}</p>
        <dl>
          {category && <div><dt>{t('Раздел')}</dt><dd>{category}</dd></div>}
          <div><dt>{t('Сечение')}</dt><dd>{size(xs)} × {size(ys)} {t('мм')}</dd></div>
          {p.chambers && <div><dt>{t('Камеры')}</dt><dd>{p.chambers}</dd></div>}
        </dl>
        <form onSubmit={add}>
          {paintable && <DecorPicker name="decor" decors={decors} value={slug} onChange={s => { setSlug(s); setAdded(false); setView('model'); }} />}
          <div className="add">
            <label>{t('Количество')}, {p.unit}
              <input type="number" min={1} max={100000} required inputMode="numeric" value={qty} onChange={e => { setQty(e.target.value); setAdded(false); }} />
            </label>
            <button className="button">{t('Добавить в заявку')}</button>
          </div>
          <p className="added" role="status">{added && <>{t('Добавлено.')} <Link href="/request">{t('Перейти к заявке')}</Link></>}</p>
        </form>
      </div>
    </div>
  );
}
