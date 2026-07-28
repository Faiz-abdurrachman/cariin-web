import type {
  PHOTO_TREATMENTS,
  PUBLIC_CATEGORIES,
  PUBLIC_DATE_PRESETS,
  PUBLIC_FILTER_STATUSES,
  PUBLIC_LOCATION_TYPES,
  PUBLIC_REPORT_STATUSES,
  PUBLIC_REPORT_TYPES,
  PUBLIC_SORT_OPTIONS,
} from "@/lib/constants/public-reports";

export type PublicReportType = (typeof PUBLIC_REPORT_TYPES)[number];
export type PublicReportStatus = (typeof PUBLIC_REPORT_STATUSES)[number];
export type PublicFilterStatus = (typeof PUBLIC_FILTER_STATUSES)[number];
export type PublicCategory = (typeof PUBLIC_CATEGORIES)[number];
export type PublicLocationType = (typeof PUBLIC_LOCATION_TYPES)[number];
export type PhotoTreatment = (typeof PHOTO_TREATMENTS)[number];
export type DatePreset = (typeof PUBLIC_DATE_PRESETS)[number];
export type SortOption = (typeof PUBLIC_SORT_OPTIONS)[number];

export interface PublicReportListItem {
  public_id: string;
  type: PublicReportType;
  status: PublicReportStatus;
  title: string;
  public_category: PublicCategory;
  public_location_label: string;
  public_location_type: PublicLocationType;
  event_date: string | null;
  public_description: string | null;
  public_photo_url: string | null;
  photo_treatment: PhotoTreatment;
  published_at: string;
  resolved_at: string | null;
}

export interface PublicReportDetail extends PublicReportListItem {
  related_reports?: PublicReportListItem[] | undefined;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface PublicReportFilters {
  q?: string;
  type?: PublicReportType;
  category?: PublicCategory;
  date?: DatePreset | DateRange;
  location_type?: PublicLocationType;
  status?: PublicFilterStatus;
  sort?: SortOption;
  page?: number;
  pageSize?: number;
}

export interface NormalizedPublicReportFilters {
  q: string | undefined;
  type: PublicReportType | undefined;
  category: PublicCategory | undefined;
  date: DatePreset | DateRange | undefined;
  location_type: PublicLocationType | undefined;
  status: PublicFilterStatus | undefined;
  sort: SortOption;
  page: number;
  pageSize: number;
}

export interface PublicReportListResult {
  items: PublicReportListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PublicStatsResponse {
  active_reports: number;
  resolved_reports: number;
  active_lost: number;
  active_found: number;
}
