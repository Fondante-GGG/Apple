import Image from 'next/image';
import photos from '@/lib/catalog-photos.json';
import renders from '@/lib/renders.json';
import { Drawing } from './Drawing';
import { Render } from './Render';
import type { Product } from '@/lib/types';

const imported: Record<string, string> = photos.products;
const sources: Record<string, { drawing: string }> = photos.photos;
/** Чертёж строения из каталога: имя файла совпадает с именем импортированного фото. */
const drawingOf = (p: Product) => sources[imported[p.slug]?.split('/').pop()?.replace('.webp', '') ?? '']?.drawing;
export const hasCatalogPhoto = (p: Product) => !!imported[p.slug];
export const imageOf = (p: Product) => p.image || imported[p.slug] || `/images/${p.slug}.webp`;

/** Ни загруженного, ни импортированного фото нет: показываем свой 3D-рендер на бирюзовом фоне. */
export const hasRender = (p: Product) => !p.image && !hasCatalogPhoto(p) && renders.products.includes(p.slug);

export function ProductPhoto({ product, eager, drawing, className = '', sizes = '(max-width: 640px) 50vw, 300px' }: {
  product: Product; eager?: boolean; /** Показывать строение при наведении на карточку */ drawing?: boolean; className?: string; sizes?: string;
}) {
  if (hasRender(product)) return <span className={`product-photo is-render ${drawing ? 'has-drawing ' : ''}${className}`}><Render product={product} sizes={sizes} eager={eager} />
    {drawing && <span className="product-photo-drawing" aria-hidden="true"><Drawing shape={product.shape} label={product.name} /></span>}</span>;
  const section = drawing ? drawingOf(product) : undefined;
  return (
    <span className={`product-photo ${section ? 'has-drawing ' : ''}${className}`}>
      <Image className="product-photo-source" src={imageOf(product)} alt={product.name} fill
        sizes={sizes} loading={eager ? 'eager' : 'lazy'} unoptimized={!!product.image} />
      {section && <Image className="product-photo-drawing" src={section} alt="" fill sizes={sizes} />}
      {!product.image && hasCatalogPhoto(product) && (
        <span className="product-photo-brand">
          <Image src="/catalog-logo.png" alt="APPLE PROFILES" width={1500} height={385} unoptimized />
        </span>
      )}
    </span>
  );
}
