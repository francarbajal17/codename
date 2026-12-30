"use server";

import { redirect } from "next/navigation";

import { generateGame } from "@/lib/game/generate";
import { createGameId, createToken } from "@/lib/game/identity";
import { secureRandom } from "@/lib/game/random";
import type { WordListLanguage } from "@/lib/game/types";
import { saveGame } from "@/lib/persistence/games";
import { writeRoomCookie } from "@/lib/room-cookies";

export interface CreateGameState {
  error?: string;
}

export async function createGame(
  _previousState: CreateGameState,
  formData: FormData,
): Promise<CreateGameState> {
  const language = formData.get("language");
  if (
    language !== "en" &&
    language !== "es" &&
    language !== "football" &&
    language !== "world-cup-2026"
  ) {
    return { error: "Elegí una temática." };
  }

  let gameId: string;
  try {
    gameId = await createAndPersistGame(language);
  } catch {
    return { error: "No pudimos crear la sala. Probá de nuevo." };
  }

  redirect(`/games/${gameId}`);
}

async function createAndPersistGame(
  language: WordListLanguage,
): Promise<string> {
  const gameId = createGameId();
  const hostToken = createToken();
  const game = generateGame({
    language,
    gameId,
    leaderToken: createToken(),
    hostToken,
    now: new Date(),
    random: secureRandom,
  });
  await saveGame(game);
  await writeRoomCookie("host", gameId, hostToken);
  return gameId;
}
