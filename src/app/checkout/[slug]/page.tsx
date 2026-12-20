import { StoreCheckout } from '@/components/store-checkout';

export default async function CheckoutPage({ params, searchParams }: {
  params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }>;
}) {
  const [{ slug }, { lang }] = await Promise.all([params, searchParams]);
  return <StoreCheckout slug={slug} hindi={lang === 'hi'} />;
}
