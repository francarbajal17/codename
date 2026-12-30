import { randomBytes, randomUUID } from "node:crypto";

import { LEADER_TOKEN_BYTES } from "@/lib/game/constants";

export function createGameId(): string {
  return randomUUID();
}

/** Creates an unguessable bearer token for leaders, hosts, and seats. */
export function createToken(): string {
  return randomBytes(LEADER_TOKEN_BYTES).toString("base64url");
}
