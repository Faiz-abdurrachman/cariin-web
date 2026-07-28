-- Cari.In Web W3 proposal
-- APPLY STATUS: NOT APPLIED

begin;

create extension if not exists pg_trgm with schema extensions;

create unique index if not exists idx_reports_public_id_unique
  on public.reports (public_id)
  where public_id is not null;

create index if not exists idx_reports_public_visibility
  on public.reports (status, published_at desc, resolved_at desc)
  where public_id is not null;

create index if not exists idx_reports_public_type_category
  on public.reports (type, public_category, published_at desc)
  where public_id is not null
    and status in ('approved', 'resolved');

create index if not exists idx_reports_public_location
  on public.reports (public_location_type, published_at desc)
  where public_id is not null
    and status in ('approved', 'resolved');

create index if not exists idx_reports_public_event_date
  on public.reports (((event_time at time zone 'Asia/Jakarta')::date))
  where public_id is not null
    and status in ('approved', 'resolved');

create index if not exists idx_reports_public_title_trgm
  on public.reports using gin (title extensions.gin_trgm_ops)
  where public_id is not null
    and status in ('approved', 'resolved');

create index if not exists idx_reports_public_description_trgm
  on public.reports using gin (public_description extensions.gin_trgm_ops)
  where public_id is not null
    and status in ('approved', 'resolved');

create index if not exists idx_reports_public_location_label_trgm
  on public.reports using gin (public_location_label extensions.gin_trgm_ops)
  where public_id is not null
    and status in ('approved', 'resolved');

commit;
