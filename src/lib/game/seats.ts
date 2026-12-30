import { timingSafeEqual } from "node:crypto";

import { TEAMS, type GameRecord, type Team } from "@/lib/game/types";
import type { GamePlayResult } from "@/lib/game/play";

export function tokensMatch(
  supplied: string | null | undefined,
  expected: string | null,
): boolean {
  if (!supplied || !expected) return false;
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function findLeaderTeam(
  game: GameRecord,
  seatToken: string | null | undefined,
): Team | null {
  return (
    TEAMS.find((team) => tokensMatch(seatToken, game.leaders[team])) ?? null
  );
}

/** Each team has exactly one seat, so a room never has more than two leaders. */
export function claimSeat(
  game: GameRecord,
  team: Team,
  seatToken: string,
): GamePlayResult {
  if (game.leaders[team]) return { status: "ignored", game };
  return {
    status: "updated",
    game: { ...game, leaders: { ...game.leaders, [team]: seatToken } },
  };
}

export function releaseSeats(game: GameRecord): GamePlayResult {
  return {
    status: "updated",
    game: { ...game, leaders: { red: null, blue: null } },
  };
}
