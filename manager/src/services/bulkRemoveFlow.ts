// Remove offline clients in one call (WEB-13), and re-check one whose outcome
// is unknown: the network's clients are read once, and only the clients that
// are gone are taken off the screen's list, never all of those asked for.

import { ApiErrorKindRetryShortly } from "./apiErrorKind";
import { errorResultText, errorTexts, failureMayHaveRun } from "./errorText";
import type { ClientsResponse, RemoveClientsResponse } from "./types";

export interface BulkRemoveFlowApi {
  removeClients(token: string, clientIds: string[]): Promise<RemoveClientsResponse>;
  fetchClients(token: string): Promise<ClientsResponse>;
}

export type BulkRemoveOutcome =
  | { outcome: "removed" | "scheduled"; removedIds: string[] }
  | { outcome: "already_in_progress" }
  /** the outcome is unknown: `removedIds` are those the re-read no longer lists (none when it couldn't be read) */
  | { outcome: "unknown"; removedIds: string[]; text: string }
  | { outcome: "failed"; text: string; retryAfterMillis: number };

/** One submit of the form. */
export async function removeClientsAndRecheck(
  api: BulkRemoveFlowApi,
  token: string,
  clientIds: string[],
): Promise<BulkRemoveOutcome> {
  const result = await api.removeClients(token, clientIds);
  if (!result.error) {
    if (result.already_in_progress) return { outcome: "already_in_progress" };
    return { outcome: result.scheduled ? "scheduled" : "removed", removedIds: clientIds };
  }
  if (failureMayHaveRun(result.error)) {
    const list = await api.fetchClients(token);
    const listed = new Set(list.clients.map((client) => client.client_id));
    return {
      outcome: "unknown",
      removedIds: list.error ? [] : clientIds.filter((id) => !listed.has(id)),
      text: errorTexts.bulk_remove_outcome_unknown,
    };
  }
  return {
    outcome: "failed",
    text: errorResultText(result.error),
    retryAfterMillis:
      result.error.kind === ApiErrorKindRetryShortly ? (result.error.retryAfterMillis ?? 0) : 0,
  };
}
