import type {
  PublicReportListItem,
  PublicStatsResponse,
} from "@/types/public-report";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: Record<never, never>;
    Views: {
      public_reports: {
        Row: PublicReportListItem;
        Relationships: [];
      };
    };
    Functions: {
      get_public_stats: {
        Args: Record<never, never>;
        Returns: PublicStatsResponse;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
}
