import Image from "next/image";

import { Icon } from "@/components/ui";
import type { IconName } from "@/components/ui";
import type { PublicReportListItem } from "@/types/public-report";

function getReportVisualIcon(report: PublicReportListItem): IconName {
  switch (report.public_category) {
    case "dompet":
      return "wallet";
    case "kunci":
      return "key";
    case "dokumen":
      return "file-check";
    case "pakaian":
      return "umbrella";
    case "tas":
      return "bottle";
    default:
      return "tag";
  }
}

export function ReportMedia({
  priority = false,
  report,
}: {
  priority?: boolean;
  report: PublicReportListItem;
}) {
  if (!report.public_photo_url || report.photo_treatment === "hidden") {
    return (
      <div
        className={`public-report-media public-report-media-placeholder public-report-media-${report.type}`}
      >
        <span aria-hidden="true" className="public-report-media-orbit" />
        <span aria-hidden="true" className="public-report-media-object">
          <Icon name={getReportVisualIcon(report)} />
        </span>
        <span className="public-report-media-copy">
          <strong>Foto tidak ditampilkan</strong>
          <small>Informasi publik saja</small>
        </span>
      </div>
    );
  }

  return (
    <div
      className={`public-report-media public-report-media-photo ${
        report.photo_treatment === "blurred"
          ? "public-report-media-blurred"
          : ""
      }`}
    >
      <Image
        alt={`Foto publik ${report.title}`}
        fill
        priority={priority}
        sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
        src={report.public_photo_url}
      />
      {report.photo_treatment === "blurred" ? (
        <span className="public-report-media-label">Foto disamarkan</span>
      ) : null}
    </div>
  );
}
