import type {
  CardAssignment,
  LeaderBoardCard,
  PublicBoardCard,
} from "@/lib/game/types";

const revealedStyles: Record<CardAssignment, string> = {
  red: "border-red-800 bg-red-600 text-white",
  blue: "border-blue-800 bg-blue-600 text-white",
  neutral: "border-stone-400 bg-stone-300 text-stone-950",
  bomb: "border-slate-950 bg-slate-950 text-white",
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
        className={`flex min-h-16 w-full items-center justify-center rounded-lg border px-1.5 py-2 text-center text-[clamp(0.68rem,1.25vw,1.25rem)] font-extrabold tracking-wide uppercase shadow-sm transition sm:min-h-20 sm:px-2 lg:min-h-24 ${
          revealed
            ? revealedStyles[assignment]
            : "border-amber-200 bg-amber-50 text-slate-900 hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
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
  red: "border-red-800 bg-red-600 text-white",
  blue: "border-blue-800 bg-blue-600 text-white",
  neutral: "border-stone-400 bg-stone-200 text-stone-950",
  bomb: "border-slate-950 bg-slate-950 text-white",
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
      className={`relative flex min-h-16 items-center justify-center rounded-lg border-2 px-1 py-2 text-center text-[clamp(0.62rem,3vw,0.9rem)] font-extrabold tracking-wide uppercase shadow-sm ${assignmentStyles[card.assignment]}`}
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
