"use server";

import { redirect } from "next/navigation";

import type { GameplayActionResult } from "@/app/actions/gameplay";
import { getRequestOrigin } from "@/lib/config/origin";
import { startNewRound } from "@/lib/game/generate";
import { createToken } from "@/lib/game/identity";
import { toPublicGameView } from "@/lib/game/projections";
import { secureRandom } from "@/lib/game/random";
import {
  claimSeat,
  findLeaderTeam,
  releaseSeats,
  tokensMatch,
} from "@/lib/game/seats";
import type { GameRecord, Team } from "@/lib/game/types";
import { loadHostAccess, updateGame } from "@/lib/persistence/games";
import { readRoomCookie, writeRoomCookie } from "@/lib/room-cookies";

export async function getLeaderLink(gameId: string): Promise<string | null> {
  const access = await loadHostAccess(
    gameId,
    await readRoomCookie("host", gameId),
  );
  return access
    ? `${await getRequestOrigin()}/games/${gameId}/leader/${access.leaderToken}`
    : null;
}

export async function dealNewRound(
  gameId: string,
): Promise<GameplayActionResult> {
  return applyAsHost(gameId, (game) => startNewRound(game, secureRandom));
}

export async function freeLeaderSeats(
  gameId: string,
): Promise<GameplayActionResult> {
  return applyAsHost(gameId, (game) => releaseSeats(game).game);
}

async function applyAsHost(
  gameId: string,
  update: (game: GameRecord) => GameRecord,
): Promise<GameplayActionResult> {
  try {
    const hostToken = await readRoomCookie("host", gameId);
    let allowed = false;
    const result = await updateGame(gameId, (game) => {
      allowed = tokensMatch(hostToken, game.hostToken);
      return allowed ? update(game) : game;
    });
    if (result.status === "unavailable") return result;
    if (!allowed) return { status: "failed" };
    return {
      status: "updated",
      game: toPublicGameView(result.game),
      serverNow: Date.now(),
    };
  } catch {
    return { status: "failed" };
  }
}

export interface ClaimSeatState {
  error?: string;
}

export async function claimLeaderSeat(
  gameId: string,
  leaderToken: string,
  _previousState: ClaimSeatState,
  formData: FormData,
): Promise<ClaimSeatState> {
  const team = formData.get("team");
  if (team !== "red" && team !== "blue") return { error: "Elegí un equipo." };

  const seatToken = createToken();
  try {
    const currentSeat = await readRoomCookie("seat", gameId);
    let outcome: "claimed" | "taken" | "denied" | "seated" = "denied";
    const result = await updateGame(gameId, (game) => {
      if (!tokensMatch(leaderToken, game.leaderToken)) {
        outcome = "denied";
        return game;
      }
      if (findLeaderTeam(game, currentSeat)) {
        outcome = "seated";
        return game;
      }
      const claim = claimSeat(game, team as Team, seatToken);
      outcome = claim.status === "updated" ? "claimed" : "taken";
      return claim.game;
    });
    // Read through a widened type: the callback above assigns it.
    const settled = outcome as "claimed" | "taken" | "denied" | "seated";
    if (result.status === "unavailable" || settled === "denied") {
      return { error: "Este link ya no sirve. Pedí uno nuevo." };
    }
    if (settled === "taken") {
      return { error: "Alguien acaba de ocupar ese lugar." };
    }
    if (settled === "claimed") {
      await writeRoomCookie("seat", gameId, seatToken);
    }
  } catch {
    return { error: "No pudimos guardarte el lugar. Probá de nuevo." };
  }
  redirect(`/games/${gameId}/leader/${leaderToken}`);
}
