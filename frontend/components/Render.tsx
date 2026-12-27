import Image from 'next/image';
import renders from '@/lib/renders.json';
import type { Decor, Product } from '@/lib/types';
import { Profile } from './Profile';

const colors: Record<string, string> = renders.decors;

/** Студийный рендер товара. Для товаров, добавленных в админке, рисуем профиль по сечению. */
export function Render({ product: p, sizes, label = p.name, eager }: { product: Product; sizes: string; label?: string; eager?: boolean }) {
  return <span className="render">{renders.products.includes(p.slug)
    ? <Image src={`/renders/${p.slug}.webp`} alt={label} width={900} height={900} sizes={sizes} loading={eager ? 'eager' : 'lazy'} />
    : <Profile shape={p.shape} label={label} />}</span>;
}

/** Рама в выбранном декоре. Новый или перекрашенный в админке декор рисуется по сечению. */
export function DecorImage({ product, decor, hidden }: { product: Product; decor: Decor; hidden?: boolean }) {
  const label = `${product.name}, ${decor.name}`;
  return <span className="render" aria-hidden={hidden || undefined}>{product.slug === renders.decorProduct && colors[decor.slug] === decor.color
    ? <Image src={`/renders/decor-${decor.slug}.webp`} alt={label} width={900} height={900} sizes="(max-width: 960px) 100vw, 700px" />
    : <Profile shape={product.shape} decor={decor} label={label} />}</span>;
}
