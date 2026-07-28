-- READ-ONLY preflight for the Cari.In Web W3 proposal.
-- APPLY STATUS: NOT RUN AGAINST REMOTE BY W3.

select current_database() as database_name, current_user as execution_role;

select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'reports'
order by ordinal_position;

select status, count(*) as report_count
from public.reports
group by status
order by status;

select id, status
from public.reports
where status not in ('pending', 'approved', 'resolved', 'rejected', 'archived');

select id, status,
  to_jsonb(report_row) ?| array[
    'public_id',
    'public_category',
    'public_location_label',
    'public_location_type',
    'public_description',
    'public_photo_url',
    'photo_treatment',
    'published_at'
  ] as proposal_columns_already_exist
from public.reports report_row
order by created_at desc;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;

select schemaname, viewname, definition
from pg_views
where schemaname = 'public'
  and viewname = 'public_reports';
