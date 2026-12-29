"use client";

import Link from "next/link";
import { useState } from "react";
import { Cursor } from "@/components/cursor";
import { Button, buttonVariants } from "@/components/ui/button";
import { QUIZ, type AnswerReply, type QuizTeam, type QuizView } from "@/lib/quiz-view";
import { TEAM_COLORS } from "@/lib/retreat";
import { cn } from "@/lib/utils";
import { Offline, OptionTile, QuestionHead, SCREEN, Timer, scoreText } from "../parts";
import { useQuiz, useSaved } from "../use-quiz";

export function PlayScreen({ initial }: { initial: QuizView }) {
  const { view, now, offline } = useQuiz(initial, false);
  const [teamId, setTeamId] = useSaved("quiz-team");
  const team = view.teams.find((item) => item.id === teamId);

  if (!team) return <PickTeam teams={view.teams} onPick={setTeamId} />;
  return (
    <div className={SCREEN}>
      {offline && <Offline />}
      <div className="mb-3 flex items-center gap-2 text-lg font-medium sm:mb-5">
        <Cursor color={TEAM_COLORS[team.color].hex} rotate={20} className="size-6" />
        <span className="min-w-0 truncate">{team.name}</span>
        <span className="ml-auto text-xl font-semibold tabular-nums">
          {scoreText(team.score)}
          <span className="sr-only"> points</span>
        </span>
      </div>
      {view.phase === "waiting" && (
        <>
          <h1 className="text-5xl leading-none font-semibold tracking-[-0.04em] sm:text-7xl">You are in</h1>
          <p className="mt-4 text-xl text-muted-foreground">
            The first question shows here when the host starts. Keep this page open.
          </p>
          <Button variant="outline" size="lg" className="mt-8 self-start" onClick={() => setTeamId(null)}>
            Change team
          </Button>
        </>
      )}
      {view.question && (
        <PlayQuestion key={`${view.run}/${view.question.index}`} view={view} now={now} team={team} />
      )}
      {view.phase === "done" && <Finish team={team} />}
    </div>
  );
}

function PickTeam({ teams, onPick }: { teams: QuizTeam[]; onPick: (id: string) => void }) {
  // Scores change the order of the list, so it is sorted by name here.
  const list = [...teams].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className={SCREEN}>
      <h1 className="text-5xl leading-none font-semibold tracking-[-0.04em] sm:text-7xl">Pick your team</h1>
      <p className="mt-4 text-xl text-muted-foreground">The first answer from a team is the one that counts.</p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {list.map((team) => (
          <li key={team.id}>
            <button
              type="button"
              onClick={() => onPick(team.id)}
              className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-3 border-ink px-5 text-left text-2xl font-semibold text-ink transition-transform duration-150 ease-out-strong focus-visible:outline-3 focus-visible:outline-offset-4 active:scale-[0.97] sm:min-h-24"
              style={{ backgroundColor: TEAM_COLORS[team.color].hex }}
            >
              <span className="min-w-0 wrap-anywhere">{team.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <Link href={`${QUIZ}/host`} className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "mt-auto -ml-6 self-start")}>
        Host the quiz
      </Link>
    </div>
  );
}

function PlayQuestion({ view, now, team }: { view: QuizView; now: number; team: QuizTeam }) {
  const { question, result, run } = view;
  const [saved, save] = useSaved("quiz-answer");
  const [sending, setSending] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  if (!question) return null;

  const key = `${run}/${question.index}/${team.id}/`;
  const picked = saved?.startsWith(key) ? Number(saved.slice(key.length)) : sending;
  const reading = now < question.opensAt;
  const over = now >= question.closesAt;
  const mine = result?.answers[team.id];

  async function send(choice: number) {
    if (!question) return;
    setSending(choice);
    setMessage(null);
    try {
      const response = await fetch(`${QUIZ}/state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ run, index: question.index, team: team.id, choice }),
      });
      if (!response.ok) throw new Error();
      const reply: AnswerReply = await response.json();
      if (reply.ok) save(key + choice);
      else {
        setMessage(reply.message);
        setClosed(!reply.retry);
      }
    } catch {
      setMessage("That did not send. Tap your answer again.");
    }
    setSending(null);
  }

  const status = result
    ? null
    : (message ?? (picked !== null ? (sending !== null ? "Sending" : "Answer sent. Wait for the timer.") : null));

  return (
    <>
      <QuestionHead view={view} />
      <div className="mt-3 flex min-h-14 flex-col justify-center sm:min-h-20">
        {result ? (
          <Outcome answer={mine} right={result.answer} />
        ) : reading ? (
          <p className="text-3xl font-medium text-lime">Get ready</p>
        ) : (
          <Timer question={question} now={now} />
        )}
      </div>
      {!reading && (
        <ul className="mt-3 grid gap-2 sm:mt-4 sm:gap-4 md:grid-cols-2">
          {question.options.map((option, index) => (
            <li key={option}>
              {result ? (
                <OptionTile index={index} text={option} state={index === result.answer ? "right" : "dim"} />
              ) : (
                <button
                  type="button"
                  aria-pressed={picked === index}
                  disabled={picked !== null || over || closed}
                  onClick={() => send(index)}
                  className="h-full w-full rounded-2xl transition-transform duration-150 ease-out-strong focus-visible:outline-3 focus-visible:outline-offset-4 enabled:active:scale-[0.97]"
                >
                  <OptionTile index={index} text={option} state={picked === null || picked === index ? "open" : "dim"} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="mt-4 min-h-8 text-lg sm:text-xl">
        {result ? result.note : status}
      </p>
      {result && (
        <p className="mt-2 text-xl text-muted-foreground">
          Place {team.rank} of {view.teams.length}
        </p>
      )}
    </>
  );
}

function Outcome({ answer, right }: { answer?: { choice: number; points: number }; right: number }) {
  if (!answer) return <p className="text-3xl font-semibold">No answer this time</p>;
  if (answer.choice !== right) return <p className="text-3xl font-semibold">Not this one</p>;
  return (
    <p className="text-3xl font-semibold text-lime tabular-nums">Right, {scoreText(answer.points)} points</p>
  );
}

function Finish({ team }: { team: QuizTeam }) {
  return (
    <>
      <h1 className="text-5xl leading-none font-semibold tracking-[-0.04em] sm:text-7xl">
        {team.rank === 1 && team.score > 0 ? "You won the quiz" : `You came in place ${team.rank}`}
      </h1>
      <p className="mt-4 text-xl text-muted-foreground">Your team finished with {scoreText(team.score)} points.</p>
      <Link href="/leaderboard" className={cn(buttonVariants({ size: "lg" }), "mt-8 self-start")}>
        See the leaderboard
      </Link>
    </>
  );
}
