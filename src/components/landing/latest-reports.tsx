"use client";

import { useId, useState, type KeyboardEvent } from "react";

import { ReportPreviewCard } from "@/components/landing/report-preview-card";
import { Button, Icon } from "@/components/ui";
import type {
  PublicReportListItem,
  PublicReportType,
} from "@/types/public-report";

interface LatestReportsProps {
  foundReports: readonly PublicReportListItem[];
  lostReports: readonly PublicReportListItem[];
}

const REPORT_TAB_LABELS: Record<PublicReportType, string> = {
  lost: "Hilang",
  found: "Ditemukan",
};

export function LatestReports({
  foundReports,
  lostReports,
}: LatestReportsProps) {
  const [activeType, setActiveType] = useState<PublicReportType>("lost");
  const baseId = useId();
  const reports = activeType === "lost" ? lostReports : foundReports;

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    type: PublicReportType,
  ) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }

    event.preventDefault();
    const nextType: PublicReportType = type === "lost" ? "found" : "lost";
    setActiveType(nextType);
    requestAnimationFrame(() => {
      document.getElementById(`${baseId}-${nextType}-tab`)?.focus();
    });
  }

  return (
    <div className="latest-reports">
      <div className="report-segmented" role="tablist" aria-label="Jenis laporan">
        {(["lost", "found"] as const).map((type) => (
          <button
            aria-controls={`${baseId}-${type}-panel`}
            aria-selected={activeType === type}
            className="report-segment"
            id={`${baseId}-${type}-tab`}
            key={type}
            onClick={() => setActiveType(type)}
            onKeyDown={(event) => handleTabKeyDown(event, type)}
            role="tab"
            tabIndex={activeType === type ? 0 : -1}
            type="button"
          >
            <span aria-hidden="true" className={`report-segment-dot ${type}`} />
            {REPORT_TAB_LABELS[type]}
          </button>
        ))}
      </div>

      <div
        aria-labelledby={`${baseId}-${activeType}-tab`}
        className={`report-tab-panel report-tab-panel-${activeType}`}
        id={`${baseId}-${activeType}-panel`}
        role="tabpanel"
        tabIndex={0}
      >
        {reports[0] ? (
          <ReportPreviewCard report={reports[0]} variant="featured" />
        ) : null}
        <div className="report-supporting-column">
          {reports.slice(1).map((report) => (
            <ReportPreviewCard
              key={report.public_id}
              report={report}
              variant="compact"
            />
          ))}
          <div className="report-discovery-note">
            <span className="report-discovery-icon">
              <Icon name={activeType === "lost" ? "search" : "shield"} />
            </span>
            <div>
              <strong>
                {activeType === "lost"
                  ? "Belum melihat barangmu?"
                  : "Menemukan sesuatu?"}
              </strong>
              <p>
                {activeType === "lost"
                  ? "Coba nama, warna, atau area kampus yang paling kamu ingat."
                  : "Cari laporan hilang yang cirinya mungkin cocok."}
              </p>
            </div>
          </div>
          <Button href={`/laporan?type=${activeType}`} variant="ghost">
            Lihat semua laporan {REPORT_TAB_LABELS[activeType].toLowerCase()}
          </Button>
        </div>
      </div>
    </div>
  );
}
