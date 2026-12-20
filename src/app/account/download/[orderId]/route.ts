import { storeLink } from '@/components/store-nav';

export async function GET(request: Request, context: RouteContext<'/account/download/[orderId]'>) {
  const { orderId } = await context.params;
  const hindi = new URL(request.url).searchParams.get('lang') === 'hi';
  return new Response(null, {
    status: 303,
    headers: {
      'Cache-Control': 'private, no-store',
      Location: storeLink(`/account/read/${encodeURIComponent(orderId)}`, hindi),
    },
  });
}
