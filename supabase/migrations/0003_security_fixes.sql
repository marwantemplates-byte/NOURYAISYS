-- ============================================================================
-- 0003 — Security fixes
--
--   1. Repair French accents that were stored garbled (mojibake) by an older
--      0001_init.sql, so statuses like 'Livrée' are accepted again.
--   2. Validate public orders on the server side (price, product, merchant,
--      phone, sizes, per-phone rate limit). The client can no longer choose
--      the merchant or a fake price.
--   3. Suspended / pending merchants lose write access, and their products
--      are no longer public or orderable.
--   4. Editing an approved product (name, description, price, images) sends it
--      back to 'pending_review'.
--
-- Safe to re-run. Apply after 0002_harden_function_grants.sql.
-- Accented values are written with unicode escapes (U&'...') so this file
-- cannot be damaged by an editor or a wrong file encoding.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Repair statuses (safe on fresh databases too: nothing to repair)
-- ----------------------------------------------------------------------------
alter table public.orders drop constraint if exists orders_order_status_check;
alter table public.orders drop constraint if exists orders_delivery_status_check;

update public.orders set order_status = case order_status
  when U&'Confirm\00C3\00A9e' then U&'Confirm\00E9e'
  when U&'Annul\00C3\00A9e'   then U&'Annul\00E9e'
  else order_status end
where order_status like U&'%\00C3%';

update public.orders set delivery_status = case delivery_status
  when U&'En pr\00C3\00A9paration' then U&'En pr\00E9paration'
  when U&'Livr\00C3\00A9e'         then U&'Livr\00E9e'
  when U&'Annul\00C3\00A9e'        then U&'Annul\00E9e'
  else delivery_status end
where delivery_status like U&'%\00C3%';

alter table public.orders
  alter column delivery_status set default U&'En pr\00E9paration';

alter table public.orders add constraint orders_order_status_check check (
  order_status in ('Nouvelle', U&'Confirm\00E9e', U&'Annul\00E9e')
);

alter table public.orders add constraint orders_delivery_status_check check (
  delivery_status in (
    U&'En pr\00E9paration', 'En station', 'Vers wilaya',
    'En livraison', U&'Livr\00E9e', 'Retours', U&'Annul\00E9e'
  )
);

-- ----------------------------------------------------------------------------
-- 2. Helper functions (SECURITY DEFINER: anon cannot read merchants directly)
-- ----------------------------------------------------------------------------
create or replace function public.current_merchant_is_active()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.merchants
    where profile_id = auth.uid() and status = 'active'
  );
$$;

create or replace function public.merchant_is_active(p_merchant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.merchants
    where id = p_merchant_id and status = 'active'
  );
$$;

create or replace function public.product_is_orderable(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.products p
    join public.merchants m on m.id = p.merchant_id
    where p.id = p_product_id
      and p.status = 'approved'
      and m.status = 'active'
  );
$$;

revoke all on function public.current_merchant_is_active() from public, anon;
revoke all on function public.merchant_is_active(uuid) from public;
revoke all on function public.product_is_orderable(uuid) from public;
grant execute on function public.current_merchant_is_active() to authenticated;
grant execute on function public.merchant_is_active(uuid) to anon, authenticated;
grant execute on function public.product_is_orderable(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Suspended / pending merchants: no writes, not public
-- ----------------------------------------------------------------------------
drop policy if exists products_select_public on public.products;
create policy products_select_public on public.products
  for select to anon, authenticated
  using (status = 'approved' and public.merchant_is_active(merchant_id));

drop policy if exists products_insert_own on public.products;
create policy products_insert_own on public.products
  for insert to authenticated
  with check (
    merchant_id = public.current_merchant_id()
    and public.current_merchant_is_active()
    and status in ('draft', 'pending_review')
  );

drop policy if exists products_update_own on public.products;
create policy products_update_own on public.products
  for update to authenticated
  using (
    merchant_id = public.current_merchant_id()
    and public.current_merchant_is_active()
  )
  with check (
    merchant_id = public.current_merchant_id()
    and public.current_merchant_is_active()
  );

drop policy if exists products_delete_own on public.products;
create policy products_delete_own on public.products
  for delete to authenticated
  using (
    merchant_id = public.current_merchant_id()
    and public.current_merchant_is_active()
    and status in ('draft', 'rejected')
  );

drop policy if exists landing_pages_select_published on public.landing_pages;
create policy landing_pages_select_published on public.landing_pages
  for select to anon, authenticated
  using (status = 'published' and public.product_is_orderable(product_id));

drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders
  for select to authenticated
  using (
    merchant_id = public.current_merchant_id()
    and public.current_merchant_is_active()
  );

-- ----------------------------------------------------------------------------
-- 4. Public orders: re-create the policy (also repairs the garbled literal)
--    and validate every new order in a trigger.
-- ----------------------------------------------------------------------------
drop policy if exists orders_insert_public on public.orders;
create policy orders_insert_public on public.orders
  for insert to anon, authenticated
  with check (
    quantity > 0
    and product_total >= 0
    and delivery_fee >= 0
    and total = product_total + delivery_fee
    and order_status = 'Nouvelle'
    and delivery_status = U&'En pr\00E9paration'
  );

create or replace function public.validate_new_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_price integer;
  v_merchant uuid;
  v_recent integer;
begin
  -- The product must be approved and its merchant active.
  select p.price, p.merchant_id
    into v_price, v_merchant
  from public.products p
  join public.merchants m on m.id = p.merchant_id
  where p.id = new.product_id
    and p.status = 'approved'
    and m.status = 'active';

  if not found then
    raise exception 'product not available' using errcode = '22023';
  end if;

  -- Never trust the client for the merchant or the price.
  new.merchant_id := v_merchant;

  if new.quantity > 50 then
    raise exception 'quantity too large' using errcode = '22023';
  end if;

  if new.product_total <> v_price * new.quantity then
    raise exception 'product_total does not match the product price'
      using errcode = '22023';
  end if;

  if new.delivery_fee > 5000 then
    raise exception 'delivery_fee out of range' using errcode = '22023';
  end if;

  if new.customer_phone !~ '^0[0-9]{9}$' then
    raise exception 'invalid phone number' using errcode = '22023';
  end if;

  if char_length(btrim(new.customer_name)) not between 2 and 100
     or char_length(new.wilaya) > 100
     or char_length(new.commune) > 100
     or char_length(coalesce(new.utm_source, '')) > 100
     or char_length(coalesce(new.utm_campaign, '')) > 100 then
    raise exception 'field length out of range' using errcode = '22023';
  end if;

  -- Light anti-spam: at most 5 orders per phone number per hour.
  select count(*) into v_recent
  from public.orders
  where customer_phone = new.customer_phone
    and created_at > now() - interval '1 hour';

  if v_recent >= 5 then
    raise exception 'too many orders for this phone number'
      using errcode = '54000';
  end if;

  return new;
end;
$$;

revoke all on function public.validate_new_order() from public, anon, authenticated;

drop trigger if exists orders_validate_new on public.orders;
create trigger orders_validate_new
  before insert on public.orders
  for each row execute function public.validate_new_order();

-- ----------------------------------------------------------------------------
-- 5. Editing an approved product sends it back to review
--    (admins and server-side jobs without a user session are exempt).
-- ----------------------------------------------------------------------------
create or replace function public.reset_review_on_edit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'approved'
     and auth.uid() is not null
     and not public.is_admin()
     and (
       new.name is distinct from old.name
       or new.description is distinct from old.description
       or new.price is distinct from old.price
       or new.images is distinct from old.images
     ) then
    new.status := 'pending_review';
    new.reject_reason := null;
  end if;

  return new;
end;
$$;

revoke all on function public.reset_review_on_edit() from public, anon, authenticated;

drop trigger if exists products_reset_review_on_edit on public.products;
create trigger products_reset_review_on_edit
  before update on public.products
  for each row execute function public.reset_review_on_edit();

commit;
