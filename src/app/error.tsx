"use client";

import { Button } from "@/components/ui/button";

export default function AppError({ reset }: { reset: () => void }) {
  return (
    <main className="home-surface min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center px-5">
        <h1 className="text-4xl font-black tracking-tight text-white">
          No pudimos cargar la partida
        </h1>
        <p className="mt-4 mb-8 text-lg leading-7 text-slate-300">
          Falló la conexión con el servidor. La sala sigue guardada.
        </p>
        <Button size="xl" variant="accent" onClick={reset}>
          Probar de nuevo
        </Button>
      </div>
    </main>
  );
}
