"use server";

import { updateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { GAME_TAG, nextStep, startOver } from "@/lib/quiz-game";

const SIGNED_OUT = "You are signed out. Reload the page and sign in again.";

/** These return a message when something is wrong, and null when it worked. */
export async function continueQuiz(from: { run: string; index: number; phase: string }) {
  if (!(await isAdmin())) return SIGNED_OUT;
  const problem = await nextStep(from);
  updateTag(GAME_TAG);
  return problem;
}

export async function restartQuiz() {
  if (!(await isAdmin())) return SIGNED_OUT;
  await startOver();
  updateTag(GAME_TAG);
  return null;
}
