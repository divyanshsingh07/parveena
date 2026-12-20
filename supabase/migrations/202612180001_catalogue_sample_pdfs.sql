create policy "Admins can attach sample ebook PDFs" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'ebook-pdfs'
    and exists (select from public.store_admins where user_id = (select auth.uid()))
    and exists (select from public.store_ebooks e where name = e.slug || '.sample.pdf')
  );
