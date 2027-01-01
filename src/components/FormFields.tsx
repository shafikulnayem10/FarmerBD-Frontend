import { useId } from "react";
import { LuChevronDown } from "react-icons/lu";

const BOX =
  "w-full rounded-control border border-border bg-white px-3 text-base text-text placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:bg-muted-soft! disabled:text-muted";

interface FieldText {
  label: string;
  error?: string;
  hint?: string;
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: Readonly<FieldText & { id: string; children: React.ReactNode }>) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-text">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-note`} role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${id}-note`} className="text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function useField({ id, error, hint }: { id?: string; error?: string; hint?: string }) {
  const generated = useId();
  const fieldId = id ?? generated;
  return {
    id: fieldId,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? `${fieldId}-note` : undefined,
  };
}

export function Input({ label, error, hint, id, className = "", ...rest }: Readonly<React.ComponentProps<"input"> & FieldText>) {
  const field = useField({ id, error, hint });
  return (
    <Field id={field.id} label={label} error={error} hint={hint}>
      <input {...rest} {...field} className={`h-11 ${BOX} ${className}`} />
    </Field>
  );
}

export function Select({
  label,
  error,
  hint,
  id,
  className = "",
  children,
  ...rest
}: Readonly<React.ComponentProps<"select"> & FieldText>) {
  const field = useField({ id, error, hint });
  return (
    <Field id={field.id} label={label} error={error} hint={hint}>
      <div className="relative">
        <select {...rest} {...field} className={`h-11 appearance-none pr-10 ${BOX} ${className}`}>
          {children}
        </select>
        <LuChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
          aria-hidden
        />
      </div>
    </Field>
  );
}

export function Textarea({
  label,
  error,
  hint,
  id,
  className = "",
  ...rest
}: Readonly<React.ComponentProps<"textarea"> & FieldText>) {
  const field = useField({ id, error, hint });
  return (
    <Field id={field.id} label={label} error={error} hint={hint}>
      <textarea {...rest} {...field} className={`min-h-[88px] py-2.5 ${BOX} ${className}`} />
    </Field>
  );
}
