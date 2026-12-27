import type { Metadata } from 'next';
import { Link } from '@/components/i18n';
import { Ask } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/company', 'О компании');
export default async function Company() {
  const { t, products, decors } = await getCatalog();
  return <><section className="band"><div className="wrap"><h1>{t('Apple Profiles: профили для окон и дверей')}</h1></div></section>
    <section className="wrap block about"><div><h2>{t('Чем мы занимаемся')}</h2><p>{t('Мы поставляем в Кыргызстане профили, из которых собирают окна и двери: рамы, створки, импосты и всё, что нужно вокруг них.')}</p><p>{t('Каждый товар на сайте показан в разрезе. Видно, сколько в нём камер, где стоит уплотнитель и как он будет выглядеть в выбранном цвете.')}</p><Link className="button" href="/catalog">{t('Открыть каталог')}</Link></div>
      <dl><div><dd>{products.length}</dd><dt>{t('позиций в каталоге')}</dt></div><div><dd>2</dd><dt>{t('оконные системы')}</dt></div><div><dd>{decors.length}</dd><dt>{t('декоров')}</dt></div></dl></section>
    <Ask /></>;
}
