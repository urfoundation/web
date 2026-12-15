// The page's keyed flows, over the real api: one of each, for the life of the
// page, so a call's late answer reaches the screen that started it even after
// the screen was left and drawn again (owner decision 8).

import * as api from "./api";
import { ApiKeyFlow } from "./apiKeyFlow";
import { AuthClientFlow } from "./authClientFlow";
import { parseJwtClaims } from "./authCodeUrl";
import { leaveGuard } from "./leaveGuard";
import { SeedphraseFlow } from "./seedphraseFlow";
import {
  markPhraseUnconfirmed,
  serverMark,
  writeSession,
  type StorageLike,
} from "./sessionBinding";
import { SignUpFlow } from "./signUpFlow";

/** This browser's storage, or null where it will not give it out. */
export function browserStorage(): StorageLike | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

/** The mark of the api server the browser is set to now. */
export function currentServer(): string {
  return serverMark(api.getApiBase(), api.DEFAULT_API_BASE);
}

export const signUpFlow = new SignUpFlow(
  api,
  {
    currentServer,
    keepUnconfirmed(jwt, networkId, server) {
      // an answer from a server the browser has left since is not kept
      if (currentServer() !== server) return;
      const storage = browserStorage();
      writeSession(storage, jwt, server);
      markPhraseUnconfirmed(storage, networkId || (parseJwtClaims(jwt)?.network_id ?? ""));
    },
  },
  leaveGuard,
);

export const seedphraseFlow = new SeedphraseFlow(api);

// a key's secret and a client's credentials are in their answers alone: the
// browser asks before a reload while the call runs (owner decision 12)
export const apiKeyFlow = new ApiKeyFlow({
  createApiKey: (token, name) => leaveGuard.during(api.createApiKey(token, name)),
  fetchApiKeys: api.fetchApiKeys,
});

export const authClientFlow = new AuthClientFlow({
  createAuthClient: (token, request) =>
    leaveGuard.during(api.createAuthClient(token, request)),
  fetchClients: api.fetchClients,
  removeClient: (token, clientId) => api.removeClient(token, clientId),
});
