import { Redis } from "@upstash/redis";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { getServerEnv } from "@/lib/config/env";

export interface GameStore {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, options: { ex: number }): Promise<unknown>;
  /**
   * Atomically replaces a record only if its stored `version` still matches,
   * keeping the remaining TTL. Returns false when it changed or expired.
   */
  replace(
    key: string,
    expectedVersion: number,
    value: unknown,
  ): Promise<boolean>;
}

interface TestEntry {
  value: unknown;
  expiresAt: number;
}

const localStoreDirectory = path.join(tmpdir(), "codename-local-game-store");

function localStorePath(key: string): string {
  return path.join(
    localStoreDirectory,
    `${Buffer.from(key).toString("base64url")}.json`,
  );
}

/** Renaming is atomic, so readers never see a half-written file. */
async function writeEntry(key: string, entry: TestEntry): Promise<void> {
  const target = localStorePath(key);
  const temporary = `${target}.${randomUUID()}.tmp`;
  await writeFile(temporary, JSON.stringify(entry), "utf8");
  await rename(temporary, target);
}

/** Serializes local replacements, which Redis runs atomically by itself. */
let localWrites: Promise<unknown> = Promise.resolve();

const localStore: GameStore = {
  async get<T>(key: string) {
    let entry: TestEntry;
    try {
      entry = JSON.parse(
        await readFile(localStorePath(key), "utf8"),
      ) as TestEntry;
    } catch {
      return null;
    }
    return entry.expiresAt <= Date.now() ? null : (entry.value as T);
  },
  async set(key, value, options) {
    await mkdir(localStoreDirectory, { recursive: true });
    await writeEntry(key, {
      value,
      expiresAt: Date.now() + options.ex * 1_000,
    });
    return "OK";
  },
  replace(key, expectedVersion, value) {
    const result = localWrites.then(async () => {
      let entry: TestEntry;
      try {
        entry = JSON.parse(
          await readFile(localStorePath(key), "utf8"),
        ) as TestEntry;
      } catch {
        return false;
      }
      const stored = entry.value as { version?: number };
      if (entry.expiresAt <= Date.now() || stored.version !== expectedVersion) {
        return false;
      }
      await writeEntry(key, { value, expiresAt: entry.expiresAt });
      return true;
    });
    localWrites = result.catch(() => undefined);
    return result;
  },
};

const REPLACE_SCRIPT = `
local current = redis.call("GET", KEYS[1])
if not current then return 0 end
if cjson.decode(current).version ~= tonumber(ARGV[1]) then return 0 end
redis.call("SET", KEYS[1], ARGV[2], "KEEPTTL")
return 1
`;

function createRedisStore(url: string, token: string): GameStore {
  const redis = new Redis({ url, token });
  return {
    get: (key) => redis.get(key),
    set: (key, value, options) => redis.set(key, value, options),
    async replace(key, expectedVersion, value) {
      const replaced = await redis.eval(
        REPLACE_SCRIPT,
        [key],
        [String(expectedVersion), JSON.stringify(value)],
      );
      return replaced === 1;
    },
  };
}

let store: GameStore | undefined;

export function getGameStore(): GameStore {
  if (store) return store;

  const env = getServerEnv();
  store = env.useLocalStore
    ? localStore
    : createRedisStore(env.redisUrl, env.redisToken);
  return store;
}

export function setGameStoreForTests(nextStore: GameStore | undefined): void {
  store = nextStore;
}
