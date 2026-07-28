import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/ui/icon";

interface EmptyStateProps {
  action?: ReactNode;
  description: string;
  icon?: IconName;
  title: string;
}

export function EmptyState({
  action,
  description,
  icon = "search",
  title,
}: EmptyStateProps) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-state-icon" aria-hidden="true">
        <Icon name={icon} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
}
