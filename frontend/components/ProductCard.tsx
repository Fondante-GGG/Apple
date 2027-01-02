'use client';
import { Link, useT } from './i18n';
import { som } from '@/lib/market';
import type { Product } from '@/lib/types';
import { ProductPhoto } from './ProductPhoto';

export function ProductCard({ product: p, eager }: { product: Product; eager?: boolean }) {
  const t = useT();
  return (
    <Link href={`/catalog/${p.slug}`} className="card">
      <ProductPhoto product={p} eager={eager} drawing sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 300px" />
      <h3>{p.name}</h3>
      <p>{p.text}</p>
      {p.price && <b className="card-price">{som(p.price)} {t('сом')} / {p.unit}</b>}
    </Link>
  );
}
