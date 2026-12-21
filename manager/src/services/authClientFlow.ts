// Generate an auth client (WEB-6): a proxy's client, with WireGuard when asked
// for. Its JWT and proxy secrets are in the answer alone, so the state
// outlives the screen (owner decision 8): an answer that arrives after the
// person left the page is shown when they come back to it.
//
// When the call's outcome is unknown, the network's clients are read once: a
// client that matches the request (its client id when one was asked for, its
// description and device spec) and was made at or after the press, less the
// allowance for the browser's clock, may have been made, and its credentials
// can't be shown, so the person is offered to remove it. With none, the
// manager "couldn't confirm": a client's description and spec are the
// request's only marks, and the server may name one it was not given.

import { ApiErrorKindRetryShortly } from "./apiErrorKind";
import { errorResultText, errorTexts, failureMayHaveRun } from "./errorText";
import { FlowStore } from "./flowStore";
import type {
  AuthClientRequest,
  AuthClientResponse,
  ClientsResponse,
  RemoveClientResponse,
} from "./types";

export interface AuthClientFlowApi {
  createAuthClient(token: string, request: AuthClientRequest): Promise<AuthClientResponse>;
  fetchClients(token: string): Promise<ClientsResponse>;
  removeClient(token: string, clientId: string): Promise<RemoveClientResponse>;
}

/** Tunables of the re-check. */
export interface AuthClientFlowSettings {
  /** How much earlier than the press, by the browser's clock, the server may date a client the press made, in milliseconds. */
  clockAllowanceMillis: number;
}

/** A new instance on every call. */
export function defaultAuthClientFlowSettings(): AuthClientFlowSettings {
  return { clockAllowanceMillis: 2 * 60 * 1000 };
}

export interface AuthClientState {
  token: string | null;
  busy: boolean;
  /** the answer to show: credentials, or the server's refusal */
  response: AuthClientResponse | null;
  /** what to say after a call whose outcome is unknown, and a client that may be an orphan */
  notice: { text: string; orphanClientId: string | null } | null;
  removing: boolean;
  retryAfterMillis: number;
}

const idle: AuthClientState = {
  token: null,
  busy: false,
  response: null,
  notice: null,
  removing: false,
  retryAfterMillis: 0,
};

export class AuthClientFlow {
  readonly store = new FlowStore<AuthClientState>(idle);
  private readonly api: AuthClientFlowApi;
  private readonly settings: AuthClientFlowSettings;
  private readonly now: () => number;

  constructor(
    api: AuthClientFlowApi,
    settings: AuthClientFlowSettings = defaultAuthClientFlowSettings(),
    now: () => number = () => Date.now(),
  ) {
    this.api = api;
    this.settings = settings;
    this.now = now;
  }

  stateFor(token: string | null): AuthClientState {
    const state = this.store.get();
    return state.token === token ? state : { ...idle, token };
  }

  /** One press of "Generate Auth Client". */
  async generate(token: string, request: AuthClientRequest): Promise<void> {
    const state = this.stateFor(token);
    if (state.busy) return;
    this.store.set({ ...state, busy: true, response: null, notice: null, retryAfterMillis: 0 });
    const startMillis = this.now();
    const response = await this.api.createAuthClient(token, request);
    if (!response.error) {
      this.end(token, { response });
      return;
    }
    if (failureMayHaveRun(response.error)) {
      const clients = await this.api.fetchClients(token);
      const since = startMillis - this.settings.clockAllowanceMillis;
      const orphan = clients.error
        ? undefined
        : clients.clients.find(
            (client) =>
              (!request.client_id || client.client_id === request.client_id) &&
              (client.description ?? "") === (request.description ?? "") &&
              (client.device_spec ?? "") === (request.device_spec ?? "") &&
              since <= Date.parse(client.create_time),
          );
      this.end(token, {
        notice: orphan
          ? { text: errorTexts.auth_client_orphan, orphanClientId: orphan.client_id }
          : { text: errorTexts.auth_client_outcome_unknown, orphanClientId: null },
      });
      return;
    }
    if (response.error.kind) {
      this.end(token, {
        notice: { text: errorResultText(response.error), orphanClientId: null },
        retryAfterMillis:
          response.error.kind === ApiErrorKindRetryShortly
            ? (response.error.retryAfterMillis ?? 0)
            : 0,
      });
      return;
    }
    // the server's refusal, with its words and its limit flag
    this.end(token, { response });
  }

  /** Removes the client that may be an orphan. True when it went. */
  async removeOrphan(token: string): Promise<boolean> {
    const state = this.stateFor(token);
    const clientId = state.notice?.orphanClientId;
    if (!clientId || state.removing) return false;
    this.store.set({ ...state, removing: true });
    const result = await this.api.removeClient(token, clientId);
    if (result.error) {
      this.store.set((current) =>
        current.token === token ? { ...current, removing: false } : current,
      );
      return false;
    }
    this.store.set((current) =>
      current.token === token ? { ...current, removing: false, notice: null } : current,
    );
    return true;
  }

  dismissNotice(): void {
    this.store.set((state) => ({ ...state, notice: null }));
  }

  private end(token: string, patch: Partial<AuthClientState>): void {
    this.store.set((state) =>
      state.token === token ? { ...state, busy: false, ...patch } : state,
    );
  }
}
