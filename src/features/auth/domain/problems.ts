/** What can go wrong. Each one has its own text in pt.json. */
export type AuthProblem =
  | "wrongLogin"
  | "wrongEmail"
  | "tooManyTries"
  | "shortPassword"
  | "samePassword"
  | "oldLink"
  | "unavailable";

export const shortestPassword = 8;

/** Turns an error of the login service into something a person can act on. */
export function explain(error: {
  code?: string;
  status?: number;
}): AuthProblem {
  if (error.status === 429) return "tooManyTries";

  switch (error.code) {
    case "invalid_credentials":
    case "validation_failed":
      return "wrongLogin";
    case "email_address_invalid":
      return "wrongEmail";
    case "weak_password":
      return "shortPassword";
    case "same_password":
      return "samePassword";
    case "bad_jwt":
    case "session_not_found":
    case "refresh_token_not_found":
    case "refresh_token_already_used":
      return "oldLink";
    default:
      return "unavailable";
  }
}
