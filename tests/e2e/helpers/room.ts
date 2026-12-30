import {
  expect,
  type Browser,
  type BrowserContext,
  type Page,
} from "@playwright/test";

export type Theme =
  | "Fútbol general"
  | "Mundial 2026"
  | "Palabras en español"
  | "Palabras en inglés";

export async function createRoom(page: Page, theme: Theme = "Fútbol general") {
  await page.goto("/");
  await page.getByText(theme, { exact: true }).click();
  await page.getByRole("button", { name: /crear sala/i }).click();
  await expect(page).toHaveURL(/\/games\/[0-9a-f-]{36}$/);
  await expect(page.getByTestId("board-card")).toHaveCount(25);
}

const visitors = new Set<BrowserContext>();

/** Creates a separate person, with their own cookies. */
export async function newPerson(browser: Browser): Promise<BrowserContext> {
  const context = await browser.newContext();
  visitors.add(context);
  return context;
}

/** Browsers left open can keep the test run from finishing. */
export async function closeVisitors() {
  await Promise.all([...visitors].map((context) => context.close()));
  visitors.clear();
}

export async function newVisitor(browser: Browser, url: string): Promise<Page> {
  const page = await (await newPerson(browser)).newPage();
  await page.goto(url);
  return page;
}

/** Follows the host-only redirect to the leader link. */
export async function getLeaderUrl(host: Page): Promise<string> {
  const response = await host.request.get(`${host.url()}/leader-open`);
  expect(response.url()).toMatch(/\/leader\/[A-Za-z0-9_-]{43}$/);
  return response.url();
}

export async function claimSeat(page: Page, team: "rojo" | "azul") {
  await page.getByRole("button", { name: `Equipo ${team}` }).click();
  await expect(
    page.getByRole("heading", { name: `Sos líder del equipo ${team}` }),
  ).toBeVisible();
}

export type Assignment = "red" | "blue" | "neutral" | "bomb";

export function positionsOf(
  leader: Page,
  assignment: Assignment,
): Promise<number[]> {
  return leader
    .locator(`[data-testid="leader-card"][data-assignment="${assignment}"]`)
    .evaluateAll((cards) =>
      cards.map((card) => Number(card.getAttribute("data-position"))),
    );
}

export function boardCard(page: Page, position: number) {
  return page.locator(
    `[data-testid="board-card"][data-position="${position}"]`,
  );
}

export async function reveal(page: Page, position: number) {
  await boardCard(page, position).click();
  await page.getByRole("button", { name: "Dar vuelta" }).click();
  await expect(boardCard(page, position)).toHaveAttribute("data-assignment");
}

export async function currentTeam(page: Page): Promise<"red" | "blue"> {
  const redPlays = await page
    .getByTestId("score-red")
    .getByText("Juega")
    .isVisible();
  return redPlays ? "red" : "blue";
}
