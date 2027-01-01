import type { FieldErrors, FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "@/lib/api";

/** Shows the server message in the form, and each field message under its own field. */
export function showServerErrors<T extends FieldValues>(setError: UseFormSetError<T>, reason: unknown) {
  const failure = reason as ApiError;
  setError("root", { message: failure.message });
  for (const item of failure.details ?? []) {
    setError(item.field as Path<T>, { message: item.errors.join(", ") });
  }
}

/** The message under a field. A list field reports its message on the item that is wrong. */
export function fieldError<T extends FieldValues>(errors: FieldErrors<T>, name: keyof T) {
  const error = errors[name];
  if (Array.isArray(error)) return error.find(Boolean)?.message as string | undefined;
  return error?.message as string | undefined;
}
