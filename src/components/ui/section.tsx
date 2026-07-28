import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { classNames } from "@/lib/utils/class-names";

interface SectionProps {
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  description?: string;
  eyebrow?: string;
  id: string;
  spacing?: "compact" | "default" | "generous";
  title: string;
  tone?: "default" | "muted" | "brand" | "contrast";
}

export function Section({
  action,
  children,
  className,
  description,
  eyebrow,
  id,
  spacing = "default",
  title,
  tone = "default",
}: SectionProps) {
  const titleId = `${id}-title`;

  return (
    <section
      aria-labelledby={titleId}
      className={classNames(
        "section",
        `section-${spacing}`,
        `section-${tone}`,
        className,
      )}
      id={id}
    >
      <Container>
        <div className="section-heading-row">
          <div className="section-heading-copy">
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            <h2 id={titleId}>{title}</h2>
            {description ? (
              <p className="section-description">{description}</p>
            ) : null}
          </div>
          {action ? <div className="section-heading-action">{action}</div> : null}
        </div>
        {children}
      </Container>
    </section>
  );
}
