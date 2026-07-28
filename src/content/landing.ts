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
    title: "Cari laporan",
    description:
      "Gunakan nama, kategori, tanggal, atau lokasi umum untuk mempersempit pencarian.",
  },
  {
    icon: "eye",
    title: "Buka detail barang",
    description:
      "Baca informasi publik yang sudah melalui moderasi tanpa melihat identitas pelapor.",
  },
  {
    icon: "smartphone",
    title: "Lanjutkan di aplikasi",
    description:
      "Gunakan aplikasi Cari.In untuk berkomunikasi secara privat. Chat tidak tersedia di web.",
  },
  {
    icon: "check",
    title: "Tandai setelah kembali",
    description:
      "Pelapor menandai laporan selesai melalui aplikasi setelah barang ditemukan atau dikembalikan.",
  },
];

export const LANDING_CAPABILITIES: readonly LandingFeature[] = [
  {
    icon: "file-check",
    title: "Laporan terverifikasi admin",
    description:
      "Konten publik ditinjau sebelum dapat masuk ke katalog pencarian.",
  },
  {
    icon: "search",
    title: "Pencarian berdasarkan kategori",
    description:
      "Struktur pencarian disiapkan untuk ciri barang dan lokasi umum kampus.",
  },
  {
    icon: "lock",
    title: "Komunikasi melalui aplikasi",
    description:
      "Kontak pribadi tidak dibuka; tindak lanjut tetap berada di kanal Cari.In.",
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
    title: "Lokasi dibuat umum",
    description: "Web hanya menampilkan area kampus, bukan titik atau ruang yang rinci.",
  },
  {
    icon: "image-off",
    title: "Foto sensitif dapat disembunyikan",
    description: "Foto yang tidak aman tidak dikirim ke permukaan publik.",
  },
  {
    icon: "smartphone",
    title: "Chat tetap melalui aplikasi",
    description: "Percakapan tidak dibuka atau dipindahkan ke browser pada MVP.",
  },
  {
    icon: "file-check",
    title: "Laporan melalui moderasi admin",
    description: "Status publik tidak menggantikan pemeriksaan dan aturan keamanan.",
  },
];

export const LANDING_FAQS: readonly LandingFaq[] = [
  {
    question: "Apakah saya harus login untuk mencari barang?",
    answer:
      "Tidak. Pencarian laporan publik dapat digunakan tanpa login. Membuat laporan dan mengelola akun tetap melalui aplikasi Cari.In.",
  },
  {
    question: "Bagaimana cara menghubungi pelapor?",
    answer:
      "Buka laporan melalui aplikasi Cari.In untuk memulai percakapan yang privat. Kontak pelapor tidak ditampilkan di web.",
  },
  {
    question: "Mengapa lokasi detail tidak ditampilkan?",
    answer:
      "Lokasi diringkas menjadi area umum kampus untuk membantu pencarian tanpa mengungkap titik rinci atau pergerakan seseorang.",
  },
  {
    question: "Apakah semua laporan langsung muncul?",
    answer:
      "Tidak. Hanya laporan yang sudah melalui moderasi admin dan memenuhi aturan publik yang dapat ditampilkan.",
  },
  {
    question: "Bagaimana data pribadi dilindungi?",
    answer:
      "Identitas, kontak, lokasi rinci, catatan privat, serta foto sumber tidak menjadi bagian dari kontrak data publik.",
  },
];
