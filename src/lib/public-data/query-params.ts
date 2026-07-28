import { normalizePublicReportFilters } from "@/lib/public-data/filters";
import type {
  NormalizedPublicReportFilters,
  PublicReportFilters,
} from "@/types/public-report";

export type PublicReportSearchParams = Record<
  string,
  string | string[] | undefined
>;

type PublicReportFilterPatch = {
  [Key in keyof NormalizedPublicReportFilters]?:
    | NormalizedPublicReportFilters[Key]
    | null;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function nonEmptyFirstValue(
  value: string | string[] | undefined,
): string | undefined {
  const first = firstValue(value);
  return first && first.trim().length > 0 ? first : undefined;
}

export function parsePublicReportSearchParams(
  searchParams: PublicReportSearchParams,
): NormalizedPublicReportFilters {
  const date = nonEmptyFirstValue(searchParams.date);
  const start = nonEmptyFirstValue(searchParams.start);
  const end = nonEmptyFirstValue(searchParams.end);

  const input: Record<string, unknown> = {
    q: nonEmptyFirstValue(searchParams.q),
    type: nonEmptyFirstValue(searchParams.type),
    category: nonEmptyFirstValue(searchParams.category),
    location_type: nonEmptyFirstValue(searchParams.location_type),
    status: nonEmptyFirstValue(searchParams.status),
    sort: nonEmptyFirstValue(searchParams.sort),
    page: nonEmptyFirstValue(searchParams.page),
    pageSize: nonEmptyFirstValue(searchParams.pageSize),
  };

  if (date === "custom" && start && end) {
    input.date = { start, end };
  } else if (date) {
    input.date = date;
  }

  return normalizePublicReportFilters(input);
}

export function toPublicReportSearchParams(
  filters: NormalizedPublicReportFilters,
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.type) params.set("type", filters.type);
  if (filters.category) params.set("category", filters.category);
  if (filters.location_type) {
    params.set("location_type", filters.location_type);
  }
  if (filters.status) params.set("status", filters.status);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page !== 1) params.set("page", String(filters.page));
  if (filters.pageSize !== 12) {
    params.set("pageSize", String(filters.pageSize));
  }

  if (typeof filters.date === "string") {
    params.set("date", filters.date);
  } else if (filters.date) {
    params.set("date", "custom");
    params.set("start", filters.date.start);
    params.set("end", filters.date.end);
  }

  return params;
}

export function buildPublicReportListHref(
  filters: NormalizedPublicReportFilters,
  patch: PublicReportFilterPatch = {},
): string {
  const nextFilters: PublicReportFilters = {};
  const merged = { ...filters, ...patch };

  if (merged.q) nextFilters.q = merged.q;
  if (merged.type) nextFilters.type = merged.type;
  if (merged.category) nextFilters.category = merged.category;
  if (merged.date) nextFilters.date = merged.date;
  if (merged.location_type) nextFilters.location_type = merged.location_type;
  if (merged.status) nextFilters.status = merged.status;
  if (merged.sort) nextFilters.sort = merged.sort;
  if (merged.page) nextFilters.page = merged.page;
  if (merged.pageSize) nextFilters.pageSize = merged.pageSize;

  const params = toPublicReportSearchParams(
    normalizePublicReportFilters(nextFilters),
  );
  const query = params.toString();
  return query ? `/laporan?${query}` : "/laporan";
}
