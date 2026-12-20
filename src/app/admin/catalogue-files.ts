import 'server-only';

import { ebookPdfBucket } from '@/lib/ebook-pdf';
import type { adminClient } from '@/lib/supabase';

export async function listCataloguePdfs(client: NonNullable<Awaited<ReturnType<typeof adminClient>>>) {
  const files = new Set<string>();
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const { data, error } = await client.storage.from(ebookPdfBucket)
      .list('', { limit, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) return null;
    for (const file of data) files.add(file.name);
    if (data.length < limit) return files;
  }
}
