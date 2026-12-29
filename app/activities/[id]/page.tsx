import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { ACTIVITIES } from "@/lib/activities";
import { cn } from "@/lib/utils";
import { CodedMessages } from "./coded-messages";

export const dynamicParams = false;
export const revalidate = 300;

export function generateStaticParams() {
  return ACTIVITIES.map(({ id }) => ({ id }));
}

async function findIndex(params: Promise<{ id: string }>) {
  const { id } = await params;
  const index = ACTIVITIES.findIndex((activity) => activity.id === id);
  return index < 0 ? notFound() : index;
}

export async function generateMetadata({ params }: PageProps<"/activities/[id]">): Promise<Metadata> {
  return { title: ACTIVITIES[await findIndex(params)].name };
}

const LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-lg text-lg font-medium transition-colors duration-150 focus-visible:outline-3";

export default async function ActivityPage({ params }: PageProps<"/activities/[id]">) {
  const index = await findIndex(params);
  const activity = ACTIVITIES[index];
  const next = ACTIVITIES[index + 1];
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6 lg:pb-24">
      <Link href="/activities" className={`${LINK} text-muted-foreground hover:text-foreground`}>
        <ArrowLeftIcon aria-hidden="true" className="size-5" />
        All activities
      </Link>
      <h1 className="mt-4 text-5xl leading-none font-semibold tracking-[-0.04em] text-balance sm:text-7xl">
        {activity.name}
      </h1>
      <p className="mt-4 text-xl text-muted-foreground sm:text-2xl">
        Activity {index + 1}, {activity.points} points, {activity.minutes} minutes
      </p>

      <div className="mt-8 rounded-2xl border-3 border-ink bg-lime p-5 text-ink sm:mt-10 sm:p-10">
        <p className="max-w-[24ch] text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-6xl">
          {activity.prompt}
        </p>
        {activity.start && (
          <Link
            href={activity.start.href}
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-6 bg-background text-foreground hover:bg-secondary focus-visible:border-ink focus-visible:ring-ink/50 sm:mt-8",
            )}
          >
            {activity.start.label}
          </Link>
        )}
        {activity.messages && <CodedMessages messages={activity.messages} />}
        <div className="mt-8 grid gap-10 border-t-2 border-ink/20 pt-8 sm:mt-10 sm:pt-10 md:grid-cols-2 md:gap-12">
          {activity.sections.map((section) => (
            // A section on its own takes the full width, with its items side by side.
            <section key={section.title} className="group md:only:col-span-2">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{section.title}</h2>
              <dl className="mt-5 grid gap-5 md:group-only:grid-cols-2 md:group-only:gap-12">
                {section.items.map((item) => (
                  <div key={item.title}>
                    <dt className="text-xl font-semibold sm:text-2xl">{item.title}</dt>
                    <dd className="mt-1 text-lg leading-snug text-pretty sm:text-xl">{item.text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>

      {next && (
        <Link href={`/activities/${next.id}`} className={`${LINK} mt-6 hover:text-lime sm:text-xl`}>
          Next: {next.name}
          <ArrowRightIcon aria-hidden="true" className="size-5" />
        </Link>
      )}
    </div>
  );
}
