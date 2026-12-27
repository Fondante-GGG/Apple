import type { Metadata } from 'next';
import { Ask } from '@/components/blocks';
import { DecorShow } from '@/components/DecorShow';
import { DecorImage } from '@/components/Render';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/decors', 'Декоры');
export default async function Decors() {
  const { t, decors, products } = await getCatalog();
  const frame = products.find(p => p.paintable && p.system === '70') ?? products.find(p => p.paintable);
  return <><div className="wrap page"><h1>{t('Декоры')}</h1><p className="lead">{t('Цветная плёнка меняет вид окна снаружи, внутри или с обеих сторон.')}</p>
    {frame && decors.length > 0 && <><DecorShow product={frame} decors={decors} />
    <section className="block"><h2>{t('Все варианты')}</h2><div className="decor-grid">{decors.map(d => <figure key={d.slug}><DecorImage product={frame} decor={d} /><figcaption>{d.name}</figcaption></figure>)}</div></section></>}
    <section className="narrow"><h2>{t('Что учесть при выборе')}</h2><div className="prose"><p>{t('Тёмная рама на солнце нагревается сильнее белой. Для южной стороны и жарких районов заранее обсудите армирование.')}</p><p>{t('Экран искажает оттенок. Перед заказом посмотрите образец плёнки при дневном свете.')}</p></div></section>
  </div><Ask topic="Вопрос о декоре" /></>;
}
