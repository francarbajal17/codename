import type { GameLoadResult, PublicGameView } from "@/lib/game/types";
import { loadPublicGame } from "@/lib/persistence/games";

const FRESH_MS = 1_000;
const MAX_ENTRIES = 500;

const cache = new Map<
  string,
  { loadedAt: number; result: Promise<GameLoadResult<PublicGameView>> }
>();

/**
 * Lets everyone polling the same room share one storage read per second.
 * Clients ignore older versions, so a slightly stale answer is harmless.
 */
export function loadPublicGameForPolling(
  gameId: string,
): Promise<GameLoadResult<PublicGameView>> {
  const now = Date.now();
  const cached = cache.get(gameId);
  if (cached && now - cached.loadedAt < FRESH_MS) return cached.result;

  if (cache.size >= MAX_ENTRIES) cache.clear();
  const result = loadPublicGame(gameId);
  cache.set(gameId, { loadedAt: now, result });
  result.catch(() => cache.delete(gameId));
  return result;
}
