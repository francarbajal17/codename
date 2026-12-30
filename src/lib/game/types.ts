export const WORD_LIST_LANGUAGES = [
  "en",
  "es",
  "football",
  "world-cup-2026",
] as const;
export type WordListLanguage = (typeof WORD_LIST_LANGUAGES)[number];

export const TEAMS = ["red", "blue"] as const;
export type Team = (typeof TEAMS)[number];

export const CARD_ASSIGNMENTS = ["red", "blue", "neutral", "bomb"] as const;
export type CardAssignment = (typeof CARD_ASSIGNMENTS)[number];

export interface BoardCard {
  position: number;
  word: string;
  assignment: CardAssignment;
}

export interface TurnTimer {
  /** ISO timestamp while running, or null while paused. */
  endsAt: string | null;
  remainingMs: number;
}

export interface GameRecord {
  schemaVersion: number;
  /** Increments on every write; used for optimistic concurrency and syncing. */
  version: number;
  round: number;
  /** Increments on every turn change so stale actions can be ignored. */
  turn: number;
  timer: TurnTimer;
  hostToken: string;
  /** Private seat token held by each team's leader, or null while free. */
  leaders: Record<Team, string | null>;
  gameId: string;
  language: WordListLanguage;
  startingTeam: Team;
  currentTeam: Team;
  cards: BoardCard[];
  revealedPositions: number[];
  winner: Team | null;
  leaderToken: string;
  createdAt: string;
  expiresAt: string;
}

export interface PublicBoardCard {
  position: number;
  word: string;
  revealedAssignment?: CardAssignment;
}

export interface PublicGameView {
  version: number;
  round: number;
  turn: number;
  timer: TurnTimer;
  leadersReady: Record<Team, boolean>;
  gameId: string;
  language: WordListLanguage;
  startingTeam: Team;
  currentTeam: Team;
  cards: PublicBoardCard[];
  winner: Team | null;
  expiresAt: string;
}

export interface LeaderBoardCard extends PublicBoardCard {
  assignment: CardAssignment;
}

export interface LeaderGameView {
  version: number;
  round: number;
  gameId: string;
  language: WordListLanguage;
  startingTeam: Team;
  currentTeam: Team;
  cards: LeaderBoardCard[];
  revealedPositions: number[];
  winner: Team | null;
  expiresAt: string;
}

export type LeaderAccess =
  | { status: "unavailable" }
  | { status: "seats"; gameId: string; leadersReady: Record<Team, boolean> }
  | { status: "available"; team: Team; game: LeaderGameView };

export type GameLoadResult<T> =
  | { status: "available"; game: T }
  | { status: "unavailable" };
