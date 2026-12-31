import { describe, expect, it } from "vitest";

import { generateGame } from "@/lib/game/generate";
import { validateGameRecord } from "@/lib/game/validate";
import {
  LEGACY_SPANISH_WORDS,
  SPANISH_ADJECTIVES,
  SPANISH_NOUNS,
  SPANISH_VERBS,
  SPANISH_WORDS,
} from "@/lib/game/words/es";

describe("Spanish word list", () => {
  it("provides a large pool of unique, short words", () => {
    expect(SPANISH_WORDS.length).toBeGreaterThanOrEqual(700);
    expect(new Set(SPANISH_WORDS.map((word) => word.toLowerCase())).size).toBe(
      SPANISH_WORDS.length,
    );
    expect(
      SPANISH_WORDS.filter((word) => word.length < 2 || word.length > 14),
    ).toEqual([]);
  });

  it("mixes nouns with adjectives and fewer verbs", () => {
    expect(SPANISH_NOUNS.length).toBeGreaterThan(SPANISH_ADJECTIVES.length);
    expect(SPANISH_ADJECTIVES.length).toBeGreaterThan(SPANISH_VERBS.length);
    expect(SPANISH_VERBS.length).toBeGreaterThan(0);
  });

  it("keeps rooms dealt with the old unaccented spellings valid", () => {
    const record = generateGame({
      language: "es",
      gameId: "00000000-0000-4000-8000-000000000001",
      leaderToken: "a".repeat(43),
      hostToken: "h".repeat(43),
      now: new Date("2026-06-10T12:00:00.000Z"),
      random: () => 0.5,
    });
    record.cards[0] = { ...record.cards[0], word: LEGACY_SPANISH_WORDS[0] };

    expect(validateGameRecord(record)).toEqual(record);
  });
});
