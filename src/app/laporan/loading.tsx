import { Container } from "@/components/ui";

export default function ReportsLoading() {
  return (
    <main id="konten-utama" className="reports-page" aria-busy="true">
      <Container>
        <div className="report-loading-heading" />
        <div className="report-loading-toolbar" />
        <div className="report-loading-grid" aria-label="Memuat laporan">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="report-loading-card" key={index} />
          ))}
        </div>
      </Container>
    </main>
  );
}
