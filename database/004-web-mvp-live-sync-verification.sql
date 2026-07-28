-- READ-ONLY POST-APPLY VERIFICATION
-- Expected booleans are documented beside each expression.

select
  has_table_privilege('anon', 'public.public_reports', 'select')
    as anon_can_select_public_view, -- true
  has_table_privilege('anon', 'public.reports', 'select')
    as anon_can_select_raw_reports, -- false
  has_table_privilege('anon', 'public.reports', 'insert')
    as anon_can_insert_raw_reports, -- false
  has_table_privilege('anon', 'public.reports', 'update')
    as anon_can_update_raw_reports, -- false
  has_table_privilege('anon', 'public.reports', 'delete')
    as anon_can_delete_raw_reports, -- false
  has_function_privilege(
    'anon',
    'public.get_public_stats()',
    'execute'
  ) as anon_can_execute_public_stats; -- true

select
  array_agg(column_name order by ordinal_position) as actual_public_columns
from information_schema.columns
where table_schema = 'public'
  and table_name = 'public_reports';

select
  count(*) as denied_column_count
from information_schema.columns
where table_schema = 'public'
  and table_name = 'public_reports'
  and column_name in (
    'id', 'source_report_id', 'user_id', 'email', 'nim', 'phone',
    'admin_note', 'custody_point', 'reporter_name', 'reporter_nim',
    'reporter_faculty', 'photo_url', 'location', 'description',
    'created_at', 'updated_at'
  ); -- 0

select
  count(*) as visible_public_rows,
  count(*) filter (where public_id !~ '^[A-Za-z0-9_-]{12}$')
    as invalid_public_ids,
  count(*) filter (
    where photo_treatment = 'hidden' and public_photo_url is not null
  ) as hidden_rows_with_url,
  count(*) filter (
    where status not in ('approved', 'resolved')
  ) as invalid_visible_statuses
from public.public_reports;

select public.get_public_stats() as public_stats;

select
  trigger_name,
  event_manipulation,
  action_timing
from information_schema.triggers
where event_object_schema = 'public'
  and event_object_table = 'reports'
  and trigger_name in (
    'trg_guard_web_publication_boundary',
    'trg_sync_web_publication'
  )
order by trigger_name, event_manipulation;

select
  source.status,
  count(*) as source_rows,
  count(publication.source_report_id) as snapshotted_rows
from public.reports source
left join cariin_web_private.public_report_publications publication
  on publication.source_report_id = source.id
where source.status in ('approved', 'resolved')
  and source.type in ('lost', 'found')
group by source.status
order by source.status;
