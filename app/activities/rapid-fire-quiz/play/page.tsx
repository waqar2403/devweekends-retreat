import type { Metadata } from "next";
import { connection } from "next/server";
import { readView } from "@/lib/quiz-game";
import { PlayScreen } from "./play-screen";

export const metadata: Metadata = { title: "Rapid-Fire Quiz" };

export default async function PlayPage() {
  await connection();
  return <PlayScreen initial={await readView(false)} />;
}
