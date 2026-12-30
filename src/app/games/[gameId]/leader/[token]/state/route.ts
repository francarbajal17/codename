import { loadLeaderAccess } from "@/lib/persistence/games";
import { readRoomCookie } from "@/lib/room-cookies";

const HEADERS = { "Cache-Control": "private, no-store, max-age=0" };

export async function GET(
  request: Request,
  { params }: { params: Promise<{ gameId: string; token: string }> },
) {
  const { gameId, token } = await params;
  const access = await loadLeaderAccess(
    gameId,
    token,
    await readRoomCookie("seat", gameId),
  );
  if (access.status !== "available") {
    return new Response(null, { status: 403, headers: HEADERS });
  }

  const seen = new URL(request.url).searchParams.get("v");
  if (seen === String(access.game.version)) {
    return new Response(null, { status: 204, headers: HEADERS });
  }
  return Response.json({ game: access.game }, { headers: HEADERS });
}
