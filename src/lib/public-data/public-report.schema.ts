import { z } from "zod";

import {
  PHOTO_TREATMENTS,
  PUBLIC_CATEGORIES,
  PUBLIC_LOCATION_TYPES,
  PUBLIC_REPORT_STATUSES,
  PUBLIC_REPORT_TYPES,
} from "@/lib/constants/public-reports";
import { assertNoDeniedPublicData } from "@/lib/public-data/denylist";
import type {
  PublicReportDetail,
  PublicReportListItem,
  PublicStatsResponse,
} from "@/types/public-report";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PUBLIC_DERIVATIVE_PATH_PREFIX =
  "/storage/v1/object/public/report-photos-public/";

function isValidDateOnly(value: string): boolean {
  if (!DATE_ONLY_PATTERN.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

const dateOnlySchema = z.string().refine(isValidDateOnly, {
  message: "Tanggal harus menggunakan format YYYY-MM-DD yang valid.",
});

const timestampSchema = z.string().datetime({ offset: true });

const publicPhotoUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);

      return (
        url.protocol === "https:" &&
        url.pathname.startsWith(PUBLIC_DERIVATIVE_PATH_PREFIX)
      );
    } catch {
      return false;
    }
  }, "Foto publik harus memakai URL HTTPS dari bucket derivative.");

export const PublicReportListItemSchema = z
  .object({
    public_id: z.string().regex(/^[A-Za-z0-9_-]{12}$/),
    type: z.enum(PUBLIC_REPORT_TYPES),
    status: z.enum(PUBLIC_REPORT_STATUSES),
    title: z.string().trim().min(1).max(160),
    public_category: z.enum(PUBLIC_CATEGORIES),
    public_location_label: z.string().trim().min(1).max(160),
    public_location_type: z.enum(PUBLIC_LOCATION_TYPES),
    event_date: dateOnlySchema.nullable(),
    public_description: z.string().trim().max(2_000).nullable(),
    public_photo_url: publicPhotoUrlSchema.nullable(),
    photo_treatment: z.enum(PHOTO_TREATMENTS),
    published_at: timestampSchema,
    resolved_at: timestampSchema.nullable(),
  })
  .strict()
  .superRefine(({ photo_treatment, public_photo_url }, context) => {
    if (photo_treatment === "hidden" && public_photo_url !== null) {
      context.addIssue({
        code: "custom",
        path: ["public_photo_url"],
        message: "Foto hidden tidak boleh mengembalikan URL.",
      });
    }

    if (
      (photo_treatment === "approved" || photo_treatment === "blurred") &&
      public_photo_url === null
    ) {
      context.addIssue({
        code: "custom",
        path: ["public_photo_url"],
        message: "Foto approved/blurred memerlukan derivative publik.",
      });
    }
  });

export const PublicReportDetailSchema = PublicReportListItemSchema.extend({
  related_reports: z.array(PublicReportListItemSchema).max(4).optional(),
}).strict();

export const PublicStatsResponseSchema = z
  .object({
    active_reports: z.number().int().nonnegative(),
    resolved_reports: z.number().int().nonnegative(),
    active_lost: z.number().int().nonnegative(),
    active_found: z.number().int().nonnegative(),
  })
  .strict();

export function parsePublicReportListItem(
  input: unknown,
): PublicReportListItem {
  assertNoDeniedPublicData(input);
  return PublicReportListItemSchema.parse(input);
}

export function parsePublicReportDetail(input: unknown): PublicReportDetail {
  assertNoDeniedPublicData(input);
  return PublicReportDetailSchema.parse(input);
}

export function parsePublicStatsResponse(input: unknown): PublicStatsResponse {
  assertNoDeniedPublicData(input);
  return PublicStatsResponseSchema.parse(input);
}
