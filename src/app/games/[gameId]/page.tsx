import type { Metadata } from "next";

import { Brand } from "@/components/brand";
import { PublicGameSession } from "@/components/game/public-game-session";
import { UnavailableGame } from "@/components/game/unavailable-game";
import { getRequestOrigin } from "@/lib/config/origin";
import { loadHostAccess, loadPublicGame } from "@/lib/persistence/games";
import { readRoomCookie } from "@/lib/room-cookies";

export const metadata: Metadata = {
  title: "Entrá a la sala",
  description:
    "Te invitaron a jugar al Código Futbolero. Abrí el link y sumate al tablero.",
  robots: { index: false, follow: false },
};

export default async function PublicGamePage({
  params,
}: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await params;
  const [result, hostAccess, origin] = await Promise.all([
    loadPublicGame(gameId),
    readRoomCookie("host", gameId).then((token) =>
      loadHostAccess(gameId, token),
    ),
    getRequestOrigin(),
  ]);
  if (result.status === "unavailable") return <UnavailableGame />;

  return (
    <main className="game-surface min-h-screen px-2.5 py-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-4">
          <h1>
            <Brand />
          </h1>
        </header>
        <PublicGameSession
          initialGame={result.game}
          initialNow={currentTime()}
          roomUrl={`${origin}/games/${gameId}`}
          isHost={hostAccess !== null}
        />
      </div>
    </main>
  );
}

function currentTime(): number {
  return Date.now();
}
