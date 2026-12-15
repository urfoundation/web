// Redeem a balance code, and re-check one whose outcome is unknown (WEB-5),
// as the sdk's RedeemBalanceCodeAndClassify does: a redeem that went through
// is never reported as a failure, and its retry's "already redeemed" right
// after an unknown outcome is read as the re-check it is.
//
// | The call, or its re-check (GET /account/balance-codes)      | Outcome  |
// |-------------------------------------------------------------|----------|
// | answered, no error                                          | done     |
// | a code the list holds, after an unknown outcome             | done     |
// | already_redeemed, after an unknown outcome for the code     | done     |
// | no such code, after outcome_unknown (no copy can still run) | not_done |
// | no such code, after in_progress, or the list unreadable     | unknown  |
// | retry_shortly (nothing ran)                                 | busy     |
// | any other refusal or failure                                | refused  |

import { ApiErrorKindOutcomeUnknown, ApiErrorKindRetryShortly } from "./apiErrorKind";
import { errorResultText, errorTexts, failureMayHaveRun } from "./errorText";
import type {
  RedeemTransferBalanceCodeResponse,
  RedeemedTransferBalanceCodesResponse,
} from "./types";

export interface RedeemFlowApi {
  redeemTransferBalanceCode(code: string, token: string): Promise<RedeemTransferBalanceCodeResponse>;
  fetchNetworkTransferBalanceCodes(token: string): Promise<RedeemedTransferBalanceCodesResponse>;
}

/** The server's code of a code already redeemed (RedeemErrorCodeAlreadyRedeemed). */
export const REDEEM_ERROR_CODE_ALREADY_REDEEMED = "already_redeemed";

export interface RedeemOutcome {
  outcome: "done" | "not_done" | "unknown" | "busy" | "refused";
  /** what to say; "" for done */
  text: string;
  retryAfterMillis: number;
}

/**
 * One press of "Redeem". `lastUnknownCode` is the code of this screen's last
 * redeem whose outcome stayed unknown (or "" for none), so a retry's
 * already_redeemed reads as done.
 */
export async function redeemAndRecheck(
  api: RedeemFlowApi,
  token: string,
  code: string,
  lastUnknownCode: string,
): Promise<RedeemOutcome> {
  const result = await api.redeemTransferBalanceCode(code, token);
  const error = result.error;
  if (!error) {
    return { outcome: "done", text: "", retryAfterMillis: 0 };
  }
  if (error.code === REDEEM_ERROR_CODE_ALREADY_REDEEMED && !error.kind) {
    return code === lastUnknownCode
      ? { outcome: "done", text: "", retryAfterMillis: 0 }
      : { outcome: "refused", text: errorTexts.redeem_already_redeemed, retryAfterMillis: 0 };
  }
  if (failureMayHaveRun(error)) {
    const list = await api.fetchNetworkTransferBalanceCodes(token);
    if (!list.error && list.balance_codes.some((entry) => entry.secret === code)) {
      return { outcome: "done", text: "", retryAfterMillis: 0 };
    }
    if (!list.error && error.kind === ApiErrorKindOutcomeUnknown) {
      // no copy can still run, and none redeemed the code
      return { outcome: "not_done", text: errorTexts.api_error_failed, retryAfterMillis: 0 };
    }
    return { outcome: "unknown", text: errorTexts.redeem_outcome_unknown, retryAfterMillis: 0 };
  }
  if (error.kind === ApiErrorKindRetryShortly) {
    return {
      outcome: "busy",
      text: errorResultText(error),
      retryAfterMillis: error.retryAfterMillis ?? 0,
    };
  }
  return { outcome: "refused", text: errorResultText(error), retryAfterMillis: 0 };
}
