import { describe, expect, it } from "vitest";

import { FOOTBALL_WORDS } from "@/lib/game/words/football";
import { WORLD_CUP_2026_WORDS } from "@/lib/game/words/world-cup-2026";

describe("football word lists", () => {
  it.each([
    ["general football", FOOTBALL_WORDS],
    ["World Cup 2026", WORLD_CUP_2026_WORDS],
  ] as const)("provides a large unique %s pool", (_name, words) => {
    expect(words.length).toBeGreaterThanOrEqual(175);
    expect(new Set(words).size).toBe(words.length);
    expect(words.every((word) => word.length > 1 && word.length <= 24)).toBe(
      true,
    );
  });

  it("includes requested general football references", () => {
    expect(FOOTBALL_WORDS).toEqual(
      expect.arrayContaining([
        "Ronaldinho",
        "Pelé",
        "Maradona",
        "Peñarol",
        "Barcelona",
        "Sudáfrica 2010",
      ]),
    );
  });

  it("includes requested World Cup 2026 references", () => {
    expect(WORLD_CUP_2026_WORDS).toEqual(
      expect.arrayContaining([
        "Endrick",
        "Messi",
        "Lautaro Martínez",
        "Bielsa",
        "Estados Unidos",
        "Lamine Yamal",
      ]),
    );
  });
});
