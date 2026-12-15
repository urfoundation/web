// Generate and regenerate a recovery phrase (WEB-3), for Account Settings'
// Sign-In Methods. The phrase is shown once, so its state outlives the screen
// (owner decision 8): one that arrives after the person left the page is shown
// when they come back to it, for the session it was made for.
//
// - Regenerate replaces the phrase: the old one stops working at once. When
//   its outcome is unknown nothing can tell whether it ran, so the person is
//   told their previous phrase may no longer work, and offered Regenerate.
// - Generate makes the first phrase. When its outcome is unknown, the
//   network's sign-in methods are read once: a phrase listed there may have
//   been made, and the section offers Regenerate to see one. With none, a
//   call whose last copy can still run (in_progress) "couldn't confirm"; one
//   that can't did not run, and may be tried again.
// - A busy server (retry_shortly) asks for a wait; a refusal the server worded
//   keeps its words; any other failure is the manager's own line.

import { ApiErrorKindInProgress, ApiErrorKindRetryShortly } from "./apiErrorKind";
import { errorResultText, errorTexts, failureMayHaveRun } from "./errorText";
import { FlowStore } from "./flowStore";
import type { NetworkUserResponse, SeedphraseResponse } from "./types";

export interface SeedphraseFlowApi {
  generateSeedphrase(token: string): Promise<SeedphraseResponse>;
  regenerateSeedphrase(token: string): Promise<SeedphraseResponse>;
  fetchNetworkUser(token: string): Promise<NetworkUserResponse>;
}

export interface SeedphraseState {
  /** the session the state belongs to */
  token: string | null;
  busy: "generate" | "regenerate" | null;
  /** a phrase to show, once */
  phrase: string | null;
  /** what to say after a call that did not show a phrase, and whether Regenerate is the way on */
  notice: { text: string; regenerate: boolean } | null;
  /** a generate whose phrase may exist: the section offers Regenerate */
  phraseMayExist: boolean;
  /** the wait a busy server asked for, in milliseconds */
  retryAfterMillis: number;
}

const idle: SeedphraseState = {
  token: null,
  busy: null,
  phrase: null,
  notice: null,
  phraseMayExist: false,
  retryAfterMillis: 0,
};

export class SeedphraseFlow {
  readonly store = new FlowStore<SeedphraseState>(idle);
  private readonly api: SeedphraseFlowApi;

  constructor(api: SeedphraseFlowApi) {
    this.api = api;
  }

  /** The state for the session `token`: another session's is not shown. */
  stateFor(token: string | null): SeedphraseState {
    const state = this.store.get();
    return state.token === token ? state : { ...idle, token };
  }

  async generate(token: string): Promise<void> {
    if (!this.begin(token, "generate")) return;
    const result = await this.api.generateSeedphrase(token);
    if (!result.error && result.seedphrase) {
      this.end(token, { phrase: result.seedphrase });
      return;
    }
    if (result.error && failureMayHaveRun(result.error)) {
      // read the sign-in methods once: is a phrase bound now?
      const user = await this.api.fetchNetworkUser(token);
      const listed = user.network_user?.auth_types?.includes("seedphrase");
      if (listed) {
        this.end(token, {
          phraseMayExist: true,
          notice: { text: errorTexts.recovery_phrase_generate_made_unseen, regenerate: true },
        });
      } else if (user.error || !user.network_user || result.error.kind === ApiErrorKindInProgress) {
        this.end(token, {
          notice: { text: errorTexts.recovery_phrase_generate_outcome_unknown, regenerate: false },
        });
      } else {
        // no copy can still run, and none made a phrase
        this.end(token, { notice: { text: errorTexts.api_error_failed, regenerate: false } });
      }
      return;
    }
    this.end(token, this.failure(result.error));
  }

  async regenerate(token: string): Promise<void> {
    if (!this.begin(token, "regenerate")) return;
    const result = await this.api.regenerateSeedphrase(token);
    if (!result.error && result.seedphrase) {
      this.end(token, { phrase: result.seedphrase });
      return;
    }
    if (result.error && failureMayHaveRun(result.error)) {
      // nothing can tell whether the phrase was replaced
      this.end(token, {
        notice: { text: errorTexts.recovery_phrase_regenerate_outcome_unknown, regenerate: true },
      });
      return;
    }
    this.end(token, this.failure(result.error));
  }

  /** The phrase on screen was confirmed. */
  phraseShown(): void {
    this.store.set((state) => ({ ...state, phrase: null, notice: null, phraseMayExist: false }));
  }

  dismissNotice(): void {
    this.store.set((state) => ({ ...state, notice: null }));
  }

  /** False while a call runs, so a second press sends nothing. */
  private begin(token: string, busy: "generate" | "regenerate"): boolean {
    const state = this.stateFor(token);
    if (state.busy) return false;
    this.store.set({ ...state, busy, notice: null, retryAfterMillis: 0 });
    return true;
  }

  private end(token: string, patch: Partial<SeedphraseState>): void {
    // a late answer for a session that has ended since is not kept
    this.store.set((state) =>
      state.token === token ? { ...state, busy: null, ...patch } : state,
    );
  }

  private failure(error: SeedphraseResponse["error"]): Partial<SeedphraseState> {
    return {
      notice: { text: errorResultText(error), regenerate: false },
      retryAfterMillis:
        error?.kind === ApiErrorKindRetryShortly ? (error.retryAfterMillis ?? 0) : 0,
    };
  }
}
