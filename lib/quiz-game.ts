import "server-only";

import { unstable_cache } from "next/cache";
import { readQuiz, type Question } from "./quiz";
import { ANSWER_MS, READ_MS, SETTLE_MS, type AnswerReply, type QuizView } from "./quiz-view";
import type { Team } from "./retreat";
import { ConflictError, readJson, readVersion, writeJson } from "./storage";
import { DEPLOYMENT, readPublicState } from "./store";

export const GAME_TAG = "quiz-game";
export const ANSWERS_TAG = "quiz-answers";

const GAME_FILE = "quiz/game.json";

type Game = {
  run: string;
  status: "waiting" | "question" | "done";
  index: number;
  opensAt: number;
  /** Points from the questions before this one, by team id. */
  scores: Record<string, number>;
};
type Answer = { choice: number; at: number };
type Answers = Record<string, Answer>;

const NEW_GAME: Game = { run: "first", status: "waiting", index: 0, opensAt: 0, scores: {} };

const readGame = unstable_cache(
  async () => (await readJson<Game>(GAME_FILE)) ?? NEW_GAME,
  ["quiz-game", DEPLOYMENT],
  { tags: [GAME_TAG], revalidate: 60 },
);

/** One file for each answer. A file can only be created once, so a team's first answer is final. */
const answerFile = (run: string, index: number, teamId: string) => `quiz/${run}/${index}/${teamId}.json`;

async function readAnswers(run: string, index: number, teamIds: string[]): Promise<Answers> {
  const found = await Promise.all(
    teamIds.map(async (id) => [id, await readJson<Answer>(answerFile(run, index, id))] as const),
  );
  return Object.fromEntries(found.filter((entry): entry is [string, Answer] => entry[1] !== null));
}

/** While the timer runs. Read again each time a team answers. */
const readOpenAnswers = unstable_cache(readAnswers, ["quiz-open", DEPLOYMENT], {
  tags: [ANSWERS_TAG],
  revalidate: 60,
});

/** After the timer nothing can change, so every phone can share one copy. */
const readFinalAnswers = unstable_cache(readAnswers, ["quiz-final", DEPLOYMENT], { revalidate: 3600 });

/** Every phone asks at the same moment, when the timer ends. They wait for one read together. */
const reading = new Map<string, Promise<Answers>>();
function shareFinalAnswers(run: string, index: number, teamIds: string[]) {
  const key = [run, index, ...teamIds].join("/");
  let answers = reading.get(key);
  if (!answers) {
    answers = readFinalAnswers(run, index, teamIds).finally(() => reading.delete(key));
    reading.set(key, answers);
  }
  return answers;
}

/** 1000 points for an instant right answer, falling to 500 at the last second. */
function pointsFor(answer: Answer, question: Question, opensAt: number) {
  if (answer.choice !== question.answer) return 0;
  const used = Math.min(Math.max((answer.at - opensAt) / ANSWER_MS, 0), 1);
  return Math.round(1000 * (1 - used / 2));
}

function rank(teams: Team[], scores: Record<string, number>) {
  const list = teams.map(({ id, name, color }) => ({ id, name, color, score: scores[id] ?? 0 }));
  list.sort((a, b) => b.score - a.score);
  return list.map((team) => ({ ...team, rank: list.findIndex((other) => other.score === team.score) + 1 }));
}

export async function readView(host: boolean): Promise<QuizView> {
  const [game, { teams }] = await Promise.all([readGame(), readPublicState()]);
  const quiz = readQuiz();
  const now = Date.now();
  const base = { run: game.run, now, total: quiz.length };
  const item = quiz[game.index];
  if (game.status !== "question" || !item) {
    return { ...base, phase: game.status === "done" ? "done" : "waiting", teams: rank(teams, game.scores) };
  }

  const closesAt = game.opensAt + ANSWER_MS;
  const question = {
    index: game.index,
    category: item.category,
    text: item.question,
    options: item.options,
    opensAt: game.opensAt,
    closesAt,
  };
  const teamIds = teams.map((team) => team.id);
  if (now < closesAt + SETTLE_MS) {
    const answered = host ? Object.keys(await readOpenAnswers(game.run, game.index, teamIds)) : undefined;
    return { ...base, phase: "question", teams: rank(teams, game.scores), question: { ...question, answered } };
  }

  const answers = await shareFinalAnswers(game.run, game.index, teamIds);
  const scores = { ...game.scores };
  const marked: NonNullable<QuizView["result"]>["answers"] = {};
  for (const [id, answer] of Object.entries(answers)) {
    const points = pointsFor(answer, item, game.opensAt);
    marked[id] = { choice: answer.choice, points };
    scores[id] = (scores[id] ?? 0) + points;
  }
  return {
    ...base,
    now: Date.now(),
    phase: "result",
    teams: rank(teams, scores),
    question,
    result: { answer: item.answer, note: item.note, answers: marked },
  };
}

export async function saveAnswer(input: unknown): Promise<AnswerReply> {
  const at = Date.now();
  const { run, index, team, choice } = (input ?? {}) as Record<string, unknown>;
  const [game, { teams }] = await Promise.all([readGame(), readPublicState()]);
  const item = readQuiz()[game.index];
  if (game.status !== "question" || !item || run !== game.run || index !== game.index) {
    return { ok: false, retry: false, message: "This question is over." };
  }
  if (at < game.opensAt) return { ok: false, retry: true, message: "Wait for the timer to start." };
  if (at > game.opensAt + ANSWER_MS) return { ok: false, retry: false, message: "Time was up before that reached us." };
  if (!teams.some((item) => item.id === team)) {
    return { ok: false, retry: false, message: "That team is not on the list any more. Pick your team again." };
  }
  if (!Number.isInteger(choice) || !(Number(choice) in item.options)) {
    return { ok: false, retry: true, message: "Pick one of the answers shown." };
  }
  try {
    await writeJson(answerFile(game.run, game.index, String(team)), { choice, at }, null);
    return { ok: true };
  } catch (error) {
    if (error instanceof ConflictError) {
      return { ok: false, retry: false, message: "Your team already answered on another phone. The first answer counts." };
    }
    throw error;
  }
}

/** Moves on from the step the host is looking at. A second press for the same step does nothing. */
export async function nextStep(from: { run: string; index: number; phase: string }): Promise<string | null> {
  const saved = await readVersion<Game>(GAME_FILE);
  const game = saved?.value ?? NEW_GAME;
  const index = game.status === "question" ? game.index : -1;
  if (game.run !== from.run || index !== from.index || game.status === "done") return null;

  const quiz = readQuiz();
  if (quiz.length === 0) return "There are no questions yet. Add them to QUIZ_QUESTIONS, then redeploy.";

  let scores = game.scores;
  if (game.status === "question") {
    if (Date.now() < game.opensAt + ANSWER_MS + SETTLE_MS) return "Wait for the timer to finish.";
    const { teams } = await readPublicState();
    const answers = await shareFinalAnswers(game.run, game.index, teams.map((team) => team.id));
    scores = { ...scores };
    for (const [id, answer] of Object.entries(answers)) {
      scores[id] = (scores[id] ?? 0) + pointsFor(answer, quiz[game.index], game.opensAt);
    }
  }
  const next: Game =
    index + 1 < quiz.length
      ? { run: game.run, status: "question", index: index + 1, opensAt: Date.now() + READ_MS, scores }
      : { ...game, status: "done", scores };
  await replaceGame(next, saved?.etag ?? null);
  return null;
}

/** Back to the private waiting room, with no scores. */
export async function startOver() {
  const saved = await readVersion<Game>(GAME_FILE);
  await replaceGame({ ...NEW_GAME, run: crypto.randomUUID().slice(0, 8) }, saved?.etag ?? null);
}

async function replaceGame(game: Game, etag: string | null) {
  try {
    await writeJson(GAME_FILE, game, etag);
  } catch (error) {
    // Another host screen moved on at the same moment. This screen will show that step.
    if (!(error instanceof ConflictError)) throw error;
  }
}
