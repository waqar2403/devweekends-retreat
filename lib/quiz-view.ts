import type { ColorId } from "./retreat";

/** What the quiz screens get from the server. The right answer is only in it once time is up. */
export type QuizView = {
  phase: "waiting" | "question" | "result" | "done";
  /** Changes when the host starts over, so phones forget their old answers. */
  run: string;
  /** The server clock. Phones follow it, so every timer ends together. */
  now: number;
  total: number;
  /** Highest score first. */
  teams: QuizTeam[];
  question?: {
    index: number;
    category: string;
    text: string;
    options: string[];
    opensAt: number;
    closesAt: number;
    /** Teams that have answered so far. Only the host gets this. */
    answered?: string[];
  };
  result?: { answer: number; note?: string; answers: Record<string, { choice: number; points: number }> };
};

export type QuizTeam = { id: string; name: string; color: ColorId; score: number; rank: number };

export type AnswerReply = { ok: true } | { ok: false; message: string; retry: boolean };

/** People read the question for this long before the options open and the timer starts. */
export const READ_MS = 4_000;
export const ANSWER_MS = 30_000;
/** An answer sent in the last moment still needs to be saved before the result is worked out. */
export const SETTLE_MS = 600;

export const QUIZ = "/activities/rapid-fire-quiz";
