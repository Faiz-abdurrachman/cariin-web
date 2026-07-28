-- Cari.In Web W3 proposal
-- APPLY STATUS: NOT APPLIED
-- Review PRE_APPLY_CHECKS.sql and database/README.md before any remote execution.

begin;

create extension if not exists pgcrypto with schema extensions;

alter table public.reports
  add column if not exists public_id text,
  add column if not exists public_category text,
  add column if not exists public_location_label text,
  add column if not exists public_location_type text,
  add column if not exists public_description text,
  add column if not exists public_photo_url text,
  add column if not exists photo_treatment text,
  add column if not exists published_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'reports_status_public_lifecycle_check'
      and conrelid = 'public.reports'::regclass
  ) then
    alter table public.reports
      add constraint reports_status_public_lifecycle_check
      check (status in ('pending', 'approved', 'resolved', 'rejected', 'archived'))
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reports_public_id_format_check'
      and conrelid = 'public.reports'::regclass
  ) then
    alter table public.reports
      add constraint reports_public_id_format_check
      check (public_id is null or public_id ~ '^[A-Za-z0-9_-]{12}$')
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reports_public_category_check'
      and conrelid = 'public.reports'::regclass
  ) then
    alter table public.reports
      add constraint reports_public_category_check
      check (
        public_category is null
        or public_category in (
          'elektronik', 'tas', 'dompet', 'dokumen', 'kunci', 'pakaian', 'lainnya'
        )
      )
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reports_public_location_type_check'
      and conrelid = 'public.reports'::regclass
  ) then
    alter table public.reports
      add constraint reports_public_location_type_check
      check (
        public_location_type is null
        or public_location_type in (
          'gedung', 'fakultas', 'perpustakaan', 'masjid', 'parkiran', 'lainnya'
        )
      )
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reports_photo_treatment_check'
      and conrelid = 'public.reports'::regclass
  ) then
    alter table public.reports
      add constraint reports_photo_treatment_check
      check (
        photo_treatment is null
        or photo_treatment in ('approved', 'blurred', 'hidden')
      )
      not valid;
  end if;
end
$$;

create or replace function public.prepare_public_report()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  candidate_public_id text;
  entering_approved boolean;
begin
  if tg_op = 'UPDATE'
    and old.public_id is not null
    and new.public_id is distinct from old.public_id then
    raise exception 'public_id bersifat immutable.';
  end if;

  entering_approved := new.status = 'approved'
    and (tg_op = 'INSERT' or old.status is distinct from 'approved');

  if entering_approved then
    if new.public_category is null
      or new.public_location_label is null
      or new.public_location_type is null
      or new.photo_treatment is null then
      raise exception 'Public fields wajib direview sebelum laporan disetujui.';
    end if;

    if new.photo_treatment in ('approved', 'blurred')
      and new.public_photo_url is null then
      raise exception 'Foto approved/blurred memerlukan safe derivative URL.';
    end if;

    if new.photo_treatment = 'hidden' then
      new.public_photo_url := null;
    end if;

    if new.public_id is null then
      loop
        candidate_public_id := substr(
          translate(
            encode(extensions.gen_random_bytes(12), 'base64'),
            E'+/=\n',
            '-_'
          ),
          1,
          12
        );

        exit when not exists (
          select 1
          from public.reports existing_report
          where existing_report.public_id = candidate_public_id
        );
      end loop;

      new.public_id := candidate_public_id;
    end if;

    new.published_at := coalesce(new.published_at, now());
  end if;

  if new.status = 'resolved' and new.resolved_at is null then
    new.resolved_at := now();
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prepare_public_report on public.reports;
create trigger trg_prepare_public_report
  before insert or update of status, public_id
  on public.reports
  for each row
  execute function public.prepare_public_report();

create or replace view public.public_reports
with (security_barrier = true)
as
select
  r.public_id,
  r.type,
  r.status,
  r.title,
  r.public_category,
  r.public_location_label,
  r.public_location_type,
  (r.event_time at time zone 'Asia/Jakarta')::date as event_date,
  r.public_description,
  case
    when r.photo_treatment in ('approved', 'blurred') then r.public_photo_url
    else null
  end as public_photo_url,
  coalesce(r.photo_treatment, 'hidden') as photo_treatment,
  r.published_at,
  r.resolved_at
from public.reports r
where r.public_id is not null
  and r.published_at is not null
  and r.public_category is not null
  and r.public_location_label is not null
  and r.public_location_type is not null
  and (
    (
      r.status = 'approved'
      and r.published_at > now() - interval '90 days'
    )
    or (
      r.status = 'resolved'
      and r.resolved_at is not null
      and r.resolved_at > now() - interval '30 days'
    )
  );

comment on view public.public_reports is
  'Allowlisted, read-only public report projection for Cari.In Web.';

create or replace function public.get_public_stats()
returns json
language sql
stable
security invoker
set search_path = ''
as $$
  select json_build_object(
    'active_reports', count(*) filter (where status = 'approved'),
    'resolved_reports', count(*) filter (where status = 'resolved'),
    'active_lost', count(*) filter (where status = 'approved' and type = 'lost'),
    'active_found', count(*) filter (where status = 'approved' and type = 'found')
  )
  from public.public_reports;
$$;

comment on function public.get_public_stats() is
  'Returns privacy-safe aggregate counts from public.public_reports.';

commit;
