'use client';
import { useState } from 'react';
import { Link, useT } from './i18n';
import { CITIES } from '@/lib/market';

type Errors = Record<string, string>;
export type Lead = { comment?: string; items?: { product: string; decor: string | null; quantity: number }[] };

/** Общая отправка для заявки и вопроса. */
export function useLead(onSent?: () => void) {
  const t = useT();
  const [busy, setBusy] = useState(false), [errors, setErrors] = useState<Errors>({}), [sent, setSent] = useState<number | null>(null);
  async function send(e: React.FormEvent<HTMLFormElement>, extra: (form: FormData) => Lead) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setErrors({});
    try {
      const res = await fetch('/api/requests', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: f.get('name'), phone: f.get('phone'), city: f.get('city'), channel: f.get('channel'), consent: f.get('consent') === 'on', ...extra(f) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setSent(data.id); onSent?.(); }
      else if (res.status === 429) setErrors({ form: t('Слишком много заявок подряд. Попробуйте позже.') });
      else {
        const found: Errors = {};
        for (const k of ['name', 'phone', 'city', 'comment', 'consent']) if (Array.isArray(data[k])) found[k] = t(data[k][0]);
        setErrors(Object.keys(found).length ? found : { form: t('Не отправилось. Попробуйте ещё раз.') });
      }
    } catch { setErrors({ form: t('Нет связи с сервером. Проверьте интернет.') }); }
    setBusy(false);
  }
  return { busy, errors, sent, send };
}

export function ContactFields({ errors, busy, submit, commentLabel, placeholder }: { errors: Errors; busy: boolean; submit: string; commentLabel: string; placeholder?: string }) {
  const t = useT();
  const err = (k: string) => errors[k] && <em role="alert">{errors[k]}</em>;
  return (
    <>
      <label>{t('Имя')}<input name="name" required maxLength={80} autoComplete="name" aria-invalid={!!errors.name} />{err('name')}</label>
      <label>{t('Телефон')}<input name="phone" type="tel" required maxLength={30} autoComplete="tel" placeholder="0700 123 456" aria-invalid={!!errors.phone} />{err('phone')}</label>
      <label>{t('Город или село')}<input name="city" list="cities" maxLength={80} autoComplete="address-level2" />{err('city')}</label>
      <datalist id="cities">{CITIES.map(c => <option key={c} value={t(c)} />)}</datalist>
      <fieldset className="channels"><legend>{t('Как с вами связаться')}</legend>
        {[['call', t('Звонок')], ['whatsapp', 'WhatsApp'], ['telegram', 'Telegram']].map(([v, name], i) => <label key={v}><input type="radio" name="channel" value={v} defaultChecked={!i} /><span>{name}</span></label>)}
      </fieldset>
      <label>{commentLabel}<textarea name="comment" rows={3} maxLength={1800} placeholder={placeholder} />{err('comment')}</label>
      <label className="consent"><input type="checkbox" name="consent" required /><span>{t('Согласен на обработку данных.')} <Link href="/privacy" target="_blank">{t('Политика')}</Link></span></label>{err('consent')}
      {errors.form && <p className="error" role="alert">{errors.form}</p>}
      <button className="button" disabled={busy}>{busy ? t('Отправляем…') : submit}</button>
    </>
  );
}
