import Image from 'next/image';
import { Link } from '@/components/i18n';
import { QuestionForm } from './QuestionForm';
import { getCatalog } from '@/lib/api';
import type { Lang } from '@/lib/i18n';
import type { Article, Faq } from '@/lib/types';

export async function Ask({ topic = 'Вопрос с сайта', title = 'Не нашли ответ? Спросите', text = 'Оставьте телефон, и менеджер поможет выбрать профиль и посчитает комплект.', placeholder }: { topic?: string; title?: string; text?: string; placeholder?: string }) {
  const { t } = await getCatalog();
  return <section className="ask" id="ask"><div className="wrap"><div><h2>{t(title)}</h2><p>{t(text)}</p></div><QuestionForm topic={topic} placeholder={placeholder && t(placeholder)} /></div></section>;
}

export function FaqList({ items }: { items: Faq[] }) {
  return <div className="faq">{items.map(f => <details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</div>;
}

const MONTHS = { ru: 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря', ky: 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь' };
export function formatDate(date: string, lang: Lang) {
  const [y, m, d] = date.split('-').map(Number), month = MONTHS[lang].split(' ')[m - 1];
  return lang === 'ky' ? `${y}-ж. ${d}-${month}` : `${d} ${month} ${y}`;
}

export async function ArticleList({ items }: { items: Article[] }) {
  const { lang } = await getCatalog();
  return (
    <div className="articles">
      {items.map(a => (
        <Link key={a.slug} href={`/news/${a.slug}`}>
          {a.image && <Image src={a.image} alt="" width={640} height={400} unoptimized />}
          <time dateTime={a.date}>{formatDate(a.date, lang)}</time><h3>{a.title}</h3><p>{a.excerpt}</p>
        </Link>
      ))}
    </div>
  );
}

/** Текст из админки: абзацы через пустую строку, подзаголовки с ## */
export function Prose({ text }: { text: string }) {
  return <div className="prose">{text.split(/\r?\n\s*\r?\n/).filter(Boolean).map((b, i) => b.startsWith('## ') ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>)}</div>;
}
