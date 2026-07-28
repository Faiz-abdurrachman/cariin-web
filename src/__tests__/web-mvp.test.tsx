import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  ActiveReportFilters,
  PublicReportCard,
  ReportFilterPanel,
  ReportPagination,
  ReportSearchToolbar,
} from "@/components/reports";
import { normalizePublicReportFilters } from "@/lib/public-data/filters";
import {
  buildPublicReportListHref,
  parsePublicReportSearchParams,
} from "@/lib/public-data/query-params";
import {
  buildPublicSearchOrFilter,
  resolvePublicDateRange,
} from "@/services/public-reports.service";
import type { PublicReportListItem } from "@/types/public-report";

const publicReport: PublicReportListItem = {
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
};

describe("Web MVP query state", () => {
  it("parses filters and keeps canonical query links deterministic", () => {
    const filters = parsePublicReportSearchParams({
      q: "dompet hitam",
      type: "lost",
      category: "dompet",
      date: "custom",
      start: "2026-07-01",
      end: "2026-07-28",
      location_type: "perpustakaan",
      status: "active",
      sort: "event_newest",
      page: "2",
    });

    expect(filters).toMatchObject({
      q: "dompet hitam",
      type: "lost",
      date: { start: "2026-07-01", end: "2026-07-28" },
      page: 2,
    });
    expect(buildPublicReportListHref(filters, { page: 1 })).toBe(
      "/laporan?q=dompet+hitam&type=lost&category=dompet&location_type=perpustakaan&status=active&sort=event_newest&date=custom&start=2026-07-01&end=2026-07-28",
    );
  });

  it("treats empty GET form controls as unset filters", () => {
    expect(
      parsePublicReportSearchParams({
        q: "",
        type: "",
        category: "",
        date: "",
        location_type: "",
        status: "",
      }),
    ).toMatchObject({
      q: undefined,
      type: undefined,
      category: undefined,
      page: 1,
    });
  });

  it("resolves Jakarta date presets with inclusive ranges", () => {
    const now = new Date("2026-07-28T03:00:00.000Z");

    expect(resolvePublicDateRange("today", now)).toEqual({
      start: "2026-07-28",
      end: "2026-07-28",
    });
    expect(resolvePublicDateRange("7d", now)).toEqual({
      start: "2026-07-22",
      end: "2026-07-28",
    });
    expect(resolvePublicDateRange("month", now)).toEqual({
      start: "2026-07-01",
      end: "2026-07-28",
    });
  });

  it("strips raw PostgREST grammar characters from search interpolation", () => {
    const filter = buildPublicSearchOrFilter(
      "dompet),status.eq.approved,(title",
    );

    expect(filter).not.toContain(")");
    expect(filter).not.toContain("(");
    expect(filter).toBe(
      "title.ilike.*dompet status eq approved title*,public_description.ilike.*dompet status eq approved title*,public_category.ilike.*dompet status eq approved title*,public_location_label.ilike.*dompet status eq approved title*",
    );
  });
});

describe("Web MVP report interface", () => {
  it("renders only public report fields and a detail link", () => {
    const markup = renderToStaticMarkup(
      <PublicReportCard report={publicReport} />,
    );

    expect(markup).toContain("Dompet hitam");
    expect(markup).toContain("Perpustakaan Pusat");
    expect(markup).toContain('href="/laporan/Abcdef12_-XY"');
    expect(markup).toContain("Foto tidak ditampilkan");
    expect(markup).not.toContain("user_id");
    expect(markup).not.toContain("admin_note");
  });

  it("renders search, filters, sorting, active chips, and pagination", () => {
    const filters = normalizePublicReportFilters({
      q: "dompet hitam",
      type: "lost",
      category: "dompet",
      status: "active",
      page: 2,
    });
    const markup = renderToStaticMarkup(
      <>
        <ReportSearchToolbar filters={filters} />
        <ReportFilterPanel filters={filters} />
        <ActiveReportFilters filters={filters} />
        <ReportPagination filters={filters} totalPages={5} />
      </>,
    );

    expect(markup).toContain('name="q"');
    expect(markup).toContain('name="sort"');
    expect(markup).toContain('name="category"');
    expect(markup).toContain("Pencarian: dompet hitam");
    expect(markup).toContain('aria-label="Paginasi laporan"');
    expect(markup).toContain('aria-current="page"');
  });
});
