import type { GameRecord, Team } from "@/lib/game/types";

export type GamePlayResult =
  | { status: "updated"; game: GameRecord }
  | { status: "ignored"; game: GameRecord };

export function otherTeam(team: Team): Team {
  return team === "red" ? "blue" : "red";
}

export function passTurn(game: GameRecord): GamePlayResult {
  if (game.winner) return { status: "ignored", game };
  return {
    status: "updated",
    game: { ...game, currentTeam: otherTeam(game.currentTeam) },
  };
}

export function revealCard(game: GameRecord, position: number): GamePlayResult {
  if (
    game.winner ||
    !Number.isInteger(position) ||
    position < 0 ||
    position >= game.cards.length ||
    game.revealedPositions.includes(position)
  ) {
    return { status: "ignored", game };
  }

  const card = game.cards[position];
  const revealedPositions = [...game.revealedPositions, position];
  let winner: Team | null = null;

  if (card.assignment === "bomb") {
    winner = otherTeam(game.currentTeam);
  } else if (card.assignment === "red" || card.assignment === "blue") {
    const allTeamCardsRevealed = game.cards
      .filter((candidate) => candidate.assignment === card.assignment)
      .every((candidate) => revealedPositions.includes(candidate.position));
    if (allTeamCardsRevealed) winner = card.assignment;
  }

  const currentTeam =
    !winner && card.assignment !== game.currentTeam
      ? otherTeam(game.currentTeam)
      : game.currentTeam;

  return {
    status: "updated",
    game: { ...game, currentTeam, revealedPositions, winner },
  };
}
