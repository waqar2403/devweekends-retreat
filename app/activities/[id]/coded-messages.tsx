/** All the messages show at once, so every team can read its own from one shared screen. */
export function CodedMessages({ messages }: { messages: string[] }) {
  return (
    <ol className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-2">
      {messages.map((message, i) => (
        <li key={message} className="rounded-xl border-2 border-dashed border-ink p-4 sm:p-6">
          <h2 className="text-xl font-semibold sm:text-2xl">Message {i + 1}</h2>
          <p className="mt-2 font-mono text-xl leading-relaxed sm:text-2xl">{message}</p>
        </li>
      ))}
    </ol>
  );
}
