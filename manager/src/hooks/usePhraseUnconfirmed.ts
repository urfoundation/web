// Whether the signed-in account's recovery phrase was never confirmed (owner
// decision 10): an instant sign-up keeps its session the moment the account
// is made, and marks it until the person confirms the phrase. After a reload
// or a closed tab the dashboard offers "Show recovery phrase", which makes a
// new one through regenerate, with its warning.

import { useCallback, useEffect, useState } from "react";
import { parseJwtClaims } from "../services/authCodeUrl";
import { FlowStore } from "../services/flowStore";
import {
  clearPhraseUnconfirmed,
  readPhraseUnconfirmed,
  type StorageLike,
} from "../services/sessionBinding";

/** Moves when this tab clears the mark, so every screen that shows it reads it again. */
const marks = new FlowStore(0);

const storage = (): StorageLike | null => {
  try {
    return localStorage;
  } catch {
    return null;
  }
};

/** Whether the mark names the network of `token`. */
function marked(token: string | null): boolean {
  const mark = readPhraseUnconfirmed(storage());
  const networkId = parseJwtClaims(token)?.network_id;
  return !!mark && !!networkId && mark.toLowerCase() === String(networkId).toLowerCase();
}

/** [the phrase of the account of `token` is not yet confirmed, the phrase was shown: clear the mark] */
export function usePhraseUnconfirmed(token: string | null): [boolean, () => void] {
  const [unconfirmed, setUnconfirmed] = useState(() => marked(token));
  useEffect(() => {
    const read = () => setUnconfirmed(marked(token));
    read();
    window.addEventListener("storage", read);
    const stop = marks.subscribe(read);
    return () => {
      window.removeEventListener("storage", read);
      stop();
    };
  }, [token]);
  const clear = useCallback(() => {
    clearPhraseUnconfirmed(storage());
    marks.set((n) => n + 1);
  }, []);
  return [unconfirmed, clear];
}
