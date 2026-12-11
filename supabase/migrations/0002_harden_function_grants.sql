-- ============================================================================
-- 0002 — Harden function privileges
--
-- Supabase grants EXECUTE on new public functions to `anon` by default, which
-- survives `revoke ... from public`. These helpers are only needed by
-- authenticated users (RLS) and by the admin RPC. Anonymous visitors must not
-- be able to call them.
--
-- Safe to re-run. Apply after 0001_init.sql.
-- ============================================================================

begin;

revoke all on function public.is_admin() from anon;
revoke all on function public.current_merchant_id() from anon;
revoke all on function public.set_merchant_status(uuid, text) from anon;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.set_updated_at() from anon;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.current_merchant_id() to authenticated;
grant execute on function public.set_merchant_status(uuid, text) to authenticated;

commit;
