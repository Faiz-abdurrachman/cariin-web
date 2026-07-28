import { describe, expect, it } from "vitest";

import { findDeniedPublicDataPaths } from "@/lib/public-data/denylist";
import {
  parsePublicReportListItem,
  parsePublicStatsResponse,
} from "@/lib/public-data/public-report.schema";

const validReport = {
  public_id: "Abcdef12_-XY",
  type: "lost",
  status: "approved",
  title: "Dompet hitam",
  public_category: "dompet",
  public_location_label: "Perpustakaan Pusat",
  public_location_type: "perpustakaan",
  event_date: "2026-07-28",
  public_description: "Dompet hitam dengan resleting berwarna emas.",
  public_photo_url: null,
  photo_treatment: "hidden",
  published_at: "2026-07-28T03:00:00+00:00",
  resolved_at: null,
} as const;

describe("public report response contract", () => {
  it("accepts the frozen 13-field public projection", () => {
    expect(parsePublicReportListItem(validReport)).toEqual(validReport);
  });

  it("rejects extra fields outside the allowlist", () => {
    expect(() =>
      parsePublicReportListItem({ ...validReport, harmless_extra: true }),
    ).toThrow();
  });

  it("detects denied fields at any nesting level", () => {
    const payload = { report: validReport, metadata: { user_id: "private" } };

    expect(findDeniedPublicDataPaths(payload)).toEqual([
      "$.metadata.user_id",
    ]);
  });

  it("detects casing, camelCase, arrays, and inherited sensitive aliases", () => {
    const inheritedPayload = Object.create({ verificationNotes: "private" }) as
      Record<string, unknown>;
    inheritedPayload.items = [
      { profileId: "private" },
      { Storage_Path: "private/source.webp" },
    ];

    expect(findDeniedPublicDataPaths(inheritedPayload)).toEqual([
      "$.items[0].profileId",
      "$.items[1].Storage_Path",
      "$.verificationNotes",
    ]);
  });

  it("enforces the public derivative media invariant", () => {
    expect(() =>
      parsePublicReportListItem({
        ...validReport,
        public_photo_url:
          "https://kytsksnyoyffwbksotps.supabase.co/storage/v1/object/public/report-photos/unsafe.webp",
      }),
    ).toThrow();

    expect(() =>
      parsePublicReportListItem({
        ...validReport,
        photo_treatment: "approved",
        public_photo_url: null,
      }),
    ).toThrow();

    expect(
      parsePublicReportListItem({
        ...validReport,
        photo_treatment: "approved",
        public_photo_url:
          "https://kytsksnyoyffwbksotps.supabase.co/storage/v1/object/public/report-photos-public/safe.webp",
      }).photo_treatment,
    ).toBe("approved");
  });

  it("accepts only privacy-safe aggregate statistics", () => {
    const stats = {
      active_reports: 8,
      resolved_reports: 2,
      active_lost: 5,
      active_found: 3,
    };

    expect(parsePublicStatsResponse(stats)).toEqual(stats);
  });
});
