import {
  OTHER_TEAM_CARD_COUNT,
  STARTING_TEAM_CARD_COUNT,
} from "@/lib/game/constants";
import type { PublicGameView, Team } from "@/lib/game/types";

export const TEAM_NAMES: Record<Team, string> = { red: "rojo", blue: "azul" };

function cardsLeft(game: PublicGameView, team: Team): number {
  const total =
    game.startingTeam === team
      ? STARTING_TEAM_CARD_COUNT
      : OTHER_TEAM_CARD_COUNT;
  return (
    total - game.cards.filter((card) => card.revealedAssignment === team).length
  );
}

export function Scoreboard({
  game,
  secondsLeft,
}: {
  game: PublicGameView;
  secondsLeft: number;
}) {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  return (
    <div className="glass-panel grid grid-cols-[1fr_auto_1fr] items-stretch overflow-hidden rounded-[1.75rem] text-white">
      <TeamScore game={game} team="red" />
      <p
        data-testid="turn-timer"
        aria-label={`Quedan ${minutes} minutos y ${seconds} segundos`}
        className={`self-center px-3 text-4xl font-black tabular-nums sm:px-8 sm:text-5xl ${secondsLeft <= 15 ? "text-amber-300" : ""}`}
      >
        {minutes}:{String(seconds).padStart(2, "0")}
      </p>
      <TeamScore game={game} team="blue" />
    </div>
  );
}

function TeamScore({ game, team }: { game: PublicGameView; team: Team }) {
  const active = !game.winner && game.currentTeam === team;
  const left = cardsLeft(game, team);
  return (
    <div
      data-testid={`score-${team}`}
      className={`flex items-center gap-3 px-3 py-3 sm:px-6 ${team === "blue" ? "flex-row-reverse text-right" : ""} ${
        active ? (team === "red" ? "team-red" : "team-blue") : "text-slate-400"
      }`}
    >
      <span
        aria-label={`Le quedan ${left}`}
        className="text-4xl font-black tabular-nums sm:text-5xl"
      >
        {left}
      </span>
      <span className="leading-tight">
        <span className="block font-bold sm:text-lg">
          {team === "red" ? "Rojo" : "Azul"}
        </span>
        <span className="block text-sm">{active ? "Juega" : "Espera"}</span>
      </span>
    </div>
  );
}
