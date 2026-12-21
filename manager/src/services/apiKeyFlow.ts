// Create an API key (WEB-7). The key's secret is in the answer alone, so the
// state outlives the screen (owner decision 8): a secret that arrives after
// the person left the page is shown when they come back to it.
//
// When the call's outcome is unknown, the list of keys is read once: a key with
// the typed name that is new since the press (not in the list the screen had,
// and made at or after the press, less the allowance for the browser's clock)
// may have been made, and its secret can't be shown again, so the person is
// offered to delete it. With none, a call whose last copy can still run
// (in_progress), or a list that can't be read, "couldn't confirm"; one that
// can't did not run, and may be tried again.

import { ApiErrorKindInProgress, ApiErrorKindRetryShortly } from "./apiErrorKind";
import { apiKeyOrphanText, errorResultText, errorTexts, failureMayHaveRun } from "./errorText";
import { FlowStore } from "./flowStore";
import type { ApiKeyMetadata, CreateApiKeyResult, GetApiKeysResult } from "./types";

export interface ApiKeyFlowApi {
  createApiKey(token: string, name: string): Promise<CreateApiKeyResult>;
  fetchApiKeys(token: string): Promise<GetApiKeysResult>;
}

/** Tunables of the re-check. */
export interface ApiKeyFlowSettings {
  /** How much earlier than the press, by the browser's clock, the server may date a key the press made, in milliseconds: the browser's clock and the server's differ. */
  clockAllowanceMillis: number;
}

/** A new instance on every call. */
export function defaultApiKeyFlowSettings(): ApiKeyFlowSettings {
  return { clockAllowanceMillis: 2 * 60 * 1000 };
}

export interface ApiKeyState {
  token: string | null;
  busy: boolean;
  /** a key's secret to show, once */
  created: { apiKey: string; name: string } | null;
  /** what to say after a call that showed no secret, and a key that may be an orphan */
  notice: { text: string; orphan: ApiKeyMetadata | null } | null;
  /** the keys as the re-check read them, for the screen's list */
  keys: ApiKeyMetadata[] | null;
  retryAfterMillis: number;
}

const idle: ApiKeyState = {
  token: null,
  busy: false,
  created: null,
  notice: null,
  keys: null,
  retryAfterMillis: 0,
};

export class ApiKeyFlow {
  readonly store = new FlowStore<ApiKeyState>(idle);
  private readonly api: ApiKeyFlowApi;
  private readonly settings: ApiKeyFlowSettings;
  private readonly now: () => number;

  constructor(
    api: ApiKeyFlowApi,
    settings: ApiKeyFlowSettings = defaultApiKeyFlowSettings(),
    now: () => number = () => Date.now(),
  ) {
    this.api = api;
    this.settings = settings;
    this.now = now;
  }

  stateFor(token: string | null): ApiKeyState {
    const state = this.store.get();
    return state.token === token ? state : { ...idle, token };
  }

  /** One press of "Create": `knownIds` are the keys the screen listed before it. */
  async create(token: string, name: string, knownIds: readonly string[]): Promise<void> {
    const state = this.stateFor(token);
    if (state.busy) return;
    this.store.set({ ...state, busy: true, notice: null, keys: null, retryAfterMillis: 0 });
    const startMillis = this.now();
    const result = await this.api.createApiKey(token, name);
    if (!result.error && result.api_key) {
      this.end(token, { created: { apiKey: result.api_key, name } });
      return;
    }
    if (result.error && failureMayHaveRun(result.error)) {
      const list = await this.api.fetchApiKeys(token);
      const since = startMillis - this.settings.clockAllowanceMillis;
      const orphan = list.error
        ? undefined
        : list.api_keys.find(
            (key) =>
              key.name === name &&
              !knownIds.includes(key.id) &&
              since <= Date.parse(key.create_time),
          );
      if (orphan) {
        this.end(token, { notice: { text: apiKeyOrphanText(name), orphan }, keys: list.api_keys });
      } else if (list.error || result.error.kind === ApiErrorKindInProgress) {
        this.end(token, {
          notice: { text: errorTexts.api_key_outcome_unknown, orphan: null },
          keys: list.error ? null : list.api_keys,
        });
      } else {
        this.end(token, { notice: { text: errorTexts.api_error_failed, orphan: null }, keys: list.api_keys });
      }
      return;
    }
    this.end(token, {
      notice: { text: errorResultText(result.error), orphan: null },
      retryAfterMillis:
        result.error?.kind === ApiErrorKindRetryShortly ? (result.error.retryAfterMillis ?? 0) : 0,
    });
  }

  /** The secret on screen was copied and closed. */
  createdShown(): void {
    this.store.set((state) => ({ ...state, created: null }));
  }

  dismissNotice(): void {
    this.store.set((state) => ({ ...state, notice: null }));
  }

  private end(token: string, patch: Partial<ApiKeyState>): void {
    this.store.set((state) =>
      state.token === token ? { ...state, busy: false, ...patch } : state,
    );
  }
}
