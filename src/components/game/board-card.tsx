import type {
  CardAssignment,
  LeaderBoardCard,
  PublicBoardCard,
} from "@/lib/game/types";

const revealedStyles: Record<CardAssignment, string> = {
  red: "border-red-300/50 bg-gradient-to-br from-red-500 to-rose-700 text-white shadow-[0_14px_32px_rgba(225,29,72,0.25)]",
  blue: "border-blue-300/50 bg-gradient-to-br from-blue-500 to-indigo-700 text-white shadow-[0_14px_32px_rgba(37,99,235,0.25)]",
  neutral:
    "border-stone-300/50 bg-gradient-to-br from-stone-200 to-stone-400 text-stone-950",
  bomb: "border-slate-500 bg-gradient-to-br from-slate-800 to-black text-white shadow-[0_14px_36px_rgba(0,0,0,0.5)]",
};

export function BoardCard({
  card,
  disabled,
  onSelect,
}: {
  card: PublicBoardCard;
  disabled: boolean;
  onSelect: (card: PublicBoardCard) => void;
}) {
  const assignment = card.revealedAssignment;
  const revealed = assignment !== undefined;
  return (
    <li>
      <button
        type="button"
        data-testid="board-card"
        data-position={card.position}
        data-revealed={revealed || undefined}
        data-assignment={assignment}
        disabled={disabled || revealed}
        onClick={() => onSelect(card)}
        className={`board-tile flex min-h-16 w-full items-center justify-center rounded-xl border px-1.5 py-2 text-center text-[clamp(0.68rem,1.25vw,1.25rem)] font-black tracking-wide uppercase transition duration-300 sm:min-h-20 sm:px-2 lg:min-h-24 ${
          revealed
            ? revealedStyles[assignment]
            : "border-white/50 bg-gradient-to-br from-[#fffdf5] to-[#eee7d6] text-slate-900 shadow-[0_8px_0_#c9bfa8,0_14px_28px_rgba(2,6,23,0.28)] hover:-translate-y-1 hover:rotate-[0.35deg] hover:border-white hover:shadow-[0_11px_0_#c9bfa8,0_20px_36px_rgba(2,6,23,0.4)] active:translate-y-1 active:shadow-[0_3px_0_#c9bfa8]"
        } disabled:cursor-default disabled:hover:translate-y-0`}
        aria-label={
          revealed
            ? `${card.word}, revealed as ${assignment}`
            : `Select ${card.word}`
        }
      >
        {card.word}
      </button>
    </li>
  );
}

const assignmentStyles = {
  red: "border-red-300/40 bg-gradient-to-br from-red-500 to-rose-700 text-white",
  blue: "border-blue-300/40 bg-gradient-to-br from-blue-500 to-indigo-700 text-white",
  neutral:
    "border-stone-300 bg-gradient-to-br from-stone-100 to-stone-300 text-stone-950",
  bomb: "border-slate-500 bg-gradient-to-br from-slate-800 to-black text-white",
};

const assignmentLabels = {
  red: "Red",
  blue: "Blue",
  neutral: "Neutral",
  bomb: "Bomb",
};

const assignmentSymbols = {
  red: "R",
  blue: "B",
  neutral: "N",
  bomb: "!",
};

export function LeaderBoardCardView({ card }: { card: LeaderBoardCard }) {
  return (
    <li
      data-testid="leader-card"
      data-position={card.position}
      data-assignment={card.assignment}
      data-word={card.word}
      aria-label={`${card.word}, ${assignmentLabels[card.assignment]}`}
      className={`relative flex min-h-16 items-center justify-center rounded-xl border px-1 py-2 text-center text-[clamp(0.62rem,3vw,0.9rem)] font-black tracking-wide uppercase shadow-lg ${assignmentStyles[card.assignment]}`}
    >
      <span
        aria-hidden="true"
        className="absolute top-1 left-1 rounded bg-black/20 px-1 text-[0.55rem] leading-4"
      >
        {assignmentSymbols[card.assignment]}
      </span>
      {card.word}
    </li>
  );
}
