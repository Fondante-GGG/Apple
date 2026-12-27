import type { Metadata } from 'next';
import { Ask } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/documents', 'Документы');
export default async function Documents() {
  const { t, documents } = await getCatalog();
  return <><div className="wrap page"><h1>{t('Документы')}</h1>{documents.length
    ? <ul className="docs">{documents.map(d => <li key={d.id}><a href={d.file} target="_blank" rel="noopener">{d.title}</a></li>)}</ul>
    : <div className="empty"><p>{t('Запросите нужный документ через форму, и менеджер его пришлёт.')}</p></div>}</div><Ask topic="Запрос документа" /></>;
}
