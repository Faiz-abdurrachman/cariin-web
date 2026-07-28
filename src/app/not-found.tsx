import Link from "next/link";

export default function NotFound() {
  return (
    <main id="konten-utama" className="foundation-page">
      <section className="setup-notice" aria-labelledby="not-found-title">
        <p className="setup-eyebrow">404 · Tidak tersedia</p>
        <h1 id="not-found-title">Halaman tidak ditemukan.</h1>
        <p className="setup-description">
          Halaman yang dicari tidak tersedia atau laporan sudah tidak berada di
          public surface.
        </p>
        <div className="setup-actions">
          <Link className="button button-primary" href="/">
            Kembali ke beranda
          </Link>
          <Link className="button button-secondary" href="/laporan">
            Jelajahi laporan
          </Link>
        </div>
      </section>
    </main>
  );
}
