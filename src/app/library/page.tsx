import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronDown, Instagram } from 'lucide-react';
import { BookCover } from '@/components/book-cover';
import { CheckoutLinkIndicator } from '@/components/checkout-link-indicator';
import { StoreAccount } from '@/components/store-account';
import { StoreNav, storeLink } from '@/components/store-nav';
import { GivingNote } from '@/components/giving-note';
import { guides } from '@/data/catalog';
import { publishedEbooks } from '@/lib/store-catalogue';

export const metadata: Metadata = { title: 'E-book Store | PRAVEENA HUB' };

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const hindi = (await searchParams).lang === 'hi';
  const ebooks = await publishedEbooks(hindi);
  const bundle = ebooks.filter(({ slug }) => slug === 'ai-video-generation' || slug === 'instagram-growth');

  return (
    <main lang={hindi ? 'hi' : 'en'} className="container store-shell storefront">
      <StoreNav hindi={hindi} />
      <GivingNote hindi={hindi} />
      <div className="storefront-layout">
        <aside className="store-profile">
          <span className="store-monogram" aria-hidden="true">P<span>.</span></span>
          <h1 lang="en">Praveena Hub</h1>
          <p>{hindi ? 'व्यवसाय के विचार और डिजिटल कौशल सीखने के लिए व्यावहारिक गाइड।' : 'Business ideas and practical guides for building your digital skills.'}</p>
          <div className="store-profile-actions">
            <a className="store-action" href="https://www.instagram.com/praveena.business/">
              <Instagram size={17} aria-hidden="true" /> {hindi ? 'फ़ॉलो करें' : 'Follow'}
            </a>
            <StoreAccount hindi={hindi} />
          </div>
        </aside>

        <section id="all-ebooks" aria-labelledby="all-ebooks-title">
          <h2 id="all-ebooks-title" className="library-heading">{hindi ? 'ई-बुक्स' : 'E-books'}</h2>
          <div className="store-accordions">
            {ebooks.length === 0 && <p>{hindi ? 'अभी कोई ई-बुक उपलब्ध नहीं है।' : 'No e-books are available yet.'}</p>}
            {ebooks.map((book) => {
              const item = book;
              return (
                <details key={book.slug} name="store-ebook" className="store-disclosure">
                  <summary>
                    <div className="store-cover"><BookCover product={book} /></div>
                    <div>
                      <span className="catalog-category">{item.category}</span>
                      <h3>{item.title}</h3>
                    </div>
                    <ChevronDown size={19} aria-hidden="true" />
                  </summary>
                  <div className="store-disclosure-body">
                    <p>{item.description}</p>
                    <Link className="button button-primary" href={storeLink(`/checkout/${book.slug}`, hindi)}>
                      {hindi ? 'ई-बुक देखें' : 'Preview & checkout'} <CheckoutLinkIndicator hindi={hindi} />
                    </Link>
                  </div>
                </details>
              );
            })}
            <details id="bundles" className="store-disclosure store-extra">
              <summary>{hindi ? 'एआई वीडियो और इंस्टाग्राम संग्रह' : 'AI Video & Instagram bundle'}<ChevronDown size={19} aria-hidden="true" /></summary>
              <div className="store-disclosure-body">
                <p>{hindi ? 'संग्रह की कीमत जल्द उपलब्ध होगी।' : 'Bundle pricing is coming soon.'}</p>
                {bundle.map((book) => (
                  <Link key={book.slug} className="text-link" href={storeLink(`/checkout/${book.slug}`, hindi)}>
                    {book.title} <CheckoutLinkIndicator hindi={hindi} />
                  </Link>
                ))}
              </div>
            </details>
            <details id="free-guides" className="store-disclosure store-extra">
              <summary>{hindi ? 'मुफ़्त गाइड (अंग्रेज़ी)' : 'Free guides'}<ChevronDown size={19} aria-hidden="true" /></summary>
              <div lang="en" className="store-disclosure-body">
                <p>Downloads are coming soon.</p>
                <ul>{guides.map((guide) => <li key={guide.title}>{guide.title}</li>)}</ul>
              </div>
            </details>
          </div>
        </section>
      </div>
    </main>
  );
}
