export const PUBLIC_REPORT_TYPES = ["lost", "found"] as const;

export const PUBLIC_REPORT_STATUSES = ["approved", "resolved"] as const;

export const PUBLIC_FILTER_STATUSES = ["active", "resolved"] as const;

export const PUBLIC_CATEGORIES = [
  "elektronik",
  "tas",
  "dompet",
  "dokumen",
  "kunci",
  "pakaian",
  "lainnya",
] as const;

export const PUBLIC_LOCATION_TYPES = [
  "gedung",
  "fakultas",
  "perpustakaan",
  "masjid",
  "parkiran",
  "lainnya",
] as const;

export const PHOTO_TREATMENTS = ["approved", "blurred", "hidden"] as const;

export const PUBLIC_DATE_PRESETS = ["today", "7d", "30d", "month"] as const;

export const PUBLIC_SORT_OPTIONS = [
  "newest",
  "event_newest",
  "event_oldest",
  "relevance",
] as const;

export const PUBLIC_REPORT_DEFAULTS = {
  page: 1,
  pageSize: 12,
  sort: "newest",
} as const;

export const PUBLIC_REPORT_LIMITS = {
  maxPage: 100,
  minPageSize: 12,
  maxPageSize: 24,
  minSearchLength: 3,
  maxSearchLength: 100,
  maxDateRangeDays: 365,
} as const;

export const PUBLIC_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;
