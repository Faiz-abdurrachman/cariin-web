-- DESTRUCTIVE ROLLBACK — requires separate explicit approval.
-- Safe only when preflight confirmed public.public_reports and
-- public.get_public_stats() did not predate the Web MVP bridge.

begin;

revoke all on table public.public_reports from anon;
revoke all on function public.get_public_stats() from anon;

drop view if exists public.public_reports;
drop function if exists public.get_public_stats();

drop trigger if exists trg_sync_web_publication on public.reports;
drop trigger if exists trg_guard_web_publication_boundary on public.reports;

drop schema if exists cariin_web_private cascade;

commit;
