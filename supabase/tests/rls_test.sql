-- ============================================================================
-- RLS & privilege tests — Milestone 1
--
-- Requires: 0001_init.sql applied, and a direct PostgreSQL connection
-- (Supabase: Project Settings → Database → Connection string).
--
-- Run with:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
--
-- The whole script runs in a transaction and ROLLS BACK at the end, so it
-- leaves no test data behind. Every failed assertion aborts the run.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- Test fixtures
-- ----------------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'authenticated', 'authenticated', 'merchant-a@test.local', 'x', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Merchant A","phone":"0550000001","store_name":"Store A","wilaya":"الجزائر"}',
    now(), now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'authenticated', 'authenticated', 'merchant-b@test.local', 'x', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Merchant B","phone":"0550000002","store_name":"Store B","wilaya":"وهران"}',
    now(), now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    'authenticated', 'authenticated', 'admin@test.local', 'x', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Admin","phone":"0550000003","store_name":"admin","wilaya":"الجزائر"}',
    now(), now()
  );

-- Deterministic merchant ids (the trigger generated random ones).
update public.merchants set id = '11111111-1111-4111-8111-111111111111'
where profile_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
update public.merchants set id = '22222222-2222-4222-8222-222222222222'
where profile_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

-- Promote the admin and drop its merchant row.
update public.profiles set role = 'admin'
where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
delete from public.merchants
where profile_id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

-- Seed one approved product per merchant.
insert into public.products (id, merchant_id, name, price, stock, status)
values
  ('aaaa1111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'Product A', 1500, 10, 'approved'),
  ('bbbb2222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'Product B', 2000, 10, 'approved');

-- ----------------------------------------------------------------------------
-- Helpers
-- ----------------------------------------------------------------------------
create or replace function public._test_assert(condition boolean, message text)
returns void
language plpgsql
as $$
begin
  if condition is not true then
    raise exception 'FAIL: %', message;
  end if;
  raise notice 'PASS: %', message;
end;
$$;

create or replace function public._test_login(p_user_id uuid)
returns void
language plpgsql
as $$
begin
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', p_user_id, 'role', 'authenticated')::text,
    true
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Anonymous visitor
-- ----------------------------------------------------------------------------
set local role anon;
select set_config('request.jwt.claims', '', true);

select public._test_assert(
  (select count(*)::int from public.products) = 2,
  'anon sees only approved products (2)'
);

select public._test_assert(
  (select count(*)::int from public.landing_pages) = 0,
  'anon sees no unpublished landing pages'
);

do $$
begin
  begin
    perform 1 from public.profiles limit 1;
    raise exception 'FAIL: anon can read profiles';
  exception
    when insufficient_privilege then
      raise notice 'PASS: anon cannot read profiles';
  end;
end;
$$;

do $$
begin
  begin
    perform 1 from public.merchants limit 1;
    raise exception 'FAIL: anon can read merchants';
  exception
    when insufficient_privilege then
      raise notice 'PASS: anon cannot read merchants';
  end;
end;
$$;

do $$
begin
  begin
    insert into public.orders (
      order_ref, product_id, merchant_id, customer_name, customer_phone,
      wilaya, commune, quantity, product_total, delivery_fee, total,
      delivery_type, order_status, delivery_status
    ) values (
      'TEST-BAD-1', 'aaaa1111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111', 'Bad Customer', '0550000000',
      'الجزائر', 'باب الوادي', 1, 1500, 500, 2000,
      'Domicile', 'Nouvelle', 'Livrée'
    );
    raise exception 'FAIL: anon could create an order already marked Livrée';
  exception
    when insufficient_privilege then
      raise notice 'PASS: anon cannot set delivery_status=Livrée on insert';
  end;
end;
$$;

insert into public.orders (
  order_ref, product_id, merchant_id, customer_name, customer_phone,
  wilaya, commune, quantity, product_total, delivery_fee, total,
  delivery_type
) values (
  'TEST-GOOD-1', 'aaaa1111-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111', 'Good Customer', '0550000000',
  'الجزائر', 'باب الوادي', 2, 3000, 500, 3500, 'Domicile'
);

select public._test_assert(
  (select count(*)::int from public.orders) = 0,
  'anon cannot read orders back'
);

reset role;

-- ----------------------------------------------------------------------------
-- 2. Merchant A
-- ----------------------------------------------------------------------------
set local role authenticated;
select public._test_login('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');

select public._test_assert(
  (select count(*)::int from public.merchants) = 1
  and (select store_name from public.merchants limit 1) = 'Store A',
  'merchant A sees only their own merchant row'
);

select public._test_assert(
  (select count(*)::int from public.profiles) = 1,
  'merchant A sees only their own profile'
);

select public._test_assert(
  (select count(*)::int from public.products) = 1
  and (select name from public.products limit 1) = 'Product A',
  'merchant A sees only their own product'
);

select public._test_assert(
  (select count(*)::int from public.orders) = 1,
  'merchant A sees their own order'
);

update public.merchants set store_name = 'Hacked B'
where id = '22222222-2222-4222-8222-222222222222';

do $$
begin
  begin
    update public.merchants set status = 'active'
    where profile_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    raise exception 'FAIL: merchant A changed their own status';
  exception
    when insufficient_privilege then
      raise notice 'PASS: merchant A cannot change account status';
  end;
end;
$$;

do $$
begin
  begin
    insert into public.products (merchant_id, name, price, stock, status)
    values ('22222222-2222-4222-8222-222222222222', 'Sneaky', 100, 1, 'draft');
    raise exception 'FAIL: merchant A inserted a product for merchant B';
  exception
    when insufficient_privilege then
      raise notice 'PASS: merchant A cannot insert a product for merchant B';
  end;
end;
$$;

do $$
begin
  begin
    insert into public.products (merchant_id, name, price, stock, status)
    values ('11111111-1111-4111-8111-111111111111', 'Self approved', 100, 1, 'approved');
    raise exception 'FAIL: merchant A inserted an already-approved product';
  exception
    when insufficient_privilege then
      raise notice 'PASS: merchant A cannot insert an approved product';
  end;
end;
$$;

do $$
begin
  begin
    update public.orders set total = 1
    where order_ref = 'TEST-GOOD-1';
    raise exception 'FAIL: merchant A updated order totals';
  exception
    when insufficient_privilege then
      raise notice 'PASS: merchant A cannot update order totals';
  end;
end;
$$;

insert into public.products (merchant_id, name, price, stock, status)
values ('11111111-1111-4111-8111-111111111111', 'Draft product', 900, 3, 'draft');

select public._test_assert(
  (select count(*)::int from public.products) = 2,
  'merchant A can insert their own draft product'
);

reset role;

select public._test_assert(
  (select store_name from public.merchants where id = '22222222-2222-4222-8222-222222222222') = 'Store B',
  'merchant B row unchanged after merchant A update attempt'
);

-- ----------------------------------------------------------------------------
-- 3. Merchant B
-- ----------------------------------------------------------------------------
set local role authenticated;
select public._test_login('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');

select public._test_assert(
  (select count(*)::int from public.products) = 1
  and (select name from public.products limit 1) = 'Product B',
  'merchant B sees only their own product'
);

select public._test_assert(
  (select count(*)::int from public.orders) = 0,
  'merchant B does not see merchant A orders'
);

reset role;

-- ----------------------------------------------------------------------------
-- 4. Admin
-- ----------------------------------------------------------------------------
set local role authenticated;
select public._test_login('cccccccc-cccc-4ccc-8ccc-cccccccccccc');

select public._test_assert(
  (select count(*)::int from public.merchants) = 2,
  'admin sees every merchant'
);

select public._test_assert(
  (select count(*)::int from public.products) = 3,
  'admin sees every product'
);

select public._test_assert(
  (select count(*)::int from public.orders) = 1,
  'admin sees every order'
);

select public.set_merchant_status('11111111-1111-4111-8111-111111111111', 'active');
select public._test_assert(
  (select status from public.merchants where id = '11111111-1111-4111-8111-111111111111') = 'active',
  'admin can activate a merchant through the RPC'
);

reset role;

-- ----------------------------------------------------------------------------
-- 5. Merchant cannot use the admin RPC
-- ----------------------------------------------------------------------------
set local role authenticated;
select public._test_login('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');

do $$
begin
  begin
    perform public.set_merchant_status('11111111-1111-4111-8111-111111111111', 'suspended');
    raise exception 'FAIL: merchant A used the admin RPC';
  exception
    when insufficient_privilege then
      raise notice 'PASS: merchant A cannot use set_merchant_status';
  end;
end;
$$;

reset role;

-- ----------------------------------------------------------------------------
-- Done — roll everything back.
-- ----------------------------------------------------------------------------
select 'ALL RLS TESTS PASSED' as result;
rollback;
