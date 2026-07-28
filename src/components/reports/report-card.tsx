import Link from "next/link";

import { ReportMedia } from "@/components/reports/report-media";
import {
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
  const eventDate = report.event_date
    ? formatPublicEventDate(report.event_date, "short")
    : formatPublicEventDate(null);

  return (
    <article className={`public-report-card public-report-card-${report.type}`}>
      <div className="public-report-card-media">
        <ReportMedia report={report} />
        <div className="public-report-card-media-topline">
          <ReportTypeBadge type={report.type} />
        </div>
      </div>
      <div className="public-report-card-content">
        <p className="public-report-card-location">
          <Icon name="map-pin" />
          <span>{report.public_location_label}</span>
          <span aria-hidden="true">·</span>
          {report.event_date ? (
            <time dateTime={report.event_date}>{eventDate}</time>
          ) : (
            <span>{eventDate}</span>
          )}
        </p>
        <h3 className="public-report-card-title">
          <Link href={detailHref}>{report.title}</Link>
        </h3>
        <p className="public-report-card-description">
          {summarizePublicDescription(report.public_description)}
        </p>
        <div className="public-report-card-meta-row">
          <span className="report-card-category">
            <Icon name="tag" />
            {PUBLIC_CATEGORY_LABELS[report.public_category]}
          </span>
          <ReportStatusBadge status={report.status} type={report.type} />
        </div>
        <div className="public-report-card-footer">
          <Link className="report-card-link" href={detailHref}>
            Lihat detail
            <Icon name="arrow-right" />
          </Link>
          <span aria-hidden="true" className="report-card-save report-card-save-footer">
            <Icon name="bookmark" />
          </span>
        </div>
      </div>
    </article>
  );
}
