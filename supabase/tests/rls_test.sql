-- ============================================================================
-- RLS & privilege tests — Milestone 1
--
-- Requires: 0001_init.sql, 0002 and 0003 applied, and a direct PostgreSQL connection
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

-- Both test merchants are active (pending/suspended merchants are tested below).
update public.merchants set status = 'active'
where id in (
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222'
);

-- Promote the admin and drop its merchant row.
update public.profiles set role = 'admin'
where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
delete from public.merchants
where profile_id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

-- Seed one approved product per merchant.
insert into public.products (id, merchant_id, name, price, stock, status)
values
  ('aaaa1111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'Product A', 1500, 10, 'approved'),
  ('bbbb2222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'Product B', 2000, 10, 'approved'),
  ('bbbb3333-3333-4333-8333-333333333333', '22222222-2222-4222-8222-222222222222', 'Draft B', 500, 1, 'draft');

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

do $$
declare
  v_count integer;
begin
  begin
    select count(*)::int into v_count from public.orders;
    perform public._test_assert(v_count = 0, 'anon cannot read orders back');
  exception
    when insufficient_privilege then
      raise notice 'PASS: anon cannot read orders back (permission denied)';
  end;
end;
$$;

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
  (select count(*)::int from public.products) = 2
  and exists (select 1 from public.products where name = 'Product A')
  and not exists (select 1 from public.products where name = 'Draft B'),
  'merchant A sees own products and public approved ones, never merchant B drafts'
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
  (select count(*)::int from public.products) = 3
  and exists (select 1 from public.products where name = 'Draft product'),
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
  (select count(*)::int from public.products) = 3
  and exists (select 1 from public.products where name = 'Draft B')
  and not exists (select 1 from public.products where name = 'Draft product'),
  'merchant B sees own products and public approved ones, never merchant A drafts'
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
  (select count(*)::int from public.products) = 4,
  'admin sees every product'
);

select public._test_assert(
  (select count(*)::int from public.orders) = 1,
  'admin sees every order'
);

select public.set_merchant_status('22222222-2222-4222-8222-222222222222', 'suspended');
select public._test_assert(
  (select status from public.merchants where id = '22222222-2222-4222-8222-222222222222') = 'suspended',
  'admin can suspend a merchant through the RPC'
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
-- 6. Migration 0003 — public order validation, suspended merchants, re-review
--    (merchant B is suspended at this point, merchant A is active)
-- ----------------------------------------------------------------------------
set local role anon;
select set_config('request.jwt.claims', '', true);

select public._test_assert(
  (select count(*)::int from public.products) = 1
  and (select name from public.products limit 1) = 'Product A',
  'anon no longer sees products of a suspended merchant'
);

do $$
begin
  begin
    insert into public.orders (
      order_ref, product_id, merchant_id, customer_name, customer_phone,
      wilaya, commune, quantity, product_total, delivery_fee, total, delivery_type
    ) values (
      'TEST-SUSP-1', 'bbbb2222-2222-4222-8222-222222222222',
      '22222222-2222-4222-8222-222222222222', 'Customer', '0550000010',
      'الجزائر', 'باب الوادي', 1, 2000, 500, 2500, 'Domicile'
    );
    raise exception 'FAIL: anon ordered a product of a suspended merchant';
  exception
    when invalid_parameter_value then
      raise notice 'PASS: anon cannot order from a suspended merchant';
  end;
end;
$$;

do $$
begin
  begin
    insert into public.orders (
      order_ref, product_id, merchant_id, customer_name, customer_phone,
      wilaya, commune, quantity, product_total, delivery_fee, total, delivery_type
    ) values (
      'TEST-PRICE-1', 'aaaa1111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111', 'Customer', '0550000011',
      'الجزائر', 'باب الوادي', 1, 1, 0, 1, 'Domicile'
    );
    raise exception 'FAIL: anon ordered with a fake price';
  exception
    when invalid_parameter_value then
      raise notice 'PASS: anon cannot order with a fake price';
  end;
end;
$$;

do $$
begin
  begin
    insert into public.orders (
      order_ref, product_id, merchant_id, customer_name, customer_phone,
      wilaya, commune, quantity, product_total, delivery_fee, total, delivery_type
    ) values (
      'TEST-PHONE-1', 'aaaa1111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111', 'Customer', 'not-a-phone',
      'الجزائر', 'باب الوادي', 1, 1500, 0, 1500, 'Domicile'
    );
    raise exception 'FAIL: anon ordered with an invalid phone';
  exception
    when invalid_parameter_value then
      raise notice 'PASS: anon cannot order with an invalid phone';
  end;
end;
$$;

do $$
begin
  begin
    insert into public.orders (
      order_ref, product_id, merchant_id, customer_name, customer_phone,
      wilaya, commune, quantity, product_total, delivery_fee, total, delivery_type
    ) values (
      'TEST-FEE-1', 'aaaa1111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111', 'Customer', '0550000012',
      'الجزائر', 'باب الوادي', 1, 1500, 999999, 1500 + 999999, 'Domicile'
    );
    raise exception 'FAIL: anon ordered with an absurd delivery fee';
  exception
    when invalid_parameter_value then
      raise notice 'PASS: anon cannot order with an absurd delivery fee';
  end;
end;
$$;

-- The merchant id sent by the client is ignored: the product decides.
insert into public.orders (
  order_ref, product_id, merchant_id, customer_name, customer_phone,
  wilaya, commune, quantity, product_total, delivery_fee, total, delivery_type
) values (
  'TEST-SPOOF-1', 'aaaa1111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222', 'Spoofer', '0550000013',
  'الجزائر', 'باب الوادي', 1, 1500, 0, 1500, 'Domicile'
);

reset role;

select public._test_assert(
  (select merchant_id from public.orders where order_ref = 'TEST-SPOOF-1')
    = '11111111-1111-4111-8111-111111111111',
  'order merchant_id is taken from the product, not from the client'
);

-- Rate limit: 5 orders per phone per hour.
set local role anon;
select set_config('request.jwt.claims', '', true);

do $$
declare
  i integer;
begin
  for i in 1..5 loop
    insert into public.orders (
      order_ref, product_id, merchant_id, customer_name, customer_phone,
      wilaya, commune, quantity, product_total, delivery_fee, total, delivery_type
    ) values (
      'TEST-RATE-' || i, 'aaaa1111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111', 'Spammer', '0550000099',
      'الجزائر', 'باب الوادي', 1, 1500, 0, 1500, 'Domicile'
    );
  end loop;

  begin
    insert into public.orders (
      order_ref, product_id, merchant_id, customer_name, customer_phone,
      wilaya, commune, quantity, product_total, delivery_fee, total, delivery_type
    ) values (
      'TEST-RATE-6', 'aaaa1111-1111-4111-8111-111111111111',
      '11111111-1111-4111-8111-111111111111', 'Spammer', '0550000099',
      'الجزائر', 'باب الوادي', 1, 1500, 0, 1500, 'Domicile'
    );
    raise exception 'FAIL: the sixth order from one phone was accepted';
  exception
    when program_limit_exceeded then
      raise notice 'PASS: sixth order from the same phone is rejected';
  end;
end;
$$;

reset role;

-- Suspended merchant B cannot add products and sees no orders.
set local role authenticated;
select public._test_login('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');

do $$
begin
  begin
    insert into public.products (merchant_id, name, price, stock, status)
    values ('22222222-2222-4222-8222-222222222222', 'From suspended', 100, 1, 'draft');
    raise exception 'FAIL: a suspended merchant inserted a product';
  exception
    when insufficient_privilege then
      raise notice 'PASS: a suspended merchant cannot insert products';
  end;
end;
$$;

reset role;

-- Active merchant A: stock edits keep the approval, content edits do not.
set local role authenticated;
select public._test_login('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');

update public.products set stock = 9
where id = 'aaaa1111-1111-4111-8111-111111111111';

reset role;

select public._test_assert(
  (select status from public.products where id = 'aaaa1111-1111-4111-8111-111111111111') = 'approved',
  'changing only the stock keeps the product approved'
);

set local role authenticated;
select public._test_login('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');

update public.products set price = 1600
where id = 'aaaa1111-1111-4111-8111-111111111111';

reset role;

select public._test_assert(
  (select status from public.products where id = 'aaaa1111-1111-4111-8111-111111111111') = 'pending_review',
  'changing the price sends an approved product back to review'
);

-- A statuses written with accents are accepted (encoding regression test).
select public._test_assert(
  (select count(*)::int from pg_constraint
   where conrelid = 'public.orders'::regclass
     and conname = 'orders_delivery_status_check'
     and pg_get_constraintdef(oid) like U&'%Livr\00E9e%') = 1,
  'delivery_status check accepts the correctly encoded value Livrée'
);

-- ----------------------------------------------------------------------------
-- Done — roll everything back.
-- ----------------------------------------------------------------------------
select 'ALL RLS TESTS PASSED' as result;
rollback;
