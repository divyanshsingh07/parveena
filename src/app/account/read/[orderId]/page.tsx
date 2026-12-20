import Link from 'next/link';
import { redirect } from 'next/navigation';
import { StoreNav, storeLink } from '@/components/store-nav';
import { EbookReader } from '@/components/ebook-reader';
import { checkoutAccountLink } from '@/lib/checkout-links';
import { readingAccess } from '@/lib/reading-access';

export default async function ReadPage({ params, searchParams }: {
  params: Promise<{ orderId: string }>; searchParams: Promise<{ lang?: string }>;
}) {
  const [{ orderId }, { lang }] = await Promise.all([params, searchParams]);
  const hindi = lang === 'hi';
  const access = await readingAccess(orderId);
  if (access.state !== 'allowed') {
    redirect(checkoutAccountLink(hindi, null, {
      status: access.state === 'signin' ? 'reader-signin' : 'reader-unavailable',
    }));
  }

  return (
    <main lang={hindi ? 'hi' : 'en'} className="container store-shell ebook-reader">
      <StoreNav path={`/account/read/${orderId}`} hindi={hindi} />
      <Link className="text-link" href={storeLink('/account', hindi)}>{hindi ? 'मेरी लाइब्रेरी' : 'My Library'}</Link>
      <header className="shop-heading"><h1>{access.order.product_title}</h1></header>
      <EbookReader orderId={orderId} hindi={hindi} />
    </main>
  );
}
