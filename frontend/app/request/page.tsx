import type { Metadata } from 'next';
import { RequestForm } from '@/components/RequestForm';
import { getCatalog, pageMeta } from '@/lib/api';

export const generateMetadata = (): Promise<Metadata> => pageMeta('/request', 'Заявка', { robots: { index: false } });

export default async function RequestPage() {
  const { t, products, decors } = await getCatalog();
  return <div className="wrap page"><h1>{t('Заявка на расчёт')}</h1><RequestForm products={products} decors={decors} /></div>;
}
