import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SignInForm } from "@/app/admin/sign-in-form";
import { buttonVariants } from "@/components/ui/button";
import { isAdmin } from "@/lib/auth";
import { readQuiz } from "@/lib/quiz";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Rapid-Fire Quiz" };

const QUIZ = "/activities/rapid-fire-quiz";

/** /activities/rapid-fire-quiz/3 is question 3, and /3/answer shows its answer. */
export default async function QuizPage({ params }: PageProps<"/activities/rapid-fire-quiz/[...step]">) {
  const [number, view, ...rest] = (await params).step;
  if (!/^[1-9]\d?$/.test(number) || (view && view !== "answer") || rest.length > 0) notFound();

  if (!(await isAdmin())) {
    return (
      <div className="mx-auto w-full max-w-md px-4 pt-8 pb-16 sm:pt-16">
        <h1 className="text-4xl leading-none font-semibold tracking-[-0.03em]">Rapid-Fire Quiz</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          The host signs in to show the questions, so nobody sees them early.
        </p>
        <SignInForm next={`${QUIZ}/1`} />
      </div>
    );
  }

  const quiz = readQuiz();
  if (quiz.length === 0) {
    return (
      <div className="mx-auto w-full max-w-md px-4 pt-8 pb-16 sm:pt-16">
        <h1 className="text-4xl leading-none font-semibold tracking-[-0.03em]">No questions yet</h1>
        <p className="mt-3 text-lg text-muted-foreground">Add them to QUIZ_QUESTIONS, then redeploy.</p>
      </div>
    );
  }

  const position = Number(number);
  const item = quiz[position - 1];
  if (!item) notFound();

  const showAnswer = view === "answer";
  const back = showAnswer ? `${QUIZ}/${position}` : position > 1 ? `${QUIZ}/${position - 1}/answer` : QUIZ;
  const next = !showAnswer
    ? { href: `${QUIZ}/${position}/answer`, label: "Show the answer" }
    : position < quiz.length
      ? { href: `${QUIZ}/${position + 1}`, label: "Next question" }
      : { href: "/leaderboard", label: "See the leaderboard" };

  return (
    // At least one screen tall, so the buttons stay in the same place from question to question.
    <div className="mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-6xl flex-col px-4 pt-4 pb-6 sm:px-6 sm:pt-8 sm:pb-10">
      <p className="flex flex-wrap justify-between gap-x-6 text-lg text-muted-foreground sm:text-2xl">
        <span>{item.category}</span>
        <span className="tabular-nums">
          Question {position} of {quiz.length}
        </span>
      </p>
      <h1 className="mt-4 max-w-[26ch] text-3xl leading-[1.08] font-semibold tracking-[-0.03em] sm:mt-6 sm:text-5xl lg:text-6xl">
        {item.question}
      </h1>

      <ol className="mt-8 grid gap-3 sm:mt-10 sm:gap-4 md:grid-cols-2">
        {item.options.map((option, index) => {
          const right = showAnswer && index === item.answer;
          return (
            <li
              key={option}
              className={cn(
                "flex items-center gap-4 rounded-2xl border-3 border-ink bg-secondary p-4 text-xl leading-tight font-medium sm:p-6 sm:text-3xl",
                right && "bg-lime text-ink",
                showAnswer && !right && "border-transparent text-muted-foreground",
              )}
            >
              <span className="w-[1ch] shrink-0">{"ABCD"[index]}</span>
              <span className="min-w-0">{option}</span>
              {right && (
                <>
                  <CheckIcon aria-hidden="true" strokeWidth={3} className="ml-auto size-7 shrink-0 sm:size-9" />
                  <span className="sr-only">Right answer</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-5 min-h-7 text-lg sm:min-h-8 sm:text-2xl">{showAnswer && item.note}</p>

      <div className="mt-auto flex items-center justify-between gap-4 pt-6">
        <Link href={back} className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "-ml-6")}>
          Back
        </Link>
        <Link href={next.href} prefetch className={cn(buttonVariants({ size: "lg" }), "sm:h-16 sm:px-8 sm:text-xl")}>
          {next.label}
        </Link>
      </div>
    </div>
  );
}
