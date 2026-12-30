export interface ServerEnv {
  redisUrl: string;
  redisToken: string;
  /** Optional canonical origin. When absent, links use the request's host. */
  appOrigin: string | undefined;
  useLocalStore: boolean;
}

type EnvSource = Record<string, string | undefined>;

function requireUrl(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  try {
    return new URL(value).toString().replace(/\/$/, "");
  } catch {
    throw new Error(`Invalid URL in environment variable: ${name}`);
  }
}

export function parseServerEnv(source: EnvSource): ServerEnv {
  const isProduction = source.NODE_ENV === "production";
  // The Vercel Marketplace integration provides the KV_* names.
  const redisUrl = source.UPSTASH_REDIS_REST_URL || source.KV_REST_API_URL;
  const redisToken =
    source.UPSTASH_REDIS_REST_TOKEN || source.KV_REST_API_TOKEN;
  const useLocalStore =
    !isProduction &&
    (source.E2E_USE_MEMORY_REDIS === "1" || (!redisUrl && !redisToken));

  const appOrigin = source.APP_ORIGIN
    ? requireUrl("APP_ORIGIN", source.APP_ORIGIN)
    : undefined;
  if (isProduction && appOrigin && !appOrigin.startsWith("https://")) {
    throw new Error("APP_ORIGIN must use HTTPS in production");
  }

  if (useLocalStore) {
    return {
      redisUrl: "https://local.invalid",
      redisToken: "local-only",
      appOrigin,
      useLocalStore,
    };
  }

  const url = requireUrl("UPSTASH_REDIS_REST_URL", redisUrl);
  if (!redisToken) {
    throw new Error(
      "Missing required environment variable: UPSTASH_REDIS_REST_TOKEN",
    );
  }
  return { redisUrl: url, redisToken, appOrigin, useLocalStore };
}

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  cachedEnv ??= parseServerEnv(process.env);
  return cachedEnv;
}
