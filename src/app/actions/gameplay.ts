"use server";

import {
  expireTurn,
  passTurn,
  pauseTimer,
  resetTimer,
  revealCard,
  startTimer,
} from "@/lib/game/play";
import { toPublicGameView } from "@/lib/game/projections";
import type { GameRecord, PublicGameView } from "@/lib/game/types";
import { updateGame } from "@/lib/persistence/games";

export type GameplayActionResult =
  | { status: "updated"; game: PublicGameView; serverNow: number }
  | { status: "unavailable" | "failed" };

export type TimerCommand = "start" | "pause" | "reset";

export async function revealGameCard(
  gameId: string,
  turn: number,
  position: number,
): Promise<GameplayActionResult> {
  return applyInTurn(gameId, turn, (game) => revealCard(game, position).game);
}

export async function passGameTurn(
  gameId: string,
  turn: number,
): Promise<GameplayActionResult> {
  return applyInTurn(gameId, turn, (game) => passTurn(game).game);
}

export async function expireGameTurn(
  gameId: string,
  turn: number,
): Promise<GameplayActionResult> {
  return applyInTurn(gameId, turn, (game) => expireTurn(game, new Date()).game);
}

export async function controlGameTimer(
  gameId: string,
  turn: number,
  command: TimerCommand,
): Promise<GameplayActionResult> {
  return applyInTurn(gameId, turn, (game) => {
    if (command === "start") return startTimer(game, new Date()).game;
    if (command === "pause") return pauseTimer(game, new Date()).game;
    return resetTimer(game).game;
  });
}

/** Ignores actions sent from a screen that had not seen the latest turn yet. */
async function applyInTurn(
  gameId: string,
  turn: number,
  update: (game: GameRecord) => GameRecord,
): Promise<GameplayActionResult> {
  try {
    const result = await updateGame(gameId, (game) =>
      game.turn === turn ? update(game) : game,
    );
    return result.status === "updated"
      ? {
          status: "updated",
          game: toPublicGameView(result.game),
          serverNow: Date.now(),
        }
      : result;
  } catch {
    return { status: "failed" };
  }
}
