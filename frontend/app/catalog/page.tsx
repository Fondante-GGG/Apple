import type { Metadata } from 'next';
import Form from 'next/form';
import { Link } from '@/components/i18n';
import { ProductCard } from '@/components/ProductCard';
import { SystemBar } from '@/components/SystemBar';
import { getCatalog, pageMeta } from '@/lib/api';

export const generateMetadata = (): Promise<Metadata> => pageMeta('/catalog', 'Каталог');
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? '';

const views = [
  { id: '', name: 'Плитка', icon: 'M3 3h4v4H3zM10 3h4v4h-4zM17 3h4v4h-4zM3 10h4v4H3zM10 10h4v4h-4zM17 10h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4z' },
  { id: 'large', name: 'Крупная плитка', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
  { id: 'list', name: 'Список', icon: 'M3 4h4v4H3zM11 6h10M3 14h4v4H3zM11 16h10' },
] as const;

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams, category = one(params.category), system = one(params.system), q = one(params.q).trim().slice(0, 80);
  const { categories, products, t, lang } = await getCatalog();
  const needle = q.toLowerCase();
  const matches = (p: { name: string; text: string }) => !needle || `${p.name} ${p.text}`.toLowerCase().includes(needle);
  const pool = products.filter(p => (!system || !p.system || p.system === system) && matches(p));
  const found = category ? pool.filter(p => p.category === category) : pool;
  const view = views.find(v => v.id === one(params.view))?.id ?? '', list = view === 'list';
  const bySystem = (id: string) => products.filter(p => (!id || !p.system || p.system === id) && (!category || p.category === category) && matches(p)).length;
  const href = (c: string, s = system, v: string = view) => { const u = new URLSearchParams({ ...(c && { category: c }), ...(s && { system: s }), ...(q && { q }), ...(v && { view: v }) }); return '/catalog' + (u.size ? '?' + u : ''); };
  const current = categories.find(c => c.slug === category);
  const soon = !!current && !products.some(p => p.category === category); // раздел есть, товаров ещё нет
  return (
    <div className="wrap page">
      <div className="catalog-head">
        <h1>{current?.name ?? t('Каталог')}</h1>
        <Form action={lang === 'ky' ? '/ky/catalog' : '/catalog'} className="search" role="search">
          {category && <input type="hidden" name="category" value={category} />}
          {view && <input type="hidden" name="view" value={view} />}
          {system && <input type="hidden" name="system" value={system} />}
          <input key={q} type="search" name="q" defaultValue={q} placeholder={t('Например, штапик')} aria-label={t('Поиск по каталогу')} />
          <button className="button small">{t('Найти')}</button>
        </Form>
      </div>
      {!soon && <SystemBar system={system} products={products} t={t} />}
      {!soon && <div className="toolbar">
        <nav className="system-tabs" aria-label={t('Система профиля')}>
          {[['', t('Любая система')], ['60', t('60 мм')], ['70', t('70 мм')]].map(([s, name]) => <Link key={s} href={href(category, s)} aria-current={s === system ? 'page' : undefined} scroll={false}>{name} <small>{bySystem(s)}</small></Link>)}
        </nav>
        <nav className="views" aria-label={t('Вид каталога')}>
          {views.map(v => <Link key={v.id} href={href(category, system, v.id)} aria-label={t(v.name)} title={t(v.name)} aria-current={v.id === view ? 'true' : undefined} scroll={false}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={v.icon} /></svg></Link>)}
        </nav>
      </div>}
      <div className={`catalog-body${soon ? ' is-soon' : ''}`}>
        <aside className="side">
          <nav aria-label={t('Категории')}>
            {[{ slug: '', name: t('Все комплектующие') }, ...categories].map(c => <Link key={c.slug} href={href(c.slug)} aria-current={c.slug === category ? 'page' : undefined} scroll={false}>{c.name} <small>{c.slug ? pool.filter(p => p.category === c.slug).length : pool.length}</small></Link>)}
          </nav>
          <p><span role="status">{t('Показано')}: <b>{found.length}</b></span> {(category || system || q) && <Link href="/catalog" scroll={false}>{t('Сбросить')}</Link>}</p>
        </aside>
        {found.length
          ? <div className={`grid${list ? ' as-list' : view === 'large' ? ' as-large' : ''}`}>{found.map((p, i) => <ProductCard key={p.slug} product={p} eager={i < 4} />)}</div>
          : soon ? <div className="empty"><h2>{t('Товары скоро появятся')}</h2><p>{t('Мы готовим этот раздел. Напишите нам, и менеджер расскажет о профилях и цене.')}</p><Link className="button" href="/contacts#ask">{t('Задать вопрос')}</Link></div>
          : <div className="empty"><h2>{t('Ничего не нашлось')}</h2><p>{t('Измените запрос или посмотрите весь каталог.')}</p><Link className="button ghost" href="/catalog">{t('Показать всё')}</Link></div>}
      </div>
    </div>
  );
}
