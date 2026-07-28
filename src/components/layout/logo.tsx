import Link from "next/link";

type LogoProps = {
  compact?: boolean;
};

export function Logo({ compact = false }: LogoProps) {
  return (
    <Link className="brand" href="/" aria-label="Cari.In — Beranda">
      <svg
        className="brand-mark"
        viewBox="0 0 44 44"
        aria-hidden="true"
        focusable="false"
      >
        <rect width="44" height="44" rx="13" fill="currentColor" />
        <path
          d="M22 9.5c-6 0-10.8 4.7-10.8 10.6 0 7.6 10.8 15 10.8 15s10.8-7.4 10.8-15C32.8 14.2 28 9.5 22 9.5Z"
          fill="white"
        />
        <circle cx="22" cy="20" r="4.6" fill="#F97316" />
        <path d="M22 15.4a4.6 4.6 0 0 1 0 9.2" fill="#059669" />
      </svg>
      {!compact && (
        <span className="brand-wordmark">
          Cari<span>.</span>In
        </span>
      )}
    </Link>
  );
}
