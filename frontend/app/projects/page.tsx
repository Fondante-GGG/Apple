import type { Metadata } from 'next';
import { ArticleList, Ask } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/projects', 'Проекты');
export default async function Projects() {
  const { t, articles } = await getCatalog(), items = articles.filter(a => a.kind === 'project');
  return <><div className="wrap page"><h1>{t('Проекты')}</h1>{items.length ? <ArticleList items={items} /> : <div className="empty"><p>{t('Скоро здесь появятся объекты с нашими профилями.')}</p></div>}</div><Ask topic="Вопрос по проекту" /></>;
}
