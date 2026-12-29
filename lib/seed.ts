import type { ColorId, RetreatState } from "./retreat";

/**
 * The starting teams, used until an admin saves the first change.
 * Only full names belong here. Contact details from the form stay out of the code.
 */
const START: { name: string; color: ColorId; people: string[] }[] = [
  {
    name: "Badr",
    color: "orange",
    people: [
      "Muhammad Saqlain",
      "Muhammad Talha Atif",
      "Zain ul Abedin",
      "Faisal Misbah",
      "Moeez Ahmad",
      "Usama Razzaq",
      "Kamran Haq",
    ],
  },
  {
    name: "Furqan",
    color: "yellow",
    people: [
      "Abdullah Kazmi",
      "Muhammad Taimoor",
      "Shaheer Amjad",
      "Muhammad Toqeer",
      "Abdul Moiz",
      "Muhammad Aqib",
      "Shafiq Ur Rehman",
    ],
  },
  {
    name: "Qalam",
    color: "pink",
    people: [
      "Muhammad Junaid Shaukat",
      "Muhammad Salman",
      "Muhammad Anas Yasin",
      "Ameer Hamza",
      "Muhammad Hassaan Saleem",
      "Ali Shair",
      "Asad",
    ],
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
