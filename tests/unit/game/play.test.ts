import { describe, expect, it } from "vitest";

import { TURN_MS } from "@/lib/game/constants";
import { startNewRound } from "@/lib/game/generate";
import {
  expireTurn,
  passTurn,
  pauseTimer,
  resetTimer,
  revealCard,
  startTimer,
} from "@/lib/game/play";
import { secureRandom } from "@/lib/game/random";
import { buildGameRecord } from "../../helpers/game-fixtures";

describe("game play rules", () => {
  it("passes the turn between teams", () => {
    const game = buildGameRecord({ currentTeam: "red" });
    expect(passTurn(game).game.currentTeam).toBe("blue");
  });

  it("keeps the turn after revealing the current team's card", () => {
    const game = buildGameRecord({ currentTeam: "red" });
    const redCard = game.cards.find((card) => card.assignment === "red")!;
    const result = revealCard(game, redCard.position);

    expect(result.status).toBe("updated");
    expect(result.game.revealedPositions).toEqual([redCard.position]);
    expect(result.game.currentTeam).toBe("red");
  });

  it.each(["blue", "neutral"] as const)(
    "passes the turn after revealing a %s card on red's turn",
    (assignment) => {
      const game = buildGameRecord({ currentTeam: "red" });
      const card = game.cards.find(
        (candidate) => candidate.assignment === assignment,
      )!;

      expect(revealCard(game, card.position).game.currentTeam).toBe("blue");
    },
  );

  it("awards a bomb win to the opposing team", () => {
    const game = buildGameRecord({ currentTeam: "red" });
    const bomb = game.cards.find((card) => card.assignment === "bomb")!;

    expect(revealCard(game, bomb.position).game.winner).toBe("blue");
  });

  it("awards the game when all cards for a team are revealed", () => {
    const game = buildGameRecord();
    const redPositions = game.cards
      .filter((card) => card.assignment === "red")
      .map((card) => card.position);
    const lastRed = redPositions.at(-1)!;
    const almostWon = {
      ...game,
      revealedPositions: redPositions.slice(0, -1),
    };

    expect(revealCard(almostWon, lastRed).game.winner).toBe("red");
  });

  it("ignores duplicate reveals and changes after the game ends", () => {
    const game = buildGameRecord({ revealedPositions: [0] });
    expect(revealCard(game, 0).status).toBe("ignored");
    expect(passTurn({ ...game, winner: "red" }).status).toBe("ignored");
  });
});

describe("shared turn timer", () => {
  const start = new Date("2026-12-30T12:00:00.000Z");
  const after = (ms: number) => new Date(start.getTime() + ms);

  it("starts, pauses with the time left, and resumes", () => {
    const running = startTimer(buildGameRecord(), start).game;
    expect(running.timer.endsAt).toBe(after(TURN_MS).toISOString());

    const paused = pauseTimer(running, after(30_000)).game;
    expect(paused.timer).toEqual({
      endsAt: null,
      remainingMs: TURN_MS - 30_000,
    });

    const resumed = startTimer(paused, after(60_000)).game;
    expect(resumed.timer.endsAt).toBe(
      after(60_000 + TURN_MS - 30_000).toISOString(),
    );
    expect(resetTimer(resumed).game.timer).toEqual({
      endsAt: null,
      remainingMs: TURN_MS,
    });
  });

  it("passes an expired turn once, however many screens report it", () => {
    const running = startTimer(buildGameRecord(), start).game;
    expect(expireTurn(running, after(TURN_MS - 1)).status).toBe("ignored");

    const expired = expireTurn(running, after(TURN_MS)).game;
    expect(expired).toMatchObject({ currentTeam: "blue", turn: 2 });
    expect(expireTurn(expired, after(TURN_MS)).status).toBe("ignored");
  });
});

describe("new round", () => {
  it("deals a fresh board and keeps the room's links, seats, and expiry", () => {
    const leaders = { red: "r".repeat(43), blue: "b".repeat(43) };
    const game = buildGameRecord({
      leaders,
      winner: "red",
      revealedPositions: [0, 1],
      version: 8,
      turn: 5,
    });
    const next = startNewRound(game, secureRandom);

    expect(next).toMatchObject({
      gameId: game.gameId,
      leaderToken: game.leaderToken,
      hostToken: game.hostToken,
      expiresAt: game.expiresAt,
      leaders,
      round: 2,
      turn: 6,
      version: 8,
      winner: null,
      revealedPositions: [],
    });
    expect(next.cards).not.toEqual(game.cards);
  });
});
