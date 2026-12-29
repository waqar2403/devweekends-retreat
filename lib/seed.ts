import type { ColorId, RetreatState } from "./retreat";

/**
 * The starting teams, used until an admin saves the first change.
 * Only full names belong here. Contact details from the form stay out of the code.
 */
const START: { name: string; color: ColorId; people: string[] }[] = [
  {
    name: "Badr",
    color: "orange",
    people: ["Muhammad Saqlain", "Zain ul Abedin", "Moeez Ahmad"],
  },
  {
    name: "Fateh",
    color: "teal",
    people: ["Muhammad Toqeer", "Usama Razzaq", "Faisal Misbah"],
  },
  {
    name: "Furqan",
    color: "yellow",
    people: ["Abdullah Kazmi", "Muhammad Taimoor", "Shaheer Amjad"],
  },
  {
    name: "Qalam",
    color: "pink",
    people: ["Muhammad Junaid Shaukat", "Muhammad Salman", "Muhammad Anas Yasin"],
  },
  {
    name: "Burhan",
    color: "lime",
    people: ["Muhammad Hassaan Saleem", "Muhammad Aqib", "Ali Shair"],
  },
  {
    name: "Ihsan",
    color: "cream",
    people: ["Shafiq Ur Rehman", "Asad", "Abdul Moiz"],
  },
];

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const SEED: RetreatState = {
  teams: START.map(({ name, color, people }) => ({
    id: slug(name),
    name,
    color,
    points: 0,
    people: people.map((person) => ({ id: slug(person), name: person })),
  })),
};
