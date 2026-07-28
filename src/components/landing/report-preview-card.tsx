import {
  Badge,
  Card,
  Icon,
  PUBLIC_CATEGORY_LABELS,
  ReportStatusBadge,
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

export function ReportPreviewCard({
  report,
}: {
  report: PublicReportListItem;
}) {
  return (
    <Card
      as="article"
      className="report-preview-card"
      description={report.public_description ?? "Deskripsi tidak tersedia."}
      eyebrow={
        <div className="report-badges">
          <ReportTypeBadge type={report.type} />
          <ReportStatusBadge status={report.status} type={report.type} />
        </div>
      }
      footer={
        <div className="report-preview-footer">
          <Badge tone="preview">Contoh tampilan</Badge>
          <span>Detail belum memakai data publik</span>
        </div>
      }
      media={
        <div className={`report-placeholder report-placeholder-${report.type}`}>
          <span className="report-placeholder-icon">
            <Icon name="image-off" />
          </span>
          <span>Pratinjau tanpa foto sensitif</span>
        </div>
      }
      title={report.title}
    >
      <dl className="report-meta">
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
