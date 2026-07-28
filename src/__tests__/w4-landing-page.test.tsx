import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import Home, { metadata } from "@/app/page";
import { LANDING_CAPABILITIES, LANDING_FAQS } from "@/content/landing";

describe("W4 static landing page", () => {
  it("uses one H1 and a sequential H1/H2/H3 heading hierarchy", () => {
    const markup = renderToStaticMarkup(<Home />);
    const headingLevels = Array.from(markup.matchAll(/<h([1-6])(?:\s|>)/g)).map(
      (match) => Number(match[1]),
    );

    expect(headingLevels.filter((level) => level === 1)).toHaveLength(1);
    expect(headingLevels[0]).toBe(1);

    for (let index = 1; index < headingLevels.length; index += 1) {
      const previousLevel = headingLevels[index - 1];
      const currentLevel = headingLevels[index];

      expect(previousLevel).toBeDefined();
      expect(currentLevel).toBeDefined();

      if (previousLevel === undefined || currentLevel === undefined) {
        throw new Error("Heading level tidak dapat dibaca.");
      }

      expect(currentLevel - previousLevel).toBeLessThanOrEqual(1);
    }
  });

  it("contains every mandatory static landing section and honest fixture labels", () => {
    const markup = renderToStaticMarkup(<Home />);

    expect(markup).toContain("Barang hilang tidak harus berakhir hilang.");
    expect(markup).toContain("Laporan terbaru, dalam satu pandangan.");
    expect(markup).toContain("Barang Hilang");
    expect(markup).toContain("Ditemukan");
    expect(markup).toContain("Dari petunjuk kecil sampai barang kembali.");
    expect(markup).toContain("Informasi yang berguna. Batas yang tetap jelas.");
    expect(markup).toContain("Cukup untuk mengenali barang");
    expect(markup).toContain("Pertanyaan yang biasanya muncul duluan.");
    expect(markup).toContain("data demo, bukan laporan langsung");
    expect(markup).not.toContain("Pratinjau laporan barang hilang");
    expect(markup).not.toContain("Pratinjau laporan barang ditemukan");
    expect(markup).not.toContain("PUBLIC_PROJECTION_NOT_APPLIED");
  });

  it("renders the hero CTA and accessible search form", () => {
    const markup = renderToStaticMarkup(<Home />);

    expect(markup).toContain('class="search-field hero-search"');
    expect(markup).toContain('action="/laporan"');
    expect(markup).toContain('method="get"');
    expect(markup).toContain('id="landing-search"');
    expect(markup).toContain("Cari dompet, laptop, kunci, atau lokasi…");
    expect(markup).toContain('href="cariin://"');
    expect(markup).toContain("Buka Aplikasi");
    expect(markup).toContain('href="/laporan"');
    expect(markup).toContain("Jelajahi Laporan");
  });

  it("exposes segmented report and FAQ states semantically", () => {
    const markup = renderToStaticMarkup(<Home />);

    expect(markup).toContain('role="tablist"');
    expect(markup).toContain('role="tabpanel"');
    expect(markup).toContain('aria-selected="true"');
    expect(markup).toContain('aria-selected="false"');
    expect(markup.match(/aria-expanded="true"/g)).toHaveLength(1);
    expect(markup.match(/aria-expanded="false"/g)).toHaveLength(4);
  });

  it("keeps motion and glass progressive enhancement accessible", () => {
    const css = readFileSync(
      new URL("../app/globals.css", import.meta.url),
      "utf8",
    );

    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("transition-duration: 0.01ms !important");
    expect(css).toContain("@supports ((backdrop-filter: blur(1px))");
    expect(css).toContain("background: rgb(255 255 255 / 94%)");
  });

  it("shows capability statements instead of fabricated statistics", () => {
    for (const capability of LANDING_CAPABILITIES) {
      expect(`${capability.title} ${capability.description}`).not.toMatch(
        /\d|%/,
      );
    }

    expect(LANDING_FAQS.map((faq) => faq.question)).toEqual([
      "Apakah saya harus login untuk mencari barang?",
      "Bagaimana cara menghubungi pelapor?",
      "Mengapa lokasi detail tidak ditampilkan?",
      "Apakah semua laporan langsung muncul?",
      "Bagaimana data pribadi dilindungi?",
    ]);
  });

  it("opts only the finalized landing route into indexing", () => {
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(metadata.alternates).toEqual({ canonical: "/" });
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      locale: "id_ID",
      url: "/",
    });
  });
});
