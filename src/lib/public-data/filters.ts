import { z } from "zod";

import {
  PUBLIC_CATEGORIES,
  PUBLIC_DATE_PRESETS,
  PUBLIC_FILTER_STATUSES,
  PUBLIC_LOCATION_TYPES,
  PUBLIC_REPORT_DEFAULTS,
  PUBLIC_REPORT_LIMITS,
  PUBLIC_REPORT_TYPES,
  PUBLIC_SORT_OPTIONS,
} from "@/lib/constants/public-reports";
import {
  containsPotentialPersonalData,
  normalizePublicSearchQuery,
  toPostgrestSafeSearchTerm,
} from "@/lib/public-data/search-safety";
import type {
  NormalizedPublicReportFilters,
  PublicReportFilters,
} from "@/types/public-report";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_IN_MS = 86_400_000;

function parseDateOnly(value: string): Date | null {
  if (!DATE_ONLY_PATTERN.test(value)) {
    return null;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(value)) {
    return null;
  }

  return parsed;
}

const dateOnlySchema = z.string().refine((value) => parseDateOnly(value) !== null, {
  message: "Tanggal harus menggunakan format YYYY-MM-DD yang valid.",
});

export const DateRangeSchema = z
  .object({
    start: dateOnlySchema,
    end: dateOnlySchema,
  })
  .strict()
  .superRefine(({ start, end }, context) => {
    const startDate = parseDateOnly(start);
    const endDate = parseDateOnly(end);

    if (!startDate || !endDate) {
      return;
    }

    const rangeDays = (endDate.getTime() - startDate.getTime()) / DAY_IN_MS;
    const inclusiveRangeDays = rangeDays + 1;

    if (rangeDays < 0) {
      context.addIssue({
        code: "custom",
        path: ["end"],
        message: "Tanggal akhir tidak boleh sebelum tanggal awal.",
      });
    }

    if (inclusiveRangeDays > PUBLIC_REPORT_LIMITS.maxDateRangeDays) {
      context.addIssue({
        code: "custom",
        path: ["end"],
        message: `Rentang tanggal maksimal ${PUBLIC_REPORT_LIMITS.maxDateRangeDays} hari.`,
      });
    }
  });

const searchSchema = z
  .string()
  .transform(normalizePublicSearchQuery)
  .pipe(
    z
      .string()
      .min(PUBLIC_REPORT_LIMITS.minSearchLength)
      .max(PUBLIC_REPORT_LIMITS.maxSearchLength)
      .refine((value) => !containsPotentialPersonalData(value), {
        message: "Gunakan nama atau ciri barang, bukan data pribadi.",
      })
      .refine((value) => toPostgrestSafeSearchTerm(value).length > 0, {
        message: "Gunakan kata atau nomor yang menggambarkan barang.",
      }),
  );

export const PublicReportFiltersSchema = z
  .object({
    q: searchSchema.optional(),
    type: z.enum(PUBLIC_REPORT_TYPES).optional(),
    category: z.enum(PUBLIC_CATEGORIES).optional(),
    date: z.union([z.enum(PUBLIC_DATE_PRESETS), DateRangeSchema]).optional(),
    location_type: z.enum(PUBLIC_LOCATION_TYPES).optional(),
    status: z.enum(PUBLIC_FILTER_STATUSES).optional(),
    sort: z.enum(PUBLIC_SORT_OPTIONS).optional(),
    page: z.coerce.number().int().min(1).max(PUBLIC_REPORT_LIMITS.maxPage).optional(),
    pageSize: z.coerce
      .number()
      .int()
      .min(PUBLIC_REPORT_LIMITS.minPageSize)
      .max(PUBLIC_REPORT_LIMITS.maxPageSize)
      .optional(),
  })
  .strip();

export function normalizePublicReportFilters(
  input: PublicReportFilters | unknown,
): NormalizedPublicReportFilters {
  const parsed = PublicReportFiltersSchema.parse(input);
  const requestedSort = parsed.sort ?? PUBLIC_REPORT_DEFAULTS.sort;

  return {
    q: parsed.q,
    type: parsed.type,
    category: parsed.category,
    date: parsed.date,
    location_type: parsed.location_type,
    status: parsed.status,
    sort: requestedSort === "relevance" && !parsed.q ? "newest" : requestedSort,
    page: parsed.page ?? PUBLIC_REPORT_DEFAULTS.page,
    pageSize: parsed.pageSize ?? PUBLIC_REPORT_DEFAULTS.pageSize,
  };
}
