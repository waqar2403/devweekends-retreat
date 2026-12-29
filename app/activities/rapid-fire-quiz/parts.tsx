import { CheckIcon, CircleIcon, DiamondIcon, SquareIcon, TriangleIcon } from "lucide-react";
import { Cursor } from "@/components/cursor";
import { ANSWER_MS, type QuizTeam, type QuizView } from "@/lib/quiz-view";
import { TEAM_COLORS } from "@/lib/retreat";
import { cn } from "@/lib/utils";

/** A shape and a colour for each answer, so people can call one out across the room. */
const LOOKS = [
  { Shape: TriangleIcon, color: "bg-[#fe704c]" },
  { Shape: DiamondIcon, color: "bg-[#5adccc]" },
  { Shape: CircleIcon, color: "bg-[#ffcd35]" },
  { Shape: SquareIcon, color: "bg-[#ffb4e9]" },
];

export function OptionTile({
  index,
  text,
  state,
  teams = [],
}: {
  index: number;
  text: string;
  /** "dim" is an answer that is wrong, or that this team did not pick. */
  state: "open" | "right" | "dim";
  teams?: QuizTeam[];
}) {
  const { Shape, color } = LOOKS[index % LOOKS.length];
  return (
    <span
      className={cn(
        "flex h-full min-h-16 w-full items-center gap-3 rounded-2xl border-3 border-ink px-4 py-3 text-left text-lg leading-tight font-semibold text-ink sm:min-h-24 sm:gap-5 sm:px-6 sm:py-4 sm:text-2xl xl:text-3xl",
        color,
        state === "dim" && "border-transparent bg-secondary text-muted-foreground",
      )}
    >
      <Shape aria-hidden="true" fill="currentColor" className="size-6 shrink-0 sm:size-9" />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <span className="min-w-0 wrap-break-word">{text}</span>
        {teams.length > 0 && (
          // On ink, so a team still shows on an answer of its own colour.
          <span className="flex shrink-0 flex-wrap rounded-full bg-ink px-2 py-1">
            {teams.map((team) => (
              <span key={team.id}>
                <Cursor color={TEAM_COLORS[team.color].hex} rotate={20} className="size-6 sm:size-7" />
                <span className="sr-only">{team.name}</span>
              </span>
            ))}
          </span>
        )}
      </span>
      {state === "right" && (
        <>
          <CheckIcon aria-hidden="true" strokeWidth={3.5} className="size-7 shrink-0 sm:size-10" />
          <span className="sr-only">Right answer</span>
        </>
      )}
    </span>
  );
}

/** Seconds left, and a bar that empties. Before the options open it shows a full bar. */
export function Timer({ question, now }: { question: NonNullable<QuizView["question"]>; now: number }) {
  const left = Math.min(Math.max(question.closesAt - now, 0), ANSWER_MS);
  const low = left <= 5_000;
  return (
    <div role="timer" className="flex items-center gap-4 sm:gap-6">
      <span
        className={cn(
          "w-[2ch] text-5xl leading-none font-semibold tracking-[-0.04em] tabular-nums sm:text-7xl",
          low ? "text-[#ff8b6d]" : "text-lime",
        )}
      >
        {Math.ceil(left / 1000)}
        <span className="sr-only"> seconds left</span>
      </span>
      <span aria-hidden="true" className="h-4 flex-1 overflow-hidden rounded-full bg-secondary sm:h-5">
        <span
          className={cn("block h-full origin-left rounded-full", low ? "bg-[#ff8b6d]" : "bg-lime")}
          style={{ transform: `scaleX(${left / ANSWER_MS})` }}
        />
      </span>
    </div>
  );
}

export const scoreText = (score: number) => score.toLocaleString("en-US");

export function QuestionHead({ view }: { view: QuizView }) {
  if (!view.question) return null;
  return (
    <>
      <p className="flex flex-wrap justify-between gap-x-6 text-base text-muted-foreground sm:text-xl">
        <span>{view.question.category}</span>
        <span className="tabular-nums">
          Question {view.question.index + 1} of {view.total}
        </span>
      </p>
      <h1 className="mt-2 max-w-[48ch] text-2xl leading-[1.1] font-semibold tracking-[-0.03em] sm:mt-3 sm:text-4xl xl:text-[2.5rem] xl:tall:text-5xl">
        {view.question.text}
      </h1>
    </>
  );
}

export function Offline() {
  return (
    <p role="alert" className="mb-4 rounded-lg bg-secondary p-3 text-lg">
      The connection dropped. Trying again.
    </p>
  );
}

/** One screen tall, so buttons stay in the same place from question to question. */
export const SCREEN =
  "mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-6xl flex-col px-4 pt-4 pb-6 sm:px-6 sm:pt-6 sm:pb-8";
