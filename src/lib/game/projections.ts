import type {
  GameRecord,
  LeaderGameView,
  PublicGameView,
  Team,
} from "@/lib/game/types";

export function toLeadersReady(record: GameRecord): Record<Team, boolean> {
  return {
    red: record.leaders.red !== null,
    blue: record.leaders.blue !== null,
  };
}

export function toPublicGameView(record: GameRecord): PublicGameView {
  return {
    version: record.version,
    round: record.round,
    turn: record.turn,
    timer: record.timer,
    leadersReady: toLeadersReady(record),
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
  };
}

export function toLeaderGameView(record: GameRecord): LeaderGameView {
  return {
    version: record.version,
    round: record.round,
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
