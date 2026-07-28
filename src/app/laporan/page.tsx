import type { Metadata } from "next";
import Link from "next/link";

import {
  ActiveReportFilters,
  PublicReportCard,
  ReportFilterPanel,
  ReportPagination,
  ReportSearchToolbar,
} from "@/components/reports";
import { Button, Container, EmptyState, Icon } from "@/components/ui";
import { normalizePublicReportFilters } from "@/lib/public-data/filters";
import {
  buildPublicReportListHref,
  parsePublicReportSearchParams,
  type PublicReportSearchParams,
} from "@/lib/public-data/query-params";
import {
  getPublicReports,
  PublicProjectionUnavailableError,
} from "@/services/public-reports.service";
import type {
  NormalizedPublicReportFilters,
  PublicReportListResult,
} from "@/types/public-report";

export const metadata: Metadata = {
  title: "Jelajahi Laporan",
  description:
    "Cari laporan barang hilang dan temuan kampus yang sudah melalui moderasi admin.",
  alternates: { canonical: "/laporan" },
  robots: { index: false, follow: true },
};

interface ReportsPageProps {
  searchParams: Promise<PublicReportSearchParams>;
}

function getEmptyStateCopy(filters: NormalizedPublicReportFilters) {
  if (filters.q) {
    return {
      title: `Tidak ada laporan untuk “${filters.q}”`,
      description:
        "Coba kata kunci lain yang menjelaskan nama, warna, merek, atau ciri barang.",
    };
  }

  if (
    filters.type ||
    filters.category ||
    filters.date ||
    filters.location_type ||
    filters.status
  ) {
    return {
      title: "Tidak ada laporan dengan filter ini",
      description:
        "Kurangi satu atau beberapa filter untuk memperluas hasil pencarian.",
    };
  }

  return {
    title: "Belum ada laporan publik",
    description:
      "Belum ada laporan yang sudah dimoderasi dan dapat ditampilkan di web.",
  };
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const rawSearchParams = await searchParams;
  let filters = normalizePublicReportFilters({});
  let filterError: string | null = null;

  try {
    filters = parsePublicReportSearchParams(rawSearchParams);
  } catch {
    filterError =
      "Filter tidak dapat dipakai. Periksa kata kunci, tanggal, atau pilihan filter lalu coba lagi.";
  }

  let result: PublicReportListResult | null = null;
  let serviceUnavailable = false;

  try {
    result = await getPublicReports(filters);
  } catch (error) {
    if (error instanceof PublicProjectionUnavailableError) {
      serviceUnavailable = true;
    } else {
      throw error;
    }
  }

  return (
    <main id="konten-utama" className="reports-page">
      <Container>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Jelajahi laporan</span>
        </nav>

        <header className="reports-page-header">
          <div>
            <p className="eyebrow">Katalog publik · read-only</p>
            <h1>Jelajahi laporan</h1>
            <p>
              Temukan barang berdasarkan ciri umum. Semua hasil berasal dari
              projection publik yang sudah dimoderasi.
            </p>
          </div>
          <div className="reports-result-count" aria-live="polite">
            <strong>{result ? result.total.toLocaleString("id-ID") : "—"}</strong>
            <span>laporan</span>
          </div>
        </header>

        <ReportSearchToolbar filters={filters} />

        {filterError ? (
          <div className="reports-inline-alert" role="alert">
            <Icon name="shield" />
            <p>{filterError}</p>
            <Link href="/laporan">Reset filter</Link>
          </div>
        ) : null}

        <ActiveReportFilters filters={filters} />

        <div className="reports-layout">
          <aside aria-label="Filter laporan" id="report-filters">
            <ReportFilterPanel filters={filters} />
          </aside>

          <section className="reports-results" aria-labelledby="results-title">
            <div className="reports-results-heading">
              <div>
                <p className="eyebrow">Hasil pencarian</p>
                <h2 id="results-title">
                  {filters.q ? `Hasil untuk “${filters.q}”` : "Laporan terbaru"}
                </h2>
              </div>
              {result && result.totalPages > 0 ? (
                <span>
                  Halaman {result.page} dari {result.totalPages}
                </span>
              ) : null}
            </div>

            {serviceUnavailable ? (
              <EmptyState
                action={
                  <Button
                    href={buildPublicReportListHref(filters)}
                    variant="secondary"
                  >
                    Coba lagi
                  </Button>
                }
                description="Koneksi ke katalog publik belum tersedia. Tidak ada data private atau fixture demo yang digunakan sebagai pengganti."
                icon="shield"
                title="Gagal memuat laporan"
              />
            ) : result && result.items.length > 0 ? (
              <>
                <div className="public-report-grid">
                  {result.items.map((report) => (
                    <PublicReportCard key={report.public_id} report={report} />
                  ))}
                </div>
                <ReportPagination
                  filters={filters}
                  totalPages={result.totalPages}
                />
              </>
            ) : result ? (
              <EmptyState
                action={
                  filters.q ||
                  filters.type ||
                  filters.category ||
                  filters.date ||
                  filters.location_type ||
                  filters.status ? (
                    <Button href="/laporan" variant="secondary">
                      Reset pencarian dan filter
                    </Button>
                  ) : undefined
                }
                description={getEmptyStateCopy(filters).description}
                title={getEmptyStateCopy(filters).title}
              />
            ) : null}
          </section>
        </div>
      </Container>
    </main>
  );
}
