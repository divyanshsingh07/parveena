import { purchasedPdfStorage } from '@/lib/purchased-pdf';
import { readingAccess } from '@/lib/reading-access';
import { renderEbookPage } from '@/lib/render-ebook-page';

const headers = {
  'Cache-Control': 'private, no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
};

export async function GET(request: Request, context: RouteContext<'/account/read/[orderId]/pages/[pageNumber]'>) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return new Response(null, { status: 403, headers });
  const { orderId, pageNumber } = await context.params;
  if (!/^[1-9]\d{0,4}$/.test(pageNumber)) return new Response(null, { status: 404, headers });

  const access = await readingAccess(orderId);
  if (access.state !== 'allowed') {
    return new Response(null, {
      status: access.state === 'signin' ? 401 : access.state === 'missing' ? 404 : 503, headers,
    });
  }

  const storage = purchasedPdfStorage();
  if (!storage) return new Response(null, { status: 503, headers });
  try {
    const file = await storage.download(`${access.order.ebook_slug}.pdf`, { cacheNonce: crypto.randomUUID() });
    if (file.error || !file.data) return new Response(null, { status: 503, headers });
    const page = await renderEbookPage(new Uint8Array(await file.data.arrayBuffer()), Number(pageNumber), access.account);
    if (!page) return new Response(null, { status: 404, headers });
    return new Response(new Uint8Array(page.bytes), {
      headers: { ...headers, 'Content-Type': 'image/png', 'X-Ebook-Pages': String(page.pages) },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
