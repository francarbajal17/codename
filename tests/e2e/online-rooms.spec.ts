import { expect, test } from "@playwright/test";

import { decodeLeaderQr } from "./helpers/qr";
import {
  boardCard,
  claimSeat,
  closeVisitors,
  createRoom,
  currentTeam,
  getLeaderUrl,
  newPerson,
  newVisitor,
  positionsOf,
  reveal,
} from "./helpers/room";

// Every test creates its own rooms, so they can run side by side.
test.describe.configure({ mode: "parallel" });
test.afterEach(closeVisitors);

const NAMES = { red: "rojo", blue: "azul" } as const;

test("a full game counts down to zero and ends for everyone", async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000);
  await createRoom(page);
  const guest = await newVisitor(browser, page.url());
  const leader = await newVisitor(browser, await getLeaderUrl(page));
  await claimSeat(leader, "azul");

  const team = await currentTeam(page);
  const cards = await positionsOf(leader, team);
  expect(cards).toHaveLength(9);

  for (const [index, position] of cards.entries()) {
    // Alternate screens so every move depends on the other one having synced.
    const screen = index % 2 ? guest : page;
    await expect(screen.getByTestId(`score-${team}`)).toContainText(
      String(9 - index),
    );
    await reveal(screen, position);
  }

  for (const screen of [page, guest]) {
    await expect(screen.getByRole("alertdialog")).toContainText(
      `Ganó el equipo ${NAMES[team]}`,
    );
    await expect(screen.getByTestId(`score-${team}`)).toContainText("0");
  }
  await expect(leader.getByRole("status")).toHaveText(
    `Ganó el equipo ${NAMES[team]}`,
  );

  await guest.getByRole("button", { name: "Ver tablero" }).click();
  await expect(guest.getByRole("alertdialog")).toHaveCount(0);
  await expect(guest.locator('[data-testid="board-card"]:enabled')).toHaveCount(
    0,
  );
});

test("wrong guesses pass the turn", async ({ page, browser }) => {
  await createRoom(page);
  const leader = await newVisitor(browser, await getLeaderUrl(page));
  await claimSeat(leader, "rojo");

  const first = await currentTeam(page);
  const second = first === "red" ? "blue" : "red";
  await reveal(page, (await positionsOf(leader, "neutral"))[0]);
  await expect(page.getByTestId(`score-${second}`)).toContainText("Juega");

  // The second team reveals one of the rival's cards: the rival benefits.
  await reveal(page, (await positionsOf(leader, first))[0]);
  await expect(page.getByTestId(`score-${first}`)).toContainText("Juega");
  await expect(page.getByTestId(`score-${first}`)).toContainText("8");
  await expect(leader.getByRole("status")).toHaveText(
    first === "red" ? "Te toca dar una pista" : "Juega el equipo azul",
  );
});

test("two people revealing at the same instant both count", async ({
  page,
  browser,
}) => {
  await createRoom(page);
  const guest = await newVisitor(browser, page.url());
  const leader = await newVisitor(browser, await getLeaderUrl(page));
  await claimSeat(leader, "rojo");
  const [one, two] = await positionsOf(leader, await currentTeam(page));

  await boardCard(page, one).click();
  await boardCard(guest, two).click();
  await Promise.all(
    [page, guest].map((screen) =>
      screen.getByRole("button", { name: "Dar vuelta" }).click(),
    ),
  );

  for (const screen of [page, guest]) {
    for (const position of [one, two]) {
      await expect(boardCard(screen, position)).toHaveAttribute(
        "data-assignment",
      );
    }
  }
});

test("passing at the same instant changes the turn only once", async ({
  page,
  browser,
}) => {
  await createRoom(page);
  const guest = await newVisitor(browser, page.url());
  const team = await currentTeam(page);
  const rival = team === "red" ? "blue" : "red";

  await Promise.all(
    [page, guest].map((screen) =>
      screen.getByRole("button", { name: "Pasar turno" }).click(),
    ),
  );

  for (const screen of [page, guest]) {
    await expect(screen.getByTestId(`score-${rival}`)).toContainText("Juega");
  }
  const state = await (await page.request.get(`${page.url()}/state`)).json();
  expect(state.game).toMatchObject({ turn: 2, currentTeam: rival });
});

test("a confirmation opened in an old turn closes by itself", async ({
  page,
  browser,
}) => {
  await createRoom(page);
  const guest = await newVisitor(browser, page.url());
  await boardCard(guest, 12).click();
  await expect(guest.getByRole("alertdialog")).toBeVisible();

  await page.getByRole("button", { name: "Pasar turno" }).click();

  await expect(guest.getByRole("alertdialog")).toHaveCount(0);
  await expect(boardCard(guest, 12)).not.toHaveAttribute("data-assignment");
});

test("a screen that loses its connection catches up", async ({
  page,
  browser,
}) => {
  await createRoom(page);
  const guest = await newVisitor(browser, page.url());
  await guest.context().setOffline(true);
  await expect(guest.getByText("Se cortó la conexión")).toBeVisible({
    timeout: 15_000,
  });

  await guest.getByRole("button", { name: "Pasar turno" }).click();
  await expect(guest.getByText("No se guardó la jugada")).toBeVisible();

  await reveal(page, 0);
  await guest.context().setOffline(false);
  await expect(boardCard(guest, 0)).toHaveAttribute("data-assignment", /.+/, {
    timeout: 15_000,
  });
  await expect(guest.getByText("Se cortó la conexión")).toHaveCount(0);
});

test("the public state never leaks the key, tokens or unrevealed teams", async ({
  page,
}) => {
  await createRoom(page);
  const leaderToken = (await getLeaderUrl(page)).split("/").at(-1)!;
  const hostToken = (await page.context().cookies()).find((cookie) =>
    cookie.name.startsWith("cf_host_"),
  );
  expect(hostToken).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  await reveal(page, 3);

  const body = await (await page.request.get(`${page.url()}/state`)).text();
  expect(body).not.toContain(leaderToken);
  expect(body).not.toContain(hostToken!.value);
  const { game } = JSON.parse(body);
  expect(game).not.toHaveProperty("leaderToken");
  expect(game).not.toHaveProperty("hostToken");
  expect(game).not.toHaveProperty("leaders");
  const known = game.cards.filter(
    (card: object) => "revealedAssignment" in card || "assignment" in card,
  );
  expect(known).toHaveLength(1);

  const unchanged = await page.request.get(
    `${page.url()}/state?v=${game.version}`,
  );
  expect(unchanged.status()).toBe(204);
});

test("host and leader access do not work in someone else's room", async ({
  page,
  browser,
}) => {
  await createRoom(page);
  const roomUrl = page.url();
  const leaderUrl = await getLeaderUrl(page);
  const otherHost = await (await newPerson(browser)).newPage();
  await createRoom(otherHost);
  const otherId = otherHost.url().split("/").at(-1)!;
  const roomId = roomUrl.split("/").at(-1)!;

  // Replays the other room's host cookie under this room's name.
  const [cookie] = (await otherHost.context().cookies()).filter(({ name }) =>
    name.endsWith(otherId),
  );
  const intruder = await newPerson(browser);
  await intruder.addCookies([
    {
      ...cookie,
      name: cookie.name.replace(otherId, roomId),
      path: `/games/${roomId}`,
    },
  ]);
  expect((await intruder.request.get(`${roomUrl}/leader-qr`)).status()).toBe(
    404,
  );

  const otherToken = (await getLeaderUrl(otherHost)).split("/").at(-1)!;
  const crossed = await newVisitor(browser, `${roomUrl}/leader/${otherToken}`);
  await expect(
    crossed.getByRole("heading", { name: "Esta sala no está disponible" }),
  ).toBeVisible();

  // A forged seat cookie only reaches the seat picker.
  const forger = await newPerson(browser);
  await forger.addCookies([
    { ...cookie, name: `cf_seat_${roomId}`, path: `/games/${roomId}` },
  ]);
  const forged = await forger.newPage();
  await forged.goto(leaderUrl);
  await expect(forged.getByRole("button", { name: /equipo/i })).toHaveCount(2);
  await expect(forged.getByTestId("leader-card")).toHaveCount(0);
});

test("both links can be copied", async ({ page, context, browserName }) => {
  test.skip(
    browserName !== "chromium",
    "Reading the clipboard needs a Chromium permission.",
  );
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await createRoom(page);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  await page.getByRole("button", { name: "Copiar link de la sala" }).click();
  await expect(page.getByText("Link copiado")).toBeVisible();
  expect(await clipboard()).toBe(page.url());

  await page.getByRole("button", { name: "Copiar link de líderes" }).click();
  await expect.poll(clipboard).toBe(await getLeaderUrl(page));
});

test("the dialog works with the keyboard", async ({ page }) => {
  await createRoom(page);
  await boardCard(page, 7).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await expect(boardCard(page, 7)).not.toHaveAttribute("data-assignment");
});

test("a host who reloads keeps control and leaders keep their seats", async ({
  page,
  browser,
}) => {
  await createRoom(page);
  const leader = await newVisitor(browser, await getLeaderUrl(page));
  await claimSeat(leader, "azul");
  await page.reload();
  await expect(page.getByTestId("leader-qr")).toBeVisible();
  await expect(page.getByText("Líder azul listo")).toBeVisible();

  const [bomb] = await positionsOf(leader, "bomb");
  await reveal(page, bomb);
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Jugar otra" })
    .click();
  await expect(page.locator("[data-assignment]")).toHaveCount(0);
  await leader.reload();
  await expect(
    leader.getByRole("heading", { name: "Sos líder del equipo azul" }),
  ).toBeVisible();
  await expect(leader.locator('[data-revealed="true"]')).toHaveCount(0);
});

test("the QR code opens the leader link", async ({ page }) => {
  // ZXing cannot read a small share of valid codes, so retry with a new room.
  await expect(async () => {
    await createRoom(page);
    expect(await decodeLeaderQr(page)).toBe(await getLeaderUrl(page));
  }).toPass({ timeout: 25_000 });
});
