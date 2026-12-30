"use client";

import { LeaderBoardCardView } from "@/components/game/board-card";
import { MessagePage } from "@/components/message-page";
import { TEAM_NAMES } from "@/components/game/scoreboard";
import { useSyncedView } from "@/components/game/use-synced-view";
import type { LeaderGameView, Team } from "@/lib/game/types";

export function LeaderKey({
  initialGame,
  stateUrl,
  team,
}: {
  initialGame: LeaderGameView;
  stateUrl: string;
  team: Team;
}) {
  const { view: game, connection } = useSyncedView(initialGame, stateUrl);

  if (connection === "closed") {
    return (
      <MessagePage title="Ya no sos líder" actionLabel="Ir al inicio">
        Se liberaron los lugares o la sala venció. Para volver a entrar, abrí de
        nuevo el link de líderes.
      </MessagePage>
    );
  }

  const status = game.winner
    ? `Ganó el equipo ${TEAM_NAMES[game.winner]}`
    : game.currentTeam === team
      ? "Te toca dar una pista"
      : `Juega el equipo ${TEAM_NAMES[game.currentTeam]}`;

  return (
    <main className="game-surface min-h-screen px-2.5 py-3 sm:px-5">
      <div className="mx-auto max-w-3xl">
        <header
          className={`mb-3 rounded-2xl border px-4 py-4 shadow-lg ${team === "red" ? "team-red" : "team-blue"}`}
        >
          <h1 className="text-2xl font-black tracking-tight sm:text-4xl">
            Sos líder del equipo {TEAM_NAMES[team]}
          </h1>
          <p role="status" className="mt-1.5 text-lg font-semibold">
            {status}
          </p>
        </header>
        <ol
          aria-label="Clave de los líderes"
          className="grid grid-cols-5 gap-1.5"
        >
          {game.cards.map((card) => (
            <LeaderBoardCardView
              key={`${game.round}-${card.position}`}
              card={card}
              revealed={game.revealedPositions.includes(card.position)}
            />
          ))}
        </ol>
        <p className="mt-4 leading-6 text-slate-300">
          <strong>R</strong> rojo, <strong>A</strong> azul, <strong>N</strong>{" "}
          neutral. La negra es la bomba: que nadie la toque. No compartas esta
          pantalla.
        </p>
        <a
          href={`/games/${game.gameId}`}
          className="mt-3 inline-block py-2 font-bold text-violet-200 underline underline-offset-4"
        >
          Ver el tablero de todos
        </a>
      </div>
    </main>
  );
}
