// An api call that the server answered with a status that is not a success:
// the manager's counterpart of the sdk client's URNetworkApiError of kind
// "http". It keeps what the answer says about the call's outcome (its status,
// the `code` of its JSON body, its Retry-After) and the kind the classifier
// reads off it (apiErrorKind.ts: a 503 is "retry_shortly", a 409
// idempotency_in_progress "in_progress", anything else "failed"). Its body is
// kept for a log, never for display.

import { apiErrorKindOfCallFailure, type ApiErrorKind } from "./apiErrorKind";

export class ApiHttpError extends Error {
  /** as URNetworkApiError's: the server answered */
  readonly kind = "http";
  readonly status: number;
  /** the `code` of the JSON body (top level, or the result's error), "" for none */
  readonly code: string;
  /** the JSON body, or its text when it is not JSON */
  readonly body: unknown;
  /** the answer's Retry-After, in milliseconds; 0 for none */
  readonly retryAfterMillis: number;
  /** the failure's kind (apiErrorKind.ts) */
  readonly apiErrorKind: ApiErrorKind;

  constructor(status: number, body: unknown, retryAfterMillis: number) {
    super(`the server answered ${status}`);
    this.name = "ApiHttpError";
    this.status = status;
    this.body = body;
    this.code = refusalCodeOf(body);
    this.retryAfterMillis = 0 < retryAfterMillis ? retryAfterMillis : 0;
    this.apiErrorKind = apiErrorKindOfCallFailure(this.kind, status, body);
  }
}

/** The `code` a JSON refusal carries: the server's own answers put it at the
 * top level, a result's refusal in its `error`. "" for none. */
function refusalCodeOf(body: unknown): string {
  if (body === null || typeof body !== "object") return "";
  const top = (body as { code?: unknown }).code;
  if (typeof top === "string") return top;
  const error = (body as { error?: unknown }).error;
  if (error !== null && typeof error === "object") {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "";
}

/** The wait a Retry-After header asks for, in milliseconds; 0 without one. */
export function retryAfterMillisOf(response: { headers: { get(name: string): string | null } }): number {
  const seconds = Number(response.headers.get("Retry-After"));
  return Number.isFinite(seconds) && 0 < seconds ? seconds * 1000 : 0;
}
