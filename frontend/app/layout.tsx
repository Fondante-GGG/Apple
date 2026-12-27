import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import { CartLink } from '@/components/CartLink';
import { LangProvider, LangSwitch, Link } from '@/components/i18n';
import { Menu } from '@/components/Menu';
import { getCatalog } from '@/lib/api';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const { t, lang } = await getCatalog();
  return {
    metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3100'),
    title: { default: t('Apple Profiles: профили для окон и дверей в Кыргызстане'), template: '%s | Apple Profiles' },
    description: t('Каталог оконных и дверных профилей: рамы, створки, импосты, штапики, соединители и отливы.'),
    openGraph: { siteName: 'Apple Profiles', locale: lang === 'ky' ? 'ky_KG' : 'ru_KG', type: 'website', images: ['/images/stvorka-70.webp'] },
  };
}
export const viewport: Viewport = { themeColor: '#06302f' };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { site, categories, articles, documents, t, lang, dict } = await getCatalog();
  const has = (kind: string) => articles.some(a => a.kind === kind);
  const nav = [
    { href: '/services', name: t('Услуги') }, { href: '/partners', name: t('Партнёрам') },
    { href: '/company', name: t('О компании') }, { href: '/contacts', name: t('Контакты') },
  ];
  const more = [
    { href: '/developers', name: t('Застройщикам') }, { href: '/articles', name: t('Статьи') }, { href: '/decors', name: t('Декоры') },
    ...(has('project') ? [{ href: '/projects', name: t('Проекты') }] : []), ...(has('news') ? [{ href: '/news', name: t('Новости') }] : []),
    ...(documents.length ? [{ href: '/documents', name: t('Документы') }] : []), { href: '/privacy', name: t('Политика данных') },
  ];
  const tel = site.phone.replace(/[^\d+]/g, '');
  return (
    <html lang={lang}>
      <body><LangProvider lang={lang} dict={dict}>
        <a className="skip" href="#main">{t('К содержанию')}</a>
        <header className="top">
          <div className="wrap">
            <Link href="/" aria-label={t('Apple Profiles, на главную')}><Image src="/logo.png" alt="Apple Profiles" width={180} height={46} priority /></Link>
            <Menu categories={categories} items={nav} />
            {tel && <a className="tel" href={`tel:${tel}`}>{site.phone}</a>}
            <LangSwitch />
            <CartLink />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <Image src="/logo-white.png" alt="Apple Profiles" width={210} height={54} />
            <nav aria-label={t('Разделы каталога')}>{categories.map(c => <Link key={c.slug} href={`/catalog?category=${c.slug}`}>{c.name}</Link>)}</nav>
            <nav aria-label={t('Разделы сайта')}>{nav.map(n => <Link key={n.href} href={n.href}>{n.name}</Link>)}</nav>
            <nav aria-label={t('Ещё')}>{more.map(n => <Link key={n.href} href={n.href}>{n.name}</Link>)}</nav>
            <address>
              {tel && <a href={`tel:${tel}`}>{site.phone}</a>}
              {site.whatsapp && <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a>}
              {site.telegram && <a href={site.telegram} target="_blank" rel="noopener">Telegram</a>}
              {site.instagram && <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>}
              {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
              {site.address && <span>{site.address}</span>}
              {site.hours && <span>{site.hours}</span>}
            </address>
          </div>
        </footer>
      </LangProvider></body>
    </html>
  );
}
