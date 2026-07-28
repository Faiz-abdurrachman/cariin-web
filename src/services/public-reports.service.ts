import { PUBLIC_ID_PATTERN } from "@/lib/constants/public-reports";
import { normalizePublicReportFilters } from "@/lib/public-data/filters";
import {
  parsePublicReportDetail,
  parsePublicReportListItem,
} from "@/lib/public-data/public-report.schema";
import { toPostgrestSafeSearchTerm } from "@/lib/public-data/search-safety";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  DateRange,
  NormalizedPublicReportFilters,
  PublicReportDetail,
  PublicReportFilters,
  PublicReportListResult,
} from "@/types/public-report";

const PUBLIC_REPORT_SELECT =
  "public_id,type,status,title,public_category,public_location_label,public_location_type,event_date,public_description,public_photo_url,photo_treatment,published_at,resolved_at";

const SEARCHABLE_PUBLIC_COLUMNS = [
  "title",
  "public_description",
  "public_category",
  "public_location_label",
] as const;

export const PUBLIC_PROJECTION_APPLY_STATUS = "runtime_required" as const;

export class PublicProjectionUnavailableError extends Error {
  readonly code = "PUBLIC_PROJECTION_UNAVAILABLE";

  constructor() {
    super(
      "Layanan laporan publik belum tersedia. Coba lagi beberapa saat lagi.",
    );
    this.name = "PublicProjectionUnavailableError";
  }
}

function formatDateOnly(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Jakarta",
    year: "numeric",
  }).format(date);
}

function shiftDateOnly(value: string, days: number): string {
  const date = new Date(`${value}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function resolvePublicDateRange(
  value: NormalizedPublicReportFilters["date"],
  now = new Date(),
): DateRange | undefined {
  if (!value) {
    return undefined;
  }

  if (typeof value === "object") {
    return value;
  }

  const today = formatDateOnly(now);

  if (value === "today") {
    return { start: today, end: today };
  }

  if (value === "7d") {
    return { start: shiftDateOnly(today, -6), end: today };
  }

  if (value === "30d") {
    return { start: shiftDateOnly(today, -29), end: today };
  }

  return { start: `${today.slice(0, 7)}-01`, end: today };
}

export function buildPublicSearchOrFilter(value: string): string {
  const safeTerm = toPostgrestSafeSearchTerm(value);

  if (!safeTerm) {
    throw new PublicProjectionUnavailableError();
  }

  return SEARCHABLE_PUBLIC_COLUMNS.map(
    (column) => `${column}.ilike.*${safeTerm}*`,
  ).join(",");
}

function applyListFilters<Builder extends {
  eq: (column: string, value: string) => Builder;
  gte: (column: string, value: string) => Builder;
  lte: (column: string, value: string) => Builder;
  or: (filters: string) => Builder;
}>(builder: Builder, filters: NormalizedPublicReportFilters): Builder {
  let query = builder;

  if (filters.q) {
    query = query.or(buildPublicSearchOrFilter(filters.q));
  }

  if (filters.type) {
    query = query.eq("type", filters.type);
  }

  if (filters.category) {
    query = query.eq("public_category", filters.category);
  }

  if (filters.location_type) {
    query = query.eq("public_location_type", filters.location_type);
  }

  if (filters.status) {
    query = query.eq(
      "status",
      filters.status === "active" ? "approved" : "resolved",
    );
  }

  const dateRange = resolvePublicDateRange(filters.date);
  if (dateRange) {
    query = query
      .gte("event_date", dateRange.start)
      .lte("event_date", dateRange.end);
  }

  return query;
}

function applyListSort<Builder extends {
  order: (
    column: string,
    options: { ascending: boolean; nullsFirst?: boolean },
  ) => Builder;
}>(builder: Builder, filters: NormalizedPublicReportFilters): Builder {
  let query = builder;

  if (filters.sort === "event_newest") {
    query = query.order("event_date", {
      ascending: false,
      nullsFirst: false,
    });
  } else if (filters.sort === "event_oldest") {
    query = query.order("event_date", {
      ascending: true,
      nullsFirst: false,
    });
  }

  // The current frozen projection does not expose a rank column. Relevance
  // therefore keeps deterministic recency ordering after applying the search.
  return query
    .order("published_at", { ascending: false })
    .order("public_id", { ascending: true });
}

export async function getPublicReports(
  filters: PublicReportFilters | NormalizedPublicReportFilters = {},
): Promise<PublicReportListResult> {
  const normalizedFilters = normalizePublicReportFilters(filters);

  try {
    const client = createServerSupabaseClient();
    const firstRow = (normalizedFilters.page - 1) * normalizedFilters.pageSize;
    const lastRow = firstRow + normalizedFilters.pageSize - 1;
    let query = client
      .from("public_reports")
      .select(PUBLIC_REPORT_SELECT, { count: "exact" });

    query = applyListFilters(query, normalizedFilters);
    query = applyListSort(query, normalizedFilters);

    const { count, data, error } = await query.range(firstRow, lastRow);

    if (error) {
      throw error;
    }

    const items = (data ?? []).map((item) => parsePublicReportListItem(item));
    const total = count ?? 0;

    return {
      items,
      page: normalizedFilters.page,
      pageSize: normalizedFilters.pageSize,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / normalizedFilters.pageSize),
    };
  } catch (error) {
    if (error instanceof PublicProjectionUnavailableError) {
      throw error;
    }

    throw new PublicProjectionUnavailableError();
  }
}

export async function getPublicReportDetail(
  publicId: string,
): Promise<PublicReportDetail | null> {
  if (!PUBLIC_ID_PATTERN.test(publicId)) {
    return null;
  }

  try {
    const client = createServerSupabaseClient();
    const { data, error } = await client
      .from("public_reports")
      .select(PUBLIC_REPORT_SELECT)
      .eq("public_id", publicId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const report = parsePublicReportListItem(data);
    const { data: relatedData, error: relatedError } = await client
      .from("public_reports")
      .select(PUBLIC_REPORT_SELECT)
      .eq("public_category", report.public_category)
      .neq("public_id", report.public_id)
      .order("published_at", { ascending: false })
      .order("public_id", { ascending: true })
      .limit(4);

    if (relatedError) {
      throw relatedError;
    }

    const relatedReports = (relatedData ?? []).map((item) =>
      parsePublicReportListItem(item),
    );

    return parsePublicReportDetail({
      ...report,
      ...(relatedReports.length >= 2
        ? { related_reports: relatedReports }
        : {}),
    });
  } catch (error) {
    if (error instanceof PublicProjectionUnavailableError) {
      throw error;
    }

    throw new PublicProjectionUnavailableError();
  }
}
