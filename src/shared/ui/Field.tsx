import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";

const CONTROL = "rounded-md border bg-background px-3 py-2 text-sm aria-invalid:border-destructive";

type FieldProps = { label: string; error?: string | undefined };

function FieldShell({
  id,
  label,
  error,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function Field({ label, error, className, ...inputProps }: FieldProps & ComponentProps<"input">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${CONTROL} ${className ?? ""}`}
        {...inputProps}
      />
    </FieldShell>
  );
}

export function SelectField({
  label,
  error,
  className,
  children,
  ...selectProps
}: FieldProps & ComponentProps<"select">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${CONTROL} ${className ?? ""}`}
        {...selectProps}
      >
        {children}
      </select>
    </FieldShell>
  );
}
