"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Cursor } from "@/components/cursor";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import type { QuizTeam, QuizView } from "@/lib/quiz-view";
import { TEAM_COLORS } from "@/lib/retreat";
import { cn } from "@/lib/utils";
import { Offline, OptionTile, QuestionHead, SCREEN, Timer, scoreText } from "../parts";
import { useQuiz } from "../use-quiz";
import { continueQuiz, restartQuiz } from "./actions";

export function HostScreen({ initial }: { initial: QuizView }) {
  const { view, now, offline, refresh } = useQuiz(initial, true);
  const [problem, setProblem] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [working, startWork] = useTransition();
  const { phase, question } = view;

  function run(action: () => Promise<string | null>) {
    startWork(async () => {
      try {
        setProblem(await action());
        await refresh();
      } catch {
        setProblem("That did not work. Check your connection and try again.");
      }
    });
  }
  const next = () => run(() => continueQuiz({ run: view.run, index: question?.index ?? -1, phase }));

  return (
    <div className={SCREEN}>
      {offline && <Offline />}
      {phase === "waiting" && <Lobby total={view.total} />}
      {question && <HostQuestion view={view} now={now} />}
      {phase === "done" && <Podium teams={view.teams} />}

      {/* Stays in reach when a long question is taller than the screen. */}
      <div className="sticky bottom-0 z-10 mt-auto flex items-center justify-between gap-4 bg-background pt-4 pb-4">
        {phase === "waiting" ? (
          <span />
        ) : (
          <Button variant="ghost" size="lg" className="-ml-6" disabled={working} onClick={() => setAsking(true)}>
            Start over
          </Button>
        )}
        <p role="alert" className="min-w-0 flex-1 text-right text-lg">
          {problem}
        </p>
        {phase === "done" ? (
          <Link href="/admin" className={cn(buttonVariants({ size: "lg" }), "sm:h-16 sm:px-8 sm:text-xl")}>
            Give the points
          </Link>
        ) : (
          <Button
            size="lg"
            className="sm:h-16 sm:px-8 sm:text-xl"
            disabled={working || phase === "question" || view.total === 0}
            onClick={next}
          >
            Continue
          </Button>
        )}
      </div>

      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent className="paper">
          <AlertDialogHeader>
            <AlertDialogTitle>Start the quiz over?</AlertDialogTitle>
            <AlertDialogDescription>
              Every quiz score goes back to 0, and the questions are private again. The main leaderboard does not change.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setAsking(false);
                run(restartQuiz);
              }}
            >
              Start over
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Lobby({ total }: { total: number }) {
  return (
    <div className="grid flex-1 items-center gap-8 md:grid-cols-[1fr_auto] md:gap-16">
      <div>
        <h1 className="text-5xl leading-none font-semibold tracking-[-0.04em] sm:text-7xl">Join the quiz</h1>
        <p className="mt-6 text-xl text-muted-foreground sm:text-2xl">Scan the code, or open this on your phone:</p>
        <p className="mt-2 text-2xl font-semibold wrap-anywhere text-lime sm:text-4xl">
          devweekends-retreat.vercel.app/quiz
        </p>
        <p className="mt-8 max-w-[44ch] text-lg text-muted-foreground sm:text-xl">
          {total > 0
            ? `Pick your team and wait. The ${total} questions stay private until the host presses Continue.`
            : "There are no questions yet. Add them to QUIZ_QUESTIONS, then redeploy."}
        </p>
      </div>
      <Image
        src="/quiz-qr.svg"
        alt="QR code that opens the quiz"
        width={360}
        height={360}
        unoptimized
        priority
        className="w-56 rounded-2xl border-3 border-ink sm:w-72 lg:w-90"
      />
    </div>
  );
}

function HostQuestion({ view, now }: { view: QuizView; now: number }) {
  const { question, result, teams } = view;
  if (!question) return null;
  const reading = now < question.opensAt;
  const answered = question.answered?.length ?? 0;
  return (
    <>
      <QuestionHead view={view} />
      <div className="mt-3 flex min-h-16 flex-col justify-center sm:min-h-20">
        {result ? (
          <p className="text-xl sm:text-2xl">{result.note}</p>
        ) : reading ? (
          <p className="text-2xl font-medium text-lime sm:text-4xl">Get ready</p>
        ) : (
          <Timer question={question} now={now} />
        )}
      </div>
      {!reading && (
        <ol className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-2">
          {question.options.map((option, index) => (
            <li key={option}>
              <OptionTile
                index={index}
                text={option}
                state={!result ? "open" : index === result.answer ? "right" : "dim"}
                teams={result && teams.filter((team) => result.answers[team.id]?.choice === index)}
              />
            </li>
          ))}
        </ol>
      )}
      {result ? (
        <Scores teams={teams} gains={result.answers} />
      ) : (
        !reading && (
          <p className="mt-5 text-xl tabular-nums sm:text-2xl">
            {answered} of {teams.length} teams answered
          </p>
        )
      )}
    </>
  );
}

function Scores({ teams, gains }: { teams: QuizTeam[]; gains: Record<string, { points: number }> }) {
  return (
    <ol aria-label="Quiz scores" className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {teams.map((team) => {
        const gain = gains[team.id]?.points ?? 0;
        return (
          <li key={team.id} className="flex min-w-0 items-start gap-2">
            <Cursor color={TEAM_COLORS[team.color].hex} rotate={20} className="mt-0.5 size-6" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-lg font-medium">{team.name}</p>
              <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
                <span className="text-xl font-semibold">{scoreText(team.score)}</span>
                {gain > 0 && <span className="text-base text-lime">+{scoreText(gain)}</span>}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Podium({ teams }: { teams: QuizTeam[] }) {
  const winners = teams.filter((team) => team.rank === 1 && team.score > 0);
  const title =
    winners.length === 0
      ? "Nobody scored this time"
      : winners.length === 1
        ? `${winners[0].name} wins the quiz`
        : `${new Intl.ListFormat("en").format(winners.map((team) => team.name))} are level`;
  const [first, second, third, ...rest] = teams;
  const heights = ["h-56 sm:h-80", "h-48 sm:h-64", "h-40 sm:h-52"];
  // First place stands in the middle. Teams on equal points stand equally high.
  const steps = [second, first, third].filter(Boolean).map((team) => ({ team, height: heights[team.rank - 1] }));
  return (
    <>
      <h1 className="text-5xl leading-none font-semibold tracking-[-0.04em] sm:text-7xl">{title}</h1>
      <ol className="mt-8 flex items-end gap-3 sm:mt-10 sm:gap-6">
        {steps.map(({ team, height }) => (
          <li
            key={team.id}
            className={cn(
              "flex min-w-0 flex-1 flex-col gap-2 rounded-t-2xl border-3 border-ink p-3 text-ink sm:p-6",
              height,
            )}
            style={{ backgroundColor: TEAM_COLORS[team.color].hex }}
          >
            <span className="text-4xl leading-none font-semibold tabular-nums sm:text-6xl">
              <span className="sr-only">Place </span>
              {team.rank}
            </span>
            <span className="mt-auto truncate text-xl leading-tight font-semibold sm:text-3xl">{team.name}</span>
            <span className="text-lg font-medium tabular-nums sm:text-2xl">{scoreText(team.score)}</span>
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <ol className="mt-6 flex flex-wrap gap-x-10 gap-y-2 text-lg sm:text-2xl">
          {rest.map((team) => (
            <li key={team.id} className="tabular-nums">
              {team.rank}. {team.name}, {scoreText(team.score)}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
