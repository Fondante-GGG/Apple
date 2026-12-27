'use client';
import NextLink from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { createContext, Suspense, useContext, useMemo, type ComponentProps, type ReactNode } from 'react';
import { translate, type Dict, type Lang, type T } from '@/lib/i18n';

const Ctx = createContext<{ lang: Lang; dict: Dict }>({ lang: 'ru', dict: {} });
export function LangProvider({ lang, dict, children }: { lang: Lang; dict: Dict; children: ReactNode }) {
  const value = useMemo(() => ({ lang, dict }), [lang, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx).lang;
export function useT(): T { const { dict } = useContext(Ctx); return (text, vars) => translate(dict, text, vars); }

/** Ссылка внутри сайта: сохраняет выбранный язык. */
export function Link({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  const lang = useLang();
  return <NextLink href={lang === 'ky' && href.startsWith('/') ? `/ky${href === '/' ? '' : href}` : href} {...rest} />;
}

const bare = (path: string) => path.replace(/^\/ky(?=\/|$)/, '') || '/';
export const usePath = () => bare(usePathname());
function Switch() {
  const lang = useLang(), path = usePath(), query = useSearchParams().toString();
  const to = (l: Lang) => (l === 'ky' ? `/ky${path === '/' ? '' : path}` : path) + (query ? `?${query}` : '');
  return (
    <span className="langs">
      {(['ru', 'ky'] as const).map(l => l === lang
        ? <b key={l} aria-current="true" lang={l}>{l === 'ru' ? 'Рус' : 'Кыр'}</b>
        : <a key={l} href={to(l)} lang={l} hrefLang={l}>{l === 'ru' ? 'Рус' : 'Кыр'}</a>)}
    </span>
  );
}
export const LangSwitch = () => <Suspense><Switch /></Suspense>;
