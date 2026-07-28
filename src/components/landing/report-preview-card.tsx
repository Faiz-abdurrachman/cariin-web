import {
  Card,
  getPublicReportStatusLabel,
  Icon,
  type IconName,
  PUBLIC_CATEGORY_LABELS,
  ReportTypeBadge,
} from "@/components/ui";
import type { PublicReportListItem } from "@/types/public-report";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

function formatEventDate(value: string | null): string {
  if (!value) {
    return "Tanggal tidak tersedia";
  }

  return dateFormatter.format(new Date(`${value}T00:00:00+07:00`));
}

function getPreviewIcon(report: PublicReportListItem): IconName {
  if (report.public_category === "dompet") {
    return "wallet";
  }

  if (report.public_category === "kunci") {
    return "key";
  }

  const title = report.title.toLocaleLowerCase("id-ID");

  if (title.includes("botol")) {
    return "bottle";
  }

  if (title.includes("payung")) {
    return "umbrella";
  }

  return "image-off";
}

export function ReportPreviewCard({
  report,
  variant = "compact",
}: {
  report: PublicReportListItem;
  variant?: "compact" | "featured";
}) {
  return (
    <Card
      as="article"
      className={`report-preview-card report-preview-card-${variant} report-preview-card-${report.type}`}
      description={report.public_description ?? "Deskripsi tidak tersedia."}
      eyebrow={
        <div className="report-badges">
          <ReportTypeBadge type={report.type} />
          <span className="report-preview-status">
            {getPublicReportStatusLabel(report.type, report.status)}
          </span>
        </div>
      }
      footer={
        <div className="report-preview-footer">
          <span>Contoh aman · bukan data langsung</span>
        </div>
      }
      media={
        <div className={`report-placeholder report-placeholder-${report.type}`}>
          <span aria-hidden="true" className="report-object-orbit" />
          <span className="report-placeholder-icon">
            <Icon name={getPreviewIcon(report)} />
          </span>
          <span>Visual kategori · foto privat tidak digunakan</span>
        </div>
      }
      title={report.title}
    >
      <dl className="report-meta">
        <div>
          <dt>
            <Icon name="tag" /> Kategori
          </dt>
          <dd>{PUBLIC_CATEGORY_LABELS[report.public_category]}</dd>
        </div>
        <div>
          <dt>
            <Icon name="map-pin" /> Lokasi
          </dt>
          <dd>{report.public_location_label}</dd>
        </div>
        <div>
          <dt>
            <Icon name="calendar" /> Tanggal
          </dt>
          <dd>
            {report.event_date ? (
              <time dateTime={report.event_date}>
                {formatEventDate(report.event_date)}
              </time>
            ) : (
              formatEventDate(null)
            )}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
