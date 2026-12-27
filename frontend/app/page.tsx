import { Ask } from '@/components/blocks';
import { DecorShow } from '@/components/DecorShow';
import { Link } from '@/components/i18n';
import { Render } from '@/components/Render';
import { getCatalog } from '@/lib/api';

const systems = [
  { id: '60', title: 'Система 60 мм', text: 'Для квартир и балконов в Бишкеке, Оше и долинах.' },
  { id: '70', title: 'Система 70 мм', text: 'Для частных домов, Нарына, Иссык-Куля и высокогорья.' },
] as const;

export default async function Home() {
  const { t, products, categories, decors } = await getCatalog();
  const frame = products.find(p => p.slug === 'rama-70') ?? products.find(p => p.paintable);
  return (
    <>
      <section className="hero">
        <picture><source media="(max-width: 760px)" srcSet="/renders/hero-tall.webp" width={1000} height={1100} /><img src="/renders/hero.webp" alt="" width={2000} height={1125} fetchPriority="high" /></picture>
        <div className="wrap">
          <h1>{t('Профили, из которых собирают тёплые окна').replace(' из ', ' из\u00a0')}</h1>
          <p>{t('Рамы, створки, двери и всё для сборки. Для любого климата Кыргызстана.')}</p>
          <div className="actions"><Link className="button" href="/catalog">{t('Открыть каталог')}</Link><Link className="quiet" href="#ask">{t('Задать вопрос')}</Link></div>
        </div>
      </section>
      <section className="wrap block">
        <h2>{t('Две системы под разный климат')}</h2>
        <div className="systems">
          {systems.map(s => {
            const main = products.find(p => p.system === s.id);
            return main && (
              <Link key={s.id} href={`/catalog?system=${s.id}`}>
                <Render product={main} sizes="(max-width: 760px) 100vw, 620px" />
                <h3>{t(s.title)}</h3><p>{t(s.text)}</p>
                {main.chambers && <p>{t('Камеры в раме')}: {main.chambers}</p>}
              </Link>
            );
          })}
        </div>
      </section>
      {frame && decors.length > 0 && <section className="tone"><div className="wrap"><DecorShow product={frame} decors={decors} /></div></section>}
      <section className="wrap block">
        <h2>{t('Всё для сборки окна')}</h2>
        <ul className="parts">{categories.map(c => {
          const items = products.filter(p => p.category === c.slug), pic = items[Math.min(1, items.length - 1)];
          return pic && <li key={c.slug}><Link href={`/catalog?category=${c.slug}`}><Render product={pic} label="" sizes="(max-width: 760px) 50vw, 240px" /><h3>{c.name}</h3></Link></li>;
        })}</ul>
      </section>
      <Ask />
    </>
  );
}
