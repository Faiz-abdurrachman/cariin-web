import { getMobileAppScheme, getSiteUrl } from "@/config/public-env";

export const siteConfig = {
  name: "Cari.In",
  title: "Cari.In — Temukan Barang Hilang di Kampus",
  description:
    "Platform lost & found kampus UNU Yogyakarta. Telusuri laporan yang sudah melalui review admin tanpa menampilkan data kontak pribadi.",
  siteUrl: getSiteUrl(),
  mobileAppScheme: getMobileAppScheme(),
} as const;
