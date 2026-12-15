// A sign-up whose answer was lost resumes with its idempotency key (WEB-1,
// WEB-2; owner decisions 3 and 13): the manager's copy of the sdk's
// SignUpResume (@urnetwork/sdk/client, src/sign_up_resume.ts on sdk branch
// feat/api-error-kinds-1214, SDK-W2), with the same name, rules, window and
// storage key, until the manager can take the sdk's package. Two things differ:
// - the call itself is the manager's (services/api.ts), handed in as `client`,
//   which sends the request under the key it is given;
// - a waiting sign-up belongs to the api server it was sent to, as a session
//   does (README, "A session belongs to the server that issued it"): its record
//   keeps the server's mark, and a sign-up waiting for another server is not
//   resumed.
//
// From the sdk's file: a sign-up (POST /auth/network-create) is one operation
// that can span calls: its key is kept from its first request until a
// definitive answer, a network or a refusal, and a call for the same sign-up
// while it waits sends the first request again with that key. The server
// records network create for 5 minutes, with the request's fingerprint in the
// record's key, so the request sent again is answered with what its first copy
// did: the network, its token, and for a seedphrase sign-up the recovery
// phrase, which exists nowhere else. With a new key, a second seedphrase
// sign-up made a second network and the first, with its phrase, was lost; any
// other sign-up was refused, because the name or the account was taken by the
// person's own new network.
//
// The same sign-up is the same request: its body, but for a seedphrase
// sign-up's network name, which the server draws itself. A seedphrase sign-up
// that resumes sends the first request's name again. Each request is sent with
// its keys in one order (canonical JSON), so the same args send the same bytes
// whatever order they were built in. A different request is a new sign-up with
// a new key, and it takes the place of the one waiting. A sign-up waits at most
// SignUpResumeSettings.resumeTimeoutMillis from its first request (4 minutes,
// before the server's record ends); after it a call is a new sign-up again.
//
// Where a waiting sign-up lives:
// - A seedphrase sign-up survives a reload, in `store` (localStorage by
//   default, shared by the browser's tabs) under PENDING_SIGN_UP_STORAGE_KEY:
//   its answer is the only copy of the recovery phrase. The record keeps only
//   the key, the request's sha-256, the placeholder name, the time of the first
//   request, the switches the person set and the server's mark, never a secret.
//   clear() removes it; a sign-out does (services/sessionBinding.ts).
// - A sign-up with an email or phone, a sign-in provider's token or a wallet
//   waits in memory only, one at a time, since its body holds a password, a
//   token or a signature: after a reload its account, if it was made, is found
//   by signing in.
//
// Two calls of one waiting sign-up at once share its key: the server answers
// the second that the first is in progress, then with the first's answer.
// WebCrypto (crypto.subtle, a secure context) hashes the request; without it
// each call is its own sign-up, as before.

import { apiErrorKindFor, ApiErrorKindFailed } from "./apiErrorKind";
import { ApiHttpError } from "./apiHttpError";

/** Where a seedphrase sign-up that waits to resume is kept in the store (the sdk's key). */
export const PENDING_SIGN_UP_STORAGE_KEY = "urnPendingSignUp";

/** How a sign-up waits to resume (sdk SignUpResumeSettings). */
export interface SignUpResumeSettings {
  /**
   * How long after its first request a sign-up keeps its key for a call of
   * the same sign-up, in milliseconds: 4 minutes, before the server's record
   * of a network create ends (5 minutes from its first copy). A discovery
   * sign-in, which finds an account a sign-up made once the sign-up no longer
   * resumes, runs past it. Non-positive keeps no sign-up waiting.
   */
  resumeTimeoutMillis: number;
}

/** A new instance on every call. */
export function defaultSignUpResumeSettings(): SignUpResumeSettings {
  return { resumeTimeoutMillis: 4 * 60 * 1000 };
}

/** localStorage's shape, the part a sign-up uses. */
export interface SignUpResumeStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** The body of POST /auth/network-create, as far as a sign-up reads it. */
export interface NetworkCreateArgs {
  user_name?: string;
  user_auth?: string;
  password?: string;
  auth_jwt?: string;
  wallet_auth?: unknown;
  network_name?: string;
  terms?: boolean;
  product_updates?: boolean;
  referral_code?: string;
  balance_code?: string;
}

/**
 * A sign-up whose outcome is still unknown and that waits to resume (sdk
 * PendingSignUp), with what the person set in its request: a call of the same
 * request resumes it, so a page that knows these can lock its form to them.
 */
export interface PendingSignUp {
  /** a seedphrase sign-up; else one with an email or phone, a sign-in provider or a wallet */
  seedphrase: boolean;
  /** how much longer it waits, in milliseconds */
  remainingMillis: number;
  /** when its first request was made, unix milliseconds */
  startTimeMillis: number;
  /** the "Periodic product updates" line unticked (product_updates false) */
  productUpdatesOptOut: boolean;
  /** the referral code it carried, "" for none */
  referralCode: string;
  /** a balance code went with it: the call must carry the same code, which is not kept */
  hasBalanceCode: boolean;
  /** the email or phone it signs up with, "" for a seedphrase, provider or wallet sign-up */
  userAuth: string;
  /** the network name the person chose, "" for a seedphrase sign-up, whose network the server names */
  networkName: string;
}

/**
 * The call a sign-up makes (services/api.ts): POST /auth/network-create of
 * `body`, sent as it is, as one keyed operation under `idempotencyKey`.
 * Resolves with the answer (a refusal in its `error` included); rejects with
 * the call's failure, which apiErrorKindFor reads (an ApiHttpError for an
 * answer that is not a success).
 */
export interface SignUpResumeClient {
  authNetworkCreate<R>(body: NetworkCreateArgs, options: { idempotencyKey: string }): Promise<R>;
}

export interface SignUpResumeOptions {
  client: SignUpResumeClient;
  /** default: localStorage, when the page can reach it; null keeps a seedphrase sign-up in memory */
  store?: SignUpResumeStore | null;
  settings?: SignUpResumeSettings;
  /** the wall clock, unix milliseconds; default Date.now */
  now?: () => number;
  /** the mark of the api server a call goes to now (sessionBinding.serverMark); default one server */
  serverMark?: () => string;
}

/** What is kept of a sign-up that waits, the Go sdk's record's fields and the server's mark; none of it a secret. */
interface SignUpRecord {
  key: string;
  fingerprint: string;
  network_name?: string;
  start_time_millis: number;
  product_updates_opt_out?: boolean;
  referral_code?: string;
  has_balance_code?: boolean;
  user_auth?: string;
  server_mark?: string;
}

function defaultStore(): SignUpResumeStore | null {
  try {
    return (globalThis as { localStorage?: SignUpResumeStore }).localStorage ?? null;
  } catch {
    return null;
  }
}

/** A new key: 128 random bits written as a UUID. */
export function newIdempotencyKey(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** A seedphrase sign-up, as the server reads one: no email or phone, no provider's token and no wallet. */
export function networkCreateIsSeedphrase(args: NetworkCreateArgs): boolean {
  return !args.user_auth && !args.auth_jwt && !args.wallet_auth;
}

/** value with every object's keys in order and undefined members left out, as JSON writes it. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonical);
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value).sort()) {
      const member = (value as Record<string, unknown>)[key];
      if (member !== undefined) {
        sorted[key] = canonical(member);
      }
    }
    return sorted;
  }
  return value;
}

/** The sha-256, hex, of text; null without WebCrypto. */
async function sha256Hex(text: string): Promise<string | null> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    return null;
  }
  const digest = await subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Whether error, the end of a sign-up call, is a definitive answer: null for
 * an answer, or the server's refusal with a 4xx status. An unknown outcome, a
 * refusal before sending, a 503 and other server errors, which the server does
 * not record, and a failure without an answer keep the sign-up waiting.
 */
function networkCreateAnswerIsDefinitive(error: unknown): boolean {
  if (error === null) {
    return true;
  }
  return (
    apiErrorKindFor(error) === ApiErrorKindFailed &&
    error instanceof ApiHttpError &&
    400 <= error.status &&
    error.status < 500
  );
}

/**
 * The sign-ups a page keeps to resume: a seedphrase one in its store and one
 * other in memory. One per page, so its calls share the slots.
 */
export class SignUpResume {
  private readonly client: SignUpResumeClient;
  private readonly store: SignUpResumeStore | null;
  private readonly settings: SignUpResumeSettings;
  private readonly now: () => number;
  private readonly serverMark: () => string;
  /** the seedphrase sign-up the store could not keep, null for none */
  private seedphrase: SignUpRecord | null = null;
  /** the other sign-up waiting, null for none */
  private other: SignUpRecord | null = null;

  constructor(options: SignUpResumeOptions) {
    this.client = options.client;
    this.store = options.store === undefined ? defaultStore() : options.store;
    this.settings = options.settings ?? defaultSignUpResumeSettings();
    this.now = options.now ?? (() => Date.now());
    this.serverMark = options.serverMark ?? (() => "");
  }

  /**
   * POST /auth/network-create as one keyed operation that resumes the sign-up
   * waiting for the same request, or starts a new one (see the file comment).
   * Resolves and rejects as the client's call: a rejection's kind
   * (apiErrorKindFor) says whether it may have taken effect, and while it may
   * have, calling again with the same args resumes it.
   */
  async networkCreate<R>(args: NetworkCreateArgs): Promise<R> {
    const seedphrase = networkCreateIsSeedphrase(args);
    let request = canonical(args) as NetworkCreateArgs;
    let key = newIdempotencyKey();
    let waits = false;
    const fingerprint =
      0 < this.settings.resumeTimeoutMillis
        ? await sha256Hex(JSON.stringify(canonical({ ...args, network_name: seedphrase ? undefined : args.network_name })))
        : null;
    if (fingerprint !== null) {
      // no await from here to the record's write, so two calls at once share one
      const now = this.now();
      const server = this.serverMark();
      const waiting = this.waiting(seedphrase);
      if (waiting && waiting.fingerprint === fingerprint && this.liveAt(waiting, now, server)) {
        key = waiting.key;
        if (seedphrase) {
          request = canonical({ ...args, network_name: waiting.network_name || undefined }) as NetworkCreateArgs;
        }
      } else {
        this.setWaiting(seedphrase, {
          key,
          fingerprint,
          network_name: args.network_name || undefined,
          start_time_millis: now,
          product_updates_opt_out: args.product_updates === false || undefined,
          referral_code: args.referral_code || undefined,
          has_balance_code: !!args.balance_code || undefined,
          user_auth: args.user_auth || undefined,
          server_mark: server,
        });
      }
      waits = true;
    }
    let answer: R;
    try {
      answer = await this.client.authNetworkCreate<R>(request, { idempotencyKey: key });
    } catch (error) {
      if (waits) this.end(seedphrase, key, error);
      throw error;
    }
    if (waits) this.end(seedphrase, key, null);
    return answer;
  }

  /** The sign-up waiting in the slot now, for the api server a call goes to now; null for none. */
  pendingSignUp(seedphrase: boolean): PendingSignUp | null {
    const now = this.now();
    const waiting = this.waiting(seedphrase);
    if (!waiting || !this.liveAt(waiting, now, this.serverMark())) {
      return null;
    }
    return {
      seedphrase,
      remainingMillis: Math.max(1, waiting.start_time_millis + this.settings.resumeTimeoutMillis - now),
      startTimeMillis: waiting.start_time_millis,
      productUpdatesOptOut: waiting.product_updates_opt_out === true,
      referralCode: waiting.referral_code ?? "",
      hasBalanceCode: waiting.has_balance_code === true,
      userAuth: waiting.user_auth ?? "",
      networkName: seedphrase ? "" : (waiting.network_name ?? ""),
    };
  }

  /** Forgets every sign-up waiting, the stored one included: call it at a sign-out. */
  clear(): void {
    this.setWaiting(true, null);
    this.other = null;
  }

  /** A definitive answer ends the sign-up, unless another took its slot meanwhile. */
  private end(seedphrase: boolean, key: string, error: unknown): void {
    if (!networkCreateAnswerIsDefinitive(error)) {
      return;
    }
    if (this.waiting(seedphrase)?.key === key) {
      this.setWaiting(seedphrase, null);
    }
  }

  /** Since its first request, less than the timeout passed, and it went to this server; a first request in the future cannot resume. */
  private liveAt(waiting: SignUpRecord, now: number, server: string): boolean {
    const elapsed = now - waiting.start_time_millis;
    return (waiting.server_mark ?? "") === server && 0 <= elapsed && elapsed < this.settings.resumeTimeoutMillis;
  }

  private waiting(seedphrase: boolean): SignUpRecord | null {
    if (!seedphrase) {
      return this.other;
    }
    // read each time, so another tab's sign-up and a sign-out's removal hold
    return this.readStored() ?? this.seedphrase;
  }

  private setWaiting(seedphrase: boolean, record: SignUpRecord | null): void {
    if (!seedphrase) {
      this.other = record;
      return;
    }
    // a sign-up the store could not keep waits in memory, until a write succeeds
    this.seedphrase = null;
    try {
      if (record === null) {
        this.store?.removeItem(PENDING_SIGN_UP_STORAGE_KEY);
      } else if (this.store) {
        this.store.setItem(PENDING_SIGN_UP_STORAGE_KEY, JSON.stringify(record));
      } else {
        this.seedphrase = record;
      }
    } catch {
      this.seedphrase = record;
    }
  }

  private readStored(): SignUpRecord | null {
    let text: string | null;
    try {
      text = this.store?.getItem(PENDING_SIGN_UP_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
    if (!text) {
      return null;
    }
    try {
      const record = JSON.parse(text) as SignUpRecord;
      if (typeof record?.key !== "string" || !record.key || typeof record.fingerprint !== "string" || !record.fingerprint) {
        return null;
      }
      if (typeof record.start_time_millis !== "number") {
        return null;
      }
      return record;
    } catch {
      return null;
    }
  }
}
