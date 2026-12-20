import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { ebookPdfBucket } from './ebook-pdf';

export function purchasedPdfStorage() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key?.startsWith('sb_secret_')) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, {
        ...init, cache: 'no-store', signal: AbortSignal.timeout(20_000),
      }),
    },
  }).storage.from(ebookPdfBucket);
}
