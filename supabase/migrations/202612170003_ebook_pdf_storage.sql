insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ebook-pdfs', 'ebook-pdfs', false, 30000000, array['application/pdf']);

create policy "Admins read ebook PDFs" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'ebook-pdfs'
    and exists (select 1 from public.store_admins where user_id = (select auth.uid()))
  );

create policy "Admins upload ebook PDFs" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'ebook-pdfs'
    and exists (select 1 from public.store_admins where user_id = (select auth.uid()))
    and exists (select 1 from public.store_ebooks where slug = left(name, -4) and right(name, 4) = '.pdf')
  );

create policy "Admins replace ebook PDFs" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'ebook-pdfs'
    and exists (select 1 from public.store_admins where user_id = (select auth.uid()))
  )
  with check (
    bucket_id = 'ebook-pdfs'
    and exists (select 1 from public.store_admins where user_id = (select auth.uid()))
    and exists (select 1 from public.store_ebooks where slug = left(name, -4) and right(name, 4) = '.pdf')
  );
