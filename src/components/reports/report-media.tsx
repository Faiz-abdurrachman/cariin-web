import Image from "next/image";

import { Icon } from "@/components/ui";
import type { PublicReportListItem } from "@/types/public-report";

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
        <span className="public-report-media-icon">
          <Icon name="image-off" />
        </span>
        <span>Foto tidak ditampilkan</span>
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
