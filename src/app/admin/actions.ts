'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { adminClient, verifyAdmin } from '@/lib/supabase';

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export async function signIn(form: FormData) {
  const client = await adminClient();
  const login = field(form, 'login');
  const email = login.toLowerCase() === 'praveena.business' ? process.env.PRAVEENA_ADMIN_EMAIL?.trim() : login;
  const password = form.get('password');
  if (!client || !email || email.length > 254 || typeof password !== 'string' || !password) {
    redirect('/admin/login?status=failed');
  }
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error?.status === 429) redirect('/admin/login?status=rate-limited');
  if (error?.status && error.status >= 500) redirect('/admin/login?status=unavailable');
  if (error) redirect('/admin/login?status=failed');
  if (!(await verifyAdmin(client))) {
    await client.auth.signOut({ scope: 'local' });
    redirect('/admin/login?status=failed');
  }
  redirect('/admin');
}

export async function signOut() {
  const client = await adminClient();
  if (!client || !(await verifyAdmin(client))) redirect('/admin/login');
  await client.auth.signOut({ scope: 'local' });
  redirect('/admin/login');
}

export async function saveEbook(form: FormData) {
  const client = await adminClient();
  if (!client || !(await verifyAdmin(client))) redirect('/admin/login');

  const slug = field(form, 'slug');
  const editing = form.get('mode') === 'edit';
  const validSlug = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length <= 80;
  const target = editing && validSlug ? `book-${slug}` : 'new-book';
  const result = (status: string) => {
    const destination = status === 'saved' ? `book-${slug}` : target;
    redirect(`/admin/catalogue?status=${status}&edit=${destination}#${destination}`);
  };
  const values = {
    title: field(form, 'title'),
    description: field(form, 'description'),
    category: field(form, 'category'),
    title_hi: field(form, 'title_hi'),
    description_hi: field(form, 'description_hi'),
    category_hi: field(form, 'category_hi'),
  };
  const price = field(form, 'price');
  const paise = price ? Math.round(Number(price) * 100) : null;
  const validPrice = !price || (
    /^\d+(\.\d{1,2})?$/.test(price) && paise !== null && paise > 0 && paise <= 2147483647
  );

  if (!validSlug || !values.title || !values.description || !values.category || !validPrice ||
      values.title.length > 160 || values.title_hi.length > 160 ||
      values.description.length > 1200 || values.description_hi.length > 1200 ||
      values.category.length > 100 || values.category_hi.length > 100) {
    return result('invalid');
  }

  const payload = { ...values, price_paise: paise, published: form.get('published') === 'on' };
  const { error } = editing
    ? await client.from('store_ebooks').update(payload).eq('slug', slug).select('slug').single()
    : await client.from('store_ebooks').insert({ slug, ...payload });

  if (error) return result(error.code === '23505' ? 'duplicate' : 'failed');
  revalidatePath('/library');
  revalidatePath(`/checkout/${slug}`);
  return result('saved');
}
