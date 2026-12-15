// The state of a flow that outlives its screen (owner decision 8): leaving a
// screen does not cancel its keyed call, and the call's late answer is still
// applied. A recovery phrase, a client's credentials or a key's secret that
// arrives after the person moved to another page is kept here, and shown when
// they come back. A flow keeps its state beside the token it ran with, and a
// screen shows only what belongs to the session it is drawn for.

type Listener = () => void;

export class FlowStore<S> {
  private state: S;
  private readonly listeners = new Set<Listener>();

  constructor(initial: S) {
    this.state = initial;
  }

  get(): S {
    return this.state;
  }

  /** Replaces the state, and tells every listener. */
  set(next: S | ((current: S) => S)): void {
    this.state =
      typeof next === "function" ? (next as (current: S) => S)(this.state) : next;
    for (const listener of [...this.listeners]) listener();
  }

  /** Calls `listener` after every change; returns the call that stops it. */
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}
