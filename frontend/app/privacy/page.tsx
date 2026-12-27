import type { Metadata } from 'next';
import { Prose } from '@/components/blocks';
import { getCatalog, pageMeta } from '@/lib/api';
export const generateMetadata = (): Promise<Metadata> => pageMeta('/privacy', 'Политика данных');
const text = `## Какие данные мы получаем

Имя, телефон, город, способ связи, комментарий и список выбранных товаров. Их вы сами указываете в форме.

## Зачем они нужны

Чтобы ответить на вопрос, рассчитать заказ и связаться с вами. Для рекламных рассылок мы их не используем.

## Что хранится в браузере

Список товаров для заявки. Он остаётся на вашем устройстве, пока вы не отправите или не очистите его. Счётчиков посещений и рекламных меток на сайте нет.

## Как удалить данные

Напишите или позвоните нам по контактам на сайте. Мы удалим заявку, если закон не требует её хранить.`;
export default async function Privacy() {
  const { t } = await getCatalog();
  return <div className="wrap page reading"><h1>{t('Политика данных')}</h1><Prose text={t(text)} /></div>;
}
