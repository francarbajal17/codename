import { cookies } from "next/headers";

import { GAME_TTL_SECONDS } from "@/lib/game/constants";

type Role = "host" | "seat";

const cookieName = (role: Role, gameId: string) => `cf_${role}_${gameId}`;

export async function readRoomCookie(
  role: Role,
  gameId: string,
): Promise<string | undefined> {
  return (await cookies()).get(cookieName(role, gameId))?.value;
}

export async function writeRoomCookie(
  role: Role,
  gameId: string,
  token: string,
): Promise<void> {
  (await cookies()).set(cookieName(role, gameId), token, {
    path: `/games/${gameId}`,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: GAME_TTL_SECONDS,
  });
}
