// What the manager says about a call that failed, in one place (WEB-4).
//
// A failure is worded by its kind (apiErrorKind.ts), never by its own text:
// the browser's transport errors ("Failed to fetch", "Load failed"), a 5xx
// body, the server's idempotency answers and Go error text never reach a
// person (owner decision 5). The one exception is a server's refusal, an
// answer that carries a message a person wrote and no kind: its words are
// shown as they are. After a re-check that can't tell, the line says the
// manager "couldn't confirm", with what to check before trying again, never a
// plain failure that invites a blind retry (owner decision 2).
//
// The ids are the ones the shared catalog of the apps' new strings is to use
// (owner decision 9). The manager has no localization of its own yet, so its
// English lives here until it has.

import {
  ApiErrorKindFailed,
  ApiErrorKindInProgress,
  ApiErrorKindNotSent,
  ApiErrorKindOutcomeUnknown,
  ApiErrorKindRetryShortly,
  type ApiErrorKind,
} from "./apiErrorKind";

export const errorTexts = {
  // a call's failure, by its kind
  api_error_outcome_unknown:
    "We couldn't confirm whether that went through. Check before trying again.",
  api_error_in_progress:
    "That is still being processed. Wait a moment, then check before trying again.",
  api_error_not_sent: "Your sign-in has ended. Sign in again, then try again.",
  api_error_retry_shortly: "The service is busy. Try again in a moment.",
  api_error_failed: "Something went wrong. Please try again.",
  // a keyed call's spinner after about 10 s (owner decision 8)
  api_still_working: "Still working…",

  // sign-up (WEB-1, WEB-2)
  sign_up_outcome_unknown:
    "We couldn't confirm your account was created. Try again: if it was, you'll get the same account.",
  sign_up_instant_outcome_unknown:
    "We couldn't confirm your account was created. Try again: if it was, you'll get the same account and its recovery phrase.",
  sign_up_pending:
    "A sign-up started here may already have created your account. Press Create Account to finish it.",
  sign_up_instant_pending:
    "A sign-up started in this browser may already have created your account. Press Create Instant Account to finish it: you'll get the same account and its recovery phrase.",
  sign_up_wallet_pending:
    "A wallet sign-up started here may already have created your account. Press the same wallet to finish it, without signing again.",
  sign_up_created_enter_code: "Your account was created. Enter the code we sent.",
  sign_up_name_not_available: "That network name is not available",
  sign_up_too_many:
    "Too many signups from this address today. Please try again tomorrow.",
  sign_up_refused:
    "We couldn't create an account with these details. Check them and try again.",

  // the recovery phrase (WEB-3, owner decision 10)
  recovery_phrase_regenerate_outcome_unknown:
    "We couldn't confirm whether a new recovery phrase was made. Your previous phrase may no longer work. Make a new one now.",
  recovery_phrase_generate_made_unseen:
    "A recovery phrase may have been made, but it couldn't be shown. Make a new one to see it.",
  recovery_phrase_generate_outcome_unknown:
    "We couldn't confirm whether a recovery phrase was made. Wait a moment, then check this page before trying again.",
  recovery_phrase_unconfirmed:
    "This account's recovery phrase was never confirmed. It is the only way to sign in to an instant account again, so make a new one and keep it safe.",
  recovery_phrase_show: "Show recovery phrase",

  // a balance code (WEB-5)
  redeem_outcome_unknown:
    "We couldn't confirm the code was redeemed. Check your balance before trying again.",
  redeem_already_redeemed: "This code has already been redeemed.",

  // an auth client (WEB-6)
  auth_client_orphan:
    "A client may have been made, but its credentials couldn't be shown. Remove it and generate a new one.",
  auth_client_outcome_unknown:
    "We couldn't confirm whether a client was made. Check your clients before trying again.",

  // an API key (WEB-7)
  api_key_outcome_unknown:
    "We couldn't confirm whether the key was created. Check the list before trying again.",

  // a code mailed or texted: verification, password reset (WEB-11)
  code_send_outcome_unknown:
    "We couldn't confirm the code was sent. Check your inbox before asking again.",

  // sign-in (WEB-12)
  sign_in_outcome_unknown: "We couldn't confirm the sign-in. Try again.",

  // an authentication code (WEB-13)
  auth_code_outcome_unknown:
    "We couldn't confirm a code was made. Try again: an unused code expires on its own.",

  // removing offline clients (WEB-13)
  bulk_remove_outcome_unknown:
    "We couldn't confirm the removal. The list shows what's still there.",
} as const;

/** "A key named “…” may have been created …" (WEB-7): the one line with a value in it. */
export function apiKeyOrphanText(name: string): string {
  return `A key named “${name}” may have been created, but its secret can't be shown again. Delete it and create a new one.`;
}

/** What a call's failure carries (services/api.ts): its kind, for a call that failed;
 * none for the server's refusal, whose message a person wrote. */
export interface FailureLike {
  message?: string;
  kind?: ApiErrorKind | "";
  code?: string;
}

/** The line for a call that failed with `kind`. Never the failure's own text. */
export function failureText(kind: ApiErrorKind | "" | undefined): string {
  switch (kind) {
    case ApiErrorKindOutcomeUnknown:
      return errorTexts.api_error_outcome_unknown;
    case ApiErrorKindInProgress:
      return errorTexts.api_error_in_progress;
    case ApiErrorKindNotSent:
      return errorTexts.api_error_not_sent;
    case ApiErrorKindRetryShortly:
      return errorTexts.api_error_retry_shortly;
    case ApiErrorKindFailed:
    default:
      return errorTexts.api_error_failed;
  }
}

/**
 * Whether the call may have taken effect, so a re-check must come before any
 * word of failure: its outcome is unknown, or the server said it ran but kept
 * no answer to give back (409 idempotency_answer_not_retained, WEB-10). The
 * sdk's classifier reads that answer as "failed"; it is read here by the
 * server's code, never by text.
 */
export function failureMayHaveRun(error: FailureLike | undefined): boolean {
  if (!error) return false;
  return (
    error.kind === ApiErrorKindOutcomeUnknown ||
    error.kind === ApiErrorKindInProgress ||
    error.code === "idempotency_answer_not_retained"
  );
}

/**
 * The line for a call's error: a failure (with a kind) is worded by its kind,
 * with `unknownText` for one that may have run; a server's refusal (no kind)
 * keeps the words its message carries, or `refusalText` when it has none.
 */
export function errorResultText(
  error: FailureLike | undefined,
  unknownText?: string,
  refusalText: string = errorTexts.api_error_failed,
): string {
  if (!error) return refusalText;
  if (failureMayHaveRun(error)) {
    return (
      unknownText ??
      failureText(
        error.kind === ApiErrorKindInProgress ? error.kind : ApiErrorKindOutcomeUnknown,
      )
    );
  }
  if (error.kind) return failureText(error.kind);
  return error.message || refusalText;
}
