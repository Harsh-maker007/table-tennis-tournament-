type Listener = (event: { type: string; payload: unknown }) => void;

const globalForBus = globalThis as unknown as {
  ttEventListeners?: Set<Listener>;
};

const listeners = globalForBus.ttEventListeners ?? new Set<Listener>();
if (!globalForBus.ttEventListeners) {
  globalForBus.ttEventListeners = listeners;
}

export function subscribeRealtime(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function publishRealtime(type: string, payload: unknown) {
  for (const listener of listeners) {
    try {
      listener({ type, payload });
    } catch {
      // Ignore disconnected listener
    }
  }
}
