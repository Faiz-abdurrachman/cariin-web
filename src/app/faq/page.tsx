import type { Metadata } from "next";

import { SetupNotice } from "@/components/ui";

export const metadata: Metadata = {
  title: "Pertanyaan Umum",
  description: "Fondasi halaman pertanyaan umum Cari.In Web.",
};

export default function FaqPage() {
  return (
    <main id="konten-utama" className="foundation-page">
      <SetupNotice
        eyebrow="Pertanyaan umum"
        title="Informasi penggunaan web akan hadir di sprint UI."
        description="Web tetap dapat dijelajahi tanpa login. Pelaporan dan chat tidak dipindahkan ke browser dan tetap dilakukan melalui aplikasi Cari.In."
        secondaryHref="/"
        secondaryLabel="Kembali ke beranda"
      />
    </main>
  );
}
