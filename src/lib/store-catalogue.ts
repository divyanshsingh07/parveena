import { createClient } from '@supabase/supabase-js';
import { ebooks, localizeEbook, type Ebook } from '@/data/catalog';
import { supabaseConfig } from './supabase-config';

type StoreEbook = Ebook & { pricePaise?: number | null };

export async function publishedEbooks(hindi: boolean): Promise<StoreEbook[]> {
  const config = supabaseConfig();
  if (!config) return ebooks.map((book) => localizeEbook(book, hindi));

  const client = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  });
  const { data, error } = await client.from('store_ebooks')
    .select('slug,title,description,category,title_hi,description_hi,category_hi,price_paise')
    .eq('published', true)
    .order('title');

  if (error) throw new Error('Unable to load the published e-book catalogue');

  return data.map((book) => ({
    slug: book.slug,
    title: (hindi && book.title_hi) || book.title,
    category: (hindi && book.category_hi) || book.category,
    description: (hindi && book.description_hi) || book.description,
    tone: ebooks.find((item) => item.slug === book.slug)?.tone ?? 'forest',
    kind: 'E-book',
    pricePaise: book.price_paise,
  }));
}
