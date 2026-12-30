import { loadPublicGameForPolling } from "@/lib/persistence/public-game-cache";

const HEADERS = { "Cache-Control": "private, no-store, max-age=0" };

export async function GET(
  request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const result = await loadPublicGameForPolling(gameId);
  if (result.status === "unavailable") {
    return new Response(null, { status: 404, headers: HEADERS });
  }

  const seen = new URL(request.url).searchParams.get("v");
  if (seen === String(result.game.version)) {
    return new Response(null, { status: 204, headers: HEADERS });
  }
  return Response.json(
    { game: result.game, serverNow: Date.now() },
    { headers: HEADERS },
  );
}
