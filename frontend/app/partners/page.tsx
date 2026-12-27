import type { Metadata } from 'next';
import { Ask } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/partners', 'Партнёрам');
const groups = [
  ['Оконные производства', 'Подберём профили под ваше оборудование и привычную фурнитуру.'],
  ['Монтажные бригады', 'Поможем собрать комплект на объект: доборы, подставочный профиль, отливы.'],
  ['Магазины и дилеры', 'Обсудим ассортимент, образцы декоров и поставки в ваш регион Кыргызстана.'],
  ['Застройщики', 'Посчитаем объём по ведомости окон и согласуем график поставки.'],
];
export default async function Partners() {
  const { t } = await getCatalog();
  return <><section className="band"><div className="wrap"><h1>{t('Работаем с теми, кто делает окна каждый день')}</h1><p>{t('Расскажите о себе, и мы предложим условия под ваш объём.')}</p><a className="button" href="#ask">{t('Обсудить условия')}</a></div></section>
    <section className="wrap block"><h2>{t('Кому подойдёт')}</h2><div className="groups">{groups.map(([name, text]) => <div key={name}><h3>{t(name)}</h3><p>{t(text)}</p></div>)}</div></section>
    <Ask topic="Партнёрство" title="Стать партнёром" text="Напишите город, чем занимаетесь и примерный объём в месяц." placeholder={t('Город, компания, объём')} /></>;
}
