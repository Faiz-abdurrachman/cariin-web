import type { SVGProps } from "react";

export type IconName =
  | "arrow-right"
  | "bookmark"
  | "bottle"
  | "calendar"
  | "check"
  | "eye"
  | "file-check"
  | "image-off"
  | "key"
  | "lock"
  | "map-pin"
  | "menu"
  | "search"
  | "shield"
  | "smartphone"
  | "sliders"
  | "tag"
  | "umbrella"
  | "wallet"
  | "x";

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  name: IconName;
}

function IconPaths({ name }: { name: IconName }) {
  switch (name) {
    case "arrow-right":
      return (
        <>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </>
      );
    case "bookmark":
      return (
        <path d="M6 4.5A2.5 2.5 0 0 1 8.5 2h7A2.5 2.5 0 0 1 18 4.5V22l-6-3.6L6 22Z" />
      );
    case "bottle":
      return (
        <>
          <path d="M9 2h6" />
          <path d="M10 2v4l-2 3v10a3 3 0 0 0 3 3h2a3 3 0 0 0 3-3V9l-2-3V2" />
          <path d="M8 13h8" />
        </>
      );
    case "calendar":
      return (
        <>
          <rect width="18" height="17" x="3" y="4" rx="2" />
          <path d="M16 2v4M8 2v4M3 9h18" />
        </>
      );
    case "check":
      return <path d="m5 12 4 4L19 6" />;
    case "eye":
      return (
        <>
          <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
          <circle cx="12" cy="12" r="2.5" />
        </>
      );
    case "file-check":
      return (
        <>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="m8 15 2 2 4-4" />
        </>
      );
    case "image-off":
      return (
        <>
          <path d="M10.4 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h15" />
          <path d="m3 16 4-4 3 3 2-2" />
          <path d="M14 4h5a2 2 0 0 1 2 2v9" />
          <path d="m2 2 20 20" />
        </>
      );
    case "key":
      return (
        <>
          <circle cx="8" cy="15" r="4" />
          <path d="m11 12 9-9M17 6l3 3M14 9l3 3" />
        </>
      );
    case "lock":
      return (
        <>
          <rect width="16" height="11" x="4" y="11" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
      );
    case "map-pin":
      return (
        <>
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      );
    case "menu":
      return (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      );
    case "search":
      return (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </>
      );
    case "shield":
      return (
        <>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      );
    case "smartphone":
      return (
        <>
          <rect width="14" height="20" x="5" y="2" rx="2" />
          <path d="M12 18h.01" />
        </>
      );
    case "sliders":
      return (
        <>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
          <circle cx="8" cy="6" r="1.75" fill="currentColor" stroke="none" />
          <circle cx="15" cy="12" r="1.75" fill="currentColor" stroke="none" />
          <circle cx="10" cy="18" r="1.75" fill="currentColor" stroke="none" />
        </>
      );
    case "tag":
      return (
        <>
          <path d="M20.6 13.6 11 4H4v7l9.6 9.6a2 2 0 0 0 2.8 0l4.2-4.2a2 2 0 0 0 0-2.8Z" />
          <circle cx="7.5" cy="7.5" r=".75" fill="currentColor" stroke="none" />
        </>
      );
    case "umbrella":
      return (
        <>
          <path d="M3 12a9 9 0 0 1 18 0Z" />
          <path d="M12 3v15a3 3 0 0 0 6 0" />
          <path d="M7.5 12c0-5 2-8 4.5-9M16.5 12c0-5-2-8-4.5-9" />
        </>
      );
    case "wallet":
      return (
        <>
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H18a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2Z" />
          <path d="M4 8h14a3 3 0 0 1 3 3v4h-5a3 3 0 0 1 0-6h4" />
          <circle cx="16" cy="12" r=".65" fill="currentColor" stroke="none" />
        </>
      );
    case "x":
      return (
        <>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </>
      );
  }
}

export function Icon({ name, className, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      {...props}
    >
      <IconPaths name={name} />
    </svg>
  );
}
