"use server";

import { revalidatePath } from "next/cache";

import { passTurn, revealCard } from "@/lib/game/play";
import type { Team } from "@/lib/game/types";
import { updateGame } from "@/lib/persistence/games";

export interface GameplayActionResult {
  status: "updated" | "unavailable" | "failed";
  currentTeam?: Team;
  winner?: Team | null;
}

export async function revealGameCard(
  gameId: string,
  position: number,
): Promise<GameplayActionResult> {
  return applyGameplayUpdate(gameId, (game) => revealCard(game, position).game);
}

export async function passGameTurn(
  gameId: string,
): Promise<GameplayActionResult> {
  return applyGameplayUpdate(gameId, (game) => passTurn(game).game);
}

async function applyGameplayUpdate(
  gameId: string,
  update: Parameters<typeof updateGame>[1],
): Promise<GameplayActionResult> {
  try {
    const result = await updateGame(gameId, update);
    if (result.status === "updated") {
      revalidatePath(`/games/${gameId}`);
      return {
        status: "updated",
        currentTeam: result.game.currentTeam,
        winner: result.game.winner,
      };
    }
    return result;
  } catch {
    return { status: "failed" };
  }
}
