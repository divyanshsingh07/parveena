import 'server-only';

import { customerClient } from '@/lib/supabase';

export async function readingAccess(orderId: string) {
  const client = await customerClient();
  if (!client) return { state: 'unavailable' } as const;
  const { data: { user } } = await client.auth.getUser();
  if (!user) return { state: 'signin' } as const;
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(orderId)) return { state: 'missing' } as const;

  const { data, error } = await client.from('store_orders').select('ebook_slug,product_title')
    .eq('id', orderId).eq('buyer_id', user.id).eq('status', 'paid').maybeSingle();
  if (error) return { state: 'unavailable' } as const;
  if (!data) return { state: 'missing' } as const;
  return { state: 'allowed', order: data, account: user.email ?? user.id } as const;
}
