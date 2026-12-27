'use client';
import { ContactFields, useLead } from './ContactFields';
import { useT } from './i18n';

/** Короткая форма внизу страниц. topic попадает в комментарий заявки. */
export function QuestionForm({ topic, placeholder }: { topic: string; placeholder?: string }) {
  const t = useT(), { busy, errors, sent, send } = useLead();
  if (sent) return <div className="panel" role="status"><h3>{t('Вопрос отправлен')}</h3><p>{t('Мы свяжемся с вами удобным способом.')}</p></div>;
  return (
    <form className="panel" onSubmit={e => send(e, f => ({ comment: `${topic}. ${f.get('comment')}`.trim() }))}>
      <ContactFields errors={errors} busy={busy} submit={t('Отправить')} commentLabel={t('Вопрос')} placeholder={placeholder ?? t('Например: нужны профили на пять окон')} />
    </form>
  );
}
