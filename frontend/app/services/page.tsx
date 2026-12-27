import type { Metadata } from 'next';
import { Link } from '@/components/i18n';
import { Ask, Prose } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/services', 'Услуги');
export default async function Services() {
  const { t, services } = await getCatalog();
  return <><div className="wrap page"><h1>{t('Услуги')}</h1><p className="lead">{t('От списка профилей до доставки на объект.')}</p>
    <div className="services">{services.map(s => <article key={s.slug} id={s.slug}><h2>{s.name}</h2><div><p className="strong">{s.text}</p><Prose text={s.body} />{s.slug === 'laminaciya' && <Link href="/decors">{t('Посмотреть декоры')}</Link>}</div></article>)}</div>
  </div><Ask topic="Вопрос об услугах" /></>;
}
