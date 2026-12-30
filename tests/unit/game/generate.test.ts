import { describe, expect, it } from "vitest";

import { generateGame } from "@/lib/game/generate";
import { secureRandom } from "@/lib/game/random";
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

const identity = {
  gameId: "00000000-0000-4000-8000-000000000001",
  leaderToken: "a".repeat(43),
  hostToken: "h".repeat(43),
};

function sequenceRandom(values: number[]) {
  let index = 0;
  return () => values[index++ % values.length];
}

describe("generateGame", () => {
  it.each([
    ["en", ENGLISH_WORDS],
    ["es", SPANISH_WORDS],
    ["football", FOOTBALL_WORDS],
    ["world-cup-2026", WORLD_CUP_2026_WORDS],
  ] as const)("selects words only from the %s list", (language, words) => {
    const game = generateGame({
      language,
      ...identity,
      now: new Date("2026-06-10T12:00:00.000Z"),
      random: sequenceRandom([0.13, 0.78, 0.42, 0.91]),
    });

    expect(game.cards).toHaveLength(25);
    expect(
      game.cards.every((card) => new Set<string>(words).has(card.word)),
    ).toBe(true);
  });

  it("is deterministic when the random source is injected", () => {
    const options = {
      language: "en" as const,
      ...identity,
      now: new Date("2026-06-10T12:00:00.000Z"),
    };

    const first = generateGame({
      ...options,
      random: sequenceRandom([0.1, 0.9, 0.3, 0.7]),
    });
    const second = generateGame({
      ...options,
      random: sequenceRandom([0.1, 0.9, 0.3, 0.7]),
    });

    expect(first).toEqual(second);
  });

  it("creates exactly 25 distinct cards in stable row-major positions", () => {
    const game = generateGame({
      language: "es",
      ...identity,
      now: new Date("2026-06-10T12:00:00.000Z"),
      random: sequenceRandom([0.25, 0.5, 0.75]),
    });

    expect(game.cards.map((card) => card.position)).toEqual(
      Array.from({ length: 25 }, (_, position) => position),
    );
    expect(new Set(game.cards.map((card) => card.word))).toHaveLength(25);
  });

  it("balances football boards while varying the mix", () => {
    const mixes = new Set<string>();

    for (let run = 0; run < 500; run += 1) {
      const { cards } = generateGame({
        language: "football",
        ...identity,
        now: new Date("2026-06-10T12:00:00.000Z"),
        random: secureRandom,
      });
      const count = (words: readonly string[]) =>
        cards.filter((card) => words.includes(card.word)).length;
      const people = count(FOOTBALL_PEOPLE_WORDS);
      const clubs = count(FOOTBALL_CLUBS_WORDS);
      const game = count(FOOTBALL_GAME_WORDS);
      const history = count(FOOTBALL_HISTORY_WORDS);

      expect(new Set(cards.map((card) => card.word)).size).toBe(25);
      expect(people + clubs + game + history).toBe(25);
      expect([8, 9, 10]).toContain(people);
      expect([4, 5]).toContain(clubs);
      expect([6, 7]).toContain(game);
      expect(history).toBeGreaterThanOrEqual(3);
      expect(history).toBeLessThanOrEqual(7);
      mixes.add([people, clubs, game, history].join("-"));
    }

    expect(mixes.size).toBeGreaterThan(1);
  });
});
