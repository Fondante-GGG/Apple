import type { Metadata } from 'next';
import Image from 'next/image';
import { Link } from '@/components/i18n';
import { notFound } from 'next/navigation';
import { ArticleList, Ask, formatDate, Prose } from '@/components/blocks';
import { getCatalog } from '@/lib/api';
type Props = { params: Promise<{ slug: string }> };
const load = async (params: Props['params']) => { const { slug } = await params, { articles, t, lang } = await getCatalog(); return { articles, t, lang, a: articles.find(x => x.slug === slug) }; };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { a, t, lang } = await load(params);
  return a ? { title: a.title, description: a.excerpt, alternates: { canonical: `${lang === 'ky' ? '/ky' : ''}/news/${a.slug}`, languages: { ru: `/news/${a.slug}`, ky: `/ky/news/${a.slug}` } } } : { title: t('Страница не найдена') };
}
export default async function ArticlePage({ params }: Props) {
  const { a, articles, t, lang } = await load(params);
  if (!a) notFound();
  const more = articles.filter(x => x.slug !== a.slug && x.kind === a.kind).slice(0, 3);
  const section = { project: ['/projects', 'Проекты'], news: ['/news', 'Новости'], article: ['/articles', 'Статьи'] }[a.kind];
  return <><article className="wrap page reading"><nav className="crumbs" aria-label={t('Путь')}><Link href={section[0]}>{t(section[1])}</Link></nav>
    <h1>{a.title}</h1><time dateTime={a.date}>{formatDate(a.date, lang)}</time>{a.image && <Image src={a.image} alt="" width={1000} height={600} unoptimized />}<Prose text={a.body} /></article>
    {more.length > 0 && <section className="wrap block"><h2>{t('Читайте также')}</h2><ArticleList items={more} /></section>}<Ask /></>;
}
