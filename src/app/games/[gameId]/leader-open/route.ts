import { redirect } from "next/navigation";

import { loadGameForQr } from "@/lib/persistence/games";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const access = await loadGameForQr(gameId);
  if (!access) redirect(`/games/${gameId}/leader`);
  redirect(`/games/${access.gameId}/leader/${access.leaderToken}`);
}
