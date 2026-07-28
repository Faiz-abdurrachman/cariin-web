const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeZone: "Asia/Jakarta",
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Jakarta",
  year: "numeric",
});

export function formatPublicEventDate(
  value: string | null,
  style: "long" | "short" = "long",
): string {
  if (!value) {
    return "Tanggal tidak tersedia";
  }

  const date = new Date(`${value}T00:00:00+07:00`);
  return (style === "short" ? shortDateFormatter : dateFormatter).format(date);
}

export function summarizePublicDescription(
  value: string | null,
  maxLength = 150,
): string {
  if (!value) {
    return "Deskripsi publik tidak tersedia.";
  }

  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength).trimEnd()}…`;
}
