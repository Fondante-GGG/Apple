import 'server-only';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { translate, type Dict, type Lang, type T } from './i18n';
import type { Catalog } from './types';

export const BACKEND = process.env.BACKEND_URL ?? 'http://127.0.0.1:8100';

/** Всё содержимое из Django на языке страницы. Next хранит ответ 5 минут; правка в админке сбрасывает его сразу. */
export async function getCatalog() {
  const lang: Lang = (await headers()).get('x-lang') === 'ky' ? 'ky' : 'ru'; // заодно: при сборке бэкенд не нужен
  const res = await fetch(`${BACKEND}/api/catalog/`, {
    next: { revalidate: 300, tags: ['catalog'] }, signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Каталог недоступен: ${res.status}`);
  const { ky, ...data }: Catalog & { ky: Dict } = await res.json();
  const dict: Dict = lang === 'ky' ? ky : {};
  const t: T = (text, vars) => translate(dict, text, vars);
  if (lang === 'ky') {
    data.categories.forEach(x => { x.name = t(x.name); x.text = t(x.text); });
    data.decors.forEach(x => { x.name = t(x.name); });
    data.products.forEach(x => { x.name = t(x.name); x.text = t(x.text); x.unit = t(x.unit); });
    data.services.forEach(x => { x.name = t(x.name); x.text = t(x.text); x.body = t(x.body); });
    data.articles.forEach(x => { x.title = t(x.title); x.excerpt = t(x.excerpt); x.body = t(x.body); });
    data.faq.forEach(x => { x.question = t(x.question); x.answer = t(x.answer); });
    data.dealers.forEach(x => { x.city = t(x.city); x.address = t(x.address); });
    data.documents.forEach(x => { x.title = t(x.title); });
    data.site.address = t(data.site.address); data.site.hours = t(data.site.hours);
  }
  return { ...data, lang, dict, t };
}

/** Заголовок и адреса обеих языковых версий для поисковиков. */
export async function pageMeta(path: string, title: string, extra: Metadata = {}): Promise<Metadata> {
  const { t, lang } = await getCatalog();
  return { title: t(title), alternates: { canonical: lang === 'ky' ? `/ky${path}` : path, languages: { ru: path, ky: `/ky${path}` } }, ...extra };
}
