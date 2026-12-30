import { headers } from "next/headers";

import { getServerEnv } from "@/lib/config/env";
import { getLanAddresses } from "@/lib/config/network";

interface OriginSource {
  configured?: string;
  host: string | null;
  protocol: string | null;
  lanAddress?: string;
}

/**
 * Links are opened on other devices, so a room created from localhost must
 * point to this computer's network address instead.
 */
export function resolveOrigin({
  configured,
  host,
  protocol,
  lanAddress,
}: OriginSource): string {
  if (configured) return configured;
  const url = new URL(`${protocol ?? "http"}://${host ?? "localhost:3000"}`);
  if (lanAddress && ["localhost", "127.0.0.1"].includes(url.hostname)) {
    url.hostname = lanAddress;
  }
  return url.origin;
}

export async function getRequestOrigin(): Promise<string> {
  const requestHeaders = await headers();
  return resolveOrigin({
    configured: getServerEnv().appOrigin,
    host: requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host"),
    protocol: requestHeaders.get("x-forwarded-proto"),
    lanAddress:
      process.env.NODE_ENV === "production" ? undefined : getLanAddresses()[0],
  });
}
