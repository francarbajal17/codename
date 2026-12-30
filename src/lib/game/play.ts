import { TURN_MS } from "@/lib/game/constants";
import type { GameRecord, Team, TurnTimer } from "@/lib/game/types";

export type GamePlayResult =
  | { status: "updated"; game: GameRecord }
  | { status: "ignored"; game: GameRecord };

const FULL_TIMER: TurnTimer = { endsAt: null, remainingMs: TURN_MS };

export function otherTeam(team: Team): Team {
  return team === "red" ? "blue" : "red";
}

export function passTurn(game: GameRecord): GamePlayResult {
  if (game.winner) return { status: "ignored", game };
  return {
    status: "updated",
    game: {
      ...game,
      currentTeam: otherTeam(game.currentTeam),
      turn: game.turn + 1,
      timer: FULL_TIMER,
    },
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

  const revealed: GameRecord = { ...game, revealedPositions, winner };
  if (winner) {
    return { status: "updated", game: { ...revealed, timer: FULL_TIMER } };
  }
  return card.assignment === game.currentTeam
    ? { status: "updated", game: revealed }
    : passTurn(revealed);
}

export function startTimer(game: GameRecord, now: Date): GamePlayResult {
  if (game.winner || game.timer.endsAt) return { status: "ignored", game };
  const { remainingMs } = game.timer;
  return {
    status: "updated",
    game: {
      ...game,
      timer: {
        remainingMs,
        endsAt: new Date(now.getTime() + remainingMs).toISOString(),
      },
    },
  };
}

export function pauseTimer(game: GameRecord, now: Date): GamePlayResult {
  if (game.winner || !game.timer.endsAt) return { status: "ignored", game };
  const remainingMs = Date.parse(game.timer.endsAt) - now.getTime();
  return {
    status: "updated",
    game: {
      ...game,
      timer: {
        endsAt: null,
        remainingMs: Math.min(TURN_MS, Math.max(0, remainingMs)),
      },
    },
  };
}

export function resetTimer(game: GameRecord): GamePlayResult {
  if (game.winner) return { status: "ignored", game };
  return { status: "updated", game: { ...game, timer: FULL_TIMER } };
}

/** Passes the turn only once its running clock has really reached zero. */
export function expireTurn(game: GameRecord, now: Date): GamePlayResult {
  if (!game.timer.endsAt || Date.parse(game.timer.endsAt) > now.getTime()) {
    return { status: "ignored", game };
  }
  return passTurn(game);
}
