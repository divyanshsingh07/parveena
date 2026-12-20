import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { accountDestination, checkoutAccountLink, checkoutBook, checkoutReturnCookie } from '@/lib/checkout-links';
import { customerClient } from '@/lib/supabase';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hindi = searchParams.get('lang') === 'hi';
  const jar = await cookies();
  const book = checkoutBook(jar.get(checkoutReturnCookie)?.value);
  const code = searchParams.get('code');
  const client = await customerClient();
  const result = code && client ? await client.auth.exchangeCodeForSession(code) : null;
  const callbackError = searchParams.get('error') === 'access_denied' && !searchParams.has('error_code')
    ? 'google-cancelled' : 'confirm-failed';
  const path = !result || result.error ? checkoutAccountLink(hindi, book, { status: callbackError })
    : accountDestination(hindi, book);
  const destination = new URL(path, process.env.STORE_ORIGIN || 'http://localhost:3000');
  const response = NextResponse.redirect(destination);
  if (result && !result.error) response.cookies.set(checkoutReturnCookie, '', { path: '/account', maxAge: 0 });
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
