import type { Metadata } from 'next';
import { ArticleList } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/news', 'Новости');
export default async function News() {
  const { t, articles } = await getCatalog(), items = articles.filter(a => a.kind === 'news');
  return <div className="wrap page"><h1>{t('Новости')}</h1>{items.length ? <ArticleList items={items} /> : <div className="empty"><p>{t('Публикаций пока нет.')}</p></div>}</div>;
}
