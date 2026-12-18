import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "./errors";

/**
 * Puts the server's field errors (`errors: [{ path: "body.title", message }]`) under the matching
 * form fields. Returns true when at least one field got an error, so callers can skip a generic toast.
 */
export function applyFieldErrors<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>, fields: readonly Path<T>[]): boolean {
  if (!(err instanceof ApiError)) return false;
  let applied = false;
  for (const fe of err.fieldErrors) {
    const field = fields.find((f) => fe.path === f || fe.path.endsWith(`.${f}`));
    if (field) {
      setError(field, { message: fe.message });
      applied = true;
    }
  }
  return applied;
}
