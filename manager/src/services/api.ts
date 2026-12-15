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
 * retry after a lost answer gets that answer, instead of a second
 * verification code, a second client, or a redeem refused as an unknown code.
 *
 * One key per operation, and the user's action decides where an operation
 * starts: each call of sendVerificationCode, createAuthClient and
 * redeemTransferBalanceCode is one operation (IdempotentOperation), and the
 * manager calls each once per press of its button. A user who presses again
 * starts a new operation, with a new key, even when the request is the same.
 * Inside its operation, a request whose outcome is unknown (no answer, an
 * answer that did not arrive whole, or the server's 409
 * idempotency_in_progress) is sent again with the same key, until the
 * operation's deadline. Any other answer ends the operation and goes to the
 * caller, as before keys: a success, a final refusal, or an answer the server
 * does not keep for the key (a refused credential, a rate limit, a server
 * error). At the deadline, or on the server's 409
 * idempotency_outcome_unknown, the operation has failed with its outcome
 * unknown: the call reports that, and nothing is sent for it again. Two
 * requests in flight never share a key. This mirrors connect's
 * IdempotentOperation (api_idempotency.go). A server that does not deduplicate
 * ignores the key.
 */

/** The header the key is sent in. The server also takes the IETF draft's
 * Idempotency-Key; URnetwork's clients send this one until every server
 * deduplicates. */
export const IDEMPOTENCY_KEY_HEADER = "X-UR-Idempotency-Key";

/** Tunables of the operations of this file's keyed POSTs. */
export interface IdempotentOperationSettings {
  /**
   * Whether keyed POSTs carry a key. A browser sends the key's header only
   * after the api's CORS preflight allows it (its Access-Control-Allow-Headers),
   * and refuses the request otherwise, so this stays false until the api
   * servers allow the header. False sends each keyed POST once, as before
   * keys.
   */
  sendKeys: boolean;
  /**
   * How long an operation runs, its retries included, in milliseconds from
   * its start: a fraction of the server's shortest record of an answer (10
   * minutes on these routes), so no retry outlives the answer it asks for, as
   * connect's operations. At its end the operation has failed. Non-positive
   * ends it at its first outcome that is unknown.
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

/** The message of a call whose operation failed with its outcome unknown. */
export const IDEMPOTENT_OPERATION_FAILED_MESSAGE =
  "The request may or may not have completed. Check before trying again.";

/**
 * The operation ended without a definitive answer: its deadline passed while
 * the outcome was unknown, or the server answered that it cannot know it.
 * The request may or may not have taken effect. The caller reports it as
 * failed; a user who tries again starts a new operation.
 */
export class IdempotentOperationFailedError extends Error {
  /** what the last request got: a thrown error, or the answer's status */
  readonly lastOutcome: unknown;

  constructor(lastOutcome: unknown) {
    super(IDEMPOTENT_OPERATION_FAILED_MESSAGE);
    this.name = "IdempotentOperationFailedError";
    this.lastOutcome = lastOutcome;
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

/** The wait an answer's Retry-After asks for, in milliseconds; 0 without one. */
function retryAfterMillis(response: Response): number {
  const seconds = Number(response.headers.get("Retry-After"));
  return Number.isFinite(seconds) && 0 < seconds ? seconds * 1000 : 0;
}

/**
 * One operation the user started, with a key of its own (see the comment
 * above). It sends one request at a time.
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
  ) {
    this.settings = settings;
    this.clock = clock;
    this.key = crypto.randomUUID();
    this.deadline = clock.now() + settings.timeoutMillis;
  }

  /**
   * Sends the POST with the operation's key, and sends it again with the same
   * key while its outcome is unknown, until the deadline. Resolves to the
   * answer that ends the operation, its body unread; rejects with
   * IdempotentOperationFailedError when the operation failed with its outcome
   * unknown. No request outlives the deadline. A caller's abort (init.signal)
   * ends the operation with the abort's error.
   */
  async post(url: string, init: RequestInit): Promise<Response> {
    if (this.ended) throw new Error("the operation already ended");
    if (this.inFlight) throw new Error("a request of the operation is in flight");
    this.inFlight = true;
    try {
      let retryInterval = this.settings.retryIntervalMillis;
      for (;;) {
        const headers = new Headers(init.headers);
        headers.set(IDEMPOTENCY_KEY_HEADER, this.key);
        const attempt = new AbortController();
        const abort = () => attempt.abort();
        init.signal?.addEventListener("abort", abort);
        if (init.signal?.aborted) attempt.abort();
        const deadlineTimer =
          0 < this.settings.timeoutMillis
            ? setTimeout(abort, Math.max(0, this.deadline - this.clock.now()))
            : undefined;
        let response: Response | null = null;
        let lastOutcome: unknown = null;
        let code: string | null = null;
        try {
          response = await fetch(url, { ...init, headers, signal: attempt.signal });
          // the body is part of the answer: one that does not arrive whole is
          // no answer, and the clone leaves the body for the caller
          const body = await response.clone().text();
          if (response.status === 409) code = idempotencyRefusalCode(body);
          lastOutcome = response.status;
        } catch (error) {
          if (init.signal?.aborted) throw error;
          response = null;
          lastOutcome = error;
        } finally {
          clearTimeout(deadlineTimer);
          init.signal?.removeEventListener("abort", abort);
        }
        switch (idempotencyOutcomeOf(response === null ? null : response.status, code)) {
          case "answered":
          case "notFinal":
            this.ended = true;
            return response as Response;
          case "outcomeLost":
            this.ended = true;
            throw new IdempotentOperationFailedError(lastOutcome);
        }
        // unknown: send again with the same key while the deadline allows
        const wait = Math.max(retryInterval, response === null ? 0 : retryAfterMillis(response));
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
 * One call is one operation: a POST to `route` on the api server (getApiBase),
 * which deduplicates it by idempotency key, under a new operation's key
 * (IdempotentOperation). A key goes only to the build's own api server
 * (DEFAULT_API_BASE), never to a custom one, whose CORS preflight may not
 * allow the key's header, and only while keys are sent; nor without
 * crypto.randomUUID (a page that is not a secure context). Without a key the
 * POST is sent once, as before keys.
 */
async function idempotentPost(route: string, init: RequestInit): Promise<Response> {
  const base = getApiBase();
  const url = `${base}${route}`;
  if (
    !idempotentOperationSettings.sendKeys ||
    base !== DEFAULT_API_BASE ||
    typeof crypto === "undefined" ||
    typeof crypto.randomUUID !== "function"
  ) {
    return fetch(url, init);
  }
  return new IdempotentOperation(idempotentOperationSettings).post(url, init);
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
 * Authentication API - Login with authentication code
 * @param authCode - The authentication code to log in with
 * @returns AuthResponse containing JWT token or error
 */
export const login = async (authCode: string): Promise<AuthResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/code-login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_code: authCode,
      }),
    });

    if (!response.ok) {
      console.error("Login failed:", response.status, response.statusText);
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<AuthResponse>(response);
  } catch (error) {
    console.error("Login error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Authentication failed",
      },
    };
  }
};

/**
 * Email/Password login API
 * @param userAuth - User email or username
 * @param password - User password
 * @returns PasswordLoginResponse with network info or error
 */
export const loginWithPassword = async (
  userAuth: string,
  password: string
): Promise<PasswordLoginResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/login-with-password`, {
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
      console.error(
        "Password login failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<PasswordLoginResponse>(response);
  } catch (error) {
    console.error("Password login error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Password authentication failed",
      },
    };
  }
};

/**
 * Wallet-based login using Solana signature verification
 * @param payload - Wallet address, signed message, and signature
 * @returns WalletLoginResponse with network JWT or error
 */
export const loginWithWallet = async (
  payload: WalletAuthPayload
): Promise<WalletLoginResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        wallet_auth: payload,
      }),
    });

    if (!response.ok) {
      console.error("Wallet login failed:", response.status, response.statusText);
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<WalletLoginResponse>(response);
  } catch (error) {
    console.error("Wallet login error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Wallet authentication failed",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error ? error.message : "Failed to fetch wallet challenge",
      },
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
      console.error(
        "Fetch network user failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
          status: response.status,
        },
      };
    }

    return await safeJsonParse<NetworkUserResponse>(response);
  } catch (error) {
    console.error("Fetch network user error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch network user",
      },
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

/** a page the api refused, with its status */
class ListPageStatusError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`HTTP error! status: ${status}`);
    this.name = "ListPageStatusError";
    this.status = status;
  }
}

/**
 * Reads the list at `path` from its first page until a page names no next
 * cursor, `limit` a page, and returns every page's rows (`rowsOf`), in order.
 * A refused page fails the read with a ListPageStatusError; a page that
 * carries an `error` ends the read with the rows so far and that error. A next
 * cursor seen before, or more than LIST_PAGE_MAX_COUNT pages, fails the read
 * rather than read forever.
 */
async function fetchListPages<P extends ListPage, T>(
  path: string,
  limit: number,
  headers: Record<string, string>,
  rowsOf: (page: P) => T[],
): Promise<{ rows: T[]; error?: { message: string } }> {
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
      console.error(`Fetch ${path} failed:`, response.status, response.statusText);
      throw new ListPageStatusError(response.status);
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
    );
    return { clients: rows, error };
  } catch (error) {
    console.error("Fetch clients error:", error);
    return {
      clients: [],
      error: {
        message:
          error instanceof Error ? error.message : "Failed to fetch clients",
      },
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
      console.error(
        "Remove client failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
          isAborted: false,
        },
      };
    }

    return await safeJsonParse<RemoveClientResponse>(response);
  } catch (error) {
    console.error("Remove client error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to remove client",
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
      console.error(
        "Fetch stats failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        created_time: new Date().toISOString(),
        providers: [],
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch provider stats",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch leaderboard",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch network ranking",
      },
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
          error: {
            message: `HTTP error! status: ${response.status}`,
          },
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
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Failed to fetch provider locations",
        },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to find provider locations",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch wallet stats",
      },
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
 * Create a new authentication code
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
    const response = await fetch(`${getApiBase()}/auth/code-create`, {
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
      console.error(
        "Create auth code failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
          status: response.status,
        },
      };
    }

    return await readAuthCodeAnswer(response);
  } catch (error) {
    console.error("Create auth code error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to create authentication code",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to open the billing portal",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch account payments",
      },
    };
  }
};

/**
 * Request a password reset email
 * @param userAuth - User email or username
 * @returns PasswordResetResponse with error if failed
 */
export const requestPasswordReset = async (
  userAuth: string
): Promise<PasswordResetResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/password-reset`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_auth: userAuth,
      }),
    });

    if (!response.ok) {
      console.error(
        "Password reset request failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<PasswordResetResponse>(response);
  } catch (error) {
    console.error("Password reset request error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to request password reset",
      },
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
    );
    return { network_points: rows, error };
  } catch (error) {
    console.error("Fetch account points error:", error);
    return {
      network_points: [],
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch account points",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch account epochs",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<NetworkReliabilityResponse>(response);
  } catch (error) {
    console.error("Fetch network reliability error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch network reliability",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch network transfer balance codes",
      },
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
      console.error(
        "Redeem transfer balance code request failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<RedeemTransferBalanceCodeResponse>(response);
  } catch (error) {
    console.error("Redeem transfer balance code request error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to redeem transfer balance code",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<SubscriptionBalanceResponse>(response);
  } catch (error) {
    console.error("Fetch subscription balance error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch subscription balance",
      },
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
      console.error(
        "Create auth client failed:",
        response.status,
        response.statusText
      );
      const errorData = await response.text();
      console.error("Error response:", errorData);

      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<AuthClientResponse>(response);
  } catch (error) {
    console.error("Create auth client error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to create auth client",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return {};
  } catch (error) {
    console.error("Network delete error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to delete account",
      },
    };
  }
};

export const createNetwork = async (
  request: NetworkCreateRequest
): Promise<NetworkCreateResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/network-create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Create network error response:", errorData);
      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<NetworkCreateResponse>(response);
  } catch (error) {
    console.error("Create network error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to create account",
      },
    };
  }
};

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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<VerifySendResponse>(response);
  } catch (error) {
    console.error("Send verification code error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to send verification code",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<VerifyResponse>(response);
  } catch (error) {
    console.error("Verify code error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to verify code",
      },
    };
  }
};

export const createApiKey = async (
  token: string,
  name: string
): Promise<CreateApiKeyResult> => {
  try {
    const response = await fetch(`${getApiBase()}/account/api-key`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<CreateApiKeyResult>(response);
  } catch (error) {
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to create API key",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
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
      error: {
        message:
          error instanceof Error ? error.message : "Failed to fetch API keys",
      },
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
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<DeleteApiKeyResult>(response);
  } catch (error) {
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to delete API key",
      },
    };
  }
};

/**
 * Seed-phrase login (server PR #406)
 * @param seedphrase - BIP39 mnemonic, whitespace-normalized
 * @returns SeedphraseLoginResponse with network JWT or error
 */
export const loginWithSeedphrase = async (
  seedphrase: string
): Promise<SeedphraseLoginResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        seedphrase: seedphrase,
      }),
    });

    if (!response.ok) {
      console.error(
        "Seedphrase login failed:",
        response.status,
        response.statusText
      );
      return {
        error: {
          message: `HTTP error! status: ${response.status}`,
        },
      };
    }

    return await safeJsonParse<SeedphraseLoginResponse>(response);
  } catch (error) {
    console.error("Seedphrase login error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Seed phrase authentication failed",
      },
    };
  }
};

/**
 * Instant network creation with a generated seed phrase (server PR #406).
 * No auth fields sent — the server generates the account, a random network
 * name, and a 24-word seed phrase that is returned exactly once.
 * Rate limited to 5 signups per IP per day.
 */
export const createNetworkInstant =
  async (): Promise<InstantNetworkCreateResponse> => {
    try {
      const response = await fetch(`${getApiBase()}/auth/network-create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          terms: true,
        }),
      });

      if (!response.ok) {
        console.error(
          "Instant network create failed:",
          response.status,
          response.statusText
        );
        return {
          error: {
            message:
              response.status === 429
                ? "Too many signups from this address today. Please try again tomorrow."
                : `HTTP error! status: ${response.status}`,
          },
        };
      }

      return await safeJsonParse<InstantNetworkCreateResponse>(response);
    } catch (error) {
      console.error("Instant network create error:", error);
      return {
        error: {
          message:
            error instanceof Error
              ? error.message
              : "Failed to create network",
        },
      };
    }
  };

/**
 * Generate a seed phrase for an account that has none (server PR #406)
 * @param token - JWT authentication token
 */
export const generateSeedphrase = async (
  token: string
): Promise<SeedphraseResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/generate-seedphrase`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      console.error(
        "Generate seedphrase failed:",
        response.status,
        response.statusText
      );
      return {
        error: { message: `HTTP error! status: ${response.status}` },
      };
    }

    return await safeJsonParse<SeedphraseResponse>(response);
  } catch (error) {
    console.error("Generate seedphrase error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate seed phrase",
      },
    };
  }
};

/**
 * Regenerate (replace) the account's existing seed phrase (server PR #406).
 * The previous phrase stops working immediately.
 * @param token - JWT authentication token
 */
export const regenerateSeedphrase = async (
  token: string
): Promise<SeedphraseResponse> => {
  try {
    const response = await fetch(`${getApiBase()}/auth/regenerate-seedphrase`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      console.error(
        "Regenerate seedphrase failed:",
        response.status,
        response.statusText
      );
      return {
        error: { message: `HTTP error! status: ${response.status}` },
      };
    }

    return await safeJsonParse<SeedphraseResponse>(response);
  } catch (error) {
    console.error("Regenerate seedphrase error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to regenerate seed phrase",
      },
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
      console.error(
        "Add auth method failed:",
        response.status,
        response.statusText
      );
      return {
        error: { message: `HTTP error! status: ${response.status}` },
      };
    }

    return await safeJsonParse<AuthMethodMutationResponse>(response);
  } catch (error) {
    console.error("Add auth method error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to add auth method",
      },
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
      console.error(
        "Remove auth method failed:",
        response.status,
        response.statusText
      );
      return {
        error: { message: `HTTP error! status: ${response.status}` },
      };
    }

    return await safeJsonParse<AuthMethodMutationResponse>(response);
  } catch (error) {
    console.error("Remove auth method error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to remove auth method",
      },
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
      console.error(
        "Change network name failed:",
        response.status,
        response.statusText
      );
      return {
        error: { message: `HTTP error! status: ${response.status}` },
      };
    }

    return await safeJsonParse<NetworkNameChangeResponse>(response);
  } catch (error) {
    console.error("Change network name error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to change network name",
      },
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
      console.error(
        "Claim network name failed:",
        response.status,
        response.statusText
      );
      return {
        error: { message: `HTTP error! status: ${response.status}` },
      };
    }

    return await safeJsonParse<NetworkNameChangeResponse>(response);
  } catch (error) {
    console.error("Claim network name error:", error);
    return {
      error: {
        message:
          error instanceof Error
            ? error.message
            : "Failed to claim network name",
      },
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
      console.error(
        "Remove clients failed:",
        response.status,
        response.statusText
      );
      return {
        error: { message: `HTTP error! status: ${response.status}` },
      };
    }

    return await safeJsonParse<RemoveClientsResponse>(response);
  } catch (error) {
    console.error("Remove clients error:", error);
    return {
      error: {
        message:
          error instanceof Error ? error.message : "Failed to remove clients",
      },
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
