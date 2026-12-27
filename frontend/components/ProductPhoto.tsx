import Image from 'next/image';
import photos from '@/lib/catalog-photos.json';
import type { Product } from '@/lib/types';

const imported: Record<string, string> = photos.products;
export const hasCatalogPhoto = (p: Product) => !!imported[p.slug];
export const imageOf = (p: Product) => p.image || imported[p.slug] || `/images/${p.slug}.webp`;

export function ProductPhoto({ product, eager, className = '', sizes = '(max-width: 640px) 50vw, 300px' }: {
  product: Product; eager?: boolean; className?: string; sizes?: string;
}) {
  return (
    <span className={`product-photo ${className}`}>
      <Image className="product-photo-source" src={imageOf(product)} alt={product.name} fill
        sizes={sizes} loading={eager ? 'eager' : 'lazy'} unoptimized={!!product.image} />
      {!product.image && hasCatalogPhoto(product) && (
        <span className="product-photo-brand">
          <Image src="/catalog-logo.png" alt="APPLE PROFILES" width={1500} height={385} unoptimized />
        </span>
      )}
    </span>
  );
}
