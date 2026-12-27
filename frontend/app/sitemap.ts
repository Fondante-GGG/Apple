import type { MetadataRoute } from 'next';
import { getCatalog } from '@/lib/api';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? 'http://localhost:3100';
  const { products, articles } = await getCatalog();
  return ['', '/catalog', '/services', '/partners', '/developers', '/decors', '/documents', '/privacy', '/company', '/news', '/articles', '/contacts', '/systems/60', '/systems/70', ...products.map(p => `/catalog/${p.slug}`), ...articles.map(a => `/news/${a.slug}`)].flatMap(u => [u, `/ky${u}`]).map(u => ({ url: base + u }));
}
