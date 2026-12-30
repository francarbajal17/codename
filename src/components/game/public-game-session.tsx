"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

import {
  controlGameTimer,
  expireGameTurn,
  passGameTurn,
  revealGameCard,
  type GameplayActionResult,
} from "@/app/actions/gameplay";
import { dealNewRound, freeLeaderSeats } from "@/app/actions/rooms";
import { BoardCard } from "@/components/game/board-card";
import { InvitePanel } from "@/components/game/invite-panel";
import { Modal } from "@/components/game/modal";
import { Scoreboard, TEAM_NAMES } from "@/components/game/scoreboard";
import { UnavailableGame } from "@/components/game/unavailable-game";
import { useSyncedView } from "@/components/game/use-synced-view";
import { Button } from "@/components/ui/button";
import { TURN_MS } from "@/lib/game/constants";
import type { PublicGameView, Team } from "@/lib/game/types";

const EXPIRE_RETRY_MS = 2_000;

export function PublicGameSession({
  initialGame,
  initialNow,
  roomUrl,
  isHost,
}: {
  initialGame: PublicGameView;
  initialNow: number;
  roomUrl: string;
  isHost: boolean;
}) {
  const [selection, setSelection] = useState<{
    position: number;
    turn: number;
  } | null>(null);
  const [dismissedRound, setDismissedRound] = useState<number | null>(null);
  const [turnNotice, setTurnNotice] = useState<Team | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [now, setNow] = useState(initialNow);
  const clockOffset = useRef(0);
  const lastExpireAttempt = useRef(0);

  const handleChange = useCallback(
    (next: PublicGameView, previous: PublicGameView, serverNow?: number) => {
      if (serverNow) {
        clockOffset.current = serverNow - Date.now();
        setNow(serverNow);
      }
      if (next.turn !== previous.turn && !next.winner) {
        setTurnNotice(next.currentTeam);
      }
    },
    [],
  );
  const {
    view: game,
    apply,
    connection,
  } = useSyncedView(
    initialGame,
    `/games/${initialGame.gameId}/state`,
    handleChange,
  );

  useEffect(() => {
    clockOffset.current = initialNow - Date.now();
  }, [initialNow]);

  useEffect(() => {
    if (!game.timer.endsAt) return;
    const interval = window.setInterval(
      () => setNow(Date.now() + clockOffset.current),
      250,
    );
    return () => window.clearInterval(interval);
  }, [game.timer.endsAt]);

  useEffect(() => {
    if (!turnNotice) return;
    const timeout = window.setTimeout(() => setTurnNotice(null), 3_000);
    return () => window.clearTimeout(timeout);
  }, [turnNotice]);

  const runAction = useCallback(
    (action: () => Promise<GameplayActionResult>) => {
      setError(null);
      startTransition(async () => {
        const result = await action().catch(
          (): GameplayActionResult => ({ status: "failed" }),
        );
        if (result.status === "updated") apply(result.game, result.serverNow);
        else setError("No se guardó la jugada. Probá de nuevo.");
      });
    },
    [apply],
  );

  const remainingMs = game.timer.endsAt
    ? Math.min(TURN_MS, Math.max(0, Date.parse(game.timer.endsAt) - now))
    : game.timer.remainingMs;

  useEffect(() => {
    if (!game.timer.endsAt || remainingMs > 0 || pending) return;
    if (now - lastExpireAttempt.current < EXPIRE_RETRY_MS) return;
    lastExpireAttempt.current = now;
    runAction(() => expireGameTurn(game.gameId, game.turn));
  }, [
    game.gameId,
    game.timer.endsAt,
    game.turn,
    now,
    pending,
    remainingMs,
    runAction,
  ]);

  if (connection === "closed") return <UnavailableGame />;

  const over = Boolean(game.winner);
  const running = Boolean(game.timer.endsAt);
  // A selection made before someone else's move no longer applies.
  const selectedCard =
    selection && selection.turn === game.turn && !over
      ? game.cards.find(
          (card) =>
            card.position === selection.position && !card.revealedAssignment,
        )
      : undefined;

  return (
    <>
      <section aria-label="Marcador y turno" className="mb-4">
        <Scoreboard game={game} secondsLeft={Math.ceil(remainingMs / 1000)} />
        <div className="mt-3 flex flex-wrap gap-2">
          {over ? null : (
            <>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={pending}
                onClick={() =>
                  runAction(() =>
                    controlGameTimer(
                      game.gameId,
                      game.turn,
                      running ? "pause" : "start",
                    ),
                  )
                }
              >
                {running ? <Pause /> : <Play />}
                {running
                  ? "Pausar"
                  : remainingMs < TURN_MS
                    ? "Seguir"
                    : "Arrancar reloj"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={pending}
                onClick={() =>
                  runAction(() =>
                    controlGameTimer(game.gameId, game.turn, "reset"),
                  )
                }
              >
                <RotateCcw />
                Reiniciar reloj
              </Button>
              <Button
                type="button"
                size="lg"
                variant="accent"
                className="ml-auto max-sm:w-full"
                disabled={pending}
                onClick={() =>
                  runAction(() => passGameTurn(game.gameId, game.turn))
                }
              >
                Pasar turno
              </Button>
            </>
          )}
          {over && isHost ? (
            <Button
              type="button"
              variant="accent"
              size="xl"
              disabled={pending}
              onClick={() => runAction(() => dealNewRound(game.gameId))}
            >
              Jugar otra
            </Button>
          ) : null}
        </div>
      </section>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-300/40 bg-red-500/15 px-4 py-3 font-semibold text-red-200"
        >
          {error}
        </p>
      ) : null}
      {connection === "reconnecting" ? (
        <p
          role="status"
          className="mb-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-slate-300"
        >
          Se cortó la conexión. Reintentando...
        </p>
      ) : null}

      {turnNotice && !over ? (
        <p
          role="status"
          data-testid="turn-notice"
          className={`animate-notice fixed inset-x-0 top-6 z-40 mx-auto w-fit rounded-2xl border px-8 py-5 text-2xl font-black shadow-2xl ${turnNotice === "red" ? "team-red" : "team-blue"}`}
        >
          Turno del equipo {TEAM_NAMES[turnNotice]}
        </p>
      ) : null}

      <ol
        key={game.round}
        aria-label="Tablero"
        className="grid grid-cols-5 gap-x-1.5 gap-y-2.5 sm:gap-3"
      >
        {game.cards.map((card) => (
          <BoardCard
            key={card.position}
            card={card}
            disabled={pending || over}
            onSelect={({ position }) =>
              setSelection({ position, turn: game.turn })
            }
          />
        ))}
      </ol>

      <InvitePanel
        game={game}
        roomUrl={roomUrl}
        isHost={isHost}
        pending={pending}
        onFreeSeats={() => runAction(() => freeLeaderSeats(game.gameId))}
      />

      {selectedCard ? (
        <Modal
          labelledBy="confirm-card-title"
          onClose={() => setSelection(null)}
        >
          <h2
            id="confirm-card-title"
            className="text-2xl font-black tracking-tight"
          >
            ¿Dan vuelta “{selectedCard.word}”?
          </h2>
          <p className="mt-3 leading-6 text-slate-300">
            Juega el equipo {TEAM_NAMES[game.currentTeam]}. No se puede
            deshacer.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              size="xl"
              onClick={() => setSelection(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="accent"
              size="xl"
              onClick={() => {
                setSelection(null);
                runAction(() =>
                  revealGameCard(game.gameId, game.turn, selectedCard.position),
                );
              }}
            >
              Dar vuelta
            </Button>
          </div>
        </Modal>
      ) : null}

      {game.winner && dismissedRound !== game.round ? (
        <Modal
          labelledBy="winner-title"
          onClose={() => setDismissedRound(game.round)}
        >
          <h2
            id="winner-title"
            className={`-mx-6 -mt-6 px-6 py-8 text-4xl font-black tracking-tight sm:-mx-7 sm:-mt-7 sm:px-7 ${game.winner === "red" ? "team-red" : "team-blue"}`}
          >
            Ganó el equipo {TEAM_NAMES[game.winner]}
          </h2>
          <p className="mt-5 leading-6 text-slate-300">
            {isHost
              ? "Podés repartir otro tablero en esta misma sala. Los líderes siguen siendo los mismos, salvo que los cambies."
              : "Quien creó la sala puede arrancar otra partida. Quedate acá: el tablero nuevo aparece solo."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              size="xl"
              className="flex-1"
              onClick={() => setDismissedRound(game.round)}
            >
              Ver tablero
            </Button>
            {isHost ? (
              <Button
                type="button"
                variant="accent"
                size="xl"
                className="flex-1"
                disabled={pending}
                onClick={() => runAction(() => dealNewRound(game.gameId))}
              >
                Jugar otra
              </Button>
            ) : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}
