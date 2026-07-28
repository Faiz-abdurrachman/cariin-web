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
          <p>
            Katalog lost &amp; found kampus yang membantu barang menemukan jalan
            pulang tanpa membuka identitas pribadi.
          </p>
          <a className="footer-app-link" href={siteConfig.mobileAppScheme}>
            <Icon className="button-icon" name="smartphone" />
            Buka Aplikasi Cari.In
          </a>
        </div>
        <div>
          <p className="footer-label">Navigasi</p>
          <div className="footer-links">
            <Link href="/">Beranda</Link>
            <Link href="/laporan">Cari laporan</Link>
            <Link href="/tentang">Tentang Cari.In</Link>
          </div>
        </div>
        <div>
          <p className="footer-label">Panduan</p>
          <div className="footer-links">
            <Link href="/faq">Pertanyaan umum</Link>
            <Link href="/privasi">Kebijakan privasi</Link>
            <Link href="/#cara-kerja">Cara kerja</Link>
          </div>
        </div>
        <div className="footer-safety">
          <span className="safety-mark">
            <Icon name="shield" />
            Privasi dijaga
          </span>
          <p>
            Kontak pribadi dan lokasi detail tidak ditampilkan. Komunikasi tetap
            berlangsung melalui aplikasi Cari.In.
          </p>
          <Link href="/privasi">
            Pelajari perlindungan data
            <Icon className="inline-link-icon" name="arrow-right" />
          </Link>
        </div>
      </div>
      <div className="site-container footer-bottom">
        <span>© 2026 Cari.In · UNU Yogyakarta</span>
        <span>Lihat · temukan · kembalikan</span>
      </div>
    </footer>
  );
}
