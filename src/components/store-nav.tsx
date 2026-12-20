import Link from 'next/link';

export function storeLink(path: string, hindi: boolean) {
  return hindi ? `${path}${path.includes('?') ? '&' : '?'}lang=hi` : path;
}

export function StoreNav({ path, hindi }: { path?: string; hindi: boolean }) {
  return (
    <header className="store-nav">
      <Link href={storeLink("/library", hindi)} lang="en" className="store-brand">PRAVEENA HUB</Link>
      {path && (
        <nav aria-label={hindi ? 'भाषा चुनें' : 'Select language'} className="store-language">
          <Link href={path} lang="en" aria-current={!hindi ? 'true' : undefined}>English</Link>
          <Link href={storeLink(path, true)} lang="hi" aria-current={hindi ? 'true' : undefined}>हिन्दी</Link>
        </nav>
      )}
    </header>
  );
}
