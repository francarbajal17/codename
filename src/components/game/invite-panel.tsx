"use client";

import Image from "next/image";
import { Check, CircleDashed } from "lucide-react";

import { getLeaderLink } from "@/app/actions/rooms";
import { CopyLinkButton } from "@/components/game/copy-link-button";
import { Button, buttonVariants } from "@/components/ui/button";
import type { PublicGameView } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function InvitePanel({
  game,
  roomUrl,
  isHost,
  pending,
  onFreeSeats,
}: {
  game: PublicGameView;
  roomUrl: string;
  isHost: boolean;
  pending: boolean;
  onFreeSeats: () => void;
}) {
  const { red, blue } = game.leadersReady;
  return (
    <section
      aria-label="Invitar"
      className={`glass-panel mt-8 grid gap-8 rounded-[1.75rem] p-5 sm:p-7 ${isHost ? "lg:grid-cols-[1fr_1.6fr]" : ""}`}
    >
      <div>
        <h2 className="text-2xl font-black tracking-tight text-white">
          Invitá a los demás
        </h2>
        <p className="mt-2 mb-4 leading-6 text-slate-300">
          Pasá este link por Discord o WhatsApp. Todos ven el mismo tablero.
        </p>
        <CopyLinkButton
          label="Copiar link de la sala"
          getLink={async () => roomUrl}
        />
        <ul className="mt-5 space-y-1.5">
          <SeatStatus team="rojo" ready={red} />
          <SeatStatus team="azul" ready={blue} />
        </ul>
        {!isHost && !(red && blue) ? (
          <p className="mt-3 text-sm text-slate-400">
            ¿Vas a ser líder? Pedile el link a quien creó la sala.
          </p>
        ) : null}
      </div>

      {isHost ? (
        <div className="border-t border-white/10 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <h2 className="text-2xl font-black tracking-tight text-white">
            Elegí a los dos líderes
          </h2>
          <p className="mt-2 mb-4 leading-6 text-slate-300">
            Mandales este link por privado. Entran solo dos, uno por equipo, y
            ven la clave. Este recuadro lo ves solo vos.
          </p>
          <div className="grid items-start gap-5 sm:grid-cols-[1fr_auto]">
            <div className="space-y-2.5">
              <CopyLinkButton
                label="Copiar link de líderes"
                variant="accent"
                getLink={() => getLeaderLink(game.gameId)}
              />
              <a
                href={`/games/${game.gameId}/leader-open`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="open-leader-key"
                className={cn(
                  buttonVariants({ variant: "outline", size: "xl" }),
                  "w-full",
                )}
              >
                Ser líder en esta compu
              </a>
              {red || blue ? (
                <Button
                  type="button"
                  variant="outline"
                  size="xl"
                  className="w-full"
                  disabled={pending}
                  onClick={onFreeSeats}
                >
                  Cambiar líderes
                </Button>
              ) : null}
            </div>
            <figure className="mx-auto w-40 text-center text-sm text-slate-300">
              <Image
                data-testid="leader-qr"
                src={`/games/${game.gameId}/leader-qr`}
                width={160}
                height={160}
                unoptimized
                loading="eager"
                alt="Código QR del link de líderes"
                className="qr-shell mb-3 rounded-2xl bg-white p-1.5"
              />
              <figcaption>O que lo escaneen con el celular</figcaption>
            </figure>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function SeatStatus({ team, ready }: { team: string; ready: boolean }) {
  return (
    <li className="flex items-center gap-2 font-semibold">
      {ready ? (
        <Check className="size-5" aria-hidden="true" />
      ) : (
        <CircleDashed className="size-5 text-slate-400" aria-hidden="true" />
      )}
      {ready ? `Líder ${team} listo` : `Falta el líder ${team}`}
    </li>
  );
}
