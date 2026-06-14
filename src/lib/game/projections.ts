import type {
  GameRecord,
  LeaderGameView,
  PublicGameView,
} from "@/lib/game/types";

export function toPublicGameView(record: GameRecord): PublicGameView {
  return {
    gameId: record.gameId,
    language: record.language,
    startingTeam: record.startingTeam,
    currentTeam: record.currentTeam,
    cards: record.cards.map(({ position, word, assignment }) =>
      record.revealedPositions.includes(position)
        ? { position, word, revealedAssignment: assignment }
        : { position, word },
    ),
    winner: record.winner,
    expiresAt: record.expiresAt,
    qrImagePath: `/games/${record.gameId}/leader-qr`,
  };
}

export function toLeaderGameView(record: GameRecord): LeaderGameView {
  return {
    gameId: record.gameId,
    language: record.language,
    startingTeam: record.startingTeam,
    currentTeam: record.currentTeam,
    cards: record.cards.map(({ position, word, assignment }) => ({
      position,
      word,
      assignment,
    })),
    revealedPositions: record.revealedPositions,
    winner: record.winner,
    expiresAt: record.expiresAt,
  };
}
