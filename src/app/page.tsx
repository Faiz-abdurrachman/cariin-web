import type { Metadata } from "next";
import Link from "next/link";

import { ReportPreviewCard } from "@/components/landing/report-preview-card";
import {
  Badge,
  Button,
  Container,
  Icon,
  SearchField,
  Section,
} from "@/components/ui";
import {
  HOW_CARIIN_WORKS,
  LANDING_CAPABILITIES,
  LANDING_FAQS,
  SAFETY_FEATURES,
} from "@/content/landing";
import { siteConfig } from "@/config/site";
import {
  DEMO_FIXTURE_NOTICE,
  DEMO_PUBLIC_REPORTS,
} from "@/fixtures/public-reports";

const lostReportFixtures = DEMO_PUBLIC_REPORTS.filter(
  (report) => report.type === "lost",
);
const foundReportFixtures = DEMO_PUBLIC_REPORTS.filter(
  (report) => report.type === "found",
);

export const metadata: Metadata = {
  title: { absolute: "Cari.In — Temukan Barang Hilang di Kampus" },
  description:
    "Cari.In membantu civitas dan masyarakat mencari laporan barang hilang dan temuan kampus yang sudah melalui moderasi admin.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "Cari.In",
    title: "Cari.In — Temukan Barang Hilang di Kampus",
    description:
      "Cari laporan barang hilang dan temuan kampus tanpa menampilkan data kontak pribadi.",
  },
  robots: { index: true, follow: true },
};

function LandingFeatureGrid({
  items,
  ordered = false,
}: {
  items: typeof LANDING_CAPABILITIES | typeof HOW_CARIIN_WORKS;
  ordered?: boolean;
}) {
  const Tag = ordered ? "ol" : "ul";

  return (
    <Tag className={ordered ? "steps-grid" : "capability-grid"}>
      {items.map((item, index) => (
        <li key={item.title}>
          <span className="feature-icon">
            <Icon name={item.icon} />
          </span>
          {ordered ? <span className="step-number">0{index + 1}</span> : null}
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </li>
      ))}
    </Tag>
  );
}

export default function Home() {
  return (
    <main id="konten-utama">
      <section className="hero" aria-labelledby="hero-title">
        <Container className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Lost &amp; found kampus · dimoderasi admin</p>
            <h1 id="hero-title">Barang hilang seharusnya punya jalan pulang.</h1>
            <p className="hero-description">
              Cari.In membantu civitas dan masyarakat menemukan kembali barang
              hilang di area kampus. Cari lewat web tanpa membuka identitas atau
              kontak pribadi pelapor.
            </p>
            <div className="hero-actions" aria-label="Aksi utama">
              <Button href="/laporan?type=lost">Cari Barang</Button>
              <Button href="/laporan?type=found" variant="secondary">
                Lihat Barang Ditemukan
              </Button>
              <Button
                external
                href={siteConfig.mobileAppScheme}
                icon={<Icon className="button-icon" name="smartphone" />}
                variant="ghost"
              >
                Buka Aplikasi Cari.In
              </Button>
            </div>
            <SearchField className="hero-search" id="landing-search" />
            <ul className="hero-trust-list" aria-label="Komitmen Cari.In">
              <li>
                <Icon name="check" /> Tanpa login untuk mencari
              </li>
              <li>
                <Icon name="shield" /> Data kontak tidak ditampilkan
              </li>
            </ul>
          </div>
          <div className="hero-board" aria-hidden="true">
            <div className="board-header">
              <span>Papan pencarian kampus</span>
              <span className="board-status">Moderasi aktif</span>
            </div>
            <div className="board-search-line">
              <Icon name="search" />
              <span>Cari berdasarkan ciri barang</span>
            </div>
            <div className="board-notes">
              <div className="board-note board-note-lost">
                <span className="board-note-label">Hilang</span>
                <Icon name="search" />
                <strong>Apa ciri yang kamu ingat?</strong>
                <span>Nama · kategori · tanggal</span>
              </div>
              <div className="board-note board-note-found">
                <span className="board-note-label">Ditemukan</span>
                <Icon name="map-pin" />
                <strong>Lokasi umum saja</strong>
                <span>Tanpa titik rinci atau kontak</span>
              </div>
            </div>
            <div className="board-safety-line">
              <Icon name="lock" />
              <span>Chat dilanjutkan secara privat di aplikasi</span>
            </div>
          </div>
        </Container>
      </section>

      <Section
        action={
          <Button href="/laporan?type=lost" variant="ghost">
            Buka halaman laporan hilang
          </Button>
        }
        description="Kartu berikut memakai fixture lokal yang aman untuk menunjukkan komponen, label, dan status—bukan data produksi."
        eyebrow={DEMO_FIXTURE_NOTICE}
        id="laporan-hilang-terbaru"
        title="Pratinjau laporan barang hilang"
      >
        <div className="preview-grid">
          {lostReportFixtures.map((report) => (
            <ReportPreviewCard key={report.public_id} report={report} />
          ))}
        </div>
      </Section>

      <Section
        action={
          <Button href="/laporan?type=found" variant="ghost">
            Buka halaman barang ditemukan
          </Button>
        }
        description="Contoh ini terpisah dari service production. Jika projection belum aktif, halaman laporan tetap menampilkan state unavailable yang jujur."
        eyebrow={DEMO_FIXTURE_NOTICE}
        id="laporan-ditemukan-terbaru"
        title="Pratinjau laporan barang ditemukan"
        tone="muted"
      >
        <div className="preview-grid">
          {foundReportFixtures.map((report) => (
            <ReportPreviewCard key={report.public_id} report={report} />
          ))}
        </div>
      </Section>

      <Section
        description="Web membantu menemukan informasi. Percakapan dan pengelolaan laporan tetap berada di aplikasi Cari.In."
        eyebrow="Alur sederhana"
        id="cara-kerja"
        title="Dari pencarian sampai barang kembali"
      >
        <LandingFeatureGrid items={HOW_CARIIN_WORKS} ordered />
      </Section>

      <Section
        description="Selama public projection belum aktif, Cari.In tidak menampilkan angka seolah-olah berasal dari data langsung."
        eyebrow="Statistik tanpa angka rekaan"
        id="statistik"
        title="Kemampuan yang sedang dipersiapkan"
        tone="contrast"
      >
        <LandingFeatureGrid items={LANDING_CAPABILITIES} />
      </Section>

      <Section
        description="Informasi yang membantu pencarian dipisahkan dari data yang dapat mengidentifikasi atau menghubungi seseorang."
        eyebrow="Aman sejak awal"
        id="keamanan-privasi"
        title="Cukup untuk mengenali barang, tidak untuk melacak orang"
        tone="brand"
      >
        <ul className="safety-grid">
          {SAFETY_FEATURES.map((feature) => (
            <li key={feature.title}>
              <span className="safety-feature-icon">
                <Icon name={feature.icon} />
              </span>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="privacy-callout">
          <Badge tone="brand">Prinsip utama</Badge>
          <p>
            Publikasikan informasi minimum yang diperlukan untuk mengenali barang.
            Jangan publikasikan informasi yang dapat mengidentifikasi, menghubungi,
            atau melacak seseorang.
          </p>
          <Link href="/privasi">
            Baca kebijakan privasi
            <Icon className="inline-link-icon" name="arrow-right" />
          </Link>
        </div>
      </Section>

      <Section
        action={
          <Button href="/faq" variant="secondary">
            Lihat semua FAQ
          </Button>
        }
        description="Jawaban singkat untuk menggunakan web publik tanpa salah memahami batas layanannya."
        eyebrow="Pertanyaan umum"
        id="faq-preview"
        title="Sebelum mulai mencari"
      >
        <div className="faq-list">
          {LANDING_FAQS.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>
    </main>
  );
}
