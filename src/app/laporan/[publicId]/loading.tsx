import { Container } from "@/components/ui";

export default function ReportDetailLoading() {
  return (
    <main id="konten-utama" className="report-detail-page" aria-busy="true">
      <Container>
        <div className="report-detail-loading" aria-label="Memuat detail laporan">
          <div />
          <div />
        </div>
      </Container>
    </main>
  );
}
