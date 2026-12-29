'use client';
import { Link, usePath, useT } from './i18n';
import { useEffect, useRef, useState } from 'react';
import type { Category } from '@/lib/types';

/** Разделы, которые по смыслу стоят в меню первыми среди систем. */
const systemCategories = ['4-kamernaya'];

export type NavItem = { href: string; name: string };

export function Menu({ categories, items }: { categories: Category[]; items: NavItem[] }) {
  const t = useT();
  const [open, setOpen] = useState(false), [catalog, setCatalog] = useState(false);
  const path = usePath(), root = useRef<HTMLElement>(null);
  const close = () => { setOpen(false); setCatalog(false); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && close();
    addEventListener('keydown', key); addEventListener('pointerdown', outside);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', outside); };
  }, []);
  const link = (c: Category) => <Link key={c.slug} href={`/catalog?category=${c.slug}`} onClick={close}>{c.name}</Link>;
  return (
    <nav className="menu" aria-label={t('Главное меню')} ref={root}>
      <button className="burger" aria-expanded={open} aria-controls="menu-list" onClick={() => setOpen(!open)}>{open ? t('Закрыть') : t('Меню')}</button>
      <ul id="menu-list" key="list" className={open ? 'open' : ''}>
        <li>
          <button className="drop" aria-expanded={catalog} aria-controls="menu-catalog" onClick={() => setCatalog(!catalog)}>{t('Каталог')}</button>
          <div id="menu-catalog" className="mega" hidden={!catalog}>
            <div><b>{t('Системы')}</b>
              {categories.filter(c => systemCategories.includes(c.slug)).map(link)}
              <Link href="/catalog?system=60" onClick={close}>{t('Система 60 мм')}</Link>
              <Link href="/catalog?system=70" onClick={close}>{t('Система 70 мм')}</Link>
              <Link href="/catalog" onClick={close}>{t('Весь каталог')}</Link>
              <Link href="/decors" onClick={close}>{t('Декоры')}</Link></div>
            <div><b>{t('Комплектующие')}</b>{categories.filter(c => !systemCategories.includes(c.slug)).map(link)}</div>
          </div>
        </li>
        {items.map(i => <li key={i.href}><Link href={i.href} aria-current={path.startsWith(i.href) ? 'page' : undefined} onClick={close}>{i.name}</Link></li>)}
      </ul>
    </nav>
  );
}
