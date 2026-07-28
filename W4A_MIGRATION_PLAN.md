# W4A Migration Plan — Cari.In

> Design only — **DO NOT RUN**  
> Current W3 SQL: **NOT APPLIED / NOT READY FOR APPLY**  
> Remote preflight performed in W4A: **NO**  
> Migration performed in W4A: **NO**

## Safety invariant

```text
Anon public projection may be active
ONLY IF
legacy broad authenticated writes have been revoked
AND
strict owner/admin RPC role tests have passed.
```

Anon projection/stat grants are the last activation step. During rollback they
are the first grants revoked.

## Read-only Preflight Proposal

Every query in this section is documentation only. None was executed during
W4A. Remote execution requires separate explicit permission and must target the
confirmed environment.

Results must be stored as restricted artifacts. Do not copy raw rows, private
URLs, user identities, credentials, function secrets, or sensitive policy data
into public sprint documentation.

### 1. Environment and extensions

Before opening a database session, the operator must verify the approved
Supabase project reference/connection target through the controlled deployment
configuration and record only a redacted identifier. `current_database()` is not
a unique Supabase project identity. Stop if the target cannot be independently
matched; do not infer it from a generic database name.

```sql
select
  current_database() as database_name,
  current_user as execution_role,
  current_setting('server_version') as server_version,
  current_setting('TimeZone') as timezone;

select e.extname, e.extversion, n.nspname as extension_schema
from pg_extension e
join pg_namespace n on n.oid = e.extnamespace
where e.extname in ('pgcrypto', 'pg_trgm')
order by e.extname;
```

### 2. Columns, owner, and RLS flags

```sql
select
  ordinal_position,
  column_name,
  data_type,
  udt_schema,
  udt_name,
  is_nullable,
  column_default,
  is_identity,
  identity_generation,
  is_generated,
  generation_expression
from information_schema.columns
where table_schema = 'public'
  and table_name = 'reports'
order by ordinal_position;

select
  ordinal_position,
  column_name,
  data_type,
  udt_schema,
  udt_name,
  is_nullable,
  column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
  and column_name in ('id', 'role')
order by ordinal_position;

select
  c.oid::regclass as object_name,
  c.relkind,
  pg_get_userbyid(c.relowner) as owner,
  c.relrowsecurity,
  c.relforcerowsecurity,
  c.relacl,
  c.reloptions
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('reports', 'public_reports', 'profiles');
```

### 3. Constraints, dependencies, and indexes

```sql
select
  conname,
  contype,
  convalidated,
  condeferrable,
  condeferred,
  conrelid::regclass as source_relation,
  confrelid::regclass as referenced_relation,
  pg_get_constraintdef(oid, true) as definition
from pg_constraint
where conrelid = to_regclass('public.reports')
   or conrelid = to_regclass('public.profiles')
   or confrelid = to_regclass('public.reports')
order by contype, conname;

select
  i.indexrelid::regclass as index_name,
  i.indisunique,
  i.indisvalid,
  i.indisready,
  pg_get_indexdef(i.indexrelid) as definition,
  pg_get_expr(i.indpred, i.indrelid) as predicate
from pg_index i
where i.indrelid = to_regclass('public.reports')
order by index_name;

select
  ordinal_position,
  column_name,
  data_type,
  udt_schema,
  udt_name,
  is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'public_reports'
order by ordinal_position;

select
  c.oid::regclass as view_name,
  pg_get_userbyid(c.relowner) as owner,
  c.relacl,
  pg_get_viewdef(c.oid, true) as definition
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname = 'public_reports'
  and c.relkind in ('v', 'm');

select distinct
  dependent_ns.nspname as dependent_schema,
  dependent.relname as dependent_object,
  dependent.relkind as dependent_kind,
  source_ns.nspname as source_schema,
  source.relname as source_object,
  d.deptype
from pg_depend d
join pg_rewrite rw on rw.oid = d.objid
join pg_class dependent on dependent.oid = rw.ev_class
join pg_namespace dependent_ns on dependent_ns.oid = dependent.relnamespace
join pg_class source on source.oid = d.refobjid
join pg_namespace source_ns on source_ns.oid = source.relnamespace
where d.classid = 'pg_rewrite'::regclass
  and d.refclassid = 'pg_class'::regclass
  and (
    source.oid = to_regclass('public.reports')
    or dependent.oid = to_regclass('public.public_reports')
  )
order by dependent_schema, dependent_object, source_schema, source_object;

select
  p.oid::regprocedure as dependent_function,
  d.refclassid::regclass as referenced_catalog,
  d.refobjid,
  d.refobjsubid,
  pg_describe_object(d.refclassid, d.refobjid, d.refobjsubid)
    as referenced_object,
  d.deptype
from pg_depend d
join pg_proc p
  on d.classid = 'pg_proc'::regclass
 and d.objid = p.oid
where p.pronamespace = 'public'::regnamespace
  and p.proname = any (array[
    'is_admin', 'set_updated_at', 'handle_new_user', 'mark_report_resolved',
    'approve_report', 'reject_report', 'update_report_status',
    'create_admin_report', 'update_admin_report',
    'admin_mark_report_resolved', 'admin_resolve_report',
    'submit_report', 'edit_own_report', 'remove_own_report',
    'admin_archive_report', 'prepare_public_report', 'get_public_stats'
  ])
order by p.oid::regprocedure::text, d.refclassid::regclass::text, d.refobjid;
```

This must capture the `conversations → reports` cascade, existing view definition
and column order, function/view dependencies, owners, and ACLs before any
replace/delete/purge behavior is approved. If dependency visibility is partial,
stop rather than assume `CREATE OR REPLACE` is safe.

### 4. RLS policies and privileges

```sql
select rolname, rolsuper, rolcanlogin, rolinherit, rolbypassrls
from pg_roles
where rolname in ('anon', 'authenticated', 'service_role')
order by rolname;

select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where (schemaname = 'public' and tablename in ('reports', 'profiles'))
   or schemaname = 'storage'
order by schemaname, tablename, policyname;

select grantee, table_schema, table_name, privilege_type, is_grantable
from information_schema.table_privileges
where table_schema in ('public', 'storage')
  and grantee in ('PUBLIC', 'anon', 'authenticated', 'service_role')
order by table_schema, table_name, grantee, privilege_type;

select grantee, table_schema, table_name, column_name, privilege_type
from information_schema.column_privileges
where table_schema = 'public'
  and (
    table_name = 'reports'
    or (table_name = 'profiles' and column_name = 'role')
  )
  and grantee in ('PUBLIC', 'anon', 'authenticated', 'service_role')
order by grantee, column_name, privilege_type;

select grantor, grantee, routine_schema, routine_name, privilege_type
from information_schema.routine_privileges
where routine_schema = 'public'
  and grantee in ('PUBLIC', 'anon', 'authenticated', 'service_role')
order by routine_name, grantee;

select
  pg_get_userbyid(d.defaclrole) as owner,
  n.nspname as schema_name,
  d.defaclobjtype,
  d.defaclacl
from pg_default_acl d
left join pg_namespace n on n.oid = d.defaclnamespace;

select
  member_role.rolname as member_role,
  granted_role.rolname as granted_role,
  m.admin_option
from pg_auth_members m
join pg_roles member_role on member_role.oid = m.member
join pg_roles granted_role on granted_role.oid = m.roleid
where member_role.rolname in ('anon', 'authenticated', 'service_role')
   or granted_role.rolname in ('anon', 'authenticated', 'service_role')
order by member_role, granted_role;

select grantee, object_type, object_schema, object_name, privilege_type
from information_schema.usage_privileges
where object_schema in ('public', 'storage')
  and grantee in ('PUBLIC', 'anon', 'authenticated', 'service_role')
order by object_type, object_schema, object_name, grantee, privilege_type;

with roles(role_name) as (
  values ('anon'), ('authenticated'), ('service_role')
)
select
  role_name,
  has_schema_privilege(role_name, 'public', 'USAGE') as public_schema_usage,
  has_schema_privilege(role_name, 'storage', 'USAGE') as storage_schema_usage,
  has_table_privilege(role_name, 'public.reports', 'SELECT') as reports_select,
  has_table_privilege(role_name, 'public.reports', 'INSERT') as reports_insert,
  has_table_privilege(role_name, 'public.reports', 'UPDATE') as reports_update,
  has_table_privilege(role_name, 'public.reports', 'DELETE') as reports_delete,
  has_table_privilege(role_name, 'public.profiles', 'INSERT') as profiles_insert,
  has_table_privilege(role_name, 'public.profiles', 'UPDATE') as profiles_update,
  has_column_privilege(
    role_name, 'public.profiles', 'role', 'INSERT'
  ) as profiles_role_insert,
  has_column_privilege(
    role_name, 'public.profiles', 'role', 'UPDATE'
  ) as profiles_role_update
from roles;

with roles(role_name) as (
  values ('anon'), ('authenticated'), ('service_role')
)
select
  r.role_name,
  c.column_name,
  has_column_privilege(
    r.role_name, 'public.reports', c.column_name, 'INSERT'
  ) as effective_insert,
  has_column_privilege(
    r.role_name, 'public.reports', c.column_name, 'UPDATE'
  ) as effective_update
from roles r
cross join information_schema.columns c
where c.table_schema = 'public'
  and c.table_name = 'reports'
order by r.role_name, c.ordinal_position;

with roles(role_name) as (
  values ('anon'), ('authenticated'), ('service_role')
)
select
  r.role_name,
  p.oid::regprocedure as signature,
  has_function_privilege(r.role_name, p.oid, 'EXECUTE') as effective_execute
from roles r
cross join pg_proc p
where p.pronamespace = 'public'::regnamespace
  and p.proname = any (array[
    'is_admin', 'set_updated_at', 'handle_new_user', 'mark_report_resolved',
    'approve_report', 'reject_report', 'update_report_status',
    'create_admin_report', 'update_admin_report',
    'admin_mark_report_resolved', 'admin_resolve_report',
    'submit_report', 'edit_own_report', 'remove_own_report',
    'admin_archive_report', 'prepare_public_report', 'get_public_stats'
  ])
order by p.oid::regprocedure::text, r.role_name;

with roles(role_name) as (
  values ('anon'), ('authenticated'), ('service_role')
)
select
  r.role_name,
  c.oid::regclass as sequence_name,
  has_sequence_privilege(r.role_name, c.oid, 'USAGE') as effective_usage,
  has_sequence_privilege(r.role_name, c.oid, 'SELECT') as effective_select,
  has_sequence_privilege(r.role_name, c.oid, 'UPDATE') as effective_update
from roles r
cross join pg_class c
join pg_namespace n on n.oid = c.relnamespace
where c.relkind = 'S'
  and n.nspname in ('public', 'storage')
order by c.oid::regclass::text, r.role_name;
```

The reviewer must prove that students cannot create or change an admin-valued
`profiles.role`; this is the trust root for every internal `is_admin()` check.
The reviewer must also reconcile raw ACL/default-ACL entries, `PUBLIC`, membership,
inheritance, schema/sequence reachability, and the effective privilege results.
`information_schema` alone can hide objects from a restricted inspection role.
Masked/incomplete metadata is a stop condition, not evidence of denial.

### 5. Functions and triggers

```sql
select
  p.oid::regprocedure as signature,
  pg_get_function_identity_arguments(p.oid) as identity_arguments,
  pg_get_function_arguments(p.oid) as declared_arguments,
  pg_get_function_result(p.oid) as result,
  p.proargnames,
  p.proargmodes,
  p.pronargdefaults,
  p.proretset,
  l.lanname as language,
  p.prosecdef as security_definer,
  p.proconfig,
  pg_get_userbyid(p.proowner) as owner,
  p.proacl
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_language l on l.oid = p.prolang
where n.nspname = 'public'
  and p.proname = any (array[
    'is_admin',
    'set_updated_at',
    'handle_new_user',
    'mark_report_resolved',
    'approve_report',
    'reject_report',
    'update_report_status',
    'create_admin_report',
    'update_admin_report',
    'admin_mark_report_resolved',
    'admin_resolve_report',
    'submit_report',
    'edit_own_report',
    'remove_own_report',
    'admin_archive_report',
    'prepare_public_report',
    'get_public_stats'
  ])
order by p.proname, p.oid::regprocedure::text;

select
  t.tgname,
  t.tgenabled,
  t.tgfoid::regprocedure as function_signature,
  pg_get_triggerdef(t.oid, true) as definition
from pg_trigger t
where t.tgrelid in (
    to_regclass('public.reports'),
    to_regclass('public.profiles'),
    to_regclass('auth.users')
  )
  and not t.tgisinternal
order by t.tgname;
```

Capture `pg_get_functiondef(p.oid)` separately as a restricted restore artifact
before replacing any routine.

Proposed restricted definition capture:

```sql
select
  p.oid::regprocedure as signature,
  pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = any (array[
    'is_admin',
    'set_updated_at',
    'handle_new_user',
    'mark_report_resolved',
    'approve_report',
    'reject_report',
    'update_report_status',
    'create_admin_report',
    'update_admin_report',
    'admin_mark_report_resolved',
    'admin_resolve_report',
    'submit_report',
    'edit_own_report',
    'remove_own_report',
    'admin_archive_report',
    'prepare_public_report',
    'get_public_stats'
  ])
order by p.oid::regprocedure::text;
```

### 6. Mobile RPC signatures and duplicates

```sql
with expected(signature) as (
  values
    ('public.mark_report_resolved(uuid)'),
    ('public.update_report_status(uuid,text,text)'),
    ('public.approve_report(uuid,text)'),
    ('public.reject_report(uuid,text)'),
    ('public.create_admin_report(text,text,text,text,text,text,text,text,text,text,timestamptz)'),
    ('public.update_admin_report(uuid,text,text,text,text,text,text,text,text,text,text,text,timestamptz)'),
    ('public.admin_mark_report_resolved(uuid)'),
    ('public.admin_resolve_report(uuid)')
)
select signature, to_regprocedure(signature) as actual
from expected;

select
  proname,
  count(*) as overload_count,
  array_agg(oid::regprocedure::text order by oid::regprocedure::text)
    as signatures
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname = any (array[
    'submit_report',
    'edit_own_report',
    'remove_own_report',
    'approve_report',
    'reject_report',
    'update_report_status',
    'create_admin_report',
    'update_admin_report',
    'admin_mark_report_resolved',
    'admin_resolve_report',
    'admin_archive_report'
  ])
group by proname
order by proname;
```

Together with the argument metadata and restricted body capture in section 5,
this identifies exact named-parameter contracts, defaults/modes/set-return
behavior, unexpected overloads, the duplicate resolve path, ignored parameters,
and old/new function collisions. Type-only `to_regprocedure` results are not
sufficient for Supabase named RPC calls.

### 7. Status and aggregate data distributions

```sql
select status, count(*) as report_count
from public.reports
group by status
order by status;

select role, count(*) as profile_count
from public.profiles
group by role
order by role;

select count(*) as invalid_profile_role_count
from public.profiles
where role not in ('mahasiswa', 'admin');

select
  count(*) filter (
    where status not in ('pending','approved','resolved','rejected','archived')
  ) as invalid_status,
  count(*) filter (where type not in ('lost','found')) as invalid_type,
  count(*) filter (
    where status = 'resolved' and resolved_at is null
  ) as resolved_without_timestamp,
  count(*) filter (where event_time is null) as missing_event_time,
  count(*) filter (where photo_url is not null) as source_photo_rows
from public.reports;
```

Use JSON conversion so the inspection remains valid even before additive public
columns exist:

```sql
with report_json as (
  select id, status, title, resolved_at, photo_url, to_jsonb(r) as row_json
  from public.reports r
)
select
  count(*) filter (where status = 'approved') as approved_total,
  count(*) filter (where status = 'resolved') as resolved_total,
  count(*) filter (
    where status in ('approved', 'resolved')
      and nullif(btrim(row_json ->> 'public_category'), '') is null
  ) as candidate_missing_public_category,
  count(*) filter (
    where status in ('approved', 'resolved')
      and nullif(btrim(row_json ->> 'public_location_label'), '') is null
  ) as candidate_missing_public_location_label,
  count(*) filter (
    where status in ('approved', 'resolved')
      and nullif(btrim(row_json ->> 'public_location_type'), '') is null
  ) as candidate_missing_public_location_type,
  count(*) filter (
    where status in ('approved', 'resolved')
      and nullif(btrim(row_json ->> 'photo_treatment'), '') is null
  ) as candidate_missing_media_decision,
  count(*) filter (
    where status in ('approved', 'resolved')
      and nullif(btrim(row_json ->> 'published_at'), '') is null
  ) as candidate_missing_published_at,
  count(*) filter (
    where status in ('approved', 'resolved')
      and nullif(btrim(title), '') is null
  ) as candidate_blank_title,
  count(*) filter (
    where nullif(row_json ->> 'public_category', '') is not null
      and row_json ->> 'public_category' not in (
        'elektronik', 'tas', 'dompet', 'dokumen', 'kunci', 'pakaian', 'lainnya'
      )
  ) as invalid_public_category,
  count(*) filter (
    where nullif(row_json ->> 'public_location_type', '') is not null
      and row_json ->> 'public_location_type' not in (
        'gedung', 'fakultas', 'perpustakaan', 'masjid', 'parkiran', 'lainnya'
      )
  ) as invalid_public_location_type,
  count(*) filter (
    where nullif(row_json ->> 'photo_treatment', '') is not null
      and row_json ->> 'photo_treatment' not in ('approved', 'blurred', 'hidden')
  ) as invalid_photo_treatment,
  count(*) filter (
    where nullif(row_json ->> 'public_id', '') is not null
      and row_json ->> 'public_id' !~ '^[A-Za-z0-9_-]{12}$'
  ) as invalid_public_id_format,
  count(*) filter (
    where row_json ->> 'photo_treatment' in ('approved', 'blurred')
      and nullif(btrim(row_json ->> 'public_photo_url'), '') is null
  ) as visible_treatment_without_url,
  count(*) filter (
    where row_json ->> 'photo_treatment' = 'hidden'
      and nullif(btrim(row_json ->> 'public_photo_url'), '') is not null
  ) as hidden_with_url,
  count(*) filter (
    where nullif(btrim(row_json ->> 'public_photo_url'), '') is not null
      and row_json ->> 'public_photo_url' !~ '^https://'
  ) as non_https_public_url,
  count(*) filter (
    where nullif(btrim(row_json ->> 'public_photo_url'), '') is not null
      and row_json ->> 'public_photo_url' not like '%/report-photos-public/%'
  ) as unexpected_derivative_bucket_url,
  count(*) filter (
    where row_json ->> 'photo_treatment' = 'blurred'
  ) as parked_blurred_rows,
  count(*) filter (
    where nullif(row_json ->> 'public_id', '') is not null
  ) as rows_with_public_id,
  count(*) filter (
    where status = 'resolved' and resolved_at is null
  ) as resolved_missing_resolved_at,
  count(*) filter (
    where photo_url is not null
      and photo_url like '%/report-photos/%'
  ) as source_bucket_url_rows
from report_json;

with report_json as (
  select to_jsonb(r) as row_json
  from public.reports r
), public_ids as (
  select row_json ->> 'public_id' as public_id, count(*) as occurrences
  from report_json
  where nullif(row_json ->> 'public_id', '') is not null
  group by row_json ->> 'public_id'
)
select public_id, occurrences
from public_ids
where occurrences > 1
order by public_id;

select id
from public.reports
where status in ('approved', 'resolved')
order by id;
```

The final query is an **ID-only legacy-review manifest** and its result is a
restricted operations artifact; it must never be copied into public sprint
output. The configured project host/CDN allowlist must also be compared outside
the generic bucket-marker check. PII-pattern scans may be used only as aggregate
triage counts. They cannot replace manual privacy review and must not return
matching content.

### 8. Storage state

```sql
select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id in ('report-photos', 'report-photos-public')
order by id;

select
  bucket_id,
  count(*) as object_count,
  count(*) filter (
    where name ~* '[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}'
  ) as uuid_shaped_names
from storage.objects
where bucket_id in ('report-photos', 'report-photos-public')
group by bucket_id
order by bucket_id;
```

Database metadata cannot prove EXIF removal, permanent blur, object contents,
CDN purge, or denial of a guessed URL. Those require separately approved storage
and device tests.

### 9. Object collisions, publication, size, and locks

```sql
select
  to_regclass('public.public_reports') as existing_view,
  to_regprocedure('public.prepare_public_report()')
    as existing_trigger_function,
  to_regprocedure('public.get_public_stats()')
    as existing_stats_function;

select *
from pg_publication_tables
where schemaname = 'public'
  and tablename = 'reports';

select
  c.reltuples::bigint as estimated_rows,
  pg_size_pretty(pg_total_relation_size(c.oid)) as total_size
from pg_class c
where c.oid = to_regclass('public.reports');

select mode, granted, count(*) as lock_count
from pg_locks
where relation = to_regclass('public.reports')
group by mode, granted
order by mode, granted;

select
  state,
  count(*) as sessions,
  max(now() - xact_start) as longest_transaction
from pg_stat_activity
where datname = current_database()
  and pid <> pg_backend_pid()
group by state;
```

### 10. Preflight review outputs

The authorized reviewer must produce a signed/redacted summary of:

- actual environment identity;
- column/view/constraint/index definitions and dependencies;
- raw and effective table/column/schema/sequence/routine/default grants plus
  inherited-role reachability;
- reports/profiles/storage RLS definitions, object owners, and the protected
  profile-role trust root used by `is_admin()`;
- report function signatures/bodies/triggers;
- valid status/type/public-enum distributions, aggregate null/blank counts,
  public-ID duplicate/format results, and media invariants for approved/resolved;
- duplicate functions and current mobile contracts;
- source/derivative bucket configuration and aggregate object state;
- collision, dependency, lock, and size concerns;
- backup and tested restore identifiers.

Any mismatch returns the plan to local design. Preflight results never authorize
apply by themselves.

## Required migration change sets

The current W3 SQL must be revised locally before it can enter apply review. The
future implementation should be split into named, reviewable change sets:

1. additive schema and constraints;
2. hardened owner/admin RPCs and routine privileges;
3. authenticated DML cutover and RLS read policies;
4. mobile moderation/archived compatibility release;
5. manual public-data backfill;
6. derivative/source-storage hardening;
7. view/stats/index activation;
8. anon grants and web service activation;
9. retirement of temporary compatibility paths.

Storage hardening and web service activation remain independently approved
operations even when coordinated with the database migration.

## No-exposure migration sequence

### Phase 0 — Design and implementation preparation

1. Obtain user approval for Model A, RPC-only writes, owner edit behavior,
   walk-in/approval payloads, media operation, delete/takedown, and archive staging.
2. Define exact RPC signatures, typed results, errors, and mobile minimum version.
3. Revise SQL locally; do not patch/apply the current W3 files as-is.
4. Implement synthetic SQL/role tests and mobile changes in separately approved
   sprints.
5. Keep `getPublicReports()` and `getPublicReportDetail()` unavailable.

### Phase 1 — Authorized preflight and restore preparation

6. Obtain separate permission for remote read-only preflight.
7. Confirm environment identity before every query.
8. Capture schema, definitions, owners, ACL/default ACL, policies, data backup,
   storage manifest, and active mobile/RPC version matrix.
9. Rehearse containment and exact-object restoration in approved staging.
10. Stop if any required backup cannot be restored.

### Gate — Explicit migration-apply authorization

**STOP after preflight.** Obtain a new, explicit user authorization for remote
database mutation covering the exact reviewed Phase 2–5 change sets and target.
Design approval and read-only preflight permission do not authorize schema, RPC,
grant, policy, data, storage, or view changes. If authorization is absent or the
reviewed artifacts drift, do not enter Phase 2.

### Phase 2 — Compatibility expansion while public data remains disabled

11. Add nullable proposal fields and approved constraints in a controlled
    transaction; add constraints `NOT VALID` where the data requires backfill.
12. Create the unique public-ID index before assigning/backfilling IDs.
13. Create strict new RPCs with safe ownership/search path and revoke default
    execution before commit.
14. Do not create anon grants and do not enable web data access.
15. Release the compatible mobile service/UI using the new RPC contracts.
16. Run mobile create/edit/delete/approve/reject/resolve/walk-in and archived
    regression in staging/device builds.

Temporary compatibility is allowed only while the projection is unavailable.
Legacy incomplete approve/walk-in calls must fail closed or create pending data;
they must never create public eligibility.

### Phase 3 — Coordinated write-boundary cutover

17. Enter the approved maintenance/cutover window.
18. Re-run drift, lock, session, signature, and grant checks.
19. Revoke table-level `INSERT`, `UPDATE`, and `DELETE` plus every explicit
    column-level `INSERT`/`UPDATE` path from `authenticated`, `anon`, and
    `PUBLIC`; remove equivalent reachability through inherited roles and recheck
    effective privileges.
20. Retain only required RLS-governed mobile SELECT behavior.
21. Install the final owner/admin RPC grants and fail-closed policies.
22. Replace in place or revoke/drop every obsolete `approve_report`,
    `create_admin_report`, and `update_admin_report` signature, plus generic
    `update_report_status` and duplicate `admin_resolve_report`, after confirming
    no approved consumer remains. No unsafe overload may survive.
23. Run Data API tests proving old direct owner writes now fail.
24. Keep anon view access disabled throughout this phase.

If old clients cannot be forced to upgrade, either provide an explicitly
temporary fail-closed wrapper or accept a documented write outage. Unsafe direct
UPDATE cannot remain enabled after projection activation.

### Phase 4 — Manual privacy backfill

25. Review every existing approved/resolved row manually.
26. Assign/generate `public_id` only through the controlled moderation path.
27. Curate public taxonomy, general location, public description, and media
    decision; do not bulk-copy raw values.
28. Create/verify safe derivatives and source-storage controls through the
    separately approved storage change set.
29. Set `published_at = now()` when an existing row completes privacy review,
    following W2 freeze.
30. Leave incomplete legacy rows projection-ineligible; do not fabricate defaults.
31. Validate constraints and indexes after reviewed backfill.

Backfill must be resumable, attributable in restricted operations, and reviewed
with counts rather than copied sensitive content in public reports.

The public source bucket must be hardened to signed/private access and pass
known/guessed URL denial tests before a source object may be retained. Otherwise
the approved takedown path must delete that source object. Public derivatives
require an independently approved expiry cleanup mechanism; without it,
backfilled and newly approved media is forced to `hidden`.

### Phase 5 — Projection verification without anon access

32. Create/replace the allowlisted view and stats function without anon grants.
33. Revoke default/public routine/table access in the same change set.
34. Run the exact 13-field contract, time-window, media, ID, and denylist tests
    using controlled privileges.
35. Verify detail composition permits only optional `related_reports` with at
    most four exact 13-field list items.
36. Run owner/non-owner/admin negative tests, concurrency tests, effective ACL
    checks, and mobile/web 90/30-day feed/count parity tests.
37. Perform a full synthetic takedown and natural-expiry derivative deletion,
    source denial, old-URL 404, and cache/CDN drill.
38. Review direct Data API row caps, deterministic pagination, and separately
    approved rate limiting for view/stats abuse.
39. Stop if any raw data, unmoderated edit, legacy write path, cross-surface
    expiry mismatch, source/derivative reachability, or cleanup failure remains.

### Phase 6 — Final activation

40. Obtain a **separate explicit user permission for public/anon activation**;
    the Phase 2–5 migration permission does not imply this permission.
41. Grant anon SELECT on the view and EXECUTE on stats as the final database step.
42. Immediately confirm anon raw-table/mutation denial, authenticated direct
    INSERT/UPDATE/DELETE and protected-column denial, and wrong-role admin-RPC
    denial after the grants are live.
43. Smoke-test public list/detail/stats, abuse controls, and visibility/media
    boundaries.
44. Enable the web data service only through its separately reviewed release.
45. Monitor and retain an emergency revoke/disable path.

## Public ID and concurrency requirements

- unique index exists before concurrent assignment;
- database generates the ID; owner/admin payload cannot choose it;
- approval locks the report and checks expected `updated_at`;
- collision retry is bounded and tested;
- public ID remains immutable through edit, resolve, archive, and takedown;
- reapproval sets a new `published_at` but retains the same public ID unless a
  separately approved privacy incident requires rotation;
- an ordinary complete moderator correction on an already-approved row preserves
  `published_at`; it cannot extend the 90-day window;
- resolve rejects an approved row at or after its 90-day cutoff so status change
  cannot republish an expired report.

## Index and constraint review

Before finalizing the W3 index proposal:

- confirm extension namespaces;
- measure relation size and lock impact;
- decide regular versus concurrent index creation outside a transaction;
- use final query shapes and deterministic `public_id` tie-breaking;
- avoid indexes that continue to optimize permanently expired rows without need;
- validate type/status/public text/media constraints after backfill;
- reject whitespace-only required labels and wrong derivative URLs.

No index is justified only because it existed in the W3 draft; use approved
synthetic/staging query plans.

## Apply gates

### Design gate

- recommended model explicitly approved by user;
- owner approved-edit behavior approved;
- RPC-only boundary and exact actor/field/status matrices approved;
- approval and walk-in payloads approved;
- delete/withdraw/takedown/photo behavior approved;
- media MVP and archive staging approved.

### Implementation gate

- revised SQL exists and supersedes the unsafe proposal;
- the destructive generic `database/ROLLBACK.sql` is superseded by a reviewed,
  exact containment/restore package based on captured artifacts;
- mobile mutation and archived changes are implemented;
- no ignored-parameter or duplicate-RPC ambiguity remains;
- all functions have safe ownership, search path, grants, and internal checks;
- profile-role privilege-escalation tests prove a student cannot become admin;
- synthetic/static tests pass.

### Remote-readiness gate

- explicit preflight permission;
- intended environment confirmed;
- preflight complete and reviewed;
- backups complete and restore rehearsed;
- minimum mobile version/cutover strategy approved;
- manual privacy backfill staffed;
- storage/derivative change set approved;
- maintenance window and emergency kill switch ready.

### Migration-apply gate

- W3A-001 and W3A-002 design dispositions become **Resolved** only after the
  user explicitly approves the recommendations; implementation remains Open;
- the exact Phase 2–5 changes and redacted target are frozen;
- the user separately and explicitly authorizes those remote mutations;
- any drift returns to preflight and invalidates this authorization.

### Activation gate

- direct authenticated DML denied;
- explicit column grants, `PUBLIC`, inherited roles, and unsafe legacy overloads
  are also denied/absent;
- strict Data API role tests pass;
- direct and RPC attempts to self-promote `profiles.role` are denied;
- constraints and indexes valid;
- existing public candidates manually reviewed;
- source known/guessed URL denial and derivative/takedown drills pass;
- expired derivative cleanup passes, or every expiring row is forced hidden;
- mobile feed/admin active counts match the 90/30-day public eligibility rules;
- direct Data API row caps, deterministic pagination, and rate-limit controls are
  reviewed and approved;
- projection allowlist tests pass;
- exact containment/restore package has passed staging rehearsal;
- user explicitly authorizes public/anon activation separately from migration
  apply;
- anon grants are last.

## Current apply verdict

```text
W4A query proposal written: YES
Remote preflight run: NO
SQL revised: NO
SQL applied: NO
Database/storage modified: NO
Ready for apply: NO
```
