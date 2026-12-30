import { describe, expect, it } from "vitest";

import { claimSeat, releaseSeats } from "@/lib/game/seats";
import {
  loadHostAccess,
  loadLeaderAccess,
  saveGame,
  updateGame,
} from "@/lib/persistence/games";
import { FakeRedis } from "../../helpers/fake-redis";
import { buildGameRecord } from "../../helpers/game-fixtures";

const RED_SEAT = "r".repeat(43);
const BLUE_SEAT = "b".repeat(43);

describe("leader access", () => {
  it("shows only the seat picker to someone who has the link but no seat", async () => {
    const store = new FakeRedis();
    const record = buildGameRecord();
    await saveGame(record, store);

    const result = await loadLeaderAccess(
      record.gameId,
      record.leaderToken,
      undefined,
      store,
    );

    expect(result).toEqual({
      status: "seats",
      gameId: record.gameId,
      leadersReady: { red: false, blue: false },
    });
  });

  it("gives the key to the two seated leaders and nobody else", async () => {
    const store = new FakeRedis();
    const record = buildGameRecord({
      leaders: { red: RED_SEAT, blue: BLUE_SEAT },
    });
    await saveGame(record, store);
    const access = (seat: string | undefined) =>
      loadLeaderAccess(record.gameId, record.leaderToken, seat, store);

    const red = await access(RED_SEAT);
    expect(red).toMatchObject({ status: "available", team: "red" });
    expect(JSON.stringify(red)).not.toContain(record.leaderToken);
    expect(JSON.stringify(red)).not.toContain(RED_SEAT);
    expect(await access(BLUE_SEAT)).toMatchObject({ team: "blue" });
    expect(await access("x".repeat(43))).toMatchObject({
      status: "seats",
      leadersReady: { red: true, blue: true },
    });
  });

  it("seats exactly one person when several claim a team at once", async () => {
    const store = new FakeRedis();
    const record = buildGameRecord();
    await saveGame(record, store);

    const outcomes = await Promise.all(
      ["1", "2", "3", "4"].map(async (digit) => {
        let status = "";
        await updateGame(
          record.gameId,
          (game) => {
            const claim = claimSeat(game, "red", digit.repeat(43));
            status = claim.status;
            return claim.game;
          },
          store,
        );
        return status;
      }),
    );

    expect(outcomes.filter((status) => status === "updated")).toHaveLength(1);
  });

  it("revokes the key when the host frees the seats", async () => {
    const store = new FakeRedis();
    const record = buildGameRecord({
      leaders: { red: RED_SEAT, blue: null },
    });
    await saveGame(record, store);
    await updateGame(record.gameId, (game) => releaseSeats(game).game, store);

    expect(
      await loadLeaderAccess(
        record.gameId,
        record.leaderToken,
        RED_SEAT,
        store,
      ),
    ).toMatchObject({ status: "seats" });
  });

  it.each([
    ["mismatched", "b".repeat(43)],
    ["malformed", "short"],
  ])("is unavailable for a %s link", async (_label, token) => {
    const store = new FakeRedis();
    const record = buildGameRecord({
      leaders: { red: RED_SEAT, blue: null },
    });
    await saveGame(record, store);

    await expect(
      loadLeaderAccess(record.gameId, token, RED_SEAT, store),
    ).resolves.toEqual({ status: "unavailable" });
  });

  it("reveals the leader link only to the host", async () => {
    const store = new FakeRedis();
    const record = buildGameRecord();
    await saveGame(record, store);

    expect(await loadHostAccess(record.gameId, undefined, store)).toBeNull();
    expect(
      await loadHostAccess(record.gameId, "x".repeat(43), store),
    ).toBeNull();
    expect(
      await loadHostAccess(record.gameId, record.hostToken, store),
    ).toEqual({ leaderToken: record.leaderToken });
  });
});
