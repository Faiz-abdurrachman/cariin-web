-- READ-ONLY PREFLIGHT — safe to paste into Supabase SQL Editor.
-- Do not apply 004-web-mvp-live-sync.sql until every result is reviewed.

select
  to_regclass('public.reports') as reports_table,
  to_regclass('public.public_reports') as existing_public_view,
  to_regclass(
    'cariin_web_private.public_report_publications'
  ) as existing_bridge_table,
  to_regprocedure('public.is_admin()') as is_admin_function,
  to_regprocedure(
    'public.update_report_status(uuid,text,text)'
  ) as mobile_status_function,
  to_regprocedure(
    'public.create_admin_report(text,text,text,text,text,text,text,text,text,text,timestamptz)'
  ) as mobile_walk_in_function;

select
  column_name,
  data_type,
  is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'reports'
  and column_name in (
    'id', 'user_id', 'type', 'status', 'title', 'description', 'category',
    'location', 'custody_point', 'photo_url', 'admin_note',
    'created_by_admin', 'reporter_name', 'reporter_nim',
    'reporter_faculty', 'event_time', 'resolved_at', 'created_at',
    'updated_at'
  )
order by column_name;

select status, count(*) as row_count
from public.reports
group by status
order by status;

select category, count(*) as row_count
from public.reports
group by category
order by category;

select type, count(*) as row_count
from public.reports
group by type
order by type;

select
  count(*) filter (where status = 'approved') as approved_rows,
  count(*) filter (where status = 'resolved') as resolved_rows,
  count(*) filter (
    where status in ('approved', 'resolved')
      and (title is null or btrim(title) = '')
  ) as visible_rows_without_title,
  count(*) filter (
    where status in ('approved', 'resolved')
      and type not in ('lost', 'found')
  ) as visible_rows_with_unknown_type,
  count(*) filter (
    where status in ('approved', 'resolved')
      and category not in (
        'elektronik', 'dokumen', 'dompet_tas', 'kunci',
        'aksesoris', 'pakaian', 'buku_atk', 'lainnya'
      )
  ) as visible_rows_with_unknown_category
from public.reports;

select
  policyname,
  cmd,
  roles,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'reports'
order by policyname;

select
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name = 'reports'
  and grantee in ('anon', 'authenticated')
order by grantee, privilege_type;

select
  trigger_name,
  event_manipulation,
  action_timing,
  action_statement
from information_schema.triggers
where event_object_schema = 'public'
  and event_object_table = 'reports'
order by trigger_name, event_manipulation;
