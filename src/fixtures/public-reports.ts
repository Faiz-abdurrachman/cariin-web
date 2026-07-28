import type { PublicReportListItem } from "@/types/public-report";

/**
 * Synthetic W4 preview only. These rows are not production data and must never
 * be used as a fallback by the public report service or report routes.
 */
export const DEMO_PUBLIC_REPORTS = [
  {
    public_id: "DemoLost0001",
    type: "lost",
    status: "approved",
    title: "Contoh · Dompet kanvas hitam",
    public_category: "dompet",
    public_location_label: "Perpustakaan Pusat",
    public_location_type: "perpustakaan",
    event_date: "2026-07-26",
    public_description:
      "Pratinjau kartu untuk barang berwarna hitam dengan penutup ritsleting.",
    public_photo_url: null,
    photo_treatment: "hidden",
    published_at: "2026-07-27T09:00:00+07:00",
    resolved_at: null,
  },
  {
    public_id: "DemoLost0002",
    type: "lost",
    status: "resolved",
    title: "Contoh · Gantungan kunci biru",
    public_category: "kunci",
    public_location_label: "Parkiran Utama",
    public_location_type: "parkiran",
    event_date: "2026-07-24",
    public_description:
      "Pratinjau status laporan yang sudah ditandai selesai melalui aplikasi.",
    public_photo_url: null,
    photo_treatment: "hidden",
    published_at: "2026-07-25T08:30:00+07:00",
    resolved_at: "2026-07-27T14:00:00+07:00",
  },
  {
    public_id: "DemoFound001",
    type: "found",
    status: "approved",
    title: "Contoh · Botol minum hijau",
    public_category: "lainnya",
    public_location_label: "Gedung Rektorat",
    public_location_type: "gedung",
    event_date: "2026-07-27",
    public_description:
      "Pratinjau laporan temuan dengan lokasi yang sengaja dibuat umum.",
    public_photo_url: null,
    photo_treatment: "hidden",
    published_at: "2026-07-27T15:00:00+07:00",
    resolved_at: null,
  },
  {
    public_id: "DemoFound002",
    type: "found",
    status: "resolved",
    title: "Contoh · Payung lipat abu-abu",
    public_category: "lainnya",
    public_location_label: "Masjid Kampus",
    public_location_type: "masjid",
    event_date: "2026-07-23",
    public_description:
      "Pratinjau laporan temuan yang sudah dikembalikan kepada pemiliknya.",
    public_photo_url: null,
    photo_treatment: "hidden",
    published_at: "2026-07-24T10:00:00+07:00",
    resolved_at: "2026-07-27T13:00:00+07:00",
  },
] as const satisfies readonly PublicReportListItem[];

export const DEMO_FIXTURE_NOTICE =
  "Contoh tampilan · data demo, bukan laporan langsung";
