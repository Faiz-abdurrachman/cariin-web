import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { PublicReportCard, ReportMedia } from "@/components/reports";
import {
  Button,
  Container,
  EmptyState,
  Icon,
  PUBLIC_CATEGORY_LABELS,
  ReportStatusBadge,
  ReportTypeBadge,
} from "@/components/ui";
import { siteConfig } from "@/config/site";
import { PUBLIC_ID_PATTERN } from "@/lib/constants/public-reports";
import { formatPublicEventDate } from "@/lib/public-data/format";
import {
  getPublicReportDetail,
  PublicProjectionUnavailableError,
} from "@/services/public-reports.service";
import type { PublicReportDetail } from "@/types/public-report";

interface ReportDetailPageProps {
  params: Promise<{ publicId: string }>;
}

const getCachedPublicReportDetail = cache(getPublicReportDetail);

function buildMetadataDescription(report: PublicReportDetail): string {
  const status = report.status === "approved" ? "Aktif" : "Selesai";
  return `${report.title} — ${PUBLIC_CATEGORY_LABELS[report.public_category]} • ${report.public_location_label} • ${status}. Ditemukan melalui Cari.In.`;
}

export async function generateMetadata({
  params,
}: ReportDetailPageProps): Promise<Metadata> {
  const { publicId } = await params;

  if (!PUBLIC_ID_PATTERN.test(publicId)) {
    notFound();
  }

  try {
    const report = await getCachedPublicReportDetail(publicId);

    if (!report) {
      notFound();
    }

    const description = buildMetadataDescription(report);

    return {
      title: report.title,
      description,
      alternates: { canonical: `/laporan/${report.public_id}` },
      openGraph: {
        type: "article",
        title: report.title,
        description,
        url: `/laporan/${report.public_id}`,
        ...(report.photo_treatment === "approved" && report.public_photo_url
          ? { images: [{ alt: report.title, url: report.public_photo_url }] }
          : {}),
      },
      robots: { index: true, follow: true },
    };
  } catch {
    return {
      title: "Detail laporan",
      description: "Detail laporan publik Cari.In.",
      robots: { index: false, follow: true },
    };
  }
}

export default async function ReportDetailPage({
  params,
}: ReportDetailPageProps) {
  const { publicId } = await params;

  if (!PUBLIC_ID_PATTERN.test(publicId)) {
    notFound();
  }

  let report: PublicReportDetail | null = null;

  try {
    report = await getCachedPublicReportDetail(publicId);
  } catch (error) {
    if (error instanceof PublicProjectionUnavailableError) {
      return (
        <main id="konten-utama" className="report-detail-page">
          <Container size="narrow">
            <EmptyState
              action={
                <Button href="/laporan" variant="secondary">
                  Kembali ke laporan
                </Button>
              }
              description="Katalog publik belum dapat dihubungi. Tidak ada data private yang ditampilkan sebagai fallback."
              icon="shield"
              title="Detail laporan belum dapat dimuat"
            />
          </Container>
        </main>
      );
    }

    throw error;
  }

  if (!report) {
    notFound();
  }

  const deepLink = `${siteConfig.mobileAppScheme}report/${report.public_id}`;

  return (
    <main id="konten-utama" className="report-detail-page">
      <Container>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link href="/laporan">Laporan</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Detail</span>
        </nav>

        <article className="report-detail-shell">
          <div className="report-detail-media">
            <ReportMedia priority report={report} />
          </div>
          <div className="report-detail-content">
            <div className="report-badges">
              <ReportTypeBadge type={report.type} />
              <ReportStatusBadge status={report.status} type={report.type} />
            </div>
            <h1>{report.title}</h1>
            <dl className="report-detail-meta">
              <div>
                <dt>Kategori</dt>
                <dd>{PUBLIC_CATEGORY_LABELS[report.public_category]}</dd>
              </div>
              <div>
                <dt>Lokasi umum</dt>
                <dd>{report.public_location_label}</dd>
              </div>
              <div>
                <dt>Tanggal kejadian</dt>
                <dd>
                  {report.event_date ? (
                    <time dateTime={report.event_date}>
                      {formatPublicEventDate(report.event_date)}
                    </time>
                  ) : (
                    formatPublicEventDate(null)
                  )}
                </dd>
              </div>
            </dl>
            <section className="report-detail-description">
              <h2>Deskripsi publik</h2>
              <p>
                {report.public_description ??
                  "Deskripsi publik tidak tersedia untuk laporan ini."}
              </p>
            </section>
            <aside className="report-privacy-reminder">
              <Icon name="lock" />
              <div>
                <h2>Privasi Anda terlindungi</h2>
                <p>
                  Data kontak pelapor tidak ditampilkan di web. Percakapan
                  dilanjutkan secara privat melalui aplikasi Cari.In.
                </p>
              </div>
            </aside>
            <div className="report-detail-cta">
              {report.status === "approved" ? (
                <Button
                  external
                  href={deepLink}
                  icon={<Icon className="button-icon" name="smartphone" />}
                >
                  Buka Cari.In untuk chat
                </Button>
              ) : (
                <Button disabled>Laporan ini sudah selesai</Button>
              )}
              <p>
                Jika aplikasi tidak terbuka, buka Cari.In lalu cari kode laporan
                <strong> {report.public_id}</strong>.
              </p>
            </div>
          </div>
        </article>

        {report.related_reports && report.related_reports.length >= 2 ? (
          <section className="related-reports" aria-labelledby="related-title">
            <div className="related-reports-heading">
              <div>
                <p className="eyebrow">Kategori serupa</p>
                <h2 id="related-title">Laporan terkait</h2>
              </div>
              <Button
                href={`/laporan?category=${report.public_category}`}
                variant="ghost"
              >
                Lihat kategori
              </Button>
            </div>
            <div className="public-report-grid">
              {report.related_reports.map((relatedReport) => (
                <PublicReportCard
                  key={relatedReport.public_id}
                  report={relatedReport}
                />
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </main>
  );
}
