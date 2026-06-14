# CodeName

CodeName is a public web app for local, in-person team word games. A shared laptop displays a 5x5
public board while team leaders scan a QR code to open the private assignment key on a phone.

Available themes include English, Spanish, general football, and FIFA World Cup 2026. The football
themes draw from large pools of players, teams, competitions, venues, coaches, and historic moments.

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
APP_ORIGIN=http://localhost:3000
```

Open `http://localhost:3000`. Never prefix Redis credentials with `NEXT_PUBLIC_`.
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

Playwright explicitly selects the same temporary file-backed persistence adapter with
`E2E_USE_MEMORY_REDIS=1`. Production always uses Upstash Redis.

## Architecture Boundaries

- `src/lib/game`: pure generation, validation, availability, and projection logic.
- `src/lib/persistence`: server-only storage and access validation.
- Public pages receive `PublicGameView`, which has no token or assignments.
- The QR endpoint loads the bearer token server-side and emits only QR path geometry.
- Leader projections are created only after game ID, expiry, and token validation.
- There are no accounts, WebSockets, lobbies, chat, or permanent game history.

## Vercel

Import the repository root as a standard Next.js project. Use Node.js 24 and the default build
command. Configure both Upstash variables for Preview and Production. `APP_ORIGIN` is optional on
Vercel when system environment variables are enabled: the QR route uses the current deployment's
HTTPS `VERCEL_URL`. Set `APP_ORIGIN` explicitly when the QR must always use a custom canonical
domain. Separate Preview and Production Redis databases are recommended.

No custom server, migration step, WebSocket service, or additional backend host is required.

The current specification and implementation plan live in
[`specs/001-local-game-session/`](specs/001-local-game-session/).
