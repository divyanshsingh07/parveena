create unique index store_admins_single_account on public.store_admins ((true));

create schema if not exists store_private;
revoke all on schema store_private from public, anon, authenticated;

create table public.store_customers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null
);
alter table public.store_customers enable row level security;
revoke all on public.store_customers from anon, authenticated;
grant select on public.store_customers to authenticated;
create policy "Admins can read customer accounts" on public.store_customers
  for select to authenticated
  using (exists (select 1 from public.store_admins where user_id = (select auth.uid())));

create function store_private.sync_customer() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  insert into public.store_customers (user_id, email, created_at)
  values (new.id, new.email, new.created_at)
  on conflict (user_id) do update set email = excluded.email;
  return new;
end;
$$;
revoke all on function store_private.sync_customer() from public, anon, authenticated;
create trigger store_customer_sync after insert or update of email on auth.users
  for each row execute function store_private.sync_customer();
insert into public.store_customers (user_id, email, created_at)
  select id, email, created_at from auth.users
  on conflict (user_id) do nothing;

create table public.store_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references public.store_customers(user_id) on delete set null,
  ebook_slug text not null references public.store_ebooks(slug),
  product_title text not null,
  amount_paise integer not null check (amount_paise > 0),
  status text not null check (status in ('pending', 'paid', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  provider_order_id text unique
);
alter table public.store_orders enable row level security;
revoke all on public.store_orders from anon, authenticated;
grant select on public.store_orders to authenticated;
create policy "Admins can read orders" on public.store_orders
  for select to authenticated
  using (exists (select 1 from public.store_admins where user_id = (select auth.uid())));
create index store_orders_buyer on public.store_orders (buyer_id);
create index store_orders_ebook on public.store_orders (ebook_slug);
create index store_orders_created on public.store_orders (created_at desc);

create view public.store_admin_totals with (security_invoker = true) as
  select
    (select count(*) from public.store_customers c
      where not exists (select 1 from public.store_admins a where a.user_id = c.user_id)) as customers,
    count(*) filter (where status = 'paid') as paid_orders,
    coalesce(sum(amount_paise) filter (where status = 'paid'), 0) as paid_paise,
    count(*) filter (where status = 'refunded') as refunded_orders
  from public.store_orders
  where exists (select 1 from public.store_admins where user_id = (select auth.uid()))
  having exists (select 1 from public.store_admins where user_id = (select auth.uid()));
revoke all on public.store_admin_totals from anon, authenticated;
grant select on public.store_admin_totals to authenticated;
