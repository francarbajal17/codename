"use client";

import { useActionState } from "react";

import { claimLeaderSeat, type ClaimSeatState } from "@/app/actions/rooms";
import { Brand } from "@/components/brand";
import { TEAM_NAMES } from "@/components/game/scoreboard";
import { TEAMS, type Team } from "@/lib/game/types";

const initialState: ClaimSeatState = {};

export function SeatPicker({
  gameId,
  leaderToken,
  leadersReady,
}: {
  gameId: string;
  leaderToken: string;
  leadersReady: Record<Team, boolean>;
}) {
  const [state, action, pending] = useActionState(
    claimLeaderSeat.bind(null, gameId, leaderToken),
    initialState,
  );
  const full = leadersReady.red && leadersReady.blue;

  return (
    <main className="home-surface min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-6">
        <Brand />
        <section className="my-auto py-10">
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
            {full ? "Ya hay dos líderes" : "¿De qué equipo sos líder?"}
          </h1>
          <p className="mt-4 text-lg leading-7 text-slate-300">
            {full
              ? "Los dos lugares están ocupados. Quien creó la sala puede liberarlos con “Cambiar líderes”."
              : "Vas a ver de qué equipo es cada carta. Después no podés jugar adivinando."}
          </p>
          {full ? null : (
            <form action={action} className="mt-7 grid gap-3 sm:grid-cols-2">
              {TEAMS.map((team) => (
                <button
                  key={team}
                  type="submit"
                  name="team"
                  value={team}
                  disabled={pending || leadersReady[team]}
                  className={`rounded-2xl border px-5 py-7 text-2xl font-black shadow-lg enabled:cursor-pointer enabled:hover:brightness-115 disabled:opacity-50 ${team === "red" ? "team-red" : "team-blue"}`}
                >
                  Equipo {TEAM_NAMES[team]}
                  {leadersReady[team] ? (
                    <span className="block text-base font-semibold">
                      Lugar ocupado
                    </span>
                  ) : null}
                </button>
              ))}
            </form>
          )}
          {state.error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-300/40 bg-red-500/15 px-4 py-3 font-semibold text-red-200"
            >
              {state.error}
            </p>
          ) : null}
          <a
            href={`/games/${gameId}`}
            className="mt-6 inline-block py-2 font-bold text-violet-200 underline underline-offset-4"
          >
            Entrar a la sala como jugador
          </a>
        </section>
      </div>
    </main>
  );
}
