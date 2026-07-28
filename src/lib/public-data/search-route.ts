import { PUBLIC_REPORT_LIMITS } from "@/lib/constants/public-reports";
import { normalizePublicReportFilters } from "@/lib/public-data/filters";
import {
  containsPotentialPersonalData,
  normalizePublicSearchQuery,
} from "@/lib/public-data/search-safety";

export type PublicSearchRouteResult =
  | { href: string; ok: true }
  | { message: string; ok: false };

export function buildPublicSearchHref(value: string): PublicSearchRouteResult {
  const normalizedQuery = normalizePublicSearchQuery(value);

  if (!normalizedQuery) {
    return { href: "/laporan", ok: true };
  }

  if (containsPotentialPersonalData(normalizedQuery)) {
    return {
      message: "Gunakan nama atau ciri barang, bukan data pribadi.",
      ok: false,
    };
  }

  if (normalizedQuery.length < PUBLIC_REPORT_LIMITS.minSearchLength) {
    return {
      message: `Masukkan minimal ${PUBLIC_REPORT_LIMITS.minSearchLength} karakter.`,
      ok: false,
    };
  }

  if (normalizedQuery.length > PUBLIC_REPORT_LIMITS.maxSearchLength) {
    return {
      message: `Gunakan maksimal ${PUBLIC_REPORT_LIMITS.maxSearchLength} karakter.`,
      ok: false,
    };
  }

  try {
    const filters = normalizePublicReportFilters({ q: normalizedQuery });

    if (!filters.q) {
      return { href: "/laporan", ok: true };
    }

    const query = new URLSearchParams({ q: filters.q });
    return { href: `/laporan?${query.toString()}`, ok: true };
  } catch {
    return {
      message: "Gunakan kata kunci yang aman seperti nama atau ciri barang.",
      ok: false,
    };
  }
}
