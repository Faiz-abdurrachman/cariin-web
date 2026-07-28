import { describe, expect, it } from "vitest";

import { normalizePublicReportFilters } from "@/lib/public-data/filters";

describe("public report filter contract", () => {
  it("applies the frozen pagination and sort defaults", () => {
    expect(normalizePublicReportFilters({})).toMatchObject({
      page: 1,
      pageSize: 12,
      sort: "newest",
    });
  });

  it("does not allow relevance sorting without a search query", () => {
    expect(normalizePublicReportFilters({ sort: "relevance" }).sort).toBe(
      "newest",
    );
  });

  it("rejects email, NIM, and phone-shaped searches", () => {
    expect(() =>
      normalizePublicReportFilters({ q: "nama@kampus.ac.id" }),
    ).toThrow();
    expect(() => normalizePublicReportFilters({ q: "123456789" })).toThrow();
    expect(() =>
      normalizePublicReportFilters({ q: "0812 3456 7890" }),
    ).toThrow();
  });

  it("normalizes Unicode and whitespace without blocking item identifiers", () => {
    const allowedQueries = [
      "iPhone 13",
      "A52",
      "BCA card",
      "Kunci B12",
      "Laptop X441",
    ];

    for (const q of allowedQueries) {
      expect(normalizePublicReportFilters({ q }).q).toBe(q);
    }

    expect(normalizePublicReportFilters({ q: "  Kunci\t\n B12  " }).q).toBe(
      "Kunci B12",
    );
    expect(() =>
      normalizePublicReportFilters({ q: "１２３４５６７８９" }),
    ).toThrow();
    expect(() => normalizePublicReportFilters({ q: "(((" })).toThrow();
  });

  it("rejects invalid enums and a reversed custom date range", () => {
    expect(() =>
      normalizePublicReportFilters({ type: "missing" }),
    ).toThrow();
    expect(() =>
      normalizePublicReportFilters({
        date: { start: "2026-07-28", end: "2026-07-27" },
      }),
    ).toThrow();
  });

  it("caps page depth, page size, and custom date range", () => {
    expect(() => normalizePublicReportFilters({ page: 101 })).toThrow();
    expect(() => normalizePublicReportFilters({ pageSize: 25 })).toThrow();
    expect(() =>
      normalizePublicReportFilters({
        date: { start: "2025-01-01", end: "2026-07-28" },
      }),
    ).toThrow();

    expect(
      normalizePublicReportFilters({
        date: { start: "2025-01-01", end: "2025-12-31" },
      }).date,
    ).toEqual({ start: "2025-01-01", end: "2025-12-31" });
    expect(() =>
      normalizePublicReportFilters({
        date: { start: "2025-01-01", end: "2026-01-01" },
      }),
    ).toThrow();
  });
});
