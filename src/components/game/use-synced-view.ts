"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const POLL_MS = 2_000;

interface Versioned {
  version: number;
}

export type Connection = "ok" | "reconnecting" | "closed";

/**
 * Keeps a server view fresh across everyone's screens. Older versions are
 * dropped, so a slow response can never undo a newer one.
 */
export function useSyncedView<T extends Versioned>(
  initial: T,
  stateUrl: string,
  onChange?: (next: T, previous: T, serverNow?: number) => void,
) {
  const [view, setView] = useState(initial);
  const [connection, setConnection] = useState<Connection>("ok");
  const current = useRef(initial);
  const listener = useRef(onChange);

  useEffect(() => {
    listener.current = onChange;
  }, [onChange]);

  const apply = useCallback((next: T, serverNow?: number) => {
    const previous = current.current;
    if (next.version <= previous.version) return;
    current.current = next;
    setView(next);
    listener.current?.(next, previous, serverNow);
  }, []);

  useEffect(() => {
    let stopped = false;
    let timeout: number | undefined;
    let polling = false;

    async function poll() {
      window.clearTimeout(timeout);
      if (stopped || polling || document.hidden) return;
      polling = true;
      try {
        const response = await fetch(
          `${stateUrl}?v=${current.current.version}`,
          { cache: "no-store", signal: AbortSignal.timeout(8_000) },
        );
        if (stopped) return;
        if (response.status === 404 || response.status === 403) {
          setConnection("closed");
          stopped = true;
          return;
        }
        if (!response.ok) throw new Error("Unexpected response");
        if (response.status === 200) {
          const body = (await response.json()) as {
            game: T;
            serverNow?: number;
          };
          if (stopped) return;
          apply(body.game, body.serverNow);
        }
        setConnection("ok");
      } catch {
        if (!stopped) setConnection("reconnecting");
      } finally {
        polling = false;
        if (!stopped) timeout = window.setTimeout(poll, POLL_MS);
      }
    }

    timeout = window.setTimeout(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      stopped = true;
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [apply, stateUrl]);

  return { view, apply, connection };
}
