import {
  BOARD_SIZE,
  BOMB_CARD_COUNT,
  GAME_SCHEMA_VERSION,
  GAME_TTL_MS,
  NEUTRAL_CARD_COUNT,
  OTHER_TEAM_CARD_COUNT,
  STARTING_TEAM_CARD_COUNT,
  TURN_MS,
} from "@/lib/game/constants";
import { choose, shuffle, type RandomSource } from "@/lib/game/random";
import type {
  CardAssignment,
  GameRecord,
  Team,
  WordListLanguage,
} from "@/lib/game/types";
import { ENGLISH_WORDS } from "@/lib/game/words/en";
import { SPANISH_WORDS } from "@/lib/game/words/es";
import {
  FOOTBALL_CLUBS_WORDS,
  FOOTBALL_GAME_WORDS,
  FOOTBALL_HISTORY_WORDS,
  FOOTBALL_PEOPLE_WORDS,
  FOOTBALL_WORDS,
} from "@/lib/game/words/football";
import { WORLD_CUP_2026_WORDS } from "@/lib/game/words/world-cup-2026";

interface GenerateGameOptions {
  language: WordListLanguage;
  gameId: string;
  leaderToken: string;
  hostToken: string;
  now: Date;
  random: RandomSource;
  words?: readonly string[];
}

const WORDS_BY_LANGUAGE = {
  en: ENGLISH_WORDS,
  es: SPANISH_WORDS,
  football: FOOTBALL_WORDS,
  "world-cup-2026": WORLD_CUP_2026_WORDS,
} satisfies Record<WordListLanguage, readonly string[]>;

/**
 * Keeps football boards balanced while varying the exact mix: 8-10 people,
 * 4-5 clubs, 6-7 generic terms, and history filling the remaining 3-7 cards.
 */
function selectFootballWords(random: RandomSource): string[] {
  const people = choose([8, 9, 10], random);
  const clubs = choose([4, 5], random);
  const game = choose([6, 7], random);
  const history = BOARD_SIZE - people - clubs - game;

  return shuffle<string>(
    [
      ...shuffle(FOOTBALL_PEOPLE_WORDS, random).slice(0, people),
      ...shuffle(FOOTBALL_CLUBS_WORDS, random).slice(0, clubs),
      ...shuffle(FOOTBALL_GAME_WORDS, random).slice(0, game),
      ...shuffle(FOOTBALL_HISTORY_WORDS, random).slice(0, history),
    ],
    random,
  );
}

export function generateGame(options: GenerateGameOptions): GameRecord {
  const words = options.words ?? WORDS_BY_LANGUAGE[options.language];
  if (new Set(words).size < BOARD_SIZE) {
    throw new Error("Word pool must contain at least 25 unique words");
  }
  const startingTeam = choose<Team>(["red", "blue"], options.random);
  const otherTeam: Team = startingTeam === "red" ? "blue" : "red";
  const selectedWords =
    options.language === "football" && !options.words
      ? selectFootballWords(options.random)
      : shuffle(words, options.random).slice(0, BOARD_SIZE);
  const assignments = shuffle<CardAssignment>(
    [
      ...Array<CardAssignment>(STARTING_TEAM_CARD_COUNT).fill(startingTeam),
      ...Array<CardAssignment>(OTHER_TEAM_CARD_COUNT).fill(otherTeam),
      ...Array<CardAssignment>(NEUTRAL_CARD_COUNT).fill("neutral"),
      ...Array<CardAssignment>(BOMB_CARD_COUNT).fill("bomb"),
    ],
    options.random,
  );
  const createdAt = options.now.toISOString();

  return {
    schemaVersion: GAME_SCHEMA_VERSION,
    version: 0,
    round: 1,
    turn: 1,
    timer: { endsAt: null, remainingMs: TURN_MS },
    hostToken: options.hostToken,
    leaders: { red: null, blue: null },
    gameId: options.gameId,
    language: options.language,
    startingTeam,
    currentTeam: startingTeam,
    cards: selectedWords.map((word, position) => ({
      position,
      word,
      assignment: assignments[position],
    })),
    leaderToken: options.leaderToken,
    revealedPositions: [],
    winner: null,
    createdAt,
    expiresAt: new Date(options.now.getTime() + GAME_TTL_MS).toISOString(),
  };
}

/** Deals a new board in the same room, keeping its links, seats, and expiry. */
export function startNewRound(
  game: GameRecord,
  random: RandomSource,
): GameRecord {
  const next = generateGame({
    language: game.language,
    gameId: game.gameId,
    leaderToken: game.leaderToken,
    hostToken: game.hostToken,
    now: new Date(game.createdAt),
    random,
  });
  return {
    ...next,
    version: game.version,
    round: game.round + 1,
    turn: game.turn + 1,
    leaders: game.leaders,
  };
}
