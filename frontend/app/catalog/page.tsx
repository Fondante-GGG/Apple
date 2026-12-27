import type { Metadata } from 'next';
import Form from 'next/form';
import { Link } from '@/components/i18n';
import { ProductCard } from '@/components/ProductCard';
import { getCatalog, pageMeta } from '@/lib/api';

export const generateMetadata = (): Promise<Metadata> => pageMeta('/catalog', 'Каталог');
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams, category = one(params.category), system = one(params.system), q = one(params.q).trim().slice(0, 80);
  const { categories, products, t, lang } = await getCatalog();
  const needle = q.toLowerCase();
  const pool = products.filter(p => (!system || !p.system || p.system === system) && (!needle || `${p.name} ${p.text}`.toLowerCase().includes(needle)));
  const found = category ? pool.filter(p => p.category === category) : pool;
  const list = one(params.view) === 'list';
  const href = (c: string, s = system, l = list) => { const u = new URLSearchParams({ ...(c && { category: c }), ...(s && { system: s }), ...(q && { q }), ...(l && { view: 'list' }) }); return '/catalog' + (u.size ? '?' + u : ''); };
  const current = categories.find(c => c.slug === category);
  return (
    <div className="wrap page">
      <div className="catalog-head">
        <h1>{current?.name ?? t('Каталог')}</h1>
        <Form action={lang === 'ky' ? '/ky/catalog' : '/catalog'} className="search" role="search">
          {category && <input type="hidden" name="category" value={category} />}
          {list && <input type="hidden" name="view" value="list" />}
          {system && <input type="hidden" name="system" value={system} />}
          <input key={q} type="search" name="q" defaultValue={q} placeholder={t('Например, штапик')} aria-label={t('Поиск по каталогу')} />
          <button className="button small">{t('Найти')}</button>
        </Form>
      </div>
      <nav className="filters" aria-label={t('Категории')}>
        {[{ slug: '', name: t('Все') }, ...categories].map(c => <Link key={c.slug} href={href(c.slug)} aria-current={c.slug === category ? 'page' : undefined}>{c.name} <small>{c.slug ? pool.filter(p => p.category === c.slug).length : pool.length}</small></Link>)}
      </nav>
      <nav className="filters systems-filter" aria-label={t('Система профиля')}>
        {[['', t('Любая система')], ['60', t('60 мм')], ['70', t('70 мм')]].map(([s, name]) => <Link key={s} href={href(category, s)} aria-current={s === system ? 'page' : undefined}>{name}</Link>)}
      </nav>
      <div className="toolbar">
        <p role="status">{t('Найдено')}: <b>{found.length}</b> {(category || system || q) && <Link href="/catalog">{t('Сбросить')}</Link>}</p>
        <nav aria-label={t('Вид каталога')}><Link href={href(category, system, false)} aria-current={!list ? 'true' : undefined} scroll={false}>{t('Плитка')}</Link><Link href={href(category, system, true)} aria-current={list ? 'true' : undefined} scroll={false}>{t('Список')}</Link></nav>
      </div>
      {found.length
        ? <div className={list ? 'grid as-list' : 'grid'}>{found.map((p, i) => <ProductCard key={p.slug} product={p} eager={i < 4} />)}</div>
        : <div className="empty"><h2>{t('Ничего не нашлось')}</h2><p>{t('Измените запрос или посмотрите весь каталог.')}</p><Link className="button ghost" href="/catalog">{t('Показать всё')}</Link></div>}
    </div>
  );
}
