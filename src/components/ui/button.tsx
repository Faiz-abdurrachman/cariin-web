import Link from "next/link";
import type {
  HTMLAttributeAnchorTarget,
  MouseEventHandler,
  ReactNode,
} from "react";

import { classNames } from "@/lib/utils/class-names";

export type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonCommonProps {
  children: ReactNode;
  className?: string;
  fullWidth?: boolean;
  icon?: ReactNode;
  variant?: ButtonVariant;
}

type ButtonLinkProps = ButtonCommonProps &
  {
    "aria-label"?: string;
    external?: boolean;
    href: string;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
    rel?: string;
    target?: HTMLAttributeAnchorTarget;
  };

type ButtonNativeProps = ButtonCommonProps & {
  "aria-label"?: string;
  disabled?: boolean;
  href?: never;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "reset" | "submit";
};

export type ButtonProps = ButtonLinkProps | ButtonNativeProps;

function getButtonClassName({
  className,
  fullWidth,
  variant = "primary",
}: ButtonCommonProps): string {
  return classNames(
    "button",
    `button-${variant}`,
    fullWidth && "button-full-width",
    className,
  );
}

export function Button(props: ButtonProps) {
  const className = getButtonClassName(props);
  const content = (
    <>
      {props.icon}
      <span>{props.children}</span>
    </>
  );

  if ("href" in props && typeof props.href === "string") {
    const href = props.href;
    const usesNativeAnchor =
      props.external === true ||
      (!href.startsWith("/") && !href.startsWith("#"));

    if (usesNativeAnchor) {
      const rel =
        props.rel ??
        (props.target === "_blank" ? "noopener noreferrer" : undefined);

      return (
        <a
          aria-label={props["aria-label"]}
          className={className}
          href={href}
          onClick={props.onClick}
          rel={rel}
          target={props.target}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        {...(props["aria-label"]
          ? { "aria-label": props["aria-label"] }
          : {})}
        {...(props.onClick ? { onClick: props.onClick } : {})}
        {...(props.rel ? { rel: props.rel } : {})}
        {...(props.target ? { target: props.target } : {})}
        className={className}
        href={href}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      aria-label={props["aria-label"]}
      className={className}
      disabled={props.disabled}
      onClick={props.onClick}
      type={props.type ?? "button"}
    >
      {content}
    </button>
  );
}
