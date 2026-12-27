'use client';
import { Link, useT } from './i18n';
import { ContactFields, useLead } from './ContactFields';
import { ProductPhoto } from './ProductPhoto';
import { clearCart, removeLine, setQty, useCart } from '@/lib/cart';
import type { Decor, Product } from '@/lib/types';

export function RequestForm({ products, decors }: { products: Product[]; decors: Decor[] }) {
  const t = useT();
  const cart = useCart();
  const { busy, errors, sent, send } = useLead(clearCart);
  // товар могли скрыть в админке, пока он лежал в списке
  const lines = cart.flatMap(line => {
    const product = products.find(p => p.slug === line.product);
    return product ? [{ line, product, decor: decors.find(d => d.slug === line.decor) }] : [];
  });

  if (sent) return (
    <div className="empty" role="status">
      <h2>{t('Заявка №{n} отправлена', { n: sent })}</h2>
      <p>{t('Мы свяжемся с вами, чтобы уточнить детали и цену.')}</p>
      <Link className="button" href="/catalog">{t('Вернуться в каталог')}</Link>
    </div>
  );
  return (
    <div className="request">
      <section aria-label={t('Выбранные товары')}>
        {lines.length === 0 && <div className="empty"><h2>{t('Список пуст')}</h2><p>{t('Добавьте профили из каталога или просто опишите задачу в форме.')}</p><Link className="button ghost" href="/catalog">{t('Открыть каталог')}</Link></div>}
        <ul className="lines">
          {lines.map(({ line, product, decor }) => (
            <li key={line.product + line.decor}>
              <ProductPhoto product={product} className="product-photo-thumb" sizes="96px" />
              <div><Link href={`/catalog/${product.slug}`}>{product.name}</Link>{decor && <span>{decor.name}</span>}</div>
              <label><input type="number" min={1} max={100000} value={line.quantity} aria-label={`${t('Количество')}: ${product.name}`} onChange={e => setQty(line, Number(e.target.value))} /> {product.unit}</label>
              <button type="button" className="remove" onClick={() => removeLine(line)} aria-label={`${t('Убрать')}: ${product.name}`}>{t('Убрать')}</button>
            </li>
          ))}
        </ul>
      </section>
      <form className="panel" onSubmit={e => send(e, f => ({ comment: String(f.get('comment') ?? ''), items: lines.map(({ line, decor }) => ({ product: line.product, decor: decor?.slug ?? null, quantity: line.quantity })) }))}>
        <h2>{t('Ваши контакты')}</h2>
        <ContactFields errors={errors} busy={busy} submit={t('Отправить заявку')} commentLabel={t('Комментарий')} />
      </form>
    </div>
  );
}
