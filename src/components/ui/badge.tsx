import type { ReactNode } from "react";

import type {
  PublicCategory,
  PublicReportStatus,
  PublicReportType,
} from "@/types/public-report";

export type BadgeTone =
  | "brand"
  | "found"
  | "lost"
  | "neutral"
  | "preview"
  | "resolved";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

export const PUBLIC_CATEGORY_LABELS: Record<PublicCategory, string> = {
  elektronik: "Elektronik",
  tas: "Tas",
  dompet: "Dompet",
  dokumen: "Dokumen",
  kunci: "Kunci",
  pakaian: "Pakaian",
  lainnya: "Lainnya",
};

const REPORT_TYPE_LABELS: Record<PublicReportType, string> = {
  lost: "Barang Hilang",
  found: "Barang Ditemukan",
};

const REPORT_STATUS_LABELS: Record<
  PublicReportType,
  Record<PublicReportStatus, string>
> = {
  lost: {
    approved: "Masih Dicari",
    resolved: "Sudah Ditemukan",
  },
  found: {
    approved: "Belum Diklaim",
    resolved: "Sudah Dikembalikan",
  },
};

export function getPublicReportTypeLabel(type: PublicReportType): string {
  return REPORT_TYPE_LABELS[type];
}

export function getPublicReportStatusLabel(
  type: PublicReportType,
  status: PublicReportStatus,
): string {
  return REPORT_STATUS_LABELS[type][status];
}

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return (
    <span className={`badge badge-${tone}`}>
      <span aria-hidden="true" className="badge-marker" />
      {children}
    </span>
  );
}

export function ReportTypeBadge({ type }: { type: PublicReportType }) {
  return (
    <Badge tone={type === "lost" ? "lost" : "found"}>
      {getPublicReportTypeLabel(type)}
    </Badge>
  );
}

export function ReportStatusBadge({
  status,
  type,
}: {
  status: PublicReportStatus;
  type: PublicReportType;
}) {
  const tone: BadgeTone =
    status === "resolved" ? "resolved" : type === "lost" ? "lost" : "found";

  return <Badge tone={tone}>{getPublicReportStatusLabel(type, status)}</Badge>;
}
