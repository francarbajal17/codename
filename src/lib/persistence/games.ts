import { isGameActive } from "@/lib/game/availability";
import { GAME_TTL_SECONDS, REDIS_GAME_KEY_PREFIX } from "@/lib/game/constants";
import {
  toLeaderGameView,
  toLeadersReady,
  toPublicGameView,
} from "@/lib/game/projections";
import { findLeaderTeam, tokensMatch } from "@/lib/game/seats";
import type {
  GameLoadResult,
  GameRecord,
  LeaderAccess,
  PublicGameView,
} from "@/lib/game/types";
import { validateGameRecord } from "@/lib/game/validate";
import { getGameStore, type GameStore } from "@/lib/persistence/redis";

const MAX_WRITE_ATTEMPTS = 6;

export function gameKey(gameId: string): string {
  return `${REDIS_GAME_KEY_PREFIX}${gameId}`;
}

export async function saveGame(
  value: GameRecord,
  store: GameStore = getGameStore(),
): Promise<void> {
  const record = validateGameRecord(value);
  await store.set(gameKey(record.gameId), record, { ex: GAME_TTL_SECONDS });
}

/**
 * Applies an update without losing concurrent ones. Returning the same record
 * from `update` means there is nothing to write.
 */
export async function updateGame(
  gameId: string,
  update: (record: GameRecord) => GameRecord,
  store: GameStore = getGameStore(),
): Promise<
  { status: "updated"; game: GameRecord } | { status: "unavailable" }
> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt += 1) {
    const record = await loadGameRecord(gameId, store);
    if (!record) return { status: "unavailable" };

    const next = update(record);
    if (next === record) return { status: "updated", game: record };

    const updated = validateGameRecord({
      ...next,
      version: record.version + 1,
    });
    if (await store.replace(gameKey(gameId), record.version, updated)) {
      return { status: "updated", game: updated };
    }
  }
  throw new Error("The game is receiving too many updates");
}

async function loadGameRecord(
  gameId: string,
  store: GameStore,
): Promise<GameRecord | null> {
  const value = await store.get<unknown>(gameKey(gameId));
  if (value === null) return null;
  try {
    const record = validateGameRecord(value);
    return record.gameId === gameId && isGameActive(record) ? record : null;
  } catch {
    return null;
  }
}

export async function loadPublicGame(
  gameId: string,
  store: GameStore = getGameStore(),
): Promise<GameLoadResult<PublicGameView>> {
  const record = await loadGameRecord(gameId, store);
  return record
    ? { status: "available", game: toPublicGameView(record) }
    : { status: "unavailable" };
}

/** Returns the leader token only to the browser that created the room. */
export async function loadHostAccess(
  gameId: string,
  hostToken: string | undefined,
  store: GameStore = getGameStore(),
): Promise<{ leaderToken: string } | null> {
  if (!hostToken) return null;
  const record = await loadGameRecord(gameId, store);
  return record && tokensMatch(hostToken, record.hostToken)
    ? { leaderToken: record.leaderToken }
    : null;
}

/**
 * The leader link only opens the seat picker. Assignments are returned solely
 * to a browser that also holds one of the room's two seat tokens.
 */
export async function loadLeaderAccess(
  gameId: string,
  leaderToken: string,
  seatToken: string | undefined,
  store: GameStore = getGameStore(),
): Promise<LeaderAccess> {
  const record = await loadGameRecord(gameId, store);
  if (!record || !tokensMatch(leaderToken, record.leaderToken)) {
    return { status: "unavailable" };
  }
  const team = findLeaderTeam(record, seatToken);
  return team
    ? { status: "available", team, game: toLeaderGameView(record) }
    : { status: "seats", gameId, leadersReady: toLeadersReady(record) };
}
