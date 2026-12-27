import Image from 'next/image';
import { Link } from '@/components/i18n';
import type { T } from '@/lib/i18n';
import type { Product, Shape } from '@/lib/types';

export const systems = [
  { id: '60', title: 'Система 60 мм', text: 'Для квартир и балконов в Бишкеке, Оше и долинах.' },
  { id: '70', title: 'Система 70 мм', text: 'Для частных домов, Нарына, Иссык-Куля и высокогорья.' },
] as const;

/** Главный профиль системы и её характеристики. Всё считается по товарам из админки. */
export function systemInfo(id: string, products: Product[], t: T) {
  const own = products.filter(p => p.system === id), frame = own.find(p => p.slug.startsWith('rama')) ?? own[0];
  const beads = products.filter(p => p.category === 'shtapiki' && (!p.system || p.system === id))
    .map(p => Number(p.slug.match(/\d+$/)?.[0])).filter(Boolean);
  const specs = [
    ...(frame?.chambers ? [[t('Камеры'), String(frame.chambers)]] : []),
    [t('Глубина'), `${id} ${t('мм')}`],
    ...(beads.length ? [[t('Штапики'), `${[...new Set([Math.min(...beads), Math.max(...beads)])].join('–')} ${t('мм')}`]] : []),
  ];
  return { own, frame, specs };
}

function Section({ shape }: { shape: Shape }) {
  const X = shape.outer.map(p => p[0]), Y = shape.outer.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y);
  const path = (a: number[][]) => 'M' + a.map(p => p.join(' ')).join('L') + 'Z';
  return <svg viewBox={`${x - 2} ${y - 2} ${Math.max(...X) - x + 4} ${Math.max(...Y) - y + 4}`} aria-hidden="true"><path d={[shape.outer, ...(shape.holes ?? [])].map(path).join('')} /></svg>;
}

/** Плашка системы над каталогом: одна во всю ширину или две рядом, если система не выбрана. */
export function SystemBar({ system, products, t }: { system: string; products: Product[]; t: T }) {
  const shown = systems.filter(s => !system || s.id === system).map(s => ({ ...s, ...systemInfo(s.id, products, t) })).filter(s => s.frame);
  return shown.length > 0 && (
    <div className={`system-bars${shown.length > 1 ? ' pair' : ''}`}>
      {shown.map(s => (
        <section key={s.id} className="system-bar" aria-label={t(s.title)}>
          <Image className="system-logo" src="/logo-white.png" alt="Apple Profiles" width={150} height={39} />
          <span className="system-num" aria-hidden="true">{s.id}</span>
          <Section shape={s.frame.shape} />
          <dl>{s.specs.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <Link href={`/systems/${s.id}`}>{t('О системе')}</Link>
        </section>
      ))}
    </div>
  );
}
