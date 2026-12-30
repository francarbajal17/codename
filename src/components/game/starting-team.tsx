import type { Team } from "@/lib/game/types";

export function StartingTeam({ team }: { team: Team }) {
  const name = team === "red" ? "Red" : "Blue";
  return (
    <p className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-center text-xs font-bold tracking-wider text-slate-300 uppercase backdrop-blur-lg sm:text-sm">
      <span
        aria-hidden="true"
        className={`mr-2 inline-block size-2.5 rounded-full shadow-[0_0_12px_currentColor] ${team === "red" ? "bg-red-500 text-red-500" : "bg-blue-500 text-blue-500"}`}
      />
      {name} team starts
    </p>
  );
}
