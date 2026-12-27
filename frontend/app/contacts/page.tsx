import type { Metadata } from 'next';
import { Ask, FaqList } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/contacts', 'Контакты');
const tel = (p: string) => 'tel:' + p.replace(/[^\d+]/g, '');
export default async function Contacts() {
  const { t, site, dealers, faq } = await getCatalog(), cities = [...new Set(dealers.map(d => d.city))];
  const rows = [
    site.phone && ['Телефон', <a key="p" href={tel(site.phone)}>{site.phone}</a>], site.whatsapp && ['WhatsApp', <a key="w" href={`https://wa.me/${site.whatsapp}`}>{t('Написать')}</a>],
    site.telegram && ['Telegram', <a key="t" href={site.telegram}>{t('Написать')}</a>], site.instagram && ['Instagram', <a key="i" href={site.instagram}>{t('Открыть')}</a>],
    site.email && ['Почта', <a key="e" href={`mailto:${site.email}`}>{site.email}</a>], site.address && ['Адрес', site.address], site.hours && ['Часы работы', site.hours],
  ].filter(r => !!r) as [string, React.ReactNode][];
  return <><div className="wrap page"><h1>{t('Контакты')}</h1>
    {rows.length ? <dl className="contacts">{rows.map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{v}</dd></div>)}</dl> : <p className="lead">{t('Оставьте номер в форме ниже, и мы перезвоним.')}</p>}
    {cities.length > 0 && <section className="block"><h2>{t('Офисы и дилеры')}</h2><div className="groups">{cities.map(c => <div key={c}><h3>{c}</h3>{dealers.filter(d => d.city === c).map(d => <p key={d.id}><b>{d.name}</b><br />{d.address}{d.phone && <><br /><a href={tel(d.phone)}>{d.phone}</a></>}</p>)}</div>)}</div></section>}
    {faq.length > 0 && <section className="block narrow"><h2>{t('Частые вопросы')}</h2><FaqList items={faq} /></section>}
  </div><Ask /></>;
}
