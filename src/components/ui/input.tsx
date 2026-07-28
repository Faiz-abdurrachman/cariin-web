import type { InputHTMLAttributes } from "react";

import { classNames } from "@/lib/utils/class-names";

interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  description?: string | undefined;
  error?: string | undefined;
  id: string;
  label: string;
}

export function Input({
  "aria-describedby": ariaDescribedBy,
  className,
  description,
  error,
  id,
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
      <input
        {...inputProps}
        aria-describedby={describedBy || undefined}
        aria-errormessage={errorId}
        aria-invalid={error ? true : undefined}
        className="input-control"
        id={id}
      />
      {error ? (
        <p className="input-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
