import { notFound, redirect } from 'next/navigation';
import { StoreCheckout } from '@/components/store-checkout';
import { checkoutAccountLink, checkoutBook } from '@/lib/checkout-links';
import { checkoutCustomer } from '@/lib/supabase';

export default async function AccountCheckoutPage({ params, searchParams }: {
  params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }>;
}) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  if (!checkoutBook(slug)) notFound();
  const hindi = lang === 'hi';
  const customer = await checkoutCustomer();
  if (!customer) redirect(checkoutAccountLink(hindi, slug));
  return <StoreCheckout slug={slug} hindi={hindi} email={customer.email} />;
}
