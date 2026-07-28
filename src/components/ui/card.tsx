import Link from "next/link";
import type { ReactNode } from "react";

import { classNames } from "@/lib/utils/class-names";

interface CardProps {
  as?: "article" | "div";
  children?: ReactNode;
  className?: string;
  description?: string;
  eyebrow?: ReactNode;
  footer?: ReactNode;
  media?: ReactNode;
  title: string;
  titleHref?: string;
}

function CardContent({
  children,
  description,
  eyebrow,
  footer,
  media,
  title,
  titleHref,
}: Omit<CardProps, "as" | "className">) {
  return (
    <>
      {media ? <div className="card-media">{media}</div> : null}
      <div className="card-body">
        {eyebrow ? <div className="card-eyebrow">{eyebrow}</div> : null}
        <h3 className="card-title">
          {titleHref ? <Link href={titleHref}>{title}</Link> : title}
        </h3>
        {description ? <p className="card-description">{description}</p> : null}
        {children}
      </div>
      {footer ? <div className="card-footer">{footer}</div> : null}
    </>
  );
}

export function Card({ as = "div", className, ...contentProps }: CardProps) {
  const cardClassName = classNames("card", className);

  if (as === "article") {
    return (
      <article className={cardClassName}>
        <CardContent {...contentProps} />
      </article>
    );
  }

  return (
    <div className={cardClassName}>
      <CardContent {...contentProps} />
    </div>
  );
}
