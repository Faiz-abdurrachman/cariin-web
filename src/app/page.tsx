import type { Metadata } from "next";
import Link from "next/link";

import { FaqAccordion } from "@/components/landing/faq-accordion";
import { LatestReports } from "@/components/landing/latest-reports";
import { Button, Container, Icon, SearchField } from "@/components/ui";
import { siteConfig } from "@/config/site";
import {
  HOW_CARIIN_WORKS,
  LANDING_CAPABILITIES,
  LANDING_FAQS,
  SAFETY_FEATURES,
} from "@/content/landing";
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
    "Cari laporan, temukan petunjuk, dan hubungkan kembali barang dengan pemiliknya melalui Cari.In.",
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

function HeroProductVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="hero-visual-halo" />
      <div className="hero-device">
        <div className="device-island" />
        <div className="device-topbar">
          <span className="device-brand-mark">C</span>
          <strong>Cari.In</strong>
          <span className="device-safe-state">
            <Icon name="shield" /> Aman
          </span>
        </div>
        <div className="device-greeting">
          <span>Selamat pagi</span>
          <strong>Apa yang sedang kamu cari?</strong>
        </div>
        <div className="device-search">
          <Icon name="search" />
          <span>Dompet hitam</span>
        </div>
        <div className="device-filter-row">
          <span>Hilang</span>
          <span>Hari ini</span>
          <span>Area kampus</span>
        </div>
        <div className="device-result">
          <div className="device-result-visual">
            <Icon name="wallet" />
          </div>
          <div>
            <span className="device-result-type">Kemungkinan cocok</span>
            <strong>Dompet kanvas hitam</strong>
            <small>
              <Icon name="map-pin" /> Perpustakaan Pusat
            </small>
          </div>
        </div>
        <div className="device-privacy-line">
          <Icon name="lock" />
          <span>Kontak tetap privat</span>
        </div>
      </div>

      <div className="floating-report floating-report-lost">
        <span className="floating-report-icon">
          <Icon name="key" />
        </span>
        <div>
          <span>Hilang · 08.10</span>
          <strong>Gantungan kunci biru</strong>
          <small>Parkiran Utama</small>
        </div>
      </div>

      <div className="floating-report floating-report-found">
        <span className="floating-report-icon">
          <Icon name="bottle" />
        </span>
        <div>
          <span>Ditemukan · hari ini</span>
          <strong>Botol minum hijau</strong>
          <small>Gedung Rektorat</small>
        </div>
      </div>

      <div className="floating-location-chip">
        <Icon name="map-pin" />
        <span>UNU Yogyakarta</span>
      </div>
      <div className="floating-match-chip">
        <Icon name="check" />
        <span>Petunjuk cocok</span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main id="konten-utama" className="landing-page">
      <section className="hero" aria-labelledby="hero-title">
        <Container className="hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker">
              <span /> Lost &amp; found kampus yang lebih aman
            </p>
            <h1 id="hero-title">
              Barang hilang tidak harus berakhir hilang.
            </h1>
            <p className="hero-description">
              Cari laporan, temukan petunjuk, dan hubungkan kembali barang dengan
              pemiliknya melalui Cari.In.
            </p>

            <SearchField
              className="hero-search"
              description="Cari berdasarkan ciri barang atau area umum. Jangan masukkan data pribadi."
              id="landing-search"
            />
            <nav className="hero-quick-filters" aria-label="Filter pencarian cepat">
              <span>Coba:</span>
              <Link href="/laporan?type=lost">Hilang</Link>
              <Link href="/laporan?type=found">Ditemukan</Link>
              <Link href="/laporan?date=today">Hari ini</Link>
            </nav>

            <div className="hero-actions" aria-label="Aksi utama">
              <Button
                external
                href={siteConfig.mobileAppScheme}
                icon={<Icon className="button-icon" name="smartphone" />}
              >
                Buka Aplikasi
              </Button>
              <Button href="/laporan" variant="secondary">
                Jelajahi Laporan
              </Button>
            </div>
            <ul className="hero-trust-list" aria-label="Komitmen Cari.In">
              <li>
                <Icon name="check" /> Tanpa login untuk mencari
              </li>
              <li>
                <Icon name="shield" /> Kontak tidak ditampilkan
              </li>
            </ul>
          </div>
          <HeroProductVisual />
        </Container>
      </section>

      <section
        aria-labelledby="latest-reports-title"
        className="section reports-story"
        id="laporan-terbaru"
      >
        <Container>
          <div className="reports-story-heading">
            <div>
              <p className="section-kicker">{DEMO_FIXTURE_NOTICE}</p>
              <h2 id="latest-reports-title">Laporan terbaru, dalam satu pandangan.</h2>
            </div>
            <p>
              Mulai dari hal yang paling kamu ingat. Cari.In merangkum ciri,
              waktu, dan area umum tanpa membuka identitas pelapor.
            </p>
          </div>
          <LatestReports
            foundReports={foundReportFixtures}
            lostReports={lostReportFixtures}
          />
        </Container>
      </section>

      <section
        aria-labelledby="how-it-works-title"
        className="section process-section"
        id="cara-kerja"
      >
        <Container>
          <div className="process-heading">
            <div>
              <p className="section-kicker">Empat langkah, tanpa berputar-putar</p>
              <h2 id="how-it-works-title">
                Dari petunjuk kecil sampai barang kembali.
              </h2>
            </div>
            <p>
              Web membantu kamu menemukan kecocokan. Pelaporan dan percakapan
              tetap berlangsung secara privat di aplikasi.
            </p>
          </div>
          <ol className="process-timeline">
            {HOW_CARIIN_WORKS.map((item, index) => (
              <li key={item.title}>
                <div className="process-number">0{index + 1}</div>
                <span className="process-icon">
                  <Icon name={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section
        aria-labelledby="capabilities-title"
        className="capability-scene"
        id="keamanan"
      >
        <div className="capability-light" />
        <Container className="capability-layout">
          <div className="capability-copy">
            <p className="section-kicker">Lebih tenang saat mencari</p>
            <h2 id="capabilities-title">
              Informasi yang berguna. Batas yang tetap jelas.
            </h2>
            <p>
              Cari.In dirancang untuk membantu pencarian tanpa mengubah web
              publik menjadi ruang yang terlalu terbuka.
            </p>
          </div>
          <ul className="capability-list">
            {LANDING_CAPABILITIES.map((item) => (
              <li key={item.title}>
                <Icon name={item.icon} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-title"
        className="section privacy-field"
        id="keamanan-privasi"
      >
        <Container className="privacy-layout">
          <div className="privacy-copy">
            <p className="section-kicker">Privasi bukan catatan kaki</p>
            <h2 id="privacy-title">Cukup untuk mengenali barang. Bukan pemiliknya.</h2>
            <p>
              Kami menampilkan informasi yang membantu pencocokan, lalu menahan
              detail yang dapat mengidentifikasi atau melacak seseorang.
            </p>
            <blockquote>
              “Cukup informasi untuk mengenali barang, bukan untuk mengenali
              pemiliknya.”
            </blockquote>
            <Link className="privacy-link" href="/privasi">
              Baca cara kami melindungi data
              <Icon name="arrow-right" />
            </Link>
          </div>
          <div className="privacy-principles">
            <div className="privacy-principles-heading">
              <Icon name="shield" />
              <div>
                <span>Prinsip publik Cari.In</span>
                <strong>Yang tetap privat, tetap privat.</strong>
              </div>
            </div>
            <ul>
              {SAFETY_FEATURES.map((feature) => (
                <li key={feature.title}>
                  <span className="privacy-check">
                    <Icon name="check" />
                  </span>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="faq-preview-title"
        className="section faq-section"
        id="faq-preview"
      >
        <Container className="faq-layout">
          <div className="faq-copy">
            <p className="section-kicker">Sebelum kamu mulai</p>
            <h2 id="faq-preview-title">Pertanyaan yang biasanya muncul duluan.</h2>
            <p>
              Cari dari web tanpa login. Saat perlu menghubungi seseorang,
              pindah ke ruang yang lebih privat di aplikasi.
            </p>
            <Button href="/faq" variant="ghost">
              Lihat semua FAQ
            </Button>
          </div>
          <FaqAccordion items={LANDING_FAQS} />
        </Container>
      </section>

      <section className="closing-section" aria-labelledby="closing-title">
        <Container>
          <div className="closing-panel">
            <div>
              <p className="section-kicker">Mulai dari satu ciri yang kamu ingat</p>
              <h2 id="closing-title">Ada barang yang sedang kamu cari?</h2>
              <p>
                Telusuri laporan dari web, atau buka Cari.In untuk membuat laporan
                dan melanjutkan percakapan dengan aman.
              </p>
            </div>
            <div className="closing-actions">
              <Button
                external
                href={siteConfig.mobileAppScheme}
                icon={<Icon className="button-icon" name="smartphone" />}
              >
                Buka Aplikasi
              </Button>
              <Button href="/laporan" variant="secondary">
                Cari Laporan
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
