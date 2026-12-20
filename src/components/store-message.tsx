import type { ReactNode } from 'react';
import Link from 'next/link';

export function StoreMessage({ title, description, children }: {
  title: string; description: string; children?: ReactNode;
}) {
  return (
    <main className="container store-shell">
      <header className="store-nav">
        <Link href="/library" className="store-brand">PRAVEENA HUB</Link>
      </header>
      <section className="checkout-details store-message" aria-labelledby="store-message-title">
        <h1 id="store-message-title">{title}</h1>
        <p>{description}</p>
        <div className="store-message-actions">
          {children}
          <Link className="text-link" href="/library#all-ebooks">Browse e-books</Link>
        </div>
      </section>
    </main>
  );
}
