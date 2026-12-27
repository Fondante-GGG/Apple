import type { Metadata } from 'next';
import { Ask } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/developers', 'Застройщикам');
const steps = [
  ['Ведомость окон', 'Пришлите ведомость или планы этажей. Посчитаем профиль по типам окон и отдельно по корпусам.'],
  ['Подбор системы', 'Сравним 60 и 70 мм с учётом региона, этажности и требований проекта.'],
  ['Образец', 'Согласуем декор и сечение до начала поставки, чтобы на фасаде не было расхождений.'],
  ['График', 'Разобьём поставку на партии под темп монтажа.'],
];
const send = ['Регион и адрес объекта', 'Количество и размеры окон', 'Этажность здания', 'Цвет профиля снаружи и внутри', 'Срок начала монтажа'];
export default async function Developers() {
  const { t } = await getCatalog();
  return <><section className="band"><div className="wrap"><h1>{t('Профиль для жилых домов и коммерческих объектов')}</h1><p>{t('Считаем объём по проекту и планируем поставки под график стройки в любом регионе Кыргызстана.')}</p><a className="button" href="#ask">{t('Обсудить объект')}</a></div></section>
    <section className="wrap block"><h2>{t('Как строится работа')}</h2><div className="groups">{steps.map(([name, text]) => <div key={name}><h3>{t(name)}</h3><p>{t(text)}</p></div>)}</div></section>
    <section className="tone"><div className="wrap"><h2>{t('Что прислать для расчёта')}</h2><ul className="checks">{send.map(x => <li key={x}>{t(x)}</li>)}</ul></div></section>
    <Ask topic="Застройщик" title="Рассчитать объект" text="Напишите, что строите и где. Менеджер уточнит детали." placeholder={t('Объект, город, количество окон')} /></>;
}
