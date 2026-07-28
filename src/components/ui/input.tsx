import type { InputHTMLAttributes, ReactNode } from "react";

import { classNames } from "@/lib/utils/class-names";

interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  description?: string | undefined;
  error?: string | undefined;
  id: string;
  icon?: ReactNode;
  label: string;
}

export function Input({
  "aria-describedby": ariaDescribedBy,
  className,
  description,
  error,
  id,
  icon,
  label,
  ...inputProps
}: InputProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId, ariaDescribedBy]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classNames("input-field", className)}>
      <label className="input-label" htmlFor={id}>
        {label}
      </label>
      {description ? (
        <p className="input-description" id={descriptionId}>
          {description}
        </p>
      ) : null}
      <div
        className={classNames(
          "input-control-wrap",
          icon ? "input-with-icon" : undefined,
        )}
      >
        {icon ? <span className="input-leading-icon">{icon}</span> : null}
        <input
          {...inputProps}
          aria-describedby={describedBy || undefined}
          aria-errormessage={errorId}
          aria-invalid={error ? true : undefined}
          className="input-control"
          id={id}
        />
      </div>
      {error ? (
        <p className="input-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
