import { randomUUID } from "node:crypto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { revealCard } from "@/lib/game/play";
import {
  gameKey,
  loadPublicGame,
  saveGame,
  updateGame,
} from "@/lib/persistence/games";
import { loadPublicGameForPolling } from "@/lib/persistence/public-game-cache";
import { getGameStore, setGameStoreForTests } from "@/lib/persistence/redis";
import { FakeRedis } from "../../helpers/fake-redis";
import { buildGameRecord } from "../../helpers/game-fixtures";

describe("local file store", () => {
  it("applies ten simultaneous moves without losing any", async () => {
    const store = getGameStore();
    const record = buildGameRecord({ gameId: randomUUID() });
    await saveGame(record, store);

    // Six attempts per move allow bursts of up to six writers at once.
    for (const burst of [
      [0, 1, 2, 3, 4],
      [9, 17, 18, 19, 20],
    ]) {
      await Promise.all(
        burst.map((position) =>
          updateGame(
            record.gameId,
            (game) => revealCard(game, position).game,
            store,
          ),
        ),
      );
    }

    expect(await loadPublicGame(record.gameId, store)).toMatchObject({
      game: { version: 10 },
    });
  });

  it("never shows a half-written record to someone reading", async () => {
    const store = getGameStore();
    const record = buildGameRecord({ gameId: randomUUID() });
    const key = gameKey(record.gameId);
    await saveGame(record, store);

    let writing = true;
    const writes = (async () => {
      for (let version = 0; version < 200; version += 1) {
        await store.replace(key, version, { ...record, version: version + 1 });
      }
      writing = false;
    })();
    let misses = 0;
    while (writing) {
      const reads = await Promise.all([store.get(key), store.get(key)]);
      misses += reads.filter((value) => value === null).length;
    }
    await writes;

    expect(misses).toBe(0);
  });

  it("refuses to replace a missing or already changed record", async () => {
    const store = getGameStore();
    const record = buildGameRecord({ gameId: randomUUID() });
    const key = gameKey(record.gameId);
    expect(await store.replace(key, 0, record)).toBe(false);

    await saveGame(record, store);
    expect(await store.replace(key, 7, record)).toBe(false);
    expect(await store.replace(key, 0, { ...record, version: 1 })).toBe(true);
    expect(await store.replace(key, 0, record)).toBe(false);
  });
});

describe("polling cache", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    setGameStoreForTests(undefined);
  });

  it("shares one read per second and then refreshes", async () => {
    const store = new FakeRedis();
    setGameStoreForTests(store);
    const record = buildGameRecord({ gameId: randomUUID() });
    await saveGame(record, store);
    store.calls.length = 0;

    await Promise.all(
      Array.from({ length: 20 }, () => loadPublicGameForPolling(record.gameId)),
    );
    expect(store.calls).toHaveLength(1);

    await updateGame(record.gameId, (game) => revealCard(game, 0).game, store);
    vi.advanceTimersByTime(1_000);
    expect(await loadPublicGameForPolling(record.gameId)).toMatchObject({
      game: { version: 1 },
    });
  });

  it("does not remember a failed read", async () => {
    const store = new FakeRedis();
    setGameStoreForTests(store);
    const record = buildGameRecord({ gameId: randomUUID() });
    await saveGame(record, store);
    vi.spyOn(store, "get").mockRejectedValueOnce(new Error("offline"));

    await expect(loadPublicGameForPolling(record.gameId)).rejects.toThrow();
    await expect(
      loadPublicGameForPolling(record.gameId),
    ).resolves.toMatchObject({ status: "available" });
  });
});
