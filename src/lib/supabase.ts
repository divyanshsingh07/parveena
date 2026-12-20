import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

import { customerCookieOptions, supabaseConfig, supabaseCookieOptions } from './supabase-config';

async function sessionClient(cookieOptions: typeof supabaseCookieOptions) {
  const config = supabaseConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (updates) => {
        try {
          for (const { name, value, options } of updates) jar.set(name, value, options);
        } catch {
          // The admin proxy stores refreshed cookies before Server Components render.
        }
      },
    },
  });
}

export const adminClient = () => sessionClient(supabaseCookieOptions);
export const customerClient = () => sessionClient(customerCookieOptions);

export async function checkoutCustomer() {
  const client = await customerClient();
  const result = await client?.auth.getUser();
  const user = result?.data.user;
  return user?.email && user.email_confirmed_at ? { id: user.id, email: user.email } : null;
}

export async function getAdmin(client: NonNullable<Awaited<ReturnType<typeof adminClient>>>) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  const membership = await client.from('store_admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
  return membership.data ? data.user : null;
}

export async function verifyAdmin(client: NonNullable<Awaited<ReturnType<typeof adminClient>>>) {
  return !!await getAdmin(client);
}
