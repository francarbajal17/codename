# Feature Specification: Online Rooms

**Created**: 2026-12-30 | **Builds on**: `specs/001-local-game-session/`

Friends play "El Código Futbolero" together from different places, talking over Discord or any other
call, as well as in person around one screen. The interface is in Rioplatense Spanish.

## Behaviour

- **Room**: creating a game creates a room at `/games/{gameId}` that lasts 24 hours. Anyone with that
  link sees and plays on the same board. There are no accounts.
- **Host**: the browser that created the room. Only the host can see the leader link and QR, free the
  leader seats, and deal a new round. A new round keeps the same links and seats.
- **Leaders**: the leader link opens a page with one seat per team. A seat is claimed with a button,
  never by opening the link, so Discord's link previews cannot use one up. When both seats are taken
  nobody else gets in. The key is returned only to a browser holding a seat.
- **Sync**: reveals, turns, the two-minute timer, and new rounds reach every screen in about two
  seconds. When the timer runs out the turn passes once, no matter how many screens are open.

## Decisions

- **Polling instead of WebSockets**: turns are slow, and polling needs no extra service. Screens ask
  `/games/{gameId}/state?v={version}` every two seconds, stop while hidden, and share one storage read
  per second within a server instance.
- **Optimistic concurrency**: every record has a `version`. Writes replace the record only if the
  version is unchanged (a Redis Lua script) and otherwise retry, so simultaneous moves are not lost.
  Moves also carry the `turn` they were made in and are ignored if that turn is over.
- **Tokens**: host and seat tokens are random 256-bit values in `HttpOnly` cookies scoped to the room.
- **Link origin**: `APP_ORIGIN` if set, otherwise the host the visitor used. In development,
  `localhost` is replaced by the computer's network address so phones can open the links.

## Known limits

- This is casual protection. A host can open the leader link, and anyone in the room can reveal cards.
- A host who clears cookies or changes browser loses the host controls for that room.

## Out of scope

Accounts, public lobbies, in-app chat or voice, and running inside Discord as an Activity.
