/**
 * Normalised API error, the server envelope `{ success:false, message, errorCode, errors? }`.
 * Lives in a plain module (no "use client") so server code (server-fetch.ts, RSC pages) and
 * client code (http.ts, React Query) share the same class and `instanceof` checks work in both.
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fieldErrors: { path: string; message: string }[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ServerErrorBody = {
  message?: string;
  errorCode?: string;
  errors?: { path: string; message: string }[];
};

/** Friendly text for any thrown value (toasts, inline error states). */
export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiError || err instanceof Error) return err.message || fallback;
  return fallback;
}
