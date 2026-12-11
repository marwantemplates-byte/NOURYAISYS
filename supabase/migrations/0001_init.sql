-- ============================================================================
-- Mourys Marketing â€” initial schema
-- PostgreSQL / Supabase
--
-- Run this in the Supabase SQL editor (or `supabase db push`).
-- Safe to re-run: tables/functions are created conditionally and policies are
-- dropped before being recreated.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

-- profiles: one row per auth user, role drives authorization.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'merchant' check (role in ('admin', 'merchant')),
  full_name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now()
);

-- merchants: store data for merchant accounts.
create table if not exists public.merchants (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  store_name text not null default '',
  phone text not null default '',
  wilaya text not null default '',
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended')),
  commission_rate numeric(5, 2) check (
    commission_rate is null or (commission_rate >= 0 and commission_rate <= 100)
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- products: merchant catalogue.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  name text not null,
  description text,
  price integer not null check (price >= 0), -- DZD, integers only
  stock integer not null default 0 check (stock >= 0),
  images text[] not null default '{}',
  status text not null default 'draft' check (
    status in ('draft', 'pending_review', 'approved', 'rejected')
  ),
  reject_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- landing_pages: AI-generated structured content, versioned per product.
create table if not exists public.landing_pages (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  slug text not null unique,
  content jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  unique (product_id, version)
);

-- orders: cash-on-delivery orders from public landing pages.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null unique,
  product_id uuid not null references public.products (id),
  merchant_id uuid not null references public.merchants (id),
  customer_name text not null,
  customer_phone text not null,
  wilaya text not null,
  commune text not null,
  quantity integer not null check (quantity > 0),
  product_total integer not null check (product_total >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  delivery_type text not null check (delivery_type in ('Domicile', 'Bureau')),
  order_status text not null default 'Nouvelle' check (
    order_status in ('Nouvelle', 'ConfirmÃ©e', 'AnnulÃ©e')
  ),
  delivery_status text not null default 'En prÃ©paration' check (
    delivery_status in (
      'En prÃ©paration', 'En station', 'Vers wilaya',
      'En livraison', 'LivrÃ©e', 'Retours', 'AnnulÃ©e'
    )
  ),
  delivery_company text,
  tracking text,
  utm_source text,
  utm_campaign text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- commissions: generated when an order becomes "LivrÃ©e" (unique per order).
create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  merchant_id uuid not null references public.merchants (id),
  rate numeric(5, 2) not null check (rate >= 0 and rate <= 100),
  base_amount integer not null check (base_amount >= 0),
  amount integer not null check (amount >= 0),
  status text not null default 'due' check (status in ('due', 'paid', 'cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- ad_spend: manual ad spend entries per merchant/product.
create table if not exists public.ad_spend (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  amount integer not null check (amount >= 0),
  date date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

-- settings: key/value platform configuration.
create table if not exists public.settings (
  key text primary key,
  value text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. INDEXES
-- ----------------------------------------------------------------------------
create index if not exists idx_products_merchant on public.products (merchant_id);
create index if not exists idx_products_status on public.products (status);
create index if not exists idx_landing_pages_published on public.landing_pages (slug)
  where status = 'published';
create index if not exists idx_orders_merchant on public.orders (merchant_id);
create index if not exists idx_orders_product on public.orders (product_id);
create index if not exists idx_orders_status on public.orders (order_status, delivery_status);
create index if not exists idx_orders_created on public.orders (created_at desc);
create index if not exists idx_commissions_merchant on public.commissions (merchant_id);
create index if not exists idx_commissions_status on public.commissions (status);
create index if not exists idx_ad_spend_merchant on public.ad_spend (merchant_id);
create index if not exists idx_ad_spend_date on public.ad_spend (date desc);

-- ----------------------------------------------------------------------------
-- 3. HELPER FUNCTIONS
--    SECURITY DEFINER runs as the owner, bypassing RLS: this prevents
--    recursive policy evaluation and keeps every policy simple.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_merchant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.merchants
  where profile_id = auth.uid()
  limit 1;
$$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.current_merchant_id() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.current_merchant_id() to authenticated;

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.merchants enable row level security;
alter table public.products enable row level security;
alter table public.landing_pages enable row level security;
alter table public.orders enable row level security;
alter table public.commissions enable row level security;
alter table public.ad_spend enable row level security;
alter table public.settings enable row level security;

-- profiles
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid());

drop policy if exists profiles_select_admin on public.profiles;
create policy profiles_select_admin on public.profiles
  for select to authenticated
  using (public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- merchants
drop policy if exists merchants_select_own on public.merchants;
create policy merchants_select_own on public.merchants
  for select to authenticated
  using (profile_id = auth.uid());

drop policy if exists merchants_select_admin on public.merchants;
create policy merchants_select_admin on public.merchants
  for select to authenticated
  using (public.is_admin());

drop policy if exists merchants_update_own on public.merchants;
create policy merchants_update_own on public.merchants
  for update to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- products
drop policy if exists products_select_own on public.products;
create policy products_select_own on public.products
  for select to authenticated
  using (merchant_id = public.current_merchant_id());

drop policy if exists products_select_public on public.products;
create policy products_select_public on public.products
  for select to anon, authenticated
  using (status = 'approved');

drop policy if exists products_select_admin on public.products;
create policy products_select_admin on public.products
  for select to authenticated
  using (public.is_admin());

drop policy if exists products_insert_own on public.products;
create policy products_insert_own on public.products
  for insert to authenticated
  with check (
    merchant_id = public.current_merchant_id()
    and status in ('draft', 'pending_review')
  );

drop policy if exists products_update_own on public.products;
create policy products_update_own on public.products
  for update to authenticated
  using (merchant_id = public.current_merchant_id())
  with check (merchant_id = public.current_merchant_id());

drop policy if exists products_delete_own on public.products;
create policy products_delete_own on public.products
  for delete to authenticated
  using (
    merchant_id = public.current_merchant_id()
    and status in ('draft', 'rejected')
  );

-- landing_pages
drop policy if exists landing_pages_select_published on public.landing_pages;
create policy landing_pages_select_published on public.landing_pages
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists landing_pages_select_own on public.landing_pages;
create policy landing_pages_select_own on public.landing_pages
  for select to authenticated
  using (
    exists (
      select 1 from public.products
      where products.id = landing_pages.product_id
        and products.merchant_id = public.current_merchant_id()
    )
  );

drop policy if exists landing_pages_admin_all on public.landing_pages;
create policy landing_pages_admin_all on public.landing_pages
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- orders
drop policy if exists orders_insert_public on public.orders;
create policy orders_insert_public on public.orders
  for insert to anon, authenticated
  with check (
    quantity > 0
    and product_total >= 0
    and delivery_fee >= 0
    and total = product_total + delivery_fee
    and order_status = 'Nouvelle'
    and delivery_status = 'En prÃ©paration'
  );

drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders
  for select to authenticated
  using (merchant_id = public.current_merchant_id());

drop policy if exists orders_select_admin on public.orders;
create policy orders_select_admin on public.orders
  for select to authenticated
  using (public.is_admin());

drop policy if exists orders_update_admin on public.orders;
create policy orders_update_admin on public.orders
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- commissions
drop policy if exists commissions_select_own on public.commissions;
create policy commissions_select_own on public.commissions
  for select to authenticated
  using (merchant_id = public.current_merchant_id());

drop policy if exists commissions_select_admin on public.commissions;
create policy commissions_select_admin on public.commissions
  for select to authenticated
  using (public.is_admin());

-- ad_spend (admin-only)
drop policy if exists ad_spend_admin_all on public.ad_spend;
create policy ad_spend_admin_all on public.ad_spend
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- settings
drop policy if exists settings_select_all on public.settings;
create policy settings_select_all on public.settings
  for select to anon, authenticated
  using (true);

drop policy if exists settings_update_admin on public.settings;
create policy settings_update_admin on public.settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. COLUMN-LEVEL PRIVILEGES
--    RLS filters rows; grants prevent merchants from writing protected
--    columns (status, role, commission_rate, totals...). Admin-only writes go
--    through SECURITY DEFINER functions below.
-- ----------------------------------------------------------------------------
revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

revoke all on public.merchants from anon;
revoke insert, update, delete on public.merchants from authenticated;
grant select on public.merchants to authenticated;
grant update (store_name, phone, wilaya) on public.merchants to authenticated;

revoke all on public.products from anon;
revoke update, delete on public.products from authenticated;
grant select on public.products to anon, authenticated;
grant insert, delete on public.products to authenticated;
grant update (name, description, price, stock, images) on public.products to authenticated;

revoke all on public.landing_pages from anon;
grant select on public.landing_pages to anon, authenticated;
grant insert, update, delete on public.landing_pages to authenticated;

revoke all on public.orders from anon;
revoke update, delete on public.orders from authenticated;
grant select on public.orders to authenticated;
grant insert on public.orders to anon, authenticated;
grant update (delivery_company, tracking, order_status, delivery_status)
  on public.orders to authenticated;

revoke all on public.commissions from anon;
revoke insert, update, delete on public.commissions from authenticated;
grant select on public.commissions to authenticated;

revoke all on public.ad_spend from anon;
grant select, insert, update, delete on public.ad_spend to authenticated;

revoke all on public.settings from anon;
revoke insert, update, delete on public.settings from authenticated;
grant select on public.settings to anon, authenticated;
grant update on public.settings to authenticated;

-- ----------------------------------------------------------------------------
-- 6. ADMIN RPC: change a merchant status (column grant blocks direct UPDATE).
-- ----------------------------------------------------------------------------
create or replace function public.set_merchant_status(
  p_merchant_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  if p_status not in ('pending', 'active', 'suspended') then
    raise exception 'invalid status: %', p_status using errcode = '22023';
  end if;

  update public.merchants
  set status = p_status, updated_at = now()
  where id = p_merchant_id;
end;
$$;

revoke all on function public.set_merchant_status(uuid, text) from public, anon;
grant execute on function public.set_merchant_status(uuid, text) to authenticated;

-- ----------------------------------------------------------------------------
-- 7. TIMESTAMPS
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists merchants_set_updated_at on public.merchants;
create trigger merchants_set_updated_at
  before update on public.merchants
  for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. SIGN-UP TRIGGER
--    Every self-service sign-up is a merchant. The role is NEVER read from
--    user metadata (users can edit their own metadata).
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text := coalesce(new.raw_user_meta_data ->> 'full_name', '');
  v_phone text := coalesce(new.raw_user_meta_data ->> 'phone', '');
  v_store_name text := coalesce(new.raw_user_meta_data ->> 'store_name', '');
  v_wilaya text := coalesce(new.raw_user_meta_data ->> 'wilaya', '');
begin
  insert into public.profiles (id, role, full_name, phone)
  values (new.id, 'merchant', v_full_name, v_phone)
  on conflict (id) do nothing;

  insert into public.merchants (profile_id, store_name, phone, wilaya)
  values (new.id, v_store_name, v_phone, v_wilaya)
  on conflict (profile_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 9. SEED SETTINGS
-- ----------------------------------------------------------------------------
insert into public.settings (key, value)
values ('default_commission_rate', '0')
on conflict (key) do nothing;

commit;
