// The browser's "Leave site?" prompt while a costly keyed call runs (owner
// decision 12): an instant sign-up, an auth client (a proxy, with or without
// WireGuard), an API key. A keyed call can take up to its operation's minute
// before it ends (owner decision 4), and a reload in that time loses its
// answer: a recovery phrase, a client's credentials, a key's secret, each
// shown once. The prompt is registered only while such a call runs and taken
// away when the last one ends, so the page stays usable by the back-forward
// cache the rest of the time. Browsers show their own text.

/** The part of `window` the guard uses. */
export interface LeaveGuardTarget {
  addEventListener(type: "beforeunload", listener: (event: BeforeUnloadEvent) => void): void;
  removeEventListener(type: "beforeunload", listener: (event: BeforeUnloadEvent) => void): void;
}

export interface LeaveGuard {
  /** Holds the prompt until `call` settles, and returns it. */
  during<T>(call: Promise<T>): Promise<T>;
  /** How many guarded calls run now. */
  running(): number;
}

/** A guard over `target()`, read when the first call starts (null: no window, no prompt). */
export function createLeaveGuard(target: () => LeaveGuardTarget | null): LeaveGuard {
  let running = 0;
  let registeredOn: LeaveGuardTarget | null = null;
  const onBeforeUnload = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    // older browsers ask for a return value
    event.returnValue = "";
  };
  const release = () => {
    running -= 1;
    if (running === 0 && registeredOn) {
      registeredOn.removeEventListener("beforeunload", onBeforeUnload);
      registeredOn = null;
    }
  };
  return {
    async during<T>(call: Promise<T>): Promise<T> {
      running += 1;
      if (running === 1) {
        registeredOn = target();
        registeredOn?.addEventListener("beforeunload", onBeforeUnload);
      }
      try {
        return await call;
      } finally {
        release();
      }
    },
    running: () => running,
  };
}

/** The page's guard. */
export const leaveGuard = createLeaveGuard(() =>
  typeof window === "undefined" ? null : window,
);
