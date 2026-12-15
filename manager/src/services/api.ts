/**
 * API service layer with comprehensive error handling and type validation
 * All functions return the original response types for backward compatibility
 * Enhanced with safe JSON parsing and proper error handling
 */

import type {
  AuthResponse,
  Client,
  ClientsResponse,
  RemoveClientResponse,
  Provider,
  StatsResponse,
  LeaderboardEntry,
  LeaderboardResponse,
  NetworkRanking,
  WalletStatsResponse,
  NetworkUserResponse,
  ProviderLocationsResponse,
  PasswordLoginResponse,
  CreateAuthCodeResponse,
  CustomerPortalResponse,
  PasswordResetResponse,
  LocationSpec,
  LocationGroup,
  Device,
  NetworkUser,
  WalletStats,
  WalletStatsEntry,
  ProviderLocation,
  AccountPayment,
  AccountPaymentsResponse,
  AccountPoint,
  AccountPointsResponse,
  AccountEpochsResponse,
  NetworkReliabilityResponse,
  RedeemedTransferBalanceCodesResponse,
  RedeemTransferBalanceCodeResponse,
  SubscriptionBalanceResponse,
  AuthClientRequest,
  AuthClientResponse,
  WalletAuthPayload,
  WalletAuthChallengeRequest,
  WalletAuthChallengeResponse,
  WalletLoginResponse,
  NetworkCreateRequest,
  NetworkCreateResponse,
  NetworkCheckResponse,
  VerifySendResponse,
  VerifyResponse,
  CreateApiKeyResult,
  GetApiKeysResult,
  DeleteApiKeyResult,
  ApiKeyMetadata,
  SeedphraseLoginResponse,
  InstantNetworkCreateResponse,
  SeedphraseResponse,
  AddAuthMethodRequest,
  AuthMethodMutationResponse,
  NetworkNameChangeResponse,
  RemoveClientsResponse,
} from "./types";
import {
  ApiErrorKindFailed,
  apiErrorKindFor,
  apiErrorKindOfOperationFailure,
  apiErrorRetryAfterMillisFor,
  type ApiErrorKind,
} from "./apiErrorKind";
import { ApiHttpError, retryAfterMillisOf } from "./apiHttpError";
import { errorTexts, failureText } from "./errorText";
import { serverMark } from "./sessionBinding";
import {
  SignUpResume,
  newIdempotencyKey,
  type NetworkCreateArgs,
  type PendingSignUp,
  type SignUpResumeStore,
} from "./signUpResume";

/** Build-time default API base (VITE_API_BASE env override, else production) */
export const DEFAULT_API_BASE =
  import.meta.env.VITE_API_BASE ?? "https://api.bringyour.com";

/** localStorage key for the user's custom API server override */
export const CUSTOM_API_BASE_KEY = "urApiBase";

/**
 * The API base used for every request. A custom server set from the sign-in
 * page (stored in localStorage, like the iOS/Android network-server sheet)
 * takes precedence over the build-time default. Read per-request so changes
 * apply without a reload.
 */
export function getApiBase(): string {
  try {
    const custom = localStorage.getItem(CUSTOM_API_BASE_KEY);
    if (custom) return custom;
  } catch {
    // localStorage unavailable (e.g. privacy mode) — fall through to default
  }
  return DEFAULT_API_BASE;
}

/*
 * Idempotency keys
 *
 * The api runs a POST that carries an idempotency key, to a route that
 * deduplicates, at most once for that key, and answers a repeat of the key
 * with the first request's answer (the server's router/idempotency.go). So a
 * retry after a lost answer gets that answer, instead of a second account, a
 * second verification code, a second client or key, a replaced recovery
 * phrase, or a redeem refused as an unknown code.
 *
 * Every POST of this file to a route the server keys (its
 * routeidempotency/routes.go) goes through idempotentPost: sign-up (through
 * signUps, below), the three sign-ins, verify-send, password-reset,
 * code-create, api-key, generate- and regenerate-seedphrase, auth-client,
 * redeem-balance-code and remove-clients (WEB-8).
 * tests/idempotency-keys.test.mjs fails for a keyed route sent with a plain
 * fetch.
 *
 * One key per operation, and the user's action decides where an operation
 * starts: each call of these helpers is one operation (IdempotentOperation),
 * and the manager calls each once per press of its button. A user who presses
 * again starts a new operation, with a new key, even when the request is the
 * same. The one exception is a sign-up whose outcome is unknown, which resumes
 * with its key (services/signUpResume.ts, owner decision 3). Inside its
 * operation, a request whose outcome is unknown (no answer, an answer that did
 * not arrive whole, or the server's 409 idempotency_in_progress) is sent again
 * with the same key, until the operation's deadline. Any other answer ends the
 * operation and goes to the caller, as before keys: a success, a final
 * refusal, or an answer the server does not keep for the key (a refused
 * credential, a rate limit, a server error). At the deadline, or on the
 * server's 409 idempotency_outcome_unknown, the operation has failed with its
 * outcome unknown: the call reports that, and nothing is sent for it again. No
 * request starts after the deadline, however late a timer fires (WEB-9). Two
 * requests in flight never share a key. This mirrors connect's
 * IdempotentOperation (api_idempotency.go) and the sdk's TypeScript one. A
 * server that does not deduplicate ignores the key.
 *
 * A call's failure comes back as its result's `error` (apiFailureOf): its kind
 * (services/apiErrorKind.ts) and the manager's own words for it, never the
 * failure's text, which goes to the console only (WEB-4, owner decisions 1
 * and 5).
 */

/** The header the key is sent in. The server also takes the IETF draft's
 * Idempotency-Key; URnetwork's clients send this one until every server
 * deduplicates. */
export const IDEMPOTENCY_KEY_HEADER = "X-UR-Idempotency-Key";

/** Tunables of the operations of this file's keyed POSTs. */
export interface IdempotentOperationSettings {
  /**
   * Whether keyed POSTs carry a key. False sends each keyed POST once, as
   * before keys, and a sign-up never waits to resume.
   *
   * The rollout gate (owner decision 16): this stays false until both are
   * live,
   * - idempotency.yml (the server's pepper) in every vault: without it the
   *   server answers every keyed sign-up, regenerate-seedphrase and redeem
   *   with 503;
   * - warp's CORS on every edge: X-UR-Idempotency-Key in
   *   Access-Control-Allow-Headers, and Retry-After exposed. A browser sends
   *   the key's header only after the api's preflight allows it, and refuses
   *   the request otherwise, so before that every keyed call would spin for
   *   the operation's minute and end as an unknown outcome, with nothing
   *   sent. Check it with a real preflight from https://manager.bringyour.com.
   *
   * All twelve keyed routes key correctly once it flips
   * (tests/idempotency-keys.test.mjs runs them both ways).
   */
  sendKeys: boolean;
  /**
   * How long an operation runs, its retries included, in milliseconds from
   * its start: a minute, as the sdk's keyed calls (owner decision 4) and the
   * server's claim of a key's first copy, and well before the server's
   * shortest record of an answer (5 minutes), so no retry outlives the answer
   * it asks for. At its end the operation has failed. Non-positive ends it at
   * its first outcome that is unknown. No timer of the manager's own cuts a
   * keyed call shorter (owner decision 8).
   */
  timeoutMillis: number;
  /**
   * The first wait before a retry, in milliseconds, doubled per retry up to
   * retryMaxIntervalMillis. A longer Retry-After from the server is waited
   * instead. Non-positive makes no retry: the first outcome that is unknown
   * fails the operation.
   */
  retryIntervalMillis: number;
  /** The longest wait between retries, unless the server asks for longer. */
  retryMaxIntervalMillis: number;
}

/** A new instance on every call. */
export function defaultIdempotentOperationSettings(): IdempotentOperationSettings {
  return {
    sendKeys: false,
    timeoutMillis: 60 * 1000,
    // the server answers a copy in progress with Retry-After: 1
    retryIntervalMillis: 1000,
    retryMaxIntervalMillis: 10 * 1000,
  };
}

/** What an answer means for its operation. */
export type IdempotencyOutcome =
  // a success or a final refusal (one the caller discards included): the
  // key's answer, which ends the operation
  | "answered"
  // an answer the server does not keep for the key (a refused credential, a
  // payment quote, a rate limit, a server error): the call returns it
  | "notFinal"
  // no answer yet (no status, or another copy in progress): retry with the key
  | "unknown"
  // the server cannot tell: a copy of the request ended without an answer
  | "outcomeLost";

/**
 * The outcome of an answer with `status` (null for no answer) and, for a 409,
 * the `code` of its JSON body, as the server keeps answers for a key: a status
 * it keeps is an answer, and one it gives back for a retry is not final.
 */
export function idempotencyOutcomeOf(
  status: number | null,
  code: string | null,
): IdempotencyOutcome {
  if (status === null) return "unknown";
  if (status === 409) {
    switch (code) {
      case "idempotency_in_progress":
        return "unknown";
      case "idempotency_answer_not_retained":
        // it ran, and does not run again under the key
        return "answered";
      case "idempotency_outcome_unknown":
        return "outcomeLost";
    }
    // the handler's own conflict
    return "notFinal";
  }
  if (status < 200) return "notFinal";
  if (status < 400) return "answered";
  if ([401, 402, 403, 408, 412, 425, 429].includes(status)) return "notFinal";
  if (status < 500) return "answered";
  return "notFinal";
}

/** What the last request of an operation that failed got (the sdk's shape). */
export interface IdempotentOperationLastOutcome {
  /** the answer's status, absent when it got none */
  status?: number;
  /** the `code` of a 409 answer's JSON body */
  code?: string;
  /** the answer's Retry-After, in milliseconds */
  retryAfterMillis?: number;
  /** the request was cut off by the operation's deadline with no answer, so it may still run */
  timedOut?: boolean;
  /** the error the request failed with, when it got no answer */
  error?: unknown;
}

/** The message of an operation that failed with its outcome unknown: for a log, never for display. */
export const IDEMPOTENT_OPERATION_FAILED_MESSAGE =
  "The request may or may not have completed. Check before trying again.";

/**
 * The operation ended without a definitive answer: its deadline passed while
 * the outcome was unknown, or the server answered that it cannot know it.
 * The request may or may not have taken effect. Its kind (`apiErrorKind`,
 * which apiErrorKindFor reads) is "in_progress" when its last answer was
 * another copy in progress or its last request was cut off by the deadline,
 * else "outcome_unknown"; `retryAfterMillis` is the server's last
 * Retry-After. A user who tries again starts a new operation.
 */
export class IdempotentOperationFailedError extends Error {
  readonly lastOutcome: IdempotentOperationLastOutcome;
  /** the failure's kind (services/apiErrorKind.ts) */
  readonly apiErrorKind: ApiErrorKind;
  /** the last answer's Retry-After, in milliseconds; 0 for none */
  readonly retryAfterMillis: number;

  constructor(lastOutcome: IdempotentOperationLastOutcome = {}) {
    super(IDEMPOTENT_OPERATION_FAILED_MESSAGE);
    this.name = "IdempotentOperationFailedError";
    this.lastOutcome = lastOutcome;
    this.apiErrorKind = apiErrorKindOfOperationFailure(lastOutcome);
    this.retryAfterMillis = Math.max(0, lastOutcome.retryAfterMillis ?? 0);
  }
}

/** The clock an operation reads its deadline from and waits on. */
export interface IdempotentOperationClock {
  /** monotonic milliseconds */
  now: () => number;
  sleep: (millis: number) => Promise<void>;
}

/** The real clock; tests replace its fields. */
export const idempotentOperationClock: IdempotentOperationClock = {
  now: () => performance.now(),
  sleep: (millis) =>
    new Promise<void>((resolve) => {
      setTimeout(() => resolve(), millis);
    }),
};

/** The `code` of a refusal's JSON body, null when it has none. */
function idempotencyRefusalCode(body: string): string | null {
  try {
    const parsed: unknown = JSON.parse(body);
    if (parsed !== null && typeof parsed === "object" && "code" in parsed) {
      const code = (parsed as { code: unknown }).code;
      return typeof code === "string" ? code : null;
    }
  } catch {
    // not JSON: the handler's own answer
  }
  return null;
}

/**
 * One operation the user started, with a key of its own (see the comment
 * above). It sends one request at a time. `key` is a key kept from an earlier
 * operation that never got a definitive answer, to resume it: only a sign-up
 * does that (services/signUpResume.ts), for the same body and within the
 * server's record of the key; left out, the operation draws a new key. Its
 * deadline starts at its own start either way.
 */
export class IdempotentOperation {
  readonly key: string;
  private readonly settings: IdempotentOperationSettings;
  private readonly clock: IdempotentOperationClock;
  /** the operation fails when the clock reaches this */
  private readonly deadline: number;
  private inFlight = false;
  private ended = false;

  constructor(
    settings: IdempotentOperationSettings,
    clock: IdempotentOperationClock = idempotentOperationClock,
    key?: string,
  ) {
    if (key !== undefined && key === "") {
      throw new Error("a kept key is not empty");
    }
    this.settings = settings;
    this.clock = clock;
    this.key = key ?? crypto.randomUUID();
    this.deadline = clock.now() + settings.timeoutMillis;
  }

  /**
   * Sends the POST with the operation's key, and sends it again with the same
   * key while its outcome is unknown, until the deadline. Resolves to the
   * answer that ends the operation, its body unread; rejects with
   * IdempotentOperationFailedError when the operation failed with its outcome
   * unknown. No request outlives the deadline, and none starts after it,
   * however late the wait before it ended (a hidden tab's timers, a laptop
   * that slept). A caller's abort (init.signal) ends the operation with the
   * abort's error.
   */
  async post(url: string, init: RequestInit): Promise<Response> {
    if (this.ended) throw new Error("the operation already ended");
    if (this.inFlight) throw new Error("a request of the operation is in flight");
    this.inFlight = true;
    try {
      let retryInterval = this.settings.retryIntervalMillis;
      let lastOutcome: IdempotentOperationLastOutcome = {};
      for (;;) {
        if (0 < this.settings.timeoutMillis && this.deadline <= this.clock.now()) {
          // a late timer: the deadline passed while the operation waited
          this.ended = true;
          throw new IdempotentOperationFailedError(lastOutcome);
        }
        const headers = new Headers(init.headers);
        headers.set(IDEMPOTENCY_KEY_HEADER, this.key);
        const attempt = new AbortController();
        let timedOut = false;
        const abort = () => attempt.abort();
        const timeout = () => {
          timedOut = true;
          attempt.abort();
        };
        init.signal?.addEventListener("abort", abort);
        if (init.signal?.aborted) attempt.abort();
        const deadlineTimer =
          0 < this.settings.timeoutMillis
            ? setTimeout(timeout, Math.max(0, this.deadline - this.clock.now()))
            : undefined;
        let response: Response | null = null;
        try {
          response = await fetch(url, { ...init, headers, signal: attempt.signal });
          // the body is part of the answer: one that does not arrive whole is
          // no answer, and the clone leaves the body for the caller
          const body = await response.clone().text();
          lastOutcome = {
            status: response.status,
            retryAfterMillis: retryAfterMillisOf(response),
            code:
              response.status === 409
                ? (idempotencyRefusalCode(body) ?? undefined)
                : undefined,
          };
        } catch (error) {
          if (init.signal?.aborted) throw error;
          response = null;
          lastOutcome = { error, timedOut };
        } finally {
          clearTimeout(deadlineTimer);
          init.signal?.removeEventListener("abort", abort);
        }
        switch (idempotencyOutcomeOf(lastOutcome.status ?? null, lastOutcome.code ?? null)) {
          case "answered":
          case "notFinal":
            this.ended = true;
            return response as Response;
          case "outcomeLost":
            this.ended = true;
            throw new IdempotentOperationFailedError(lastOutcome);
        }
        // unknown: send again with the same key while the deadline allows
        const wait = Math.max(retryInterval, lastOutcome.retryAfterMillis ?? 0);
        if (
          retryInterval <= 0 ||
          this.settings.timeoutMillis <= 0 ||
          this.deadline <= this.clock.now() + wait
        ) {
          this.ended = true;
          throw new IdempotentOperationFailedError(lastOutcome);
        }
        await this.clock.sleep(wait);
        if (init.signal?.aborted) {
          this.ended = true;
          throw new Error("the request was aborted");
        }
        retryInterval = Math.min(
          2 * retryInterval,
          Math.max(retryInterval, this.settings.retryMaxIntervalMillis),
        );
      }
    } finally {
      this.inFlight = false;
    }
  }
}

/** The settings of this file's operations, read on every keyed POST. */
export const idempotentOperationSettings = defaultIdempotentOperationSettings();

/**
 * Whether a keyed POST to `base` carries a key: only while keys are sent, only
 * to the build's own api server (DEFAULT_API_BASE), never to a custom one,
 * whose CORS preflight may not allow the key's header, and only with
 * crypto.randomUUID (a page that is not a secure context has none).
 */
export function keysSent(base: string = getApiBase()): boolean {
  return (
    idempotentOperationSettings.sendKeys &&
    base === DEFAULT_API_BASE &&
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  );
}

/**
 * One call is one operation: a POST to `route` on the api server (getApiBase),
 * which deduplicates it by idempotency key, under a new operation's key
 * (IdempotentOperation), or under `key`, one kept to resume a sign-up. Without
 * a key (keysSent) the POST is sent once, as before keys.
 */
async function idempotentPost(
  route: string,
  init: RequestInit,
  key?: string,
): Promise<Response> {
  const base = getApiBase();
  const url = `${base}${route}`;
  if (!keysSent(base)) {
    return fetch(url, init);
  }
  return new IdempotentOperation(
    idempotentOperationSettings,
    idempotentOperationClock,
    key,
  ).post(url, init);
}

/**
 * A call's failure as its result's `error`: the kind apiErrorKindFor reads off
 * it, the server's wait, and the manager's own words for the kind as its
 * `message` (services/errorText.ts). The failure's own text (the browser's
 * transport error, a body, the operation's message) is not in it: the helper
 * that failed logs it.
 */
export interface ApiFailure {
  message: string;
  kind: ApiErrorKind;
  retryAfterMillis: number;
  /** the status the server answered with, when it answered */
  status?: number;
  /** the `code` of the server's answer (its JSON body), when it has one */
  code?: string;
}

export function apiFailureOf(error: unknown): ApiFailure {
  const kind = apiErrorKindFor(error) || ApiErrorKindFailed;
  const failure: ApiFailure = {
    message: failureText(kind),
    kind,
    retryAfterMillis: apiErrorRetryAfterMillisFor(error),
  };
  if (error instanceof ApiHttpError) {
    failure.status = error.status;
    if (error.code) failure.code = error.code;
  } else if (error instanceof IdempotentOperationFailedError && error.lastOutcome.code) {
    failure.code = error.lastOutcome.code;
  }
  return failure;
}

/** The answer `response`, which is not a success, as the error a call throws:
 * its body is read for the log and its code, and never shown. */
async function httpErrorOf(response: Response, label: string): Promise<ApiHttpError> {
  let text = "";
  try {
    text = await response.text();
  } catch {
    // an answer cut short says only its status
  }
  let body: unknown = text;
  try {
    body = text.trim() === "" ? text : JSON.parse(text);
  } catch {
    // not JSON: the handler's own text
  }
  console.error(label, response.status, response.statusText, text);
  return new ApiHttpError(response.status, body, retryAfterMillisOf(response));
}

/** The answer `response`, which is not a success, as a call's result's `error`. */
async function answerFailure(response: Response, label: string): Promise<ApiFailure> {
  return apiFailureOf(await httpErrorOf(response, label));
}

/**
 * Safely parse JSON response with fallback to text on error
 * Prevents application crashes from malformed JSON
 */
async function safeJsonParse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');

  // Handle empty responses (204 No Content)
  if (response.status === 204) {
    return {} as T;
  }

  // Only attempt JSON parsing if content-type is JSON
  if (contentType && contentType.includes('application/json')) {
    try {
      const text = await response.text();
      if (!text || text.trim() === '') {
        return {} as T;
      }
      return JSON.parse(text) as T;
    } catch (error) {
      console.error('JSON parse error:', error);
      // eslint-disable-next-line preserve-caught-error -- ES2020's Error takes no cause
      throw new Error('Failed to parse response as JSON');
    }
  }

  // Non-JSON response
  const text = await response.text();
  throw new Error(`Expected JSON response but got: ${text.substring(0, 100)}`);
}

/**
 * The request id of each code this page tried to redeem and got no answer for
 * (POST /auth/code-login takes its natural key from the body's request_id,
 * WEB-12): one per code, so a retry of the code sends the same id and the
 * server answers it as it answered the first, and none once an answer came.
 */
const codeLoginRequestIds = new Map<string, string>();

/**
 * Authentication API - Login with authentication code
 * @param authCode - The authentication code to log in with
 * @returns AuthResponse containing JWT token or error
 */
export const login = async (authCode: string): Promise<AuthResponse> => {
  // the code's own request id: a retry of the same code after a lost answer
  // gets the first answer, instead of the single-use code refused as used
  let requestId = codeLoginRequestIds.get(authCode);
  if (requestId === undefined) {
    requestId = newIdempotencyKey();
    codeLoginRequestIds.set(authCode, requestId);
  }
  try {
    const response = await fetch(`${getApiBase()}/auth/code-login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_code: authCode,
        request_id: requestId,
      }),
    });

    if (!response.ok) {
      const error = await answerFailure(response, "Login failed:");
      // a refusal is the code's answer; a server error is not kept, and the
      // same id may be sent again
      if (response.status < 500) codeLoginRequestIds.delete(authCode);
      return { error };
    }

    const answer = await safeJsonParse<AuthResponse>(response);
    codeLoginRequestIds.delete(authCode);
    return answer;
  } catch (error) {
    console.error("Login error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Email/Password login API. One call is one operation (idempotentPost): a
 * request whose answer is lost is sent again with the call's key, which opens
 * no second session.
 * @param userAuth - User email or username
 * @param password - User password
 * @returns PasswordLoginResponse with network info or error
 */
export const loginWithPassword = async (
  userAuth: string,
  password: string
): Promise<PasswordLoginResponse> => {
  try {
    const response = await idempotentPost("/auth/login-with-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_auth: userAuth,
        password: password,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Password login failed:"),
      };
    }

    return await safeJsonParse<PasswordLoginResponse>(response);
  } catch (error) {
    console.error("Password login error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Wallet-based login using Solana signature verification. One call is one
 * operation (idempotentPost), as loginWithPassword.
 * @param payload - Wallet address, signed message, and signature
 * @returns WalletLoginResponse with network JWT or error
 */
export const loginWithWallet = async (
  payload: WalletAuthPayload
): Promise<WalletLoginResponse> => {
  try {
    const response = await idempotentPost("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        wallet_auth: payload,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Wallet login failed:"),
      };
    }

    return await safeJsonParse<WalletLoginResponse>(response);
  } catch (error) {
    console.error("Wallet login error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Request a server-issued wallet authentication challenge.
 * The user must sign the returned `message_template`.
 */
export const fetchWalletChallenge = async (
  request: WalletAuthChallengeRequest
): Promise<WalletAuthChallengeResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/wallet-challenge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      return {
        success: false,
        error: await answerFailure(response, "fetchWalletChallenge failed:"),
      };
    }

    // the server answers { challenge, timestamp, expires_in, message_template }
    // or { error }, without a success flag
    const data = await safeJsonParse<{
      challenge?: string;
      timestamp?: number;
      expires_in?: number;
      message_template?: string;
      error?: { message?: string };
    }>(response);
    if (
      data.error ||
      !data.challenge ||
      !data.message_template ||
      typeof data.timestamp !== "number"
    ) {
      return {
        success: false,
        error: {
          message: data.error?.message || "Invalid wallet challenge response",
        },
      };
    }
    return {
      success: true,
      challenge: data.challenge,
      timestamp: data.timestamp,
      expires_in: data.expires_in ?? 0,
      message_template: data.message_template,
    };
  } catch (error) {
    console.error("Wallet challenge error:", error);
    return {
      success: false,
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get network user information
 * @param token - JWT authentication token
 * @param signal - Optional: aborts the request
 * @returns NetworkUserResponse with user info or error
 */
export const fetchNetworkUser = async (
  token: string,
  signal?: AbortSignal
): Promise<NetworkUserResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/network/user`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      ...(signal ? { signal } : {}),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Fetch network user failed:"),
      };
    }

    return await safeJsonParse<NetworkUserResponse>(response);
  } catch (error) {
    console.error("Fetch network user error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * The lists the api answers a page at a time: GET /network/clients and GET
 * /account/points with `limit` and `cursor`. A page names the next page's
 * cursor in `next_cursor`, which is absent on the last page. A server before
 * pages answers the first page's request with the whole list and no next
 * cursor, and the read ends there. Without `limit` or `cursor` the api answers
 * the whole list in one answer, which grows with the network without bound.
 */
interface ListPage {
  next_cursor?: string | null;
  error?: { message: string };
}

/** the largest page of each list the api answers */
export const NETWORK_CLIENTS_PAGE_LIMIT = 500;
export const ACCOUNT_POINTS_PAGE_LIMIT = 1000;
/** pages of one read, at most: a cursor that never ends fails the read */
const LIST_PAGE_MAX_COUNT = 10000;

/**
 * Reads the list at `path` from its first page until a page names no next
 * cursor, `limit` a page, and returns every page's rows (`rowsOf`), in order.
 * A refused page ends the read with no rows and the refusal as a call's
 * failure (answerFailure, logged under `label`), as a refused list did; a page
 * that carries an `error` ends the read with the rows so far and that error. A
 * next cursor seen before, or more than LIST_PAGE_MAX_COUNT pages, throws, and
 * the caller's failure is its kind (apiFailureOf), rather than read forever.
 */
async function fetchListPages<P extends ListPage, T>(
  path: string,
  limit: number,
  headers: Record<string, string>,
  rowsOf: (page: P) => T[],
  label: string,
): Promise<{ rows: T[]; error?: ApiFailure | { message: string } }> {
  const rows: T[] = [];
  const seenCursors = new Set<string>();
  let cursor = "";
  for (let i = 0; i < LIST_PAGE_MAX_COUNT; i += 1) {
    const query = new URLSearchParams({ limit: String(limit) });
    if (cursor) {
      query.set("cursor", cursor);
    }
    const response = await fetch(`${getApiBase()}${path}?${query}`, {
      method: "GET",
      headers,
    });
    if (!response.ok) {
      return { rows: [], error: await answerFailure(response, label) };
    }
    const page = await safeJsonParse<P>(response);
    for (const row of rowsOf(page)) {
      rows.push(row);
    }
    if (page.error) {
      return { rows, error: page.error };
    }
    cursor = typeof page.next_cursor === "string" ? page.next_cursor : "";
    if (!cursor) {
      return { rows };
    }
    if (seenCursors.has(cursor)) {
      break;
    }
    seenCursors.add(cursor);
  }
  throw new Error(`The ${path} list did not end.`);
}

/** a page of GET /network/clients */
interface ClientsPage extends ListPage {
  clients?: Client[];
}

/**
 * Get all clients for the authenticated user, read a page at a time
 * @param token - JWT authentication token
 * @returns ClientsResponse with array of clients or error
 */
export const fetchClients = async (token: string): Promise<ClientsResponse> => {
  try {
    const { rows, error } = await fetchListPages<ClientsPage, Client>(
      "/network/clients",
      NETWORK_CLIENTS_PAGE_LIMIT,
      {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      (page) => (Array.isArray(page.clients) ? page.clients : []),
      "Fetch clients failed:",
    );
    return { clients: rows, error };
  } catch (error) {
    console.error("Fetch clients error:", error);
    return {
      clients: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * Remove a client from the network
 * @param token - JWT authentication token
 * @param clientId - ID of client to remove
 * @param abortSignal - Optional abort signal for cancellation
 * @returns RemoveClientResponse with error if failed
 */
export const removeClient = async (
  token: string,
  clientId: string,
  abortSignal?: AbortSignal
): Promise<RemoveClientResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/network/remove-client`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
      }),
      signal: abortSignal,
    });

    if (!response.ok) {
      return {
        error: {
          ...(await answerFailure(response, "Remove client failed:")),
          isAborted: false,
        },
      };
    }

    return await safeJsonParse<RemoveClientResponse>(response);
  } catch (error) {
    console.error("Remove client error:", error);
    return {
      error: {
        ...apiFailureOf(error),
        isAborted: error instanceof Error && error.name === "AbortError",
      },
    };
  }
};

/**
 * Get provider statistics for the network
 * @param token - JWT authentication token
 * @returns StatsResponse with provider stats or error
 */
export const fetchProviderStats = async (
  token: string
): Promise<StatsResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/stats/providers`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        created_time: new Date().toISOString(),
        providers: [],
        error: await answerFailure(response, "Fetch stats failed:"),
      };
    }

    const data = await safeJsonParse<StatsResponse>(response);

    // Ensure providers is always an array
    return {
      created_time: data.created_time || new Date().toISOString(),
      providers: Array.isArray(data.providers) ? data.providers : [],
      error: data.error,
    };
  } catch (error) {
    console.error("Fetch stats error:", error);
    return {
      created_time: new Date().toISOString(),
      providers: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get network leaderboard
 * @param token - JWT authentication token
 * @returns LeaderboardResponse with leaderboard entries or error
 */
export const fetchLeaderboard = async (
  token: string
): Promise<LeaderboardResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/stats/leaderboard`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      return {
        earners: [],
        error: await answerFailure(response, "fetchLeaderboard failed:"),
      };
    }

    const data = await safeJsonParse<LeaderboardResponse>(response);

    // Ensure earners is always an array
    return {
      earners: Array.isArray(data.earners) ? data.earners : [],
      error: data.error,
    };
  } catch (error) {
    console.error("Fetch leaderboard error:", error);
    return {
      earners: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get current user's network ranking
 * @param token - JWT authentication token
 * @returns NetworkRanking with rank info or error
 */
export const fetchNetworkRanking = async (
  token: string
): Promise<NetworkRanking> => {
  try {
    const response = await fetch(`${getApiBase()}/network/ranking`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        network_ranking: {
          net_mib_count: 0,
          leaderboard_rank: 0,
          leaderboard_public: false,
        },
        error: await answerFailure(response, "fetchNetworkRanking failed:"),
      };
    }

    return await safeJsonParse<NetworkRanking>(response);
  } catch (error) {
    console.error("Fetch network ranking error:", error);
    return {
      network_ranking: {
        net_mib_count: 0,
        leaderboard_rank: 0,
        leaderboard_public: false,
      },
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get all provider locations
 * @returns ProviderLocationsResponse with location data or error
 */
export const fetchProviderLocations =
  async (): Promise<ProviderLocationsResponse> => {
    try {
      const response = await fetch(
        `${getApiBase()}/network/provider-locations`,
        {
          method: "GET",
          headers: {
            Accept: "*/*",
          },
        }
      );

      if (!response.ok) {
        return {
          specs: [],
          groups: [],
          locations: [],
          devices: [],
          error: await answerFailure(response, "fetchProviderLocations failed:"),
        };
      }

      const data = await safeJsonParse<ProviderLocationsResponse>(response);

      // Ensure all arrays are actually arrays
      return {
        specs: Array.isArray(data.specs) ? data.specs : [],
        groups: Array.isArray(data.groups) ? data.groups : [],
        locations: Array.isArray(data.locations) ? data.locations : [],
        devices: Array.isArray(data.devices) ? data.devices : [],
        error: data.error,
      };
    } catch (error) {
      console.error("Fetch provider locations error:", error);
      return {
        specs: [],
        groups: [],
        locations: [],
        devices: [],
        error: apiFailureOf(error),
      };
    }
  };

/**
 * Find provider locations by search query
 * @param query - Search query string
 * @returns ProviderLocationsResponse with matching locations or error
 */
export const findProviderLocations = async (
  query: string
): Promise<ProviderLocationsResponse> => {
  try {
    const response = await fetch(
      `${getApiBase()}/network/find-provider-locations`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          max_distance_fraction: 1,
          enable_max_distance_fraction: true,
        }),
      }
    );

    if (!response.ok) {
      return {
        specs: [],
        groups: [],
        locations: [],
        devices: [],
        error: await answerFailure(response, "findProviderLocations failed:"),
      };
    }

    const data = await safeJsonParse<ProviderLocationsResponse>(response);

    // Ensure all arrays are actually arrays
    return {
      specs: Array.isArray(data.specs) ? data.specs : [],
      groups: Array.isArray(data.groups) ? data.groups : [],
      locations: Array.isArray(data.locations) ? data.locations : [],
      devices: Array.isArray(data.devices) ? data.devices : [],
      error: data.error,
    };
  } catch (error) {
    console.error("Find provider locations error:", error);
    return {
      specs: [],
      groups: [],
      locations: [],
      devices: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get wallet statistics (data transfer earnings)
 * @param token - JWT authentication token
 * @returns WalletStatsResponse with paid/unpaid bytes or error
 */
export const fetchWalletStats = async (
  token: string
): Promise<WalletStatsResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/transfer/stats`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        paid_bytes_provided: 0,
        unpaid_bytes_provided: 0,
        error: await answerFailure(response, "fetchWalletStats failed:"),
      };
    }

    const data = await safeJsonParse<WalletStatsResponse>(response);

    // Ensure numeric fields are numbers
    return {
      paid_bytes_provided: typeof data.paid_bytes_provided === 'number' ? data.paid_bytes_provided : 0,
      unpaid_bytes_provided: typeof data.unpaid_bytes_provided === 'number' ? data.unpaid_bytes_provided : 0,
      error: data.error,
    };
  } catch (error) {
    console.error("Fetch wallet stats error:", error);
    return {
      paid_bytes_provided: 0,
      unpaid_bytes_provided: 0,
      error: apiFailureOf(error),
    };
  }
};

/**
 * What createAuthCode says about an answer it cannot use: fixed text, so
 * nothing in the message, or in the log line made from it, comes from the answer.
 */
const AUTH_CODE_ANSWER_NOT_JSON =
  "Expected JSON response but got a different content type";
const AUTH_CODE_ANSWER_UNREADABLE = "Failed to parse response as JSON";

/**
 * Read the answer to POST /auth/code-create. Its body is the credential
 * itself, so nothing taken from it may reach a thrown message, a returned
 * message or a log line: an answer that is not declared as JSON, cannot be read
 * or does not parse is one of the two fixed messages above, and the parser's
 * own error (which can quote the text it stopped at) is dropped.
 */
async function readAuthCodeAnswer(
  response: Response
): Promise<CreateAuthCodeResponse> {
  // Handle empty responses (204 No Content)
  if (response.status === 204) {
    return {};
  }

  let text: string;
  try {
    text = await response.text();
  } catch {
    throw new Error(AUTH_CODE_ANSWER_UNREADABLE);
  }

  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    throw new Error(AUTH_CODE_ANSWER_NOT_JSON);
  }
  if (text.trim() === "") {
    return {};
  }
  try {
    return JSON.parse(text) as CreateAuthCodeResponse;
  } catch {
    throw new Error(AUTH_CODE_ANSWER_UNREADABLE);
  }
}

/**
 * Create a new authentication code. One call is one operation
 * (idempotentPost): a request whose answer is lost is sent again with the
 * call's key, which mints no second code.
 * @param token - JWT authentication token
 * @param durationMinutes - How long the code is valid (in minutes)
 * @param uses - Number of times the code can be used
 * @param signal - Optional: aborts the request
 * @returns CreateAuthCodeResponse with new code or error. The answer holds the
 * code, so one that cannot be read is reported with fixed text only (see
 * readAuthCodeAnswer).
 */
export const createAuthCode = async (
  token: string,
  durationMinutes: number,
  uses: number,
  signal?: AbortSignal
): Promise<CreateAuthCodeResponse> => {
  try {
    const response = await idempotentPost("/auth/code-create", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        duration_minutes: durationMinutes,
        uses: uses,
      }),
      ...(signal ? { signal } : {}),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Create auth code failed:"),
      };
    }

    return await readAuthCodeAnswer(response);
  } catch (error) {
    console.error("Create auth code error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/** An answer to POST /stripe/customer-portal that can't be read. The body holds a sign-in link, so none of it is quoted. */
const CUSTOMER_PORTAL_ANSWER_UNREADABLE =
  "Could not read the billing portal answer. Please try again.";

/**
 * Ask for a billing portal session for the signed-in network's own Stripe
 * customer (POST /stripe/customer-portal), the way ur.io and the apps open the
 * portal. The link signs the customer in and expires minutes after it is made,
 * so it is asked for on each press, and it never reaches a log line or a
 * message. A network with no Stripe customer is answered with the error code
 * "no_customer".
 * @param token - JWT authentication token
 * @returns CustomerPortalResponse with the session link or the reason there is none
 */
export const createCustomerPortal = async (
  token: string
): Promise<CustomerPortalResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/stripe/customer-portal`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "createCustomerPortal failed:"),
      };
    }

    let data: unknown;
    try {
      const text = await response.text();
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        return { error: { message: CUSTOMER_PORTAL_ANSWER_UNREADABLE } };
      }
      data = text.trim() === "" ? {} : JSON.parse(text);
    } catch {
      return { error: { message: CUSTOMER_PORTAL_ANSWER_UNREADABLE } };
    }

    const answer = (
      typeof data === "object" && data !== null ? data : {}
    ) as Record<string, unknown>;
    let error: CustomerPortalResponse["error"];
    if (typeof answer.error === "object" && answer.error !== null) {
      const { code, message } = answer.error as Record<string, unknown>;
      error = { message: typeof message === "string" ? message : "" };
      if (typeof code === "string") {
        error.code = code;
      }
    }
    return {
      url: typeof answer.url === "string" ? answer.url : undefined,
      error,
    };
  } catch (error) {
    console.error("Create customer portal error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get account payment history
 * @param token - JWT authentication token
 * @returns AccountPaymentsResponse with payment transactions or error
 */
export const fetchAccountPayments = async (
  token: string
): Promise<AccountPaymentsResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/account/payments`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        account_payments: [],
        error: await answerFailure(response, "fetchAccountPayments failed:"),
      };
    }

    const data = await safeJsonParse<AccountPaymentsResponse>(response);

    // Ensure account_payments is always an array
    return {
      account_payments: Array.isArray(data.account_payments) ? data.account_payments : [],
      error: data.error,
    };
  } catch (error) {
    console.error("Fetch account payments error:", error);
    return {
      account_payments: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * Request a password reset email. One call is one operation
 * (idempotentPost): a request whose answer is lost is sent again with the
 * call's key, which mails no second code.
 * @param userAuth - User email or username
 * @returns PasswordResetResponse with error if failed
 */
export const requestPasswordReset = async (
  userAuth: string
): Promise<PasswordResetResponse> => {
  try {
    const response = await idempotentPost("/auth/password-reset", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_auth: userAuth,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Password reset request failed:"),
      };
    }

    return await safeJsonParse<PasswordResetResponse>(response);
  } catch (error) {
    console.error("Password reset request error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * a page of GET /account/points: `network_points`, or, from a server before
 * the rename, its deprecated `account_points` alias alone
 */
interface AccountPointsPage extends ListPage {
  network_points?: AccountPoint[];
  account_points?: AccountPoint[];
}

/**
 * Get account points history, read a page at a time
 * @param token - JWT authentication token
 * @returns AccountPointsResponse with points awards or error
 */
export const fetchAccountPoints = async (
  token: string
): Promise<AccountPointsResponse> => {
  try {
    const { rows, error } = await fetchListPages<AccountPointsPage, AccountPoint>(
      "/account/points",
      ACCOUNT_POINTS_PAGE_LIMIT,
      {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
      (page) =>
        Array.isArray(page.network_points)
          ? page.network_points
          : Array.isArray(page.account_points)
            ? page.account_points
            : [],
      "fetchAccountPoints failed:",
    );
    return { network_points: rows, error };
  } catch (error) {
    console.error("Fetch account points error:", error);
    return {
      network_points: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * The network's finalized epochs, newest first, each with the bytes it served
 * behind the epoch's points, and running figures for the open epoch and the
 * open weekly operator block (GET /account/epochs, the server's default list
 * length). This replaces the unpaid bytes of GET /transfer/stats, which read 0
 * since the USDC close-out (urnetwork/server#451). Only the response's shape is
 * checked here; services/servedBytes.ts reads the entries.
 * @param token - JWT authentication token
 * @returns AccountEpochsResponse, or an empty list with an error
 */
export const fetchAccountEpochs = async (
  token: string
): Promise<AccountEpochsResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/account/epochs`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        epochs: [],
        error: await answerFailure(response, "fetchAccountEpochs failed:"),
      };
    }

    const data = await safeJsonParse<AccountEpochsResponse>(response);
    const isObject = (value: unknown) =>
      typeof value === "object" && value !== null && !Array.isArray(value);

    return {
      epochs: Array.isArray(data.epochs) ? data.epochs : [],
      current_epoch: isObject(data.current_epoch) ? data.current_epoch : undefined,
      current_block: isObject(data.current_block) ? data.current_block : undefined,
      error: data.error,
    };
  } catch (error) {
    console.error("Fetch account epochs error:", error);
    return {
      epochs: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get network reliability statistics
 * @param token - JWT authentication token
 * @returns NetworkReliabilityResponse with reliability window data or error
 */
export const fetchNetworkReliability = async (
  token: string
): Promise<NetworkReliabilityResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/network/reliability`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "fetchNetworkReliability failed:"),
      };
    }

    return await safeJsonParse<NetworkReliabilityResponse>(response);
  } catch (error) {
    console.error("Fetch network reliability error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get redeemed transfer balance codes
 * @param token - JWT authentication token
 * @returns RedeemedTransferBalanceCodesResponse with balance codes history or error
 */
export const fetchNetworkTransferBalanceCodes = async (
  token: string
): Promise<RedeemedTransferBalanceCodesResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/account/balance-codes`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        balance_codes: [],
        error: await answerFailure(response, "fetchNetworkTransferBalanceCodes failed:"),
      };
    }

    const data = await safeJsonParse<RedeemedTransferBalanceCodesResponse>(response);

    return {
      balance_codes: Array.isArray(data.balance_codes) ? data.balance_codes : [],
      error: data.error,
    };
  } catch (error) {
    console.error("Fetch network transfer balance codes error:", error);
    return {
      balance_codes: [],
      error: apiFailureOf(error),
    };
  }
};

/**
 * Redeem transfer balance code to add data credit. One call is one operation
 * (idempotentPost): call it once per press, and a request whose answer is lost
 * is sent again with the call's key, which the server answers with the redeem
 * instead of an unknown code.
 * @param balanceCode - The 26-character transfer balance code to redeem
 * @param token - JWT authentication token
 * @returns RedeemTransferBalanceCodeResponse with error if failed
 */
export const redeemTransferBalanceCode = async (
  balanceCode: string,
  token: string
): Promise<RedeemTransferBalanceCodeResponse> => {
  try {
    const response = await idempotentPost("/subscription/redeem-balance-code", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
      body: JSON.stringify({
        secret: balanceCode,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Redeem transfer balance code request failed:"),
      };
    }

    return await safeJsonParse<RedeemTransferBalanceCodeResponse>(response);
  } catch (error) {
    console.error("Redeem transfer balance code request error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Get subscription balance
 * @param token - JWT authentication token
 * @returns SubscriptionBalanceResponse with balance info
 */
export const fetchSubscriptionBalance = async (
  token: string
): Promise<SubscriptionBalanceResponse|{error: {message: string}}> => {
  try {
    const response = await fetch(`${getApiBase()}/subscription/balance`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "fetchSubscriptionBalance failed:"),
      };
    }

    return await safeJsonParse<SubscriptionBalanceResponse>(response);
  } catch (error) {
    console.error("Fetch subscription balance error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Create an authenticated client with proxy configuration. One call is one
 * operation (idempotentPost): call it once per press, and a request whose
 * answer is lost is sent again with the call's key, which mints no second
 * client.
 * @param token - JWT authentication token
 * @param request - Auth client configuration
 * @returns AuthClientResponse with proxy credentials or error
 */
export const createAuthClient = async (
  token: string,
  request: AuthClientRequest
): Promise<AuthClientResponse> => {
  try {
    const response = await idempotentPost("/network/auth-client", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Create auth client failed:"),
      };
    }

    return await safeJsonParse<AuthClientResponse>(response);
  } catch (error) {
    console.error("Create auth client error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

interface NetworkDeleteResponse {
  error?: {
    message: string;
  };
}

export const deleteNetwork = async (
  token: string
): Promise<NetworkDeleteResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/network-delete`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "deleteNetwork failed:"),
      };
    }

    return {};
  } catch (error) {
    console.error("Network delete error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * POST /auth/network-create, sent as it is, as one keyed operation under
 * `idempotencyKey` (a sign-up's kept key, services/signUpResume.ts), or once
 * without a key when keys are not sent. Resolves with the answer (a refusal
 * in its `error` included); rejects with the call's failure: an ApiHttpError
 * for an answer that is not a success.
 */
async function postNetworkCreate<R>(
  body: NetworkCreateArgs,
  idempotencyKey?: string,
): Promise<R> {
  const init: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  };
  const response = await idempotentPost("/auth/network-create", init, idempotencyKey);
  if (!response.ok) {
    throw await httpErrorOf(response, "Create network failed:");
  }
  return await safeJsonParse<R>(response);
}

/** The browser's storage, for the sign-up that waits to resume; each use may throw, which SignUpResume takes as no storage. */
const signUpStore: SignUpResumeStore = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
  removeItem: (key) => localStorage.removeItem(key),
};

/**
 * The sign-ups this page keeps to resume (WEB-1, WEB-2; owner decisions 3, 6
 * and 13): an instant (recovery-phrase) sign-up in localStorage, shared by the
 * browser's tabs, and an email, phone or wallet sign-up in memory. Only while
 * keys are sent: without a key nothing can resume, and a second press is a
 * second sign-up, as before keys.
 */
export const signUps = new SignUpResume({
  client: {
    authNetworkCreate: <R,>(body: NetworkCreateArgs, options: { idempotencyKey: string }) =>
      postNetworkCreate<R>(body, options.idempotencyKey),
  },
  store: signUpStore,
  serverMark: () => serverMark(getApiBase(), DEFAULT_API_BASE),
});

/** One press of a sign-up button: the sign-up waiting for the same request
 * resumes with its key, any other is a new sign-up. */
async function networkCreate<R extends { error?: unknown }>(body: NetworkCreateArgs): Promise<R> {
  try {
    if (keysSent()) {
      return await signUps.networkCreate<R>(body);
    }
    return await postNetworkCreate<R>(body);
  } catch (error) {
    console.error("Create network error:", error);
    return { error: apiFailureOf(error) } as R;
  }
}

/** The sign-up waiting to resume in the slot, for the api server the browser is set to now; null for none, and always null while keys are not sent. */
export function pendingSignUp(seedphrase: boolean): PendingSignUp | null {
  return keysSent() ? signUps.pendingSignUp(seedphrase) : null;
}

/**
 * Sign up with an email or phone and a password, or with a wallet's signed
 * challenge (WEB-2). Call it once per press, with the same request while a
 * sign-up waits (pendingSignUp(false)): it resumes with the first request's
 * key, and gets the first request's answer.
 */
export const createNetwork = async (
  request: NetworkCreateRequest
): Promise<NetworkCreateResponse> => networkCreate<NetworkCreateResponse>(request);

export const checkNetworkName = async (
  networkName: string
): Promise<NetworkCheckResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/network-check`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ network_name: networkName }),
    });

    if (!response.ok) {
      return { available: false };
    }

    return await safeJsonParse<NetworkCheckResponse>(response);
  } catch (error) {
    console.error("Check network name error:", error);
    return { available: false };
  }
};

/**
 * Mails or texts a verification code. One call is one operation
 * (idempotentPost): call it once per press, and a request whose answer is lost
 * is sent again with the call's key, which sends no second code and does not
 * void the first. A user who asks for the code again calls again, with a new
 * key.
 */
export const sendVerificationCode = async (
  userAuth: string
): Promise<VerifySendResponse> => {
  try {
    const response = await idempotentPost("/auth/verify-send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user_auth: userAuth }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "sendVerificationCode failed:"),
      };
    }

    return await safeJsonParse<VerifySendResponse>(response);
  } catch (error) {
    console.error("Send verification code error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

export const verifyCode = async (
  userAuth: string,
  verifyCode: string
): Promise<VerifyResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user_auth: userAuth, verify_code: verifyCode }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "verifyCode failed:"),
      };
    }

    return await safeJsonParse<VerifyResponse>(response);
  } catch (error) {
    console.error("Verify code error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Create an API key. One call is one operation (idempotentPost): a request
 * whose answer is lost is sent again with the call's key, which mints no
 * second key.
 */
export const createApiKey = async (
  token: string,
  name: string
): Promise<CreateApiKeyResult> => {
  try {
    const response = await idempotentPost("/account/api-key", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "createApiKey failed:"),
      };
    }

    return await safeJsonParse<CreateApiKeyResult>(response);
  } catch (error) {
    return {
      error: apiFailureOf(error),
    };
  }
};

export const fetchApiKeys = async (
  token: string
): Promise<GetApiKeysResult> => {
  try {
    const response = await fetch(`${getApiBase()}/account/api-keys`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return {
        api_keys: [],
        error: await answerFailure(response, "fetchApiKeys failed:"),
      };
    }

    const data = await safeJsonParse<GetApiKeysResult>(response);

    return {
      api_keys: Array.isArray(data.api_keys) ? data.api_keys : [],
      error: data.error,
    };
  } catch (error) {
    return {
      api_keys: [],
      error: apiFailureOf(error),
    };
  }
};

export const deleteApiKey = async (
  token: string,
  apiKeyId: string
): Promise<DeleteApiKeyResult> => {
  try {
    const response = await fetch(`${getApiBase()}/account/api-key/remove`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id: apiKeyId }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "deleteApiKey failed:"),
      };
    }

    return await safeJsonParse<DeleteApiKeyResult>(response);
  } catch (error) {
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Seed-phrase login (server PR #406). One call is one operation
 * (idempotentPost), as loginWithPassword.
 * @param seedphrase - BIP39 mnemonic, whitespace-normalized
 * @returns SeedphraseLoginResponse with network JWT or error
 */
export const loginWithSeedphrase = async (
  seedphrase: string
): Promise<SeedphraseLoginResponse> => {
  try {
    const response = await idempotentPost("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        seedphrase: seedphrase,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Seedphrase login failed:"),
      };
    }

    return await safeJsonParse<SeedphraseLoginResponse>(response);
  } catch (error) {
    console.error("Seedphrase login error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Instant network creation with a generated seed phrase (server PR #406).
 * No auth fields sent — the server generates the account, a random network
 * name, and a 24-word seed phrase that is returned exactly once.
 * Rate limited to 5 signups per IP per day. A press while an instant sign-up
 * waits to resume (pendingSignUp(true)), in this tab or another, sends the
 * first request again with its key, and gets the first account and its
 * phrase (WEB-1).
 */
export const createNetworkInstant =
  async (): Promise<InstantNetworkCreateResponse> => {
    const result = await networkCreate<InstantNetworkCreateResponse>({
      terms: true,
    });
    if (result.error?.status === 429) {
      return {
        error: { ...result.error, message: errorTexts.sign_up_too_many },
      };
    }
    return result;
  };

/**
 * Generate a seed phrase for an account that has none (server PR #406). One
 * call is one operation (idempotentPost): a request whose answer is lost is
 * sent again with the call's key, and gets the phrase it made.
 * @param token - JWT authentication token
 */
export const generateSeedphrase = async (
  token: string
): Promise<SeedphraseResponse> => {
  try {
    const response = await idempotentPost("/auth/generate-seedphrase", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Generate seedphrase failed:"),
      };
    }

    return await safeJsonParse<SeedphraseResponse>(response);
  } catch (error) {
    console.error("Generate seedphrase error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Regenerate (replace) the account's existing seed phrase (server PR #406).
 * The previous phrase stops working immediately. One call is one operation
 * (idempotentPost): a request whose answer is lost is sent again with the
 * call's key, and gets the phrase it made instead of replacing it again.
 * @param token - JWT authentication token
 */
export const regenerateSeedphrase = async (
  token: string
): Promise<SeedphraseResponse> => {
  try {
    const response = await idempotentPost("/auth/regenerate-seedphrase", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Regenerate seedphrase failed:"),
      };
    }

    return await safeJsonParse<SeedphraseResponse>(response);
  } catch (error) {
    console.error("Regenerate seedphrase error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Bind an additional auth method to the current account (server PR #406).
 * Exactly one mode per call: password, SSO jwt, or wallet.
 * @param token - JWT authentication token
 */
export const addAuthMethod = async (
  token: string,
  request: AddAuthMethodRequest
): Promise<AuthMethodMutationResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/add-auth`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Add auth method failed:"),
      };
    }

    return await safeJsonParse<AuthMethodMutationResponse>(response);
  } catch (error) {
    console.error("Add auth method error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Remove an auth method from the current account (server PR #406).
 * The server refuses to remove the last remaining method.
 * @param token - JWT authentication token
 * @param authType - "email" | "phone" | "apple" | "google" | "solana" | "seedphrase"
 */
export const removeAuthMethod = async (
  token: string,
  authType: string
): Promise<AuthMethodMutationResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/remove-auth`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_type: authType,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Remove auth method failed:"),
      };
    }

    return await safeJsonParse<AuthMethodMutationResponse>(response);
  } catch (error) {
    console.error("Remove auth method error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Change the network name (server PR #406). Requires a verified email or SSO
 * login on the account; the old name enters a 24h reclaim cooldown.
 * @param token - JWT authentication token
 */
export const changeNetworkName = async (
  token: string,
  networkName: string
): Promise<NetworkNameChangeResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/account/change-name`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        network_name: networkName,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Change network name failed:"),
      };
    }

    return await safeJsonParse<NetworkNameChangeResponse>(response);
  } catch (error) {
    console.error("Change network name error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Claim a custom network name for the first time (server PR #406).
 * Same requirements as change-name but without the 24h cooldown.
 * @param token - JWT authentication token
 */
export const claimNetworkName = async (
  token: string,
  networkName: string
): Promise<NetworkNameChangeResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/account/claim-name`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        network_name: networkName,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Claim network name failed:"),
      };
    }

    return await safeJsonParse<NetworkNameChangeResponse>(response);
  } catch (error) {
    console.error("Claim network name error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

/**
 * Bulk-remove network clients in one call (server PR #406).
 * <=10k ids apply synchronously (empty response); more are scheduled as a
 * background task ({scheduled: true}). {already_in_progress: true} means a
 * bulk run for this network is still active — retry later. Max 1M ids.
 * One call is one operation (idempotentPost): call it once per submit of the
 * form, and a request whose answer is lost is sent again with the call's key,
 * which the server answers as the first send was, reserving the hourly
 * removal budget once. A user who submits again calls again, with a new key.
 * @param token - JWT authentication token
 * @param clientIds - client ids to deactivate
 */
export const removeClients = async (
  token: string,
  clientIds: string[]
): Promise<RemoveClientsResponse> => {
  try {
    const response = await idempotentPost("/network/remove-clients", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_ids: clientIds,
      }),
    });

    if (!response.ok) {
      return {
        error: await answerFailure(response, "Remove clients failed:"),
      };
    }

    return await safeJsonParse<RemoveClientsResponse>(response);
  } catch (error) {
    console.error("Remove clients error:", error);
    return {
      error: apiFailureOf(error),
    };
  }
};

// Export types for convenience
export type {
  AuthResponse,
  Client,
  ClientsResponse,
  RemoveClientResponse,
  Provider,
  StatsResponse,
  LeaderboardEntry,
  LeaderboardResponse,
  NetworkRanking,
  ProviderLocationsResponse,
  LocationSpec,
  LocationGroup,
  ProviderLocation,
  Device,
  WalletStats,
  WalletStatsResponse,
  WalletStatsEntry,
  NetworkUser,
  NetworkUserResponse,
  CreateAuthCodeResponse,
  CustomerPortalResponse,
  PasswordResetResponse,
  AccountPayment,
  AccountPaymentsResponse,
  AccountPoint,
  AccountPointsResponse,
  AccountEpochsResponse,
  NetworkReliabilityResponse,
  AuthClientRequest,
  AuthClientResponse,
  WalletAuthPayload,
  WalletAuthChallengeRequest,
  WalletAuthChallengeResponse,
  WalletLoginResponse,
  NetworkCreateRequest,
  NetworkCreateResponse,
  NetworkCheckResponse,
  VerifySendResponse,
  VerifyResponse,
  CreateApiKeyResult,
  GetApiKeysResult,
  DeleteApiKeyResult,
  ApiKeyMetadata,
  SeedphraseLoginResponse,
  InstantNetworkCreateResponse,
  SeedphraseResponse,
  AddAuthMethodRequest,
  AuthMethodMutationResponse,
  NetworkNameChangeResponse,
  RemoveClientsResponse,
};
