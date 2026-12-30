import Link from "next/link";

import { LeaderKey } from "@/components/game/leader-key";
import { StartingTeam } from "@/components/game/starting-team";
import { UnavailableGame } from "@/components/game/unavailable-game";
import { loadLeaderGame } from "@/lib/persistence/games";

export const dynamic = "force-dynamic";

export default async function LeaderPage({
  params,
}: {
  params: Promise<{ gameId: string; token: string }>;
}) {
  const { gameId, token } = await params;
  const result = await loadLeaderGame(gameId, token);

  if (result.status === "unavailable") {
    return <UnavailableGame />;
  }

  const game = result.game;
  return (
    <main className="game-surface min-h-screen px-2.5 py-4 sm:px-5">
      <div className="mx-auto max-w-xl">
        <Link
          href={`/games/${game.gameId}`}
          className="inline-flex rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-bold text-slate-300 backdrop-blur-lg transition hover:bg-white/10 hover:text-white"
        >
          Public board
        </Link>
        <header className="my-5 text-center">
          <span className="brand-mark brand-mark-lg mx-auto">C</span>
          <p className="mt-4 text-xs font-bold tracking-[0.18em] text-violet-300 uppercase">
            Private view
          </p>
          <h1 className="mt-1 text-4xl font-black tracking-tight text-white">
            Leader key
          </h1>
          <div className="mt-2">
            <StartingTeam team={game.startingTeam} />
          </div>
        </header>
        <div className="glass-panel rounded-[1.75rem] p-3 sm:p-4">
          <LeaderKey cards={game.cards} />
        </div>
        <p className="mt-4 text-center text-xs font-semibold tracking-wider text-slate-400 uppercase">
          R red, B blue, N neutral, ! bomb
        </p>
      </div>
    </main>
  );
}
