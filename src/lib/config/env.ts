export interface ServerEnv {
  redisUrl: string;
  redisToken: string;
  appOrigin: string;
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
  const hasRedisUrl = Boolean(source.UPSTASH_REDIS_REST_URL);
  const hasRedisToken = Boolean(source.UPSTASH_REDIS_REST_TOKEN);
  const useLocalStore =
    !isProduction &&
    (source.E2E_USE_MEMORY_REDIS === "1" || (!hasRedisUrl && !hasRedisToken));

  const vercelOrigin = source.VERCEL_URL
    ? `https://${source.VERCEL_URL}`
    : undefined;
  const appOrigin = source.APP_ORIGIN
    ? requireUrl("APP_ORIGIN", source.APP_ORIGIN)
    : vercelOrigin
      ? requireUrl("VERCEL_URL", vercelOrigin)
      : isProduction
        ? requireUrl("APP_ORIGIN", undefined)
        : "http://192.168.1.234:3000";

  if (isProduction && !appOrigin.startsWith("https://")) {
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

  return {
    redisUrl: requireUrl(
      "UPSTASH_REDIS_REST_URL",
      source.UPSTASH_REDIS_REST_URL,
    ),
    redisToken:
      source.UPSTASH_REDIS_REST_TOKEN ??
      (() => {
        throw new Error(
          "Missing required environment variable: UPSTASH_REDIS_REST_TOKEN",
        );
      })(),
    appOrigin,
    useLocalStore,
  };
}

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  cachedEnv ??= parseServerEnv(process.env);
  return cachedEnv;
}
