create policy "Admins can remove PDFs from unused drafts" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'ebook-pdfs'
    and exists (select from public.store_admins where user_id = (select auth.uid()))
    and exists (
      select from public.store_ebooks e
      where name = e.slug || '.pdf' and not e.published
        and not exists (select from public.store_orders where ebook_slug = e.slug)
    )
  );
