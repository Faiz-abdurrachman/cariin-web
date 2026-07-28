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

    expect(markup).toContain("Barang hilang seharusnya punya jalan pulang.");
    expect(markup).toContain("Pratinjau laporan barang hilang");
    expect(markup).toContain("Pratinjau laporan barang ditemukan");
    expect(markup).toContain("Dari pencarian sampai barang kembali");
    expect(markup).toContain("Kemampuan yang sedang dipersiapkan");
    expect(markup).toContain("Cukup untuk mengenali barang");
    expect(markup).toContain("Sebelum mulai mencari");
    expect(markup).toContain("data demo, bukan laporan langsung");
    expect(markup).not.toContain("PUBLIC_PROJECTION_NOT_APPLIED");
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
