// What a screen draws while a keyed call runs and after it fails.
//
// A keyed call can take up to its operation's minute (owner decision 4), and
// the manager puts no timer of its own on it (owner decision 8): its spinner
// says "Still working…" once it has run for a while, and a call the server
// asked to wait for (retry_shortly, with Retry-After) keeps its button off for
// that long.

import { useCallback, useEffect, useRef, useState } from "react";
import type { FlowStore } from "../services/flowStore";

/** Tunables of a keyed call's progress. */
export interface KeyedProgressSettings {
  /** How long a keyed call runs before its spinner says it is still working, in milliseconds. Non-positive: from the start. */
  stillWorkingAfterMillis: number;
}

/** A new instance on every call. */
export function defaultKeyedProgressSettings(): KeyedProgressSettings {
  return { stillWorkingAfterMillis: 10 * 1000 };
}

const keyedProgressSettings = defaultKeyedProgressSettings();

/** True once `active` has been true for the settings' while, until it is false again. */
export function useStillWorking(
  active: boolean,
  settings: KeyedProgressSettings = keyedProgressSettings,
): boolean {
  const [stillWorking, setStillWorking] = useState(false);
  useEffect(() => {
    if (!active) {
      setStillWorking(false);
      return;
    }
    const timer = setTimeout(
      () => setStillWorking(true),
      Math.max(0, settings.stillWorkingAfterMillis),
    );
    return () => clearTimeout(timer);
  }, [active, settings]);
  return active && stillWorking;
}

/** [cooling down, start a cool-down of `millis`]: for the wait a retry_shortly asks for. */
export function useCooldown(): [boolean, (millis: number) => void] {
  const [coolingDown, setCoolingDown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );
  const start = useCallback((millis: number) => {
    if (timer.current !== null) clearTimeout(timer.current);
    if (millis <= 0) {
      setCoolingDown(false);
      return;
    }
    setCoolingDown(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setCoolingDown(false);
    }, millis);
  }, []);
  return [coolingDown, start];
}

/** The state of `store`, drawn again after each change. */
export function useFlowState<S>(store: FlowStore<S>): S {
  const [state, setState] = useState(() => store.get());
  useEffect(() => {
    setState(store.get());
    return store.subscribe(() => setState(store.get()));
  }, [store]);
  return state;
}
