create policy "Customers can read their own paid orders" on public.store_orders
  for select to authenticated
  using (status = 'paid' and buyer_id = (select auth.uid()));
