import type { IconName } from "@/components/ui/icon";

export interface LandingFeature {
  description: string;
  icon: IconName;
  title: string;
}

export interface LandingFaq {
  answer: string;
  question: string;
}

export const HOW_CARIIN_WORKS: readonly LandingFeature[] = [
  {
    icon: "search",
    title: "Cari",
    description:
      "Mulai dari nama barang, ciri, atau lokasi terakhir kamu melihatnya.",
  },
  {
    icon: "eye",
    title: "Buka detail",
    description:
      "Cocokkan kategori, tanggal, dan lokasi umum tanpa membuka identitas pelapor.",
  },
  {
    icon: "smartphone",
    title: "Hubungi lewat aplikasi",
    description:
      "Saat ada petunjuk yang cocok, lanjutkan percakapan secara privat di Cari.In.",
  },
  {
    icon: "check",
    title: "Barang kembali",
    description:
      "Laporan ditandai selesai setelah barang kembali ke tangan yang tepat.",
  },
];

export const LANDING_CAPABILITIES: readonly LandingFeature[] = [
  {
    icon: "file-check",
    title: "Terverifikasi admin",
    description:
      "Laporan ditinjau sebelum muncul di pencarian publik.",
  },
  {
    icon: "search",
    title: "Pencarian terarah",
    description:
      "Nama, ciri, kategori, tanggal, dan area kampus membantu mempersempit hasil.",
  },
  {
    icon: "lock",
    title: "Komunikasi aman",
    description:
      "Kontak pribadi tetap tertutup; tindak lanjut berlangsung di aplikasi.",
  },
];

export const SAFETY_FEATURES: readonly LandingFeature[] = [
  {
    icon: "shield",
    title: "Data pribadi tidak ditampilkan",
    description: "Nama, kontak, dan identitas pelapor bukan bagian dari web publik.",
  },
  {
    icon: "map-pin",
    title: "Lokasi hanya area umum",
    description: "Area kampus membantu pencarian tanpa membagikan titik yang rinci.",
  },
  {
    icon: "image-off",
    title: "Foto sensitif dapat disamarkan",
    description: "Foto yang berisiko tidak ditampilkan apa adanya di permukaan publik.",
  },
  {
    icon: "smartphone",
    title: "Chat tetap melalui aplikasi",
    description: "Percakapan tidak dibuka atau dipindahkan ke browser pada MVP.",
  },
];

export const LANDING_FAQS: readonly LandingFaq[] = [
  {
    question: "Apakah saya harus login untuk mencari barang?",
    answer:
      "Tidak. Kamu bisa mencari laporan publik langsung dari web. Membuat dan mengelola laporan tetap dilakukan di aplikasi Cari.In.",
  },
  {
    question: "Bagaimana cara menghubungi pelapor?",
    answer:
      "Buka laporan yang cocok lewat aplikasi Cari.In. Kontak pelapor tidak pernah ditampilkan di web.",
  },
  {
    question: "Mengapa lokasi detail tidak ditampilkan?",
    answer:
      "Lokasi diringkas menjadi area kampus agar tetap membantu tanpa mengungkap titik rinci atau pergerakan seseorang.",
  },
  {
    question: "Apakah semua laporan langsung muncul?",
    answer:
      "Tidak. Laporan baru tampil setelah melalui moderasi admin dan memenuhi aturan informasi publik.",
  },
  {
    question: "Bagaimana data pribadi dilindungi?",
    answer:
      "Identitas, kontak, lokasi rinci, catatan privat, dan foto sumber tidak menjadi bagian dari data publik.",
  },
];
