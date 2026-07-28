import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { Icon } from "@/components/ui/icon";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container footer-grid">
        <div className="footer-brand">
          <Logo />
          <p className="footer-statement">
            Barang hilang tidak harus berakhir hilang.
          </p>
          <p className="footer-description">
            Cari laporan kampus, temukan petunjuk, lalu lanjutkan dengan aman
            lewat aplikasi Cari.In.
          </p>
          <a className="footer-app-link" href={siteConfig.mobileAppScheme}>
            <Icon className="button-icon" name="smartphone" />
            Buka Aplikasi Cari.In
          </a>
        </div>
        <nav className="footer-navigation" aria-label="Navigasi footer">
          <p className="footer-label">Jelajahi Cari.In</p>
          <div className="footer-links">
            <Link href="/">Beranda</Link>
            <Link href="/laporan">Cari laporan</Link>
            <Link href="/#cara-kerja">Cara kerja</Link>
            <Link href="/tentang">Tentang</Link>
            <Link href="/privasi">Privasi</Link>
            <Link href="/faq">FAQ</Link>
          </div>
        </nav>
        <aside className="footer-trust-panel" aria-label="Privasi katalog">
          <div className="footer-trust-heading">
            <Icon name="shield" />
            <strong>Data Anda aman</strong>
          </div>
          <p>
            Informasi pribadi tidak ditampilkan di web. Semua hasil berasal dari
            data publik yang sudah dimoderasi.
          </p>
        </aside>
      </div>
      <div className="site-container footer-bottom">
        <span>© 2026 Cari.In · UNU Yogyakarta</span>
        <span>Dibuat untuk membantu barang menemukan jalan pulang.</span>
      </div>
    </footer>
  );
}
