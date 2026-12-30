import { redirect } from "next/navigation";

import { loadHostAccess } from "@/lib/persistence/games";
import { readRoomCookie } from "@/lib/room-cookies";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const access = await loadHostAccess(
    gameId,
    await readRoomCookie("host", gameId),
  );
  if (!access) redirect(`/games/${gameId}/leader`);
  redirect(`/games/${gameId}/leader/${access.leaderToken}`);
}
