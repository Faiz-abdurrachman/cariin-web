import { permanentRedirect } from "next/navigation";

interface ReportsAliasDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ReportsAliasDetailPage({
  params,
}: ReportsAliasDetailPageProps) {
  const { id } = await params;
  permanentRedirect(`/laporan/${encodeURIComponent(id)}`);
}
