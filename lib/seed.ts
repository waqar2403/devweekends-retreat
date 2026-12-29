import type { ColorId, RetreatState } from "./retreat";

/**
 * The starting teams, used until an admin saves the first change.
 * Only full names belong here. Contact details from the form stay out of the code.
 */
const START: { name: string; color: ColorId; people: string[] }[] = [
  {
    name: "Team A",
    color: "orange",
    people: ["Muhammad Saqlain", "Muhammad Talha Atif", "Zain ul Abedin", "Talha Amjad"],
  },
  {
    name: "Team B",
    color: "teal",
    people: ["Muhammad Toqeer", "Muhammad Waqar", "Ameer Hamza", "Usama Razzaq"],
  },
  {
    name: "Team C",
    color: "yellow",
    people: ["Wajahat Islam Gul", "Abdullah Kazmi", "Muhammad Taimoor", "Shaheer Amjad"],
  },
  {
    name: "Team D",
    color: "pink",
    people: ["Midhat Kazmi", "Muhammad Junaid Shaukat", "Muhammad Salman", "Muhammad Anas Yasin", "Faisal Misbah"],
  },
  {
    name: "Team E",
    color: "lime",
    people: ["Muhammad Hassaan Saleem", "Muhammad Ans Khan", "Muhammad Aqib", "Ali Shair"],
  },
  {
    name: "Team F",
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
