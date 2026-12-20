import { ebookPdfBucket, maxEbookPdfBytes } from '@/lib/ebook-pdf';
import { adminClient, verifyAdmin } from '@/lib/supabase';

const privateHeaders = { 'Cache-Control': 'private, no-store' };

function failure(message: string, status: number) {
  return Response.json({ message }, { status, headers: privateHeaders });
}

async function ebookStorage(slug: string) {
  const client = await adminClient();
  if (!client || !(await verifyAdmin(client))) {
    return failure('Sign in as an admin to access e-book PDFs.', 401);
  }
  const { data, error } = await client.from('store_ebooks').select('slug').eq('slug', slug).maybeSingle();
  if (error) return failure('Could not check the e-book. Try again.', 502);
  if (!data) return failure('Save the e-book before uploading its PDF.', 404);
  return client.storage.from(ebookPdfBucket);
}

function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  return !!origin && URL.parse(origin)?.host === request.headers.get('host') &&
    request.headers.get('sec-fetch-site') !== 'cross-site';
}

export async function POST(request: Request, context: RouteContext<'/admin/catalogue/[slug]/pdf'>) {
  if (!sameOrigin(request)) {
    return failure('Open the catalogue on this site and try again.', 403);
  }

  const { slug } = await context.params;
  const storage = await ebookStorage(slug);
  if (storage instanceof Response) return storage;

  const contentLength = Number(request.headers.get('content-length'));
  if (contentLength > maxEbookPdfBytes) return failure('Choose a PDF that is 30 MB or smaller.', 413);
  if (!request.body || request.headers.get('content-type') !== 'application/pdf') {
    return failure('Choose a PDF file to upload.', 415);
  }

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxEbookPdfBytes) {
        void reader.cancel().catch(() => {});
        return failure('Choose a PDF that is 30 MB or smaller.', 413);
      }
      chunks.push(value);
    }
  } catch {
    return failure('The upload was interrupted. Select the file and try again.', 400);
  } finally {
    reader.releaseLock();
  }
  if (contentLength && contentLength !== size) {
    return failure('The upload was incomplete. Try again.', 400);
  }

  const pdf = Buffer.concat(chunks, size);
  const header = pdf.toString('latin1', 0, 9);
  const trailer = pdf.toString('latin1', Math.max(0, size - 1024));
  if (!/^%PDF-(1\.[0-7]|2\.0)[\r\n]/.test(header) || !/%%EOF[\0\t\n\f\r ]*$/.test(trailer)) {
    return failure('This file does not have a valid PDF header and ending. Re-export it as a PDF and try again.', 415);
  }
  try {
    const { PDFDocument } = await import('pdf-lib');
    const document = await PDFDocument.load(pdf, { updateMetadata: false, throwOnInvalidObject: true });
    if (!document.getPageCount()) return failure('Choose a PDF with at least one page.', 415);
  } catch {
    return failure('Re-export the file as a readable PDF without password protection and try again.', 415);
  }

  const { error } = await storage.upload(`${slug}.pdf`, pdf, {
    upsert: true,
    contentType: 'application/pdf',
    cacheControl: '0',
  });
  if (error) return failure('Could not save the PDF. Try again.', 502);
  return Response.json({ message: 'PDF saved.' }, { headers: privateHeaders });
}

export async function DELETE(request: Request, context: RouteContext<'/admin/catalogue/[slug]/pdf'>) {
  if (!sameOrigin(request)) return failure('Open the catalogue on this site and try again.', 403);
  const { slug } = await context.params;
  const storage = await ebookStorage(slug);
  if (storage instanceof Response) return storage;

  const filename = `${slug}.pdf`;
  const { data, error } = await storage.remove([filename]);
  if (error) return failure('Could not remove the PDF. Try again.', 502);
  if (!data?.some((file) => file.name === filename)) {
    return failure('Only PDFs on drafts without orders can be removed. Refresh if the file was already removed.', 409);
  }
  return Response.json({ message: 'PDF removed.' }, { headers: privateHeaders });
}

export async function GET(request: Request, context: RouteContext<'/admin/catalogue/[slug]/pdf'>) {
  const { slug } = await context.params;
  const storage = await ebookStorage(slug);
  if (storage instanceof Response) return storage;
  const filename = new URL(request.url).searchParams.get('sample') === '1' ? `${slug}.sample.pdf` : `${slug}.pdf`;
  const { data, error } = await storage.download(filename, {
    cacheNonce: crypto.randomUUID(),
  }, { cache: 'no-store' }).asStream();
  if (error || !data) {
    if (error?.status === 404 || error?.statusCode === '404' || error?.statusCode === 'NoSuchKey') {
      return failure('This e-book has no PDF attached.', 404);
    }
    return failure('Could not download the PDF. Try again.', 502);
  }
  return new Response(data, {
    headers: {
      ...privateHeaders,
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
