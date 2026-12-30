import type { Metadata } from "next";

import { LeaderKey } from "@/components/game/leader-key";
import { SeatPicker } from "@/components/game/seat-picker";
import { UnavailableGame } from "@/components/game/unavailable-game";
import { loadLeaderAccess } from "@/lib/persistence/games";
import { readRoomCookie } from "@/lib/room-cookies";

export const metadata: Metadata = {
  title: "Link de líderes",
  description: "Hay un lugar por equipo. Abrilo solo si vas a ser líder.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function LeaderPage({
  params,
}: {
  params: Promise<{ gameId: string; token: string }>;
}) {
  const { gameId, token } = await params;
  const access = await loadLeaderAccess(
    gameId,
    token,
    await readRoomCookie("seat", gameId),
  );
  if (access.status === "unavailable") return <UnavailableGame />;
  if (access.status === "seats") {
    return (
      <SeatPicker
        gameId={gameId}
        leaderToken={token}
        leadersReady={access.leadersReady}
      />
    );
  }
  return (
    <LeaderKey
      initialGame={access.game}
      stateUrl={`/games/${gameId}/leader/${token}/state`}
      team={access.team}
    />
  );
}
