import type { Metadata } from "next";
import { SignInForm } from "@/app/admin/sign-in-form";
import { isAdmin } from "@/lib/auth";
import { readView } from "@/lib/quiz-game";
import { HostScreen } from "./host-screen";

export const metadata: Metadata = { title: "Host the quiz" };

export default async function HostPage() {
  if (!(await isAdmin())) {
    return (
      <div className="mx-auto w-full max-w-md px-4 pt-8 pb-16 sm:pt-16">
        <h1 className="text-4xl leading-none font-semibold tracking-[-0.03em]">Host the quiz</h1>
        <p className="mt-3 text-lg text-muted-foreground">Sign in to run the quiz on the big screen.</p>
        <SignInForm next="/activities/rapid-fire-quiz/host" />
      </div>
    );
  }
  return <HostScreen initial={await readView(true)} />;
}
