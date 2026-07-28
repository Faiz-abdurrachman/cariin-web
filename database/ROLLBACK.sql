-- DESTRUCTIVE ROLLBACK PROPOSAL — DO NOT RUN WITHOUT EXPLICIT APPROVAL.
-- Removes only objects/columns introduced by the W3 public projection proposal.

begin;

drop view if exists public.public_reports;
drop function if exists public.get_public_stats();

drop trigger if exists trg_prepare_public_report on public.reports;
drop function if exists public.prepare_public_report();

drop index if exists public.idx_reports_public_location_label_trgm;
drop index if exists public.idx_reports_public_description_trgm;
drop index if exists public.idx_reports_public_title_trgm;
drop index if exists public.idx_reports_public_event_date;
drop index if exists public.idx_reports_public_location;
drop index if exists public.idx_reports_public_type_category;
drop index if exists public.idx_reports_public_visibility;
drop index if exists public.idx_reports_public_id_unique;

alter table public.reports
  drop constraint if exists reports_photo_treatment_check,
  drop constraint if exists reports_public_location_type_check,
  drop constraint if exists reports_public_category_check,
  drop constraint if exists reports_public_id_format_check,
  drop constraint if exists reports_status_public_lifecycle_check;

alter table public.reports
  drop column if exists published_at,
  drop column if exists photo_treatment,
  drop column if exists public_photo_url,
  drop column if exists public_description,
  drop column if exists public_location_type,
  drop column if exists public_location_label,
  drop column if exists public_category,
  drop column if exists public_id;

commit;
