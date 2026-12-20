import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { ArrowLeft } from 'lucide-react';
import { StoreNav, storeLink } from '@/components/store-nav';
import { CheckoutPreview } from '@/components/checkout-preview';
import { GivingNote } from '@/components/giving-note';
import { publishedEbooks } from '@/lib/store-catalogue';
import { paymentSimulationEnabled, razorpayTestConfig, testAmount } from '@/lib/razorpay-test';

export async function StoreCheckout({ slug, hindi, email }: {
  slug: string; hindi: boolean; email?: string;
}) {
  const book = (await publishedEbooks(hindi)).find((item) => item.slug === slug);
  if (!book) notFound();
  const razorpay = Boolean(email && razorpayTestConfig());
  const simulated = Boolean(email && !razorpay && paymentSimulationEnabled((await headers()).get('host')));

  return (
    <main lang={hindi ? 'hi' : 'en'} className="container store-shell">
      <StoreNav path={email ? `/account/checkout/${slug}` : `/checkout/${slug}`} hindi={hindi} />
      <Link className="text-link" href={`${storeLink('/library', hindi)}#all-ebooks`}>
        <ArrowLeft size={17} aria-hidden="true" /> {hindi ? 'सभी ई-बुक्स' : 'All e-books'}
      </Link>
      <header className="shop-heading"><h1>{hindi ? 'ई-बुक की जानकारी' : 'E-book details'}</h1></header>
      <CheckoutPreview book={book} hindi={hindi} pricePaise={book.pricePaise} email={email}
        testPaymentAmount={razorpay || simulated ? testAmount(book.pricePaise) : null} simulated={simulated} />
      <GivingNote hindi={hindi} />
    </main>
  );
}
