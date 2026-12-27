import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Link } from '@/components/i18n';
import { Drawing } from '@/components/Drawing';
import { ProductCard } from '@/components/ProductCard';
import { systemInfo, systems } from '@/components/SystemBar';
import { Ask } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params, system = systems.find(s => s.id === id);
  return pageMeta(`/systems/${id}`, system?.title ?? 'Страница не найдена');
}

export default async function SystemPage({ params }: Props) {
  const { id } = await params, { t, products } = await getCatalog();
  const system = systems.find(s => s.id === id);
  if (!system) notFound();
  const { own, frame, specs } = systemInfo(id, products, t);
  if (!frame) notFound();
  return (<>
    <div className="wrap page">
      <nav className="crumbs" aria-label={t('Путь')}><Link href="/catalog">{t('Каталог')}</Link></nav>
      <div className="product">
        <div className="stage stage-drawing"><Drawing shape={frame.shape} label={frame.name} /></div>
        <div className="info">
          <h1>{t(system.title)}</h1>
          <p className="lead">{t(system.text)}</p>
          <dl>{specs.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <div className="actions"><Link className="button" href={`/catalog?system=${id}`}>{t('Открыть каталог')}</Link><Link className="quiet" href="#ask">{t('Задать вопрос')}</Link></div>
          <p className="photo-note">{t('Размеры в миллиметрах, справочные. Точные значения подтвердит менеджер.')}</p>
        </div>
      </div>
      <section className="block"><h2>{t('Профили системы')}</h2><div className="grid">{own.map(p => <ProductCard key={p.slug} product={p} />)}</div></section>
    </div>
    <Ask topic={`Вопрос о системе ${id} мм`} />
  </>);
}
