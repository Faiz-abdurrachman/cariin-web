import Link from "next/link";

interface SetupNoticeProps {
  eyebrow: string;
  title: string;
  description: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export function SetupNotice({
  eyebrow,
  title,
  description,
  secondaryHref = "/laporan",
  secondaryLabel = "Lihat fondasi laporan",
}: SetupNoticeProps) {
  return (
    <section className="setup-notice" aria-labelledby="setup-title">
      <p className="setup-eyebrow">{eyebrow}</p>
      <h1 id="setup-title">{title}</h1>
      <p className="setup-description">{description}</p>
      <div className="setup-actions">
        <Link className="button button-primary" href={secondaryHref}>
          {secondaryLabel}
        </Link>
        <span className="setup-state" role="status">
          Sprint W3 setup complete
        </span>
      </div>
    </section>
  );
}
