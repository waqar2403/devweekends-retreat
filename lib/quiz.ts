import "server-only";

export type Question = {
  category: string;
  question: string;
  options: string[];
  /** Position of the right option, starting at 0. */
  answer: number;
  /** Shown with the answer, for example the ayah it comes from. */
  note?: string;
};

/**
 * This repository is public, so the questions and answers are never written in the code.
 * They live in the QUIZ_QUESTIONS environment variable, as a JSON list.
 */
export function readQuiz(): Question[] {
  return JSON.parse(process.env.QUIZ_QUESTIONS || "[]");
}
