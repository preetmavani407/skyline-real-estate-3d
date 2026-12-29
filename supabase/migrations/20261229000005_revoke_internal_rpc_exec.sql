-- ============================================================================
-- SKYLINE — Migration 005: Tighten SECURITY DEFINER RPC execute privileges
-- Ensures release_expired_reservations() and rls_auto_enable() are not
-- callable by anon or authenticated roles through the Data API.
-- ============================================================================

revoke execute on function public.release_expired_reservations() from public, anon, authenticated;
grant execute on function public.release_expired_reservations() to service_role;

do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
