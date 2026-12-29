// One-time step: adds five people to the saved teams. Safe to run again. Removed after use.
import { randomUUID } from "node:crypto";
import { get, head, put } from "@vercel/blob";

if (process.env.VERCEL_ENV !== "production") process.exit(0);
const PATH = "retreat/state.json";
const ADD = { fateh: "Muhammad Talha Atif", furqan: "Sheryar", qalam: "Abdul Rehman", burhan: "Raheel", ihsan: "Tanzeel Saleem" };

async function save(change) {
  const { etag } = await head(PATH);
  const file = await get(PATH, { access: "private", useCache: false });
  if (file?.statusCode !== 200) throw new Error("Could not read the saved teams");
  console.log("ONCE etag stored", etag, "| on download", file.blob.etag);
  const state = await new Response(file.stream).json();
  change(state);
  await put(PATH, JSON.stringify(state, null, 2), { access: "private", contentType: "application/json", allowOverwrite: true, ifMatch: etag });
  return state;
}

await save((state) => {
  const names = state.teams.flatMap((t) => t.people.map((p) => p.name.toLowerCase()));
  for (const [team, name] of Object.entries(ADD)) {
    const found = state.teams.find((t) => t.name.toLowerCase() === team);
    if (!found) throw new Error(`No team ${team}`);
    if (!names.includes(name.toLowerCase())) found.people.push({ id: `person-${randomUUID().slice(0, 8)}`, name });
  }
});
const state = await save(() => {});
console.log("ONCE two saves in a row worked");
for (const t of state.teams) console.log("ONCE", t.name, t.points, t.people.map((p) => p.name).join(", "));
