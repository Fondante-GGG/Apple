'use client';
import { Link, useT } from './i18n';
import { useCart } from '@/lib/cart';

export function CartLink() {
  const t = useT();
  const n = useCart().length;
  return <Link href="/request" className="button small">{t('Заявка')}{n > 0 && <span className="count" aria-label={`${t('позиций')}: ${n}`}>{n}</span>}</Link>;
}
