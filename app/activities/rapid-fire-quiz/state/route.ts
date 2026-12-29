import { revalidateTag } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { ANSWERS_TAG, readView, saveAnswer } from "@/lib/quiz-game";

const NO_STORE = { headers: { "Cache-Control": "no-store" } };

/** The screens ask for this every second or two. */
export async function GET(request: Request) {
  const host = new URL(request.url).searchParams.has("host") && (await isAdmin());
  return Response.json(await readView(host), NO_STORE);
}

/** A team sends its answer. */
export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  const reply = await saveAnswer(input);
  if (reply.ok) revalidateTag(ANSWERS_TAG, { expire: 0 });
  return Response.json(reply, NO_STORE);
}
