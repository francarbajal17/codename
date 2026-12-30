import { Bomb, Check } from "lucide-react";

import type {
  CardAssignment,
  LeaderBoardCard,
  PublicBoardCard,
} from "@/lib/game/types";

const TEAM_STYLES: Record<CardAssignment, string> = {
  red: "team-red",
  blue: "team-blue",
  neutral: "team-neutral",
  bomb: "team-bomb",
};

const LABELS: Record<CardAssignment, string> = {
  red: "equipo rojo",
  blue: "equipo azul",
  neutral: "neutral",
  bomb: "bomba",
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
  return (
    <li className="min-w-0">
      <button
        type="button"
        data-testid="board-card"
        data-position={card.position}
        data-assignment={assignment}
        disabled={disabled || Boolean(assignment)}
        onClick={() => onSelect(card)}
        aria-label={
          assignment ? `${card.word}, ${LABELS[assignment]}` : card.word
        }
        className={`word relative flex h-18 w-full items-center justify-center rounded-xl border px-0.5 text-center text-[clamp(0.68rem,min(1.45vw,2.9vh),1.6rem)] transition duration-300 sm:h-22 sm:px-2 sm:uppercase lg:h-[clamp(5rem,12.5vh,8rem)] ${
          assignment
            ? `animate-flip shadow-lg ${TEAM_STYLES[assignment]}`
            : "tile enabled:cursor-pointer enabled:hover:-translate-y-1 enabled:hover:border-white enabled:active:translate-y-1"
        }`}
      >
        {assignment === "bomb" ? (
          <Bomb className="absolute top-1 right-1 size-4" aria-hidden="true" />
        ) : null}
        {card.word}
      </button>
    </li>
  );
}

const LETTERS: Record<CardAssignment, string> = {
  red: "R",
  blue: "A",
  neutral: "N",
  bomb: "",
};

export function LeaderBoardCardView({
  card,
  revealed,
}: {
  card: LeaderBoardCard;
  revealed: boolean;
}) {
  return (
    <li
      data-testid="leader-card"
      data-position={card.position}
      data-assignment={card.assignment}
      data-word={card.word}
      data-revealed={revealed}
      aria-label={`${card.word}, ${LABELS[card.assignment]}${revealed ? ", ya salió" : ""}`}
      className={`word relative flex min-h-18 min-w-0 items-center justify-center rounded-xl border px-0.5 pt-3 pb-1 text-center text-[clamp(0.68rem,2.9vw,1.05rem)] shadow-lg sm:min-h-22 sm:uppercase ${TEAM_STYLES[card.assignment]} ${revealed ? "opacity-40" : ""}`}
    >
      <span aria-hidden="true" className="absolute top-0.5 left-1 text-xs">
        {card.assignment === "bomb" ? (
          <Bomb className="size-3.5" />
        ) : (
          LETTERS[card.assignment]
        )}
      </span>
      {revealed ? (
        <Check className="absolute top-0.5 right-0.5 size-4" strokeWidth={4} />
      ) : null}
      {card.word}
    </li>
  );
}
