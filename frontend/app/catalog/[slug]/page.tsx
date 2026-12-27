import type { Metadata } from 'next';
import { Link } from '@/components/i18n';
import { notFound } from 'next/navigation';
import { imageOf } from '@/components/ProductPhoto';
import { ProductCard } from '@/components/ProductCard';
import { Ask } from '@/components/blocks';
import { ProductView } from '@/components/ProductView';
import { getCatalog } from '@/lib/api';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { products, t, lang } = await getCatalog(), p = products.find(x => x.slug === slug);
  if (!p) return { title: t('Страница не найдена') };
  return { title: p.name, description: p.text, alternates: { canonical: `${lang === 'ky' ? '/ky' : ''}/catalog/${slug}`, languages: { ru: `/catalog/${slug}`, ky: `/ky/catalog/${slug}` } }, openGraph: { title: p.name, description: p.text, images: [`/images/${p.slug}.webp`] } };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params, { t, products, decors, categories } = await getCatalog();
  const product = products.find(p => p.slug === slug);
  if (!product) notFound();
  const category = categories.find(c => c.slug === product.category);
  const related = products.filter(p => p.category === product.category && p.slug !== slug).slice(0, 4);
  return (<>
    <div className="wrap page">
      <nav className="crumbs" aria-label={t('Путь')}><Link href="/catalog">{t('Каталог')}</Link>{category && <Link href={`/catalog?category=${category.slug}`}>{category.name}</Link>}</nav>
      <ProductView key={slug} product={product} decors={decors} category={category?.name} />
      {related.length > 0 && <section className="block"><h2>{t('Из этого же раздела')}</h2><div className="grid">{related.map(p => <ProductCard key={p.slug} product={p} />)}</div></section>}
    </div>
    <Ask topic={`Вопрос о товаре: ${product.name}`} title="Узнать цену и наличие" />
  </>);
}
