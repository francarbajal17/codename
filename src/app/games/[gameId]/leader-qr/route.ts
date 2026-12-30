import QRCode from "qrcode";

import { getRequestOrigin } from "@/lib/config/origin";
import { loadHostAccess } from "@/lib/persistence/games";
import { readRoomCookie } from "@/lib/room-cookies";

const NO_STORE = "private, no-store, max-age=0";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await params;
  const access = await loadHostAccess(
    gameId,
    await readRoomCookie("host", gameId),
  );
  if (!access) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": NO_STORE },
    });
  }

  const destination = `${await getRequestOrigin()}/games/${gameId}/leader/${access.leaderToken}`;
  const svg = (
    await QRCode.toString(destination, {
      type: "svg",
      width: 512,
      margin: 4,
      errorCorrectionLevel: "M",
    })
  ).replace(">", "><title>Escaneá para entrar como líder</title>");

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": NO_STORE,
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
