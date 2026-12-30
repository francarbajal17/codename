import {
  GAME_SCHEMA_VERSION,
  GAME_TTL_MS,
  TURN_MS,
} from "@/lib/game/constants";
import type { CardAssignment, GameRecord } from "@/lib/game/types";
import { ENGLISH_WORDS } from "@/lib/game/words/en";

const assignments: CardAssignment[] = [
  ...Array<CardAssignment>(9).fill("red"),
  ...Array<CardAssignment>(8).fill("blue"),
  ...Array<CardAssignment>(7).fill("neutral"),
  "bomb",
];

export function buildGameRecord(
  overrides: Partial<GameRecord> = {},
): GameRecord {
  const createdAt = overrides.createdAt ?? new Date().toISOString();
  return {
    schemaVersion: GAME_SCHEMA_VERSION,
    version: 0,
    round: 1,
    turn: 1,
    timer: { endsAt: null, remainingMs: TURN_MS },
    hostToken: "h".repeat(42) + "A",
    leaders: { red: null, blue: null },
    gameId: "00000000-0000-4000-8000-000000000001",
    language: "en",
    startingTeam: "red",
    currentTeam: "red",
    cards: assignments.map((assignment, position) => ({
      position,
      word: ENGLISH_WORDS[position],
      assignment,
    })),
    leaderToken: "a".repeat(43),
    revealedPositions: [],
    winner: null,
    createdAt,
    expiresAt: new Date(
      new Date(createdAt).getTime() + GAME_TTL_MS,
    ).toISOString(),
    ...overrides,
  };
}
