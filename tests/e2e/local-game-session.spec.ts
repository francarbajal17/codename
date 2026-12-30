import { expect, test, type Locator } from "@playwright/test";

import { FOOTBALL_WORDS } from "@/lib/game/words/football";
import { WORLD_CUP_2026_WORDS } from "@/lib/game/words/world-cup-2026";
import {
  claimSeat,
  closeVisitors,
  createRoom,
  getLeaderUrl,
  newVisitor,
} from "./helpers/room";

test.describe.configure({ mode: "parallel" });
test.afterEach(closeVisitors);

function hasClippedText(cards: Locator): Promise<boolean> {
  return cards.evaluateAll((elements) =>
    elements.some(
      (card) =>
        card.scrollWidth > card.clientWidth ||
        card.scrollHeight > card.clientHeight,
    ),
  );
}

test("only the host sees the leader link, and only two leaders get in", async ({
  page,
  browser,
}) => {
  await createRoom(page, "Fútbol general");
  const leaderUrl = await getLeaderUrl(page);
  const roomUrl = page.url();
  expect(leaderUrl).toMatch(
    new RegExp(`^${roomUrl}/leader/[A-Za-z0-9_-]{43}$`),
  );

  const guest = await newVisitor(browser, roomUrl);
  await expect(guest.getByTestId("board-card")).toHaveCount(25);
  await expect(guest.getByTestId("leader-qr")).toHaveCount(0);
  expect((await guest.request.get(`${roomUrl}/leader-qr`)).status()).toBe(404);
  expect((await guest.request.get(`${roomUrl}/leader-open`)).url()).toBe(
    `${roomUrl}/leader`,
  );

  const red = await newVisitor(browser, leaderUrl);
  await expect(red.getByTestId("leader-card")).toHaveCount(0);
  await claimSeat(red, "rojo");
  await expect(red.getByTestId("leader-card")).toHaveCount(25);
  await expect(red.locator('[data-assignment="bomb"]')).toHaveCount(1);
  await expect(page.getByText("Líder rojo listo")).toBeVisible();

  const blue = await newVisitor(browser, leaderUrl);
  await expect(
    blue.getByRole("button", { name: /equipo rojo/i }),
  ).toBeDisabled();
  await claimSeat(blue, "azul");

  const third = await newVisitor(browser, leaderUrl);
  await expect(
    third.getByRole("heading", { name: "Ya hay dos líderes" }),
  ).toBeVisible();
  await expect(third.getByRole("button", { name: /equipo/i })).toHaveCount(0);
  expect((await third.request.get(`${leaderUrl}/state`)).status()).toBe(403);

  await red.reload();
  await expect(red.getByTestId("leader-card")).toHaveCount(25);

  await page.getByRole("button", { name: "Cambiar líderes" }).click();
  await expect(
    red.getByRole("heading", { name: "Ya no sos líder" }),
  ).toBeVisible();
});

test("moves, turns, timer and new rounds reach every screen", async ({
  page,
  browser,
}) => {
  await createRoom(page, "Fútbol general");
  const guest = await newVisitor(browser, page.url());
  const leader = await newVisitor(browser, await getLeaderUrl(page));
  await claimSeat(leader, "rojo");

  await expect(page.getByTestId("turn-timer")).toHaveText("2:00");
  await page.getByRole("button", { name: "Arrancar reloj" }).click();
  await expect(guest.getByRole("button", { name: "Pausar" })).toBeVisible();
  await expect(guest.getByTestId("turn-timer")).not.toHaveText("2:00");
  await guest.getByRole("button", { name: "Pausar" }).click();
  await expect(page.getByRole("button", { name: "Seguir" })).toBeVisible();
  await page.getByRole("button", { name: "Reiniciar reloj" }).click();
  await expect(guest.getByTestId("turn-timer")).toHaveText("2:00");

  const redStarts = await page
    .getByTestId("score-red")
    .getByText("Juega")
    .isVisible();
  const [team, rival] = redStarts ? ["red", "blue"] : ["blue", "red"];
  await page.getByRole("button", { name: "Pasar turno" }).click();
  await expect(
    guest.getByTestId(`score-${rival}`).getByText("Juega"),
  ).toBeVisible();
  await expect(guest.getByTestId("turn-notice")).toBeVisible();

  const position = await leader
    .locator(`[data-assignment="${team}"]`)
    .first()
    .getAttribute("data-position");
  await guest.locator(`[data-position="${position}"]`).click();
  const cancel = guest.getByRole("button", { name: "Cancelar" });
  await expect(cancel).toBeVisible();
  const [text, background] = await cancel.evaluate((button) => {
    const style = getComputedStyle(button);
    return [style.color, style.backgroundColor];
  });
  expect(text).not.toBe(background);
  await cancel.click();
  await expect(guest.getByRole("alertdialog")).toHaveCount(0);

  await guest.locator(`[data-position="${position}"]`).click();
  await guest.getByRole("button", { name: "Dar vuelta" }).click();
  for (const screen of [guest, page]) {
    await expect(
      screen.locator(`[data-position="${position}"]`),
    ).toHaveAttribute("data-assignment", team);
    await expect(screen.getByTestId(`score-${team}`)).toContainText("8");
  }
  await expect(leader.locator(`[data-position="${position}"]`)).toHaveAttribute(
    "data-revealed",
    "true",
  );

  const bomb = await leader
    .locator('[data-assignment="bomb"]')
    .getAttribute("data-position");
  await page.locator(`[data-position="${bomb}"]`).click();
  await page.getByRole("button", { name: "Dar vuelta" }).click();
  for (const screen of [page, guest]) {
    await expect(screen.getByRole("alertdialog")).toContainText(
      `Ganó el equipo ${rival === "red" ? "rojo" : "azul"}`,
    );
  }
  await expect(guest.getByRole("button", { name: "Jugar otra" })).toHaveCount(
    0,
  );

  const words = await page.getByTestId("board-card").allTextContents();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Jugar otra" })
    .click();
  await expect(guest.getByRole("alertdialog")).toHaveCount(0);
  const nextWords = await guest.getByTestId("board-card").allTextContents();
  expect(nextWords).not.toEqual(words);
  await expect(page.getByTestId("board-card")).toHaveText(nextWords);
  await expect
    .poll(() =>
      leader
        .getByTestId("leader-card")
        .evaluateAll((cards) =>
          cards.map((card) => card.getAttribute("data-word")),
        ),
    )
    .toEqual(nextWords);
});

test("broken and expired links offer a way back", async ({ page }) => {
  await createRoom(page, "Palabras en español");
  const leaderUrl = await getLeaderUrl(page);
  const roomUrl = page.url();
  for (const url of [
    leaderUrl.replace(/.$/, (last) => (last === "A" ? "E" : "A")),
    `${roomUrl}/leader`,
    "/games/00000000-0000-4000-8000-000000000099",
  ]) {
    await page.goto(url);
    await expect(
      page.getByRole("heading", { name: "Esta sala no está disponible" }),
    ).toBeVisible();
  }
  await page.getByRole("link", { name: "Crear una sala" }).click();
  await expect(page).toHaveURL("/");
});

test("football themes use their own words without clipping", async ({
  page,
}) => {
  for (const [theme, list] of [
    ["Fútbol general", FOOTBALL_WORDS],
    ["Mundial 2026", WORLD_CUP_2026_WORDS],
  ] as const) {
    await createRoom(page, theme);
    const cards = page.getByTestId("board-card");
    const words = await cards.allTextContents();
    expect(words.every((word) => new Set<string>(list).has(word))).toBe(true);
    expect(await hasClippedText(cards)).toBe(false);
    await page.setViewportSize({ width: 360, height: 780 });
    expect(await hasClippedText(cards)).toBe(false);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await page.setViewportSize({ width: 1280, height: 720 });
  }
});
