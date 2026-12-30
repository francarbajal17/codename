"use client";

import { useActionState } from "react";
import { Globe2, Languages, Trophy, Zap } from "lucide-react";

import { createGame, type CreateGameState } from "@/app/actions/games";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const initialState: CreateGameState = {};

export function GameCreator() {
  const [state, action, pending] = useActionState(createGame, initialState);

  return (
    <form action={action} className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-slate-300">
          Game theme
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <ThemeOption
            value="en"
            label="English"
            icon={<Globe2 />}
            defaultChecked
          />
          <ThemeOption value="es" label="Spanish" icon={<Languages />} />
          <ThemeOption value="football" label="Fútbol general" icon={<Zap />} />
          <ThemeOption
            value="world-cup-2026"
            label="Mundial 2026"
            icon={<Trophy />}
          />
        </div>
      </fieldset>

      {state.error ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="premium-button h-14 w-full rounded-2xl text-base font-black tracking-wide"
      >
        {pending ? "Creating game..." : "Start game"}
      </Button>
    </form>
  );
}

function ThemeOption({
  value,
  label,
  icon,
  defaultChecked = false,
}: {
  value: string;
  label: string;
  icon: React.ReactNode;
  defaultChecked?: boolean;
}) {
  return (
    <label className="theme-option group flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.045] px-3 py-4 text-center font-bold text-slate-300 transition duration-300 hover:-translate-y-1 hover:border-violet-300/40 hover:bg-violet-400/10 has-checked:border-violet-300/60 has-checked:bg-violet-400/15 has-checked:text-white has-checked:shadow-[0_0_30px_rgba(139,92,246,0.16)]">
      <input
        className="sr-only"
        type="radio"
        name="language"
        value={value}
        defaultChecked={defaultChecked}
      />
      <span className="text-violet-300 transition-transform duration-300 group-hover:scale-110 [&_svg]:size-5">
        {icon}
      </span>
      {label}
    </label>
  );
}
