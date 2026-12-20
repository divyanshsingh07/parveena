'use server';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { accountDestination, checkoutAccountLink, checkoutBook, checkoutReturnCookie } from '@/lib/checkout-links';
import { customerClient } from '@/lib/supabase';
import { supabaseConfig } from '@/lib/supabase-config';

export async function authenticateCustomer(form: FormData) {
  const hindi = form.get('lang') === 'hi';
  const signup = form.get('intent') === 'signup';
  const book = checkoutBook(form.get('book'));
  const account = accountDestination(hindi, book);
  const status = (value: string) => redirect(checkoutAccountLink(hindi, book, {
    status: value, ...(signup ? { mode: 'signup' } : {}),
  }));
  const email = form.get('email');
  const password = form.get('password');
  const client = await customerClient();

  if (!client || typeof email !== 'string' || !email.trim() || email.length > 254 ||
      typeof password !== 'string' || !password || password.length > 128 ||
      (signup && password.length < 8)) return status('invalid');

  if (!signup) {
    const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return status('failed');
    redirect(account);
  }

  const callback = new URL('/account/confirm', process.env.STORE_ORIGIN || 'http://localhost:3000');
  if (hindi) callback.searchParams.set('lang', 'hi');
  await rememberCheckout(book);
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: callback.href },
  });
  if (error) return status('signup-failed');
  if (data.session) redirect(account);
  return status('confirm-email');
}

export async function signOutCustomer(form: FormData) {
  const client = await customerClient();
  const result = await client?.auth.signOut({ scope: 'local' });
  const hindi = form.get('lang') === 'hi';
  const params = new URLSearchParams();
  if (hindi) params.set('lang', 'hi');
  if (result?.error) params.set('status', 'signout-failed');
  redirect(params.size ? `/account?${params}` : '/account');
}

export async function signInWithGoogle(form: FormData) {
  const hindi = form.get('lang') === 'hi';
  const book = checkoutBook(form.get('book'));
  const failure = checkoutAccountLink(hindi, book, { status: 'google-unavailable' });
  const client = await customerClient();
  const config = supabaseConfig();
  if (!client || !config) redirect(failure);

  // Supabase returns an authorize URL even when the provider is disabled.
  const enabled = await fetch(new URL('/auth/v1/settings', config.url), {
    headers: { apikey: config.key },
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  }).then(async (response) => response.ok && (await response.json()).external?.google === true)
    .catch(() => false);
  if (!enabled) redirect(failure);

  const callback = new URL('/account/confirm', process.env.STORE_ORIGIN || 'http://localhost:3000');
  if (hindi) callback.searchParams.set('lang', 'hi');
  await rememberCheckout(book);
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: callback.href },
  });
  if (error || !data.url) redirect(failure);
  redirect(data.url);
}

async function rememberCheckout(book: string | null) {
  (await cookies()).set(checkoutReturnCookie, book ?? '', {
    path: '/account', httpOnly: true, sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', maxAge: book ? 3600 : 0,
  });
}
