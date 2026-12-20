create table public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.store_admins enable row level security;
revoke all on public.store_admins from anon, authenticated;
grant select on public.store_admins to authenticated;
create policy "Admins can verify their own membership" on public.store_admins
  for select to authenticated using (user_id = (select auth.uid()));

create table public.store_ebooks (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  title text not null check (length(btrim(title)) between 1 and 160),
  description text not null check (length(btrim(description)) between 1 and 1200),
  category text not null check (length(btrim(category)) between 1 and 100),
  title_hi text not null default '' check (length(title_hi) <= 160),
  description_hi text not null default '' check (length(description_hi) <= 1200),
  category_hi text not null default '' check (length(category_hi) <= 100),
  price_paise integer check (price_paise > 0),
  published boolean not null default false
);
alter table public.store_ebooks enable row level security;
revoke all on public.store_ebooks from anon, authenticated;
grant select on public.store_ebooks to anon, authenticated;
grant insert, update on public.store_ebooks to authenticated;
create policy "Published e-books are public" on public.store_ebooks
  for select to anon, authenticated using (published);
create policy "Admins manage the catalogue" on public.store_ebooks
  for all to authenticated
  using (exists (select 1 from public.store_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.store_admins where user_id = (select auth.uid())));

insert into public.store_ebooks (slug, title, description, category, title_hi, description_hi, category_hi, published) values
  ('village-businesses', 'Top 10 Village Businesses', 'Ideas rooted in local opportunity and practical ambition.', 'Business ideas', 'गाँव के 10 बेहतरीन व्यवसाय', 'स्थानीय अवसरों पर आधारित व्यावहारिक व्यवसाय के विचार।', 'व्यवसाय के विचार', true),
  ('ai-video-generation', 'AI Video Generation Master Guide', 'A guided introduction to a fast-growing creative skill.', 'Artificial intelligence', 'एआई से वीडियो बनाने की मार्गदर्शिका', 'एआई की मदद से वीडियो बनाने की शुरुआत करें।', 'कृत्रिम बुद्धिमत्ता', true),
  ('instagram-growth', 'Instagram Growth Blueprint', 'Build a clearer approach to creating and growing online.', 'Social media', 'इंस्टाग्राम पर अपनी पहुँच बढ़ाएँ', 'ऑनलाइन सामग्री बनाने और अपने दर्शक बढ़ाने की योजना बनाएँ।', 'सोशल मीडिया', true),
  ('sales-and-marketing', 'Sales & Marketing Strategies', 'Practical thinking for reaching and serving customers.', 'Sales & marketing', 'बिक्री और विपणन की रणनीतियाँ', 'ग्राहकों तक पहुँचने और उनकी ज़रूरतें समझने के व्यावहारिक तरीके।', 'बिक्री और विपणन', true);
