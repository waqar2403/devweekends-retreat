import type { CodedMessage } from "@/lib/activities";

/** All the messages show at once, so every team can read its own from one shared screen. */
export function CodedMessages({ messages }: { messages: CodedMessage[] }) {
  return (
    <ol className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-2">
      {messages.map(({ text, hints }, i) => (
        <li key={text} className="rounded-xl border-2 border-dashed border-ink p-4 sm:p-6">
          <h2 className="text-xl font-semibold sm:text-2xl">Message {i + 1}</h2>
          <p className="mt-2 font-mono text-xl leading-relaxed sm:text-2xl">{text}</p>
          <div className="mt-3">
            {hints.map((hint, j) => (
              <details key={hint} className="text-lg sm:text-xl">
                <summary className="w-fit cursor-pointer rounded-lg py-2 font-semibold focus-visible:outline-3 focus-visible:outline-ink">
                  Hint {j + 1}
                </summary>
                <p className="mb-2 rounded-lg bg-ink p-3 text-lime">{hint}</p>
              </details>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
