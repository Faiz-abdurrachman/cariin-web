import type { Metadata } from "next";

import { SetupNotice } from "@/components/ui";

export const metadata: Metadata = {
  title: "Tentang",
  description:
    "Tentang Cari.In, platform lost and found kampus UNU Yogyakarta.",
};

export default function AboutPage() {
  return (
    <main id="konten-utama" className="foundation-page">
      <SetupNotice
        eyebrow="Tentang Cari.In"
        title="Satu ruang temu untuk barang yang ingin kembali."
        description="Cari.In menghubungkan pencarian publik yang aman di web dengan pelaporan, moderasi, dan percakapan privat melalui aplikasi mobile."
        secondaryHref="/"
        secondaryLabel="Kembali ke beranda"
      />
    </main>
  );
}
