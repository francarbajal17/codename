import { GameCreator } from "@/components/game/game-creator";
import { ScanLine, Sparkles, TimerReset, Users } from "lucide-react";

export default function Home() {
  return (
    <main className="home-surface relative flex min-h-screen items-center overflow-hidden px-5 py-12 sm:px-8">
      <div className="orb orb-one" />
      <div className="orb orb-two" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <section className="animate-rise">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-4 py-2 text-xs font-bold tracking-[0.18em] text-violet-200 uppercase backdrop-blur-xl">
            <Sparkles className="size-4" /> The social word game
          </div>
          <h1 className="max-w-3xl text-5xl leading-[0.92] font-black tracking-[-0.055em] text-white sm:text-7xl lg:text-[5.4rem]">
            Read the room.
            <span className="gradient-text block">Own the board.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-300">
            A fast, cinematic team game for the same room. Pick a theme, split
            into teams and race across twenty-five hidden identities.
          </p>
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
            <Feature icon={<Users />} label="2 teams" />
            <Feature icon={<TimerReset />} label="2 min turns" />
            <Feature icon={<ScanLine />} label="Private key" />
          </div>
        </section>
        <section className="glass-panel animate-rise-delayed rounded-[2rem] p-6 sm:p-8">
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-violet-300 uppercase">
                New room
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-white">
                Choose your game
              </h2>
            </div>
            <span className="brand-mark brand-mark-lg">C</span>
          </div>
          <GameCreator />
          <p className="mt-5 text-center text-xs text-slate-400">
            No account required · Available for 24 hours
          </p>
        </section>
      </div>
    </main>
  );
}

function Feature({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-2 py-4 text-center text-xs font-bold text-slate-300 backdrop-blur-lg sm:flex-row sm:justify-center sm:text-sm">
      <span className="text-violet-300 [&_svg]:size-4">{icon}</span>
      {label}
    </div>
  );
}
