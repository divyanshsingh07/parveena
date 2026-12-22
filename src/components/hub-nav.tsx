'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { storeLink } from '@/lib/store-links';

export function HubNav({ path, hindi }: { path?: string; hindi: boolean }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const pathname = usePathname();
  const languagePath = path === '/library' ? '/' : (path ?? '/');
  const home = storeLink('/', hindi);
  const t = (en: string, hi: string) => hindi ? hi : en;
  const onHome = pathname === '/' || pathname === '/library';

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const links = [
    { href: home, label: t('Home', 'होम'), current: onHome },
    { href: `${home}#guides`, label: t('Guides', 'गाइड'), current: false },
  ];

  return (
    <header className="hub-header">
      <div className="hub-header-inner">
        <Link href={home} lang="en" className="hub-brand">
          <span className="hub-mark" aria-hidden="true">P</span>
          <span>PRAVEENA</span>
        </Link>

        <nav className="hub-nav" aria-label={t('Primary', 'मुख्य नेविगेशन')}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={link.current ? 'page' : undefined}>{link.label}</Link>
          ))}
        </nav>

        <div className="hub-header-tools">
          <nav className="hub-lang" aria-label={t('Select language', 'भाषा चुनें')}>
            <Link href={languagePath} lang="en" aria-current={!hindi ? 'true' : undefined}>English</Link>
            <Link href={storeLink(languagePath, true)} lang="hi" aria-current={hindi ? 'true' : undefined}>हिन्दी</Link>
          </nav>
          <button
            className="hub-icon-btn hub-menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? t('Close menu', 'मेनू बंद करें') : t('Open menu', 'मेनू खोलें')}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="hub-drawer" id={menuId}>
          <nav aria-label={t('Mobile', 'मोबाइल नेविगेशन')}>
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={link.current ? 'page' : undefined} onClick={() => setOpen(false)}>{link.label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
