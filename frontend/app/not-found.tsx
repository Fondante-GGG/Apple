import { Link } from '@/components/i18n';
import { getCatalog } from '@/lib/api';
export default async function NotFound() {
  const { t } = await getCatalog();
  return <div className="wrap page"><div className="empty"><h1>{t('Страница не найдена')}</h1><p>{t('Возможно, товар сняли с продажи.')}</p><Link className="button" href="/catalog">{t('Открыть каталог')}</Link></div></div>;
}
