-- Cari.In Web W3 proposal
-- APPLY STATUS: NOT APPLIED
-- This script grants anonymous read access to the allowlisted view only.

begin;

revoke all on table public.reports from anon;
revoke all on table public.profiles from anon;
revoke all on table public.conversations from anon;
revoke all on table public.messages from anon;
revoke all on table public.notifications from anon;

revoke all on table public.public_reports from public;
revoke all on table public.public_reports from authenticated;
grant select on table public.public_reports to anon;

revoke all on function public.get_public_stats() from public;
revoke all on function public.get_public_stats() from authenticated;
grant execute on function public.get_public_stats() to anon;

revoke all on function public.prepare_public_report() from public;
revoke all on function public.prepare_public_report() from anon;
revoke all on function public.prepare_public_report() from authenticated;

comment on view public.public_reports is
  'Security boundary for anonymous web reads. Do not add private fields or source media paths.';

commit;

-- Expected checks after an approved apply:
-- 1. SET ROLE anon; SELECT * FROM public.public_reports LIMIT 1; -- allowed
-- 2. SET ROLE anon; SELECT * FROM public.reports LIMIT 1;        -- denied
-- 3. SET ROLE anon; INSERT INTO public.public_reports ...;       -- denied
-- 4. Scan every response for the denylist documented in docs/SECURITY.md.
