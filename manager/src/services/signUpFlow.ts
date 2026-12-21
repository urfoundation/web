// What a press of a sign-up button does, and what the modal says after it
// (WEB-1, WEB-2). It lives here rather than in SignUpModal, so that a
// sign-up's state outlives the modal and node --test drives it with a fake api.
//
// Every sign-up resumes with its key while its outcome is unknown (owner
// decision 3, services/signUpResume.ts through api.ts's createNetwork): a
// press with the same request gets the first press's answer.
// - Instant (recovery phrase): its answer holds the only copy of the phrase.
//   The session is kept the moment the answer arrives, before the phrase is
//   confirmed, and marked so (owner decision 10): a reload or a closed tab
//   leaves the person signed in, offered a new phrase through regenerate.
// - Email or phone: a refusal that the name is taken may be the person's own
//   new network, so a sign-in with the form's own credentials runs first
//   (discovery): a verification step or a session, else "not available".
// - Wallet: the signed request (the challenge and its signature, never a key)
//   is kept in memory while the sign-up waits, and sent again unchanged: no
//   second signature (owner decision 6). Past the sdk's window, or on a
//   refusal that the name is taken, a wallet sign-in finds the account.
//
// A failure is worded by its kind, never by its text (owner decisions 1, 2
// and 5).

import { ApiErrorKindRetryShortly } from "./apiErrorKind";
import { errorResultText, errorTexts, failureMayHaveRun } from "./errorText";
import type { LeaveGuard } from "./leaveGuard";
import type { PendingSignUp } from "./signUpResume";
import type {
  ApiError,
  InstantNetworkCreateResponse,
  NetworkCreateRequest,
  NetworkCreateResponse,
  PasswordLoginResponse,
  WalletAuthPayload,
  WalletLoginResponse,
} from "./types";

/** What the flow needs of the api (services/api.ts). */
export interface SignUpFlowApi {
  createNetwork(request: NetworkCreateRequest): Promise<NetworkCreateResponse>;
  createNetworkInstant(): Promise<InstantNetworkCreateResponse>;
  pendingSignUp(seedphrase: boolean): PendingSignUp | null;
  loginWithPassword(userAuth: string, password: string): Promise<PasswordLoginResponse>;
  loginWithWallet(payload: WalletAuthPayload): Promise<WalletLoginResponse>;
}

/** Where a new account's session is kept (services/flows.ts). */
export interface SignUpSessions {
  /** the mark of the api server a call goes to now */
  currentServer(): string;
  /** Keeps `jwt`, which `server` issued, as the browser's session, its phrase not yet confirmed. */
  keepUnconfirmed(jwt: string, networkId: string, server: string): void;
}

export type SignUpOutcome =
  /** an account, signed in at once (email without a verification step, wallet, discovery) */
  | { kind: "signed_in"; jwt: string }
  /** the code step; `notice` after a discovery found the account */
  | { kind: "verify"; userAuth: string; notice?: string }
  /** an instant account: its phrase, shown once; its session is already kept */
  | { kind: "phrase"; seedphrase: string; networkName?: string; jwt: string }
  /** no account yet, or not known: what to say, and the wait a busy server asked for */
  | { kind: "error"; text: string; retryAfterMillis: number };

/** The form of an email or phone sign-up. */
export interface EmailSignUp {
  networkName: string;
  userAuth: string;
  password: string;
  /** the name reads as taken (POST /auth/network-check): maybe by the person's own new network */
  nameTaken: boolean;
}

/** The form of a wallet sign-up: its name, and how to get a signature when one is needed. */
export interface WalletSignUp {
  networkName: string;
  /** as EmailSignUp's */
  nameTaken: boolean;
  sign: () => Promise<WalletAuthPayload | null>;
}

export class SignUpFlow {
  private readonly api: SignUpFlowApi;
  private readonly sessions: SignUpSessions;
  private readonly guard: LeaveGuard;
  /** the wallet sign-up whose outcome is unknown, with the request it sent */
  private walletWaiting: { networkName: string; payload: WalletAuthPayload } | null = null;

  constructor(api: SignUpFlowApi, sessions: SignUpSessions, guard: LeaveGuard) {
    this.api = api;
    this.sessions = sessions;
    this.guard = guard;
  }

  /** The instant sign-up waiting to resume, in this tab or another; null for none. */
  pendingInstant(): PendingSignUp | null {
    return this.api.pendingSignUp(true);
  }

  /** The email, phone or wallet sign-up waiting to resume; null for none. */
  pendingOther(): PendingSignUp | null {
    return this.api.pendingSignUp(false);
  }

  /** Whether a wallet sign-up for `networkName` waits, so a press sends its request again without a signature. */
  walletWaitsFor(networkName: string): boolean {
    const pending = this.api.pendingSignUp(false);
    return (
      this.walletWaiting !== null &&
      pending !== null &&
      this.walletWaiting.networkName === networkName &&
      pending.networkName === networkName
    );
  }

  /** One press of "Create Instant Account". */
  async instant(): Promise<SignUpOutcome> {
    const server = this.sessions.currentServer();
    const result = await this.guard.during(this.api.createNetworkInstant());
    const jwt = result.network?.by_jwt;
    if (!result.error && result.seedphrase && jwt) {
      // owner decision 10: kept before the phrase is confirmed
      this.sessions.keepUnconfirmed(jwt, result.network?.network_id ?? "", server);
      return {
        kind: "phrase",
        seedphrase: result.seedphrase,
        networkName: result.network?.network_name,
        jwt,
      };
    }
    if (!result.error) {
      return {
        kind: "error",
        text: "Unexpected response from server — no seed phrase returned",
        retryAfterMillis: 0,
      };
    }
    return this.failed(result.error, errorTexts.sign_up_instant_outcome_unknown);
  }

  /**
   * One press of "Create Account" with an email or phone. A name that reads
   * as taken, unless by the sign-up waiting with these details, goes to the
   * discovery sign-in at once: past the window or after a reload, the
   * person's own new network takes the name.
   */
  async email(form: EmailSignUp): Promise<SignUpOutcome> {
    const pending = this.api.pendingSignUp(false);
    const resumes =
      pending !== null &&
      pending.networkName === form.networkName &&
      pending.userAuth === form.userAuth;
    if (form.nameTaken && !resumes) {
      return this.discoverEmail(form);
    }
    const result = await this.api.createNetwork({
      user_name: form.networkName,
      user_auth: form.userAuth,
      password: form.password,
      network_name: form.networkName,
      terms: true,
    });
    if (!result.error) {
      if (result.verification_required) {
        return { kind: "verify", userAuth: result.verification_required.user_auth };
      }
      if (result.network?.by_jwt) {
        return { kind: "signed_in", jwt: result.network.by_jwt };
      }
      return { kind: "error", text: errorTexts.api_error_failed, retryAfterMillis: 0 };
    }
    if (result.error.status === 409) {
      return this.discoverEmail(form);
    }
    return this.failed(result.error, errorTexts.sign_up_outcome_unknown);
  }

  /** The name is taken, maybe by the person's own new network: sign in with
   * what they typed before saying it is not available. */
  private async discoverEmail(form: EmailSignUp): Promise<SignUpOutcome> {
    const found = await this.api.loginWithPassword(form.userAuth, form.password);
    if (found.verification_required) {
      return {
        kind: "verify",
        userAuth: found.verification_required.user_auth,
        notice: errorTexts.sign_up_created_enter_code,
      };
    }
    if (!found.error && found.network?.by_jwt) {
      return { kind: "signed_in", jwt: found.network.by_jwt };
    }
    if (found.error?.kind) {
      // the sign-in itself failed: whose the name is stays unknown
      return this.failed(found.error, errorTexts.sign_up_outcome_unknown);
    }
    return { kind: "error", text: errorTexts.sign_up_name_not_available, retryAfterMillis: 0 };
  }

  /** One press of a wallet's button. A wallet's own failure (no extension, a refused signature) is thrown as it is. */
  async wallet(form: WalletSignUp): Promise<SignUpOutcome> {
    const waits = this.walletWaitsFor(form.networkName);
    if (form.nameTaken && !waits) {
      this.walletWaiting = null;
      return this.discoverWallet(form);
    }
    let payload: WalletAuthPayload | null;
    if (waits) {
      // owner decision 6: the same signed request, no second signature
      payload = this.walletWaiting!.payload;
    } else {
      this.walletWaiting = null;
      payload = await form.sign();
      if (!payload) {
        return { kind: "error", text: "Failed to get wallet signature", retryAfterMillis: 0 };
      }
    }
    const result = await this.api.createNetwork({
      user_name: form.networkName,
      network_name: form.networkName,
      terms: true,
      wallet_auth: payload,
    });
    if (!result.error) {
      this.walletWaiting = null;
      if (result.network?.by_jwt) {
        return { kind: "signed_in", jwt: result.network.by_jwt };
      }
      return { kind: "error", text: errorTexts.api_error_failed, retryAfterMillis: 0 };
    }
    if (failureMayHaveRun(result.error) || result.error.kind === ApiErrorKindRetryShortly) {
      // the sign-up waits to resume with this very request
      this.walletWaiting = { networkName: form.networkName, payload };
      return this.failed(result.error, errorTexts.sign_up_outcome_unknown);
    }
    this.walletWaiting = null;
    if (result.error.status === 409) {
      return this.discoverWallet(form);
    }
    return this.failed(result.error, errorTexts.sign_up_outcome_unknown);
  }

  /** The name is taken, maybe by the wallet's own new network: a wallet sign-in
   * finds it (a new challenge is fine for a sign-in). */
  private async discoverWallet(form: WalletSignUp): Promise<SignUpOutcome> {
    const signed = await form.sign();
    if (signed) {
      const found = await this.api.loginWithWallet(signed);
      if (!found.error && found.network?.by_jwt) {
        return { kind: "signed_in", jwt: found.network.by_jwt };
      }
      if (found.error?.kind) {
        return this.failed(found.error, errorTexts.sign_up_outcome_unknown);
      }
    }
    return { kind: "error", text: errorTexts.sign_up_name_not_available, retryAfterMillis: 0 };
  }

  /** The line for a sign-up's error that is not a discovery's. */
  private failed(error: ApiError, unknownText: string): SignUpOutcome {
    const retryAfterMillis =
      error.kind === ApiErrorKindRetryShortly ? (error.retryAfterMillis ?? 0) : 0;
    if (!failureMayHaveRun(error) && error.kind && error.status !== undefined) {
      // a refusal by status: worded by the manager, never the body
      if (error.status === 429) {
        return { kind: "error", text: errorTexts.sign_up_too_many, retryAfterMillis };
      }
      if (400 <= error.status && error.status < 500) {
        return { kind: "error", text: errorTexts.sign_up_refused, retryAfterMillis };
      }
    }
    return { kind: "error", text: errorResultText(error, unknownText), retryAfterMillis };
  }
}
