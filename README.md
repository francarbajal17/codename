# El Código Futbolero

A team word game for football fans in South America. Create a room, share its link, and play with
friends over Discord or around one screen. Two leaders open a private link to see the key.

Themes include general football, the 2026 World Cup, Spanish, and English. General football boards mix
people, clubs, football terms, and history in varying proportions.

## Stack

- Next.js 16 App Router, React 19, strict TypeScript
- Tailwind CSS 4 and selected shadcn/ui primitives
- Upstash Redis with a fixed 24-hour TTL
- Server-side `qrcode` SVG generation and ZXing browser verification
- Vitest and Playwright
- Vercel deployment with Node.js 24

## Local Development

Requirements: Node.js 24 and npm 11+. Upstash Redis is optional for local development and required
for deployed environments.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

To use Upstash locally, set these server-only values in `.env.local`:

```dotenv
UPSTASH_REDIS_REST_URL=https://example.upstash.io
UPSTASH_REDIS_REST_TOKEN=replace-with-a-real-token
```

Open `http://localhost:3000`. Links and QR codes point to this computer's network address, so phones on
the same Wi-Fi can open them. Never prefix Redis credentials with `NEXT_PUBLIC_`.
When both Redis variables are absent in development, games use a temporary file store under the
operating system's temp directory. A partial Redis configuration is rejected.

## Commands

```bash
npm run dev
npm run format
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run test:e2e
npm run build
```

To run the browser tests with an installed Chrome, use
`PLAYWRIGHT_CHANNEL=chrome npm run test:e2e -- --project=chromium`. Playwright explicitly selects the same temporary file-backed persistence adapter with
`E2E_USE_MEMORY_REDIS=1`. Production always uses Upstash Redis.

## Architecture Boundaries

- `src/lib/game`: pure generation, validation, availability, and projection logic.
- `src/lib/persistence`: server-only storage and access validation.
- Public pages receive `PublicGameView`, which has no token or assignments.
- The leader link, its QR code, and new rounds are available only to the browser that created the room.
- The key is returned only to a browser holding one of the two leader seats.
- Screens sync by polling. There are no accounts, WebSockets, lobbies, chat, or permanent history.

## Vercel

Import the repository as a standard Next.js project with Node.js 24, and connect an Upstash Redis
database from the Vercel Marketplace. Both `UPSTASH_REDIS_REST_*` and the Marketplace's `KV_REST_API_*`
variable names work. `APP_ORIGIN` is optional and only needed to force one canonical domain.

Pushing to `main` publishes to https://codigo-futbolero.vercel.app. Work on `development` and merge it
into `main` to release; other branches get preview deployments.

Specifications: [`specs/001-local-game-session/`](specs/001-local-game-session/) and
[`specs/002-online-rooms/`](specs/002-online-rooms/spec.md).
