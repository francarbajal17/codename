import { Bomb } from "lucide-react";

import { Brand } from "@/components/brand";
import { GameCreator } from "@/components/game/game-creator";

export default function Home() {
  return (
    <main className="home-surface relative min-h-screen overflow-hidden">
      <div className="orb orb-one" />
      <div className="orb orb-two" />
      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-8">
        <Brand />

        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <section className="animate-rise">
            <h1 className="max-w-3xl text-5xl leading-[0.95] font-black tracking-[-0.045em] text-white sm:text-7xl">
              Leé la jugada.
              <span className="gradient-text block pb-2">Rompé el código.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
              Tu líder da una sola palabra. Ustedes adivinan qué jugadores,
              cuadros y jugadas son de su equipo antes que el rival.
            </p>
          </section>

          <section className="glass-panel animate-rise-delayed rounded-[2rem] p-5 sm:p-8">
            <h2 className="mb-5 text-2xl font-black tracking-tight text-white">
              Armá tu partida
            </h2>
            <GameCreator />
          </section>
        </div>

        <section className="mt-14 mb-8 grid gap-8 border-t border-white/10 pt-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white">
              Cómo se arranca
            </h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-slate-300 marker:font-bold marker:text-violet-300">
              <li>Creá la sala y pasale el link a tus amigos.</li>
              <li>
                Mandales el link de líderes a dos personas, una por equipo. Solo
                ellas ven de qué equipo es cada carta.
              </li>
              <li>
                Pónganse a hablar por Discord, o junten las sillas si están en
                persona. El tablero se actualiza solo en todas las pantallas.
              </li>
            </ol>
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white">
              Cómo se juega
            </h2>
            <ul className="mt-4 space-y-3 leading-7 text-slate-300">
              <li>
                El líder dice una palabra y un número: “Boca, 3” son tres cartas
                relacionadas con Boca.
              </li>
              <li>
                Si aciertan, siguen. Si dan vuelta una del rival o una neutral,
                pasa el turno.
              </li>
              <li className="flex gap-2">
                <Bomb className="mt-1 size-5 shrink-0" aria-hidden="true" />
                <span>El que toca la bomba pierde en el acto.</span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
