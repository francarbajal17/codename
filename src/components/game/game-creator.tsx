"use client";

import { useActionState } from "react";
import { Globe2, Languages, Trophy, Zap } from "lucide-react";

import { createGame, type CreateGameState } from "@/app/actions/games";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { WordListLanguage } from "@/lib/game/types";

const initialState: CreateGameState = {};

const THEMES: Array<{
  value: WordListLanguage;
  label: string;
  detail: string;
  icon: React.ReactNode;
}> = [
  {
    value: "football",
    label: "Fútbol general",
    detail: "Jugadores, cuadros y jugadas de todas las épocas",
    icon: <Zap />,
  },
  {
    value: "world-cup-2026",
    label: "Mundial 2026",
    detail: "Selecciones, sedes y figuras",
    icon: <Trophy />,
  },
  {
    value: "es",
    label: "Palabras en español",
    detail: "El clásico, sin fútbol",
    icon: <Languages />,
  },
  {
    value: "en",
    label: "Palabras en inglés",
    detail: "El clásico, para practicar",
    icon: <Globe2 />,
  },
];

export function GameCreator() {
  const [state, action, pending] = useActionState(createGame, initialState);

  return (
    <form action={action} className="space-y-5">
      <fieldset>
        <legend className="mb-3 font-semibold text-slate-300">
          ¿Con qué palabras juegan?
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {THEMES.map(({ value, label, detail, icon }, index) => (
            <label
              key={value}
              className="group flex min-h-28 cursor-pointer flex-col justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3.5 text-slate-300 transition hover:border-violet-300/40 hover:bg-violet-400/10 has-checked:border-violet-300/60 has-checked:bg-violet-400/15 has-checked:text-white has-checked:shadow-[0_0_30px_rgba(139,92,246,0.16)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-violet-300"
            >
              <input
                className="sr-only"
                type="radio"
                name="language"
                value={value}
                defaultChecked={index === 0}
              />
              <span className="text-violet-300 [&_svg]:size-5">{icon}</span>
              <span className="font-bold">{label}</span>
              <span className="text-xs leading-4 text-slate-400">{detail}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.error ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        variant="accent"
        size="xl"
        disabled={pending}
        className="h-14 w-full text-lg"
      >
        {pending ? "Creando la sala..." : "Crear sala"}
      </Button>
      <p className="text-center text-sm text-slate-400">
        Gratis y sin registrarse. La sala dura 24 horas.
      </p>
    </form>
  );
}
