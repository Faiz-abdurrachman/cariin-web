import type { Metadata } from "next";

import { SetupNotice } from "@/components/ui";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Fondasi kebijakan publik tentang data yang ditampilkan dan dilindungi oleh Cari.In.",
};

export default function PrivacyPage() {
  return (
    <main id="konten-utama" className="foundation-page">
      <SetupNotice
        eyebrow="Privasi by default"
        title="Data pribadi tidak menjadi bagian dari pencarian publik."
        description="Web hanya akan menerima field allowlist yang sudah dimoderasi. Identitas, kontak, lokasi rinci, raw description, sumber foto, dan seluruh data chat tetap berada di luar public surface."
        secondaryHref="/"
        secondaryLabel="Kembali ke beranda"
      />
    </main>
  );
}
