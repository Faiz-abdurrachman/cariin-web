import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

import {
  isNavigationItemActive,
  mobileMenuReducer,
  PRIMARY_NAV_ITEMS,
  SiteHeader,
} from "@/components/layout/site-header";
import {
  Button,
  Card,
  getPublicReportStatusLabel,
  getPublicReportTypeLabel,
  Input,
} from "@/components/ui";
import { DEMO_PUBLIC_REPORTS } from "@/fixtures/public-reports";
import { findDeniedPublicDataPaths } from "@/lib/public-data/denylist";
import { parsePublicReportListItem } from "@/lib/public-data/public-report.schema";
import { buildPublicSearchHref } from "@/lib/public-data/search-route";
import {
  getPublicReportDetail,
  getPublicReports,
} from "@/services/public-reports.service";

describe("W4 component primitives", () => {
  it("preserves native button and link semantics", () => {
    const buttonMarkup = renderToStaticMarkup(
      <Button disabled type="submit">
        Simpan
      </Button>,
    );
    const linkMarkup = renderToStaticMarkup(
      <Button href="/laporan" variant="secondary">
        Cari laporan
      </Button>,
    );

    expect(buttonMarkup).toContain('<button class="button button-primary"');
    expect(buttonMarkup).toContain("disabled");
    expect(buttonMarkup).toContain('type="submit"');
    expect(linkMarkup).toContain('<a class="button button-secondary"');
    expect(linkMarkup).toContain('href="/laporan"');
  });

  it("connects input descriptions and errors to the field", () => {
    const markup = renderToStaticMarkup(
      <Input
        description="Gunakan ciri barang."
        error="Masukkan minimal 3 karakter."
        id="test-search"
        label="Cari barang"
      />,
    );

    expect(markup).toContain('for="test-search"');
    expect(markup).toContain(
      'aria-describedby="test-search-description test-search-error"',
    );
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('role="alert"');
  });

  it("renders an article card without turning the whole card interactive", () => {
    const markup = renderToStaticMarkup(
      <Card as="article" title="Contoh kartu" titleHref="/laporan">
        <p>Deskripsi aman.</p>
      </Card>,
    );

    expect(markup.startsWith('<article class="card"')).toBe(true);
    expect(markup.match(/<a /g)).toHaveLength(1);
    expect(markup).toContain("<h3");
  });
});

describe("W4 navigation and public labels", () => {
  it("renders required header navigation with a non-color active state", () => {
    const markup = renderToStaticMarkup(<SiteHeader />);

    for (const item of PRIMARY_NAV_ITEMS) {
      expect(markup).toContain(item.label);
      expect(markup).toContain(`href="${item.href}"`);
    }

    expect(markup).toContain('aria-current="page"');
    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain('aria-controls="mobile-navigation"');
    expect(markup).toContain("mobile-menu-scrim");
    expect(markup).toContain('aria-label="Tutup menu navigasi"');
    expect(isNavigationItemActive("/laporan/DemoLost0001", "/laporan")).toBe(
      true,
    );
  });

  it("closes the mobile menu for Escape and route changes", () => {
    expect(mobileMenuReducer(false, { type: "toggle" })).toBe(true);
    expect(mobileMenuReducer(true, { type: "escape" })).toBe(false);
    expect(mobileMenuReducer(true, { type: "route-change" })).toBe(false);
  });

  it("uses the frozen public type and status wording", () => {
    expect(getPublicReportTypeLabel("lost")).toBe("Barang Hilang");
    expect(getPublicReportTypeLabel("found")).toBe("Barang Ditemukan");
    expect(getPublicReportStatusLabel("lost", "approved")).toBe(
      "Masih Dicari",
    );
    expect(getPublicReportStatusLabel("found", "approved")).toBe(
      "Belum Diklaim",
    );
    expect(getPublicReportStatusLabel("lost", "resolved")).toBe(
      "Sudah Ditemukan",
    );
    expect(getPublicReportStatusLabel("found", "resolved")).toBe(
      "Sudah Dikembalikan",
    );
  });
});

describe("W4 search and fixture boundaries", () => {
  it("normalizes and encodes safe searches before routing", () => {
    expect(buildPublicSearchHref("  dompet\t hitam ")).toEqual({
      href: "/laporan?q=dompet+hitam",
      ok: true,
    });
    expect(buildPublicSearchHref("   ")).toEqual({
      href: "/laporan",
      ok: true,
    });
    expect(buildPublicSearchHref("nama@kampus.ac.id").ok).toBe(false);
    expect(buildPublicSearchHref("ab").ok).toBe(false);
  });

  it("keeps demo fixtures inside the frozen allowlist with no denied fields", () => {
    for (const report of DEMO_PUBLIC_REPORTS) {
      expect(findDeniedPublicDataPaths(report)).toEqual([]);
      expect(parsePublicReportListItem(report)).toEqual(report);
      expect(report.public_photo_url).toBeNull();
      expect(report.photo_treatment).toBe("hidden");
    }
  });

  it("fails closed when the public projection runtime is unavailable", async () => {
    await expect(getPublicReports()).rejects.toMatchObject({
      code: "PUBLIC_PROJECTION_UNAVAILABLE",
    });
    await expect(getPublicReportDetail("DemoLost0001")).rejects.toMatchObject({
      code: "PUBLIC_PROJECTION_UNAVAILABLE",
    });
  });
});
