import { describe, expect, it } from "vitest";

import { passTurn, revealCard } from "@/lib/game/play";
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
