import type { ComponentPropsWithoutRef } from "react";

import { classNames } from "@/lib/utils/class-names";

interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  size?: "default" | "narrow";
}

export function Container({
  className,
  size = "default",
  ...props
}: ContainerProps) {
  return (
    <div
      className={classNames(
        "site-container",
        size === "narrow" && "site-container-narrow",
        className,
      )}
      {...props}
    />
  );
}
