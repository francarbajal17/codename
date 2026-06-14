import { describe, expect, it } from "vitest";

import { passTurn, revealCard } from "@/lib/game/play";
import {
  gameKey,
  loadPublicGame,
  saveGame,
  updateGame,
} from "@/lib/persistence/games";
import { FakeRedis } from "../../helpers/fake-redis";
import { buildGameRecord } from "../../helpers/game-fixtures";

describe("persisted game play", () => {
  it("reveals a card without exposing unrevealed assignments", async () => {
    const store = new FakeRedis();
    const record = buildGameRecord();
    await saveGame(record, store);

    await updateGame(record.gameId, (game) => revealCard(game, 0).game, store);
    const result = await loadPublicGame(record.gameId, store);

    expect(result.status).toBe("available");
    if (result.status === "available") {
      expect(result.game.cards[0].revealedAssignment).toBe(
        record.cards[0].assignment,
      );
      expect(result.game.cards[1]).not.toHaveProperty("revealedAssignment");
    }
  });

  it("preserves the remaining TTL when passing a turn", async () => {
    const store = new FakeRedis();
    const record = buildGameRecord();
    await saveGame(record, store);
    store.values.get(gameKey(record.gameId))!.ttl = 1234;

    await updateGame(record.gameId, (game) => passTurn(game).game, store);

    expect(store.values.get(gameKey(record.gameId))!.ttl).toBe(1234);
  });
});
