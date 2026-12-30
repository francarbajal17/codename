import { LeaderQr } from "@/components/game/leader-qr";
import { PublicGameSession } from "@/components/game/public-game-session";
import { StartingTeam } from "@/components/game/starting-team";
import { UnavailableGame } from "@/components/game/unavailable-game";
import { loadPublicGame } from "@/lib/persistence/games";

export const dynamic = "force-dynamic";

export default async function PublicGamePage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const result = await loadPublicGame(gameId);

  if (result.status === "unavailable") {
    return <UnavailableGame />;
  }

  const game = result.game;
  return (
    <main className="game-surface min-h-screen px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 backdrop-blur-xl sm:mb-7 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="brand-mark">C</span>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                CodeName
              </h1>
              <p className="text-[0.65rem] font-bold tracking-[0.2em] text-violet-300 uppercase">
                Live game room
              </p>
            </div>
          </div>
          <StartingTeam team={game.startingTeam} />
        </header>
        <PublicGameSession game={game} />
        <div className="mx-auto mt-8 max-w-3xl">
          <LeaderQr
            src={game.qrImagePath}
            openPath={`/games/${game.gameId}/leader-open`}
          />
        </div>
      </div>
    </main>
  );
}
