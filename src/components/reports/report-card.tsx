import Link from "next/link";

import { ReportMedia } from "@/components/reports/report-media";
import {
  Card,
  Icon,
  PUBLIC_CATEGORY_LABELS,
  ReportStatusBadge,
  ReportTypeBadge,
} from "@/components/ui";
import {
  formatPublicEventDate,
  summarizePublicDescription,
} from "@/lib/public-data/format";
import type { PublicReportListItem } from "@/types/public-report";

export function PublicReportCard({
  report,
}: {
  report: PublicReportListItem;
}) {
  const detailHref = `/laporan/${encodeURIComponent(report.public_id)}`;

  return (
    <Card
      as="article"
      className="public-report-card"
      description={summarizePublicDescription(report.public_description)}
      eyebrow={
        <div className="report-badges">
          <ReportTypeBadge type={report.type} />
          <ReportStatusBadge status={report.status} type={report.type} />
        </div>
      }
      footer={
        <Link className="report-card-link" href={detailHref}>
          Lihat detail
          <Icon name="arrow-right" />
        </Link>
      }
      media={<ReportMedia report={report} />}
      title={report.title}
      titleHref={detailHref}
    >
      <dl className="public-report-card-meta">
        <div>
          <dt>Kategori</dt>
          <dd>{PUBLIC_CATEGORY_LABELS[report.public_category]}</dd>
        </div>
        <div>
          <dt>Lokasi umum</dt>
          <dd>{report.public_location_label}</dd>
        </div>
        <div>
          <dt>Tanggal</dt>
          <dd>
            {report.event_date ? (
              <time dateTime={report.event_date}>
                {formatPublicEventDate(report.event_date, "short")}
              </time>
            ) : (
              formatPublicEventDate(null)
            )}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
