"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { passGameTurn, revealGameCard } from "@/app/actions/gameplay";
import type { GameplayActionResult } from "@/app/actions/gameplay";
import { BoardCard } from "@/components/game/board-card";
import { Button } from "@/components/ui/button";
import type { PublicBoardCard, PublicGameView, Team } from "@/lib/game/types";

const TURN_SECONDS = 120;

export function PublicGameSession({ game }: { game: PublicGameView }) {
  const router = useRouter();
  const [selectedCard, setSelectedCard] = useState<PublicBoardCard | null>(
    null,
  );
  const [timer, setTimer] = useState({
    team: game.currentTeam,
    secondsLeft: TURN_SECONDS,
    isRunning: false,
    hasStarted: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [dismissedWinner, setDismissedWinner] = useState<Team | null>(null);
  const [turnNotice, setTurnNotice] = useState<Team | null>(null);
  const [pending, startTransition] = useTransition();
  const autoPassTeam = useRef<Team | null>(null);

  if (timer.team !== game.currentTeam) {
    setTimer({
      team: game.currentTeam,
      secondsLeft: TURN_SECONDS,
      isRunning: false,
      hasStarted: false,
    });
  }

  useEffect(() => {
    autoPassTeam.current = null;
  }, [game.currentTeam]);

  useEffect(() => {
    if (!timer.isRunning || game.winner) return;
    const interval = window.setInterval(() => {
      setTimer((current) => ({
        ...current,
        secondsLeft: Math.max(0, current.secondsLeft - 1),
      }));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timer.isRunning, game.winner]);

  useEffect(() => {
    if (!turnNotice) return;
    const timeout = window.setTimeout(() => setTurnNotice(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [turnNotice]);

  const runAction = useCallback(
    (action: () => Promise<GameplayActionResult>) => {
      setError(null);
      startTransition(async () => {
        const result = await action();
        if (result.status === "updated") {
          if (
            !result.winner &&
            result.currentTeam &&
            result.currentTeam !== game.currentTeam
          ) {
            setTurnNotice(result.currentTeam);
          }
          router.refresh();
          return;
        }
        setError("The game could not be updated. Please try again.");
      });
    },
    [game.currentTeam, router],
  );

  useEffect(() => {
    if (
      timer.secondsLeft !== 0 ||
      game.winner ||
      pending ||
      autoPassTeam.current === game.currentTeam
    ) {
      return;
    }
    autoPassTeam.current = game.currentTeam;
    runAction(() => passGameTurn(game.gameId));
  }, [
    game.currentTeam,
    game.gameId,
    game.winner,
    pending,
    runAction,
    timer.secondsLeft,
  ]);

  function confirmSelection() {
    if (!selectedCard) return;
    const position = selectedCard.position;
    setSelectedCard(null);
    runAction(() => revealGameCard(game.gameId, position));
  }

  const minutes = Math.floor(timer.secondsLeft / 60);
  const seconds = String(timer.secondsLeft % 60).padStart(2, "0");
  const teamName = game.currentTeam === "red" ? "Red" : "Blue";

  return (
    <>
      <section
        aria-label="Turn controls"
        className={`glass-panel mb-6 rounded-[1.75rem] p-3 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-4 ${
          game.currentTeam === "red"
            ? "shadow-[0_20px_70px_rgba(225,29,72,0.14)]"
            : "shadow-[0_20px_70px_rgba(37,99,235,0.14)]"
        }`}
      >
        <div className="flex items-center justify-between gap-4 sm:justify-start">
          <div>
            <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
              Current turn
            </p>
            <p
              className={`text-xl font-black ${game.currentTeam === "red" ? "text-red-300" : "text-blue-300"}`}
            >
              {teamName} team
            </p>
          </div>
          <p
            data-testid="turn-timer"
            aria-label={`${minutes} minutes ${timer.secondsLeft % 60} seconds remaining`}
            className="min-w-28 rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-2 text-center font-mono text-4xl font-black text-white tabular-nums shadow-inner"
          >
            {minutes}:{seconds}
          </p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:mt-0">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={Boolean(game.winner)}
            onClick={() =>
              setTimer((current) => ({
                ...current,
                isRunning: !current.isRunning,
                hasStarted: true,
              }))
            }
          >
            {timer.isRunning
              ? "Pause"
              : timer.hasStarted
                ? "Resume"
                : "Start timer"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={Boolean(game.winner)}
            onClick={() => {
              setTimer((current) => ({
                ...current,
                secondsLeft: TURN_SECONDS,
                isRunning: false,
                hasStarted: false,
              }));
            }}
          >
            Reset timer
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={pending || Boolean(game.winner)}
            onClick={() => runAction(() => passGameTurn(game.gameId))}
          >
            Pass turn
          </Button>
        </div>
      </section>

      {error ? (
        <p role="alert" className="mb-4 text-center font-semibold text-red-700">
          {error}
        </p>
      ) : null}

      {turnNotice ? (
        <div
          role="status"
          data-testid="turn-notice"
          className={`animate-notice fixed top-6 left-1/2 z-40 -translate-x-1/2 rounded-2xl border bg-slate-950/90 px-8 py-5 text-center text-2xl font-black text-white shadow-2xl backdrop-blur-xl ${
            turnNotice === "red" ? "border-red-400/60" : "border-blue-400/60"
          }`}
        >
          Turno equipo {turnNotice === "red" ? "rojo" : "azul"}
        </div>
      ) : null}

      <ol aria-label="Word board" className="grid grid-cols-5 gap-2 sm:gap-3">
        {game.cards.map((card) => (
          <BoardCard
            key={card.position}
            card={card}
            disabled={pending || Boolean(game.winner)}
            onSelect={setSelectedCard}
          />
        ))}
      </ol>

      {selectedCard ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedCard(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-card-title"
            aria-describedby="confirm-card-description"
            className="animate-modal glass-panel w-full max-w-md rounded-[2rem] p-7 text-white shadow-2xl"
          >
            <h2 id="confirm-card-title" className="text-2xl font-black">
              Select {selectedCard.word}?
            </h2>
            <p id="confirm-card-description" className="mt-2 text-slate-300">
              Are you sure you want to reveal this card? This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedCard(null)}
              >
                Cancel
              </Button>
              <Button type="button" onClick={confirmSelection}>
                Reveal card
              </Button>
            </div>
          </section>
        </div>
      ) : null}

      {game.winner && dismissedWinner !== game.winner ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="winner-title"
            className={`w-full max-w-md rounded-2xl border-4 bg-white p-8 text-center shadow-2xl ${
              game.winner === "red" ? "border-red-600" : "border-blue-600"
            }`}
          >
            <p className="text-sm font-bold tracking-widest text-slate-500 uppercase">
              Game over
            </p>
            <h2 id="winner-title" className="mt-2 text-4xl font-black">
              {game.winner === "red" ? "Red" : "Blue"} team wins!
            </h2>
            <Button
              type="button"
              size="lg"
              className="mt-6"
              onClick={() => setDismissedWinner(game.winner)}
            >
              View board
            </Button>
          </section>
        </div>
      ) : null}
    </>
  );
}
