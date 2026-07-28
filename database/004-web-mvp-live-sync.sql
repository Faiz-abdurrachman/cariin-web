-- Cari.In Web MVP — presentation-safe live publication bridge
-- APPLY STATUS: NOT APPLIED
--
-- Purpose:
-- - keep the current mobile source and RPC contracts unchanged;
-- - snapshot an allowlisted publication when an admin approves a report;
-- - expose only public.public_reports to the anonymous web client;
-- - keep source photos, reporter identity, custody data, notes, and raw UUIDs private.
--
-- This is a standalone compatibility migration for the current local schema
-- snapshot. Run 004-web-mvp-live-sync-preflight.sql first. Do not combine this
-- with the historical, not-ready 001/002/003 proposal in the same apply.

begin;

create extension if not exists pgcrypto with schema extensions;

create schema if not exists cariin_web_private;
revoke all on schema cariin_web_private from public;
revoke all on schema cariin_web_private from anon;
revoke all on schema cariin_web_private from authenticated;

create table if not exists cariin_web_private.public_report_publications (
  source_report_id uuid primary key
    references public.reports(id) on delete cascade,
  public_id text not null unique,
  type text not null,
  status text not null,
  title text not null,
  public_category text not null,
  public_location_label text not null,
  public_location_type text not null,
  event_date date,
  public_description text,
  public_photo_url text,
  photo_treatment text not null default 'hidden',
  published_at timestamptz not null,
  resolved_at timestamptz,
  constraint web_publication_public_id_format_check
    check (public_id ~ '^[A-Za-z0-9_-]{12}$'),
  constraint web_publication_type_check
    check (type in ('lost', 'found')),
  constraint web_publication_status_check
    check (status in ('approved', 'resolved')),
  constraint web_publication_category_check
    check (
      public_category in (
        'elektronik', 'tas', 'dompet', 'dokumen', 'kunci', 'pakaian', 'lainnya'
      )
    ),
  constraint web_publication_location_type_check
    check (
      public_location_type in (
        'gedung', 'fakultas', 'perpustakaan', 'masjid', 'parkiran', 'lainnya'
      )
    ),
  constraint web_publication_photo_treatment_check
    check (photo_treatment in ('approved', 'blurred', 'hidden')),
  constraint web_publication_hidden_photo_check
    check (photo_treatment <> 'hidden' or public_photo_url is null)
);

alter table cariin_web_private.public_report_publications
  enable row level security;

revoke all on table cariin_web_private.public_report_publications from public;
revoke all on table cariin_web_private.public_report_publications from anon;
revoke all on table cariin_web_private.public_report_publications from authenticated;

create or replace function cariin_web_private.map_public_category(
  source_category text
)
returns text
language sql
immutable
strict
set search_path = ''
as $$
  select case source_category
    when 'elektronik' then 'elektronik'
    when 'dokumen' then 'dokumen'
    when 'dompet_tas' then 'dompet'
    when 'kunci' then 'kunci'
    when 'pakaian' then 'pakaian'
    when 'aksesoris' then 'lainnya'
    when 'buku_atk' then 'lainnya'
    else 'lainnya'
  end;
$$;

create or replace function cariin_web_private.public_category_label(
  public_category text
)
returns text
language sql
immutable
strict
set search_path = ''
as $$
  select case public_category
    when 'elektronik' then 'elektronik'
    when 'tas' then 'tas'
    when 'dompet' then 'dompet atau tas'
    when 'dokumen' then 'dokumen'
    when 'kunci' then 'kunci'
    when 'pakaian' then 'pakaian'
    else 'barang'
  end;
$$;

create or replace function cariin_web_private.map_public_location_type(
  source_location text
)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when coalesce(source_location, '') ~* '(perpustakaan|library)'
      then 'perpustakaan'
    when coalesce(source_location, '') ~* '(masjid|mushola|musala)'
      then 'masjid'
    when coalesce(source_location, '') ~* '(parkir|parking)'
      then 'parkiran'
    when coalesce(source_location, '') ~* '(fakultas|\mfti\M|\mfih\M|\mfe\M|\mfip\M|\mfdi\M)'
      then 'fakultas'
    when coalesce(source_location, '') ~* '(gedung|ruang|kelas|lab|laboratorium|auditorium|kantin)'
      then 'gedung'
    else 'lainnya'
  end;
$$;

create or replace function cariin_web_private.public_location_label(
  public_location_type text
)
returns text
language sql
immutable
strict
set search_path = ''
as $$
  select case public_location_type
    when 'perpustakaan' then 'Area Perpustakaan'
    when 'masjid' then 'Area Masjid'
    when 'parkiran' then 'Area Parkiran'
    when 'fakultas' then 'Area Fakultas'
    when 'gedung' then 'Area Gedung Kampus'
    else 'Area Kampus'
  end;
$$;

create or replace function cariin_web_private.safe_public_title(
  source_type text,
  source_title text,
  source_category text
)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  mapped_category text;
  generic_title text;
  normalized_title text;
begin
  mapped_category := cariin_web_private.map_public_category(
    coalesce(source_category, 'lainnya')
  );
  generic_title := case source_type
    when 'found' then
      'Barang ' || cariin_web_private.public_category_label(mapped_category) ||
      ' ditemukan'
    else
      'Barang ' || cariin_web_private.public_category_label(mapped_category) ||
      ' hilang'
  end;
  normalized_title := left(btrim(coalesce(source_title, '')), 160);

  if normalized_title = ''
    or normalized_title ~* '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}'
    or normalized_title ~* '(^|[^0-9])([0-9]{9})([^0-9]|$)'
    or normalized_title ~* '(\+?62|0)8[0-9 ()-]{7,15}[0-9]' then
    return generic_title;
  end if;

  return normalized_title;
end;
$$;

create or replace function cariin_web_private.generate_public_id()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  candidate text;
begin
  loop
    candidate := substr(
      translate(
        encode(extensions.gen_random_bytes(9), 'base64'),
        '+/=',
        '-_'
      ),
      1,
      12
    );

    exit when not exists (
      select 1
      from cariin_web_private.public_report_publications publication
      where publication.public_id = candidate
    );
  end loop;

  return candidate;
end;
$$;

create or replace function cariin_web_private.guard_report_publication_boundary()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_is_admin boolean;
  owner_resolve boolean;
begin
  actor_is_admin := coalesce(public.is_admin(), false);

  if tg_op = 'INSERT' then
    if not actor_is_admin and (
      new.status in ('approved', 'resolved')
      or new.admin_note is not null
      or new.created_by_admin
      or new.reporter_name is not null
      or new.reporter_nim is not null
      or new.reporter_faculty is not null
    ) then
      raise exception 'Field admin dan status publik hanya dapat ditetapkan admin.';
    end if;

    return new;
  end if;

  if not actor_is_admin and new.user_id is distinct from old.user_id then
    raise exception 'Pemilik laporan tidak dapat diubah.';
  end if;

  if not actor_is_admin and new.admin_note is distinct from old.admin_note then
    raise exception 'Catatan admin hanya dapat diubah admin.';
  end if;

  if not actor_is_admin and (
    new.created_by_admin is distinct from old.created_by_admin
    or new.reporter_name is distinct from old.reporter_name
    or new.reporter_nim is distinct from old.reporter_nim
    or new.reporter_faculty is distinct from old.reporter_faculty
  ) then
    raise exception 'Field walk-in hanya dapat diubah admin.';
  end if;

  owner_resolve := old.status = 'approved'
    and new.status = 'resolved'
    and old.user_id = auth.uid()
    and new.user_id = old.user_id;

  if not actor_is_admin
    and new.status is distinct from old.status
    and not owner_resolve then
    raise exception 'Transisi status ini hanya dapat dilakukan admin.';
  end if;

  return new;
end;
$$;

create or replace function cariin_web_private.sync_report_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  mapped_category text;
  mapped_location_type text;
begin
  if new.status not in ('approved', 'resolved') then
    delete from cariin_web_private.public_report_publications
    where source_report_id = new.id;
    return null;
  end if;

  if new.status = 'resolved' and exists (
    select 1
    from cariin_web_private.public_report_publications publication
    where publication.source_report_id = new.id
  ) then
    update cariin_web_private.public_report_publications
    set
      status = 'resolved',
      resolved_at = coalesce(new.resolved_at, now())
    where source_report_id = new.id;
    return null;
  end if;

  mapped_category := cariin_web_private.map_public_category(new.category);
  mapped_location_type := cariin_web_private.map_public_location_type(new.location);

  insert into cariin_web_private.public_report_publications (
    source_report_id,
    public_id,
    type,
    status,
    title,
    public_category,
    public_location_label,
    public_location_type,
    event_date,
    public_description,
    public_photo_url,
    photo_treatment,
    published_at,
    resolved_at
  ) values (
    new.id,
    cariin_web_private.generate_public_id(),
    new.type,
    new.status,
    cariin_web_private.safe_public_title(new.type, new.title, new.category),
    mapped_category,
    cariin_web_private.public_location_label(mapped_location_type),
    mapped_location_type,
    (new.event_time at time zone 'Asia/Jakarta')::date,
    null,
    null,
    'hidden',
    now(),
    case
      when new.status = 'resolved' then coalesce(new.resolved_at, now())
      else null
    end
  )
  on conflict (source_report_id) do update
  set
    type = excluded.type,
    status = excluded.status,
    title = excluded.title,
    public_category = excluded.public_category,
    public_location_label = excluded.public_location_label,
    public_location_type = excluded.public_location_type,
    event_date = excluded.event_date,
    public_description = null,
    public_photo_url = null,
    photo_treatment = 'hidden',
    published_at = excluded.published_at,
    resolved_at = excluded.resolved_at;

  return null;
end;
$$;

revoke all on function cariin_web_private.map_public_category(text) from public;
revoke all on function cariin_web_private.map_public_category(text) from anon;
revoke all on function cariin_web_private.map_public_category(text) from authenticated;
revoke all on function cariin_web_private.public_category_label(text) from public;
revoke all on function cariin_web_private.public_category_label(text) from anon;
revoke all on function cariin_web_private.public_category_label(text) from authenticated;
revoke all on function cariin_web_private.map_public_location_type(text) from public;
revoke all on function cariin_web_private.map_public_location_type(text) from anon;
revoke all on function cariin_web_private.map_public_location_type(text) from authenticated;
revoke all on function cariin_web_private.public_location_label(text) from public;
revoke all on function cariin_web_private.public_location_label(text) from anon;
revoke all on function cariin_web_private.public_location_label(text) from authenticated;
revoke all on function cariin_web_private.safe_public_title(text, text, text) from public;
revoke all on function cariin_web_private.safe_public_title(text, text, text) from anon;
revoke all on function cariin_web_private.safe_public_title(text, text, text) from authenticated;
revoke all on function cariin_web_private.generate_public_id() from public;
revoke all on function cariin_web_private.generate_public_id() from anon;
revoke all on function cariin_web_private.generate_public_id() from authenticated;
revoke all on function cariin_web_private.guard_report_publication_boundary() from public;
revoke all on function cariin_web_private.guard_report_publication_boundary() from anon;
revoke all on function cariin_web_private.guard_report_publication_boundary() from authenticated;
revoke all on function cariin_web_private.sync_report_publication() from public;
revoke all on function cariin_web_private.sync_report_publication() from anon;
revoke all on function cariin_web_private.sync_report_publication() from authenticated;

drop trigger if exists trg_guard_web_publication_boundary on public.reports;
create trigger trg_guard_web_publication_boundary
  before insert or update of
    status,
    user_id,
    admin_note,
    created_by_admin,
    reporter_name,
    reporter_nim,
    reporter_faculty
  on public.reports
  for each row
  execute function cariin_web_private.guard_report_publication_boundary();

drop trigger if exists trg_sync_web_publication on public.reports;
create trigger trg_sync_web_publication
  after insert or update of status
  on public.reports
  for each row
  execute function cariin_web_private.sync_report_publication();

-- One-time compatibility backfill. Existing approved/resolved rows are reduced
-- to the same minimum-safe snapshot: reviewed title, mapped category, general
-- location, date only, hidden media, and no description/contact/custody data.
insert into cariin_web_private.public_report_publications (
  source_report_id,
  public_id,
  type,
  status,
  title,
  public_category,
  public_location_label,
  public_location_type,
  event_date,
  public_description,
  public_photo_url,
  photo_treatment,
  published_at,
  resolved_at
)
select
  report.id,
  cariin_web_private.generate_public_id(),
  report.type,
  report.status,
  cariin_web_private.safe_public_title(
    report.type,
    report.title,
    report.category
  ),
  cariin_web_private.map_public_category(report.category),
  cariin_web_private.public_location_label(
    cariin_web_private.map_public_location_type(report.location)
  ),
  cariin_web_private.map_public_location_type(report.location),
  (report.event_time at time zone 'Asia/Jakarta')::date,
  null,
  null,
  'hidden',
  now(),
  case
    when report.status = 'resolved' then
      coalesce(report.resolved_at, report.updated_at, now())
    else null
  end
from public.reports report
where report.status in ('approved', 'resolved')
  and report.type in ('lost', 'found')
on conflict (source_report_id) do nothing;

create index if not exists idx_web_publications_visibility
  on cariin_web_private.public_report_publications (
    status,
    published_at desc,
    resolved_at desc
  );

create index if not exists idx_web_publications_type_category
  on cariin_web_private.public_report_publications (
    type,
    public_category,
    published_at desc
  );

create index if not exists idx_web_publications_location
  on cariin_web_private.public_report_publications (
    public_location_type,
    published_at desc
  );

create index if not exists idx_web_publications_event_date
  on cariin_web_private.public_report_publications (event_date);

create or replace view public.public_reports
with (security_barrier = true, security_invoker = false)
as
select
  publication.public_id,
  publication.type,
  publication.status,
  publication.title,
  publication.public_category,
  publication.public_location_label,
  publication.public_location_type,
  publication.event_date,
  publication.public_description,
  publication.public_photo_url,
  publication.photo_treatment,
  publication.published_at,
  publication.resolved_at
from cariin_web_private.public_report_publications publication
where (
    publication.status = 'approved'
    and publication.published_at > now() - interval '90 days'
  )
  or (
    publication.status = 'resolved'
    and publication.resolved_at is not null
    and publication.resolved_at > now() - interval '30 days'
  );

comment on view public.public_reports is
  'Read-only 13-field web projection backed by presentation-safe approval snapshots.';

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
    'active_lost', count(*) filter (
      where status = 'approved' and type = 'lost'
    ),
    'active_found', count(*) filter (
      where status = 'approved' and type = 'found'
    )
  )
  from public.public_reports;
$$;

revoke all on table public.reports from anon;
revoke all on table public.profiles from anon;
revoke all on table public.conversations from anon;
revoke all on table public.messages from anon;
revoke all on table public.notifications from anon;

revoke all on table public.public_reports from public;
revoke all on table public.public_reports from authenticated;
revoke all on table public.public_reports from anon;
grant select on table public.public_reports to anon;

revoke all on function public.get_public_stats() from public;
revoke all on function public.get_public_stats() from authenticated;
revoke all on function public.get_public_stats() from anon;
grant execute on function public.get_public_stats() to anon;

commit;
