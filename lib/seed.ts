import type { ColorId, RetreatState } from "./retreat";

/**
 * The starting teams, used until an admin saves the first change.
 * Only full names belong here. Contact details from the form stay out of the code.
 */
const START: { name: string; color: ColorId; people: string[] }[] = [
  {
    name: "Badr",
    color: "orange",
    people: ["Muhammad Saqlain", "Muhammad Talha Atif", "Zain ul Abedin"],
  },
  {
    name: "Fath",
    color: "teal",
    people: ["Muhammad Toqeer", "Ameer Hamza", "Usama Razzaq"],
  },
  {
    name: "Furqan",
    color: "yellow",
    people: ["Wajahat Islam Gul", "Abdullah Kazmi", "Muhammad Taimoor", "Shaheer Amjad"],
  },
  {
    name: "Qalam",
    color: "pink",
    people: ["Midhat Kazmi", "Muhammad Junaid Shaukat", "Muhammad Salman", "Muhammad Anas Yasin", "Faisal Misbah"],
  },
  {
    name: "Burhan",
    color: "lime",
    people: ["Muhammad Hassaan Saleem", "Muhammad Aqib", "Ali Shair"],
  },
  {
    name: "Ihsan",
    color: "cream",
    people: ["Kamran Haq", "Shafiq Ur Rehman", "Tahira Batool", "Asad"],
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
