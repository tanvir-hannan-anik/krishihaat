/** Friendly copy for BetterAuth error codes (shown in toasts / under fields). */
type AuthErrorLike = { code?: string; message?: string; status?: number; field?: string } | null | undefined;

export function authErrorMessage(error: AuthErrorLike, fallback = "Something went wrong. Please try again."): string {
  if (!error) return fallback;
  if (error.status === 429) return "Too many attempts. Please wait a minute and try again.";
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password don't match. Try again.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists. Log in instead.";
    default:
      return error.message || fallback;
  }
}

/** Messages for ?error= values BetterAuth appends to the Google errorCallbackURL. */
export function oauthErrorMessage(code: string | null): string | null {
  if (!code) return null;
  if (code === "access_denied") return "Google sign-in was cancelled.";
  return "Google sign-in didn't complete. Please try again.";
}
