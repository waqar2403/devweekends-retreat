export type Activity = {
  id: string;
  name: string;
  points: number;
  minutes: number;
  /** The one line everybody should read first. */
  prompt: string;
  /** A button on the page that starts the activity on the big screen. */
  start?: { label: string; href: string };
  sections: { title: string; items: { title: string; text: string }[] }[];
};

/** In the order they are played. */
export const ACTIVITIES: Activity[] = [
  {
    id: "vision-2126",
    name: "Vision 2126",
    points: 40,
    minutes: 45,
    prompt: "How can Muslims become a global superpower within three generations?",
    sections: [
      {
        title: "Answer three things",
        items: [
          { title: "Core problems", text: "What is holding us back from becoming a superpower?" },
          { title: "Solutions", text: "How can we overcome these challenges?" },
          { title: "Feasibility", text: "How practical and achievable are the proposed solutions?" },
        ],
      },
      {
        title: "How it runs",
        items: [
          { title: "Brainstorm", text: "10 to 15 minutes for each team." },
          { title: "Present", text: "3 to 5 minutes for each team to demonstrate its solution." },
          { title: "Judging", text: "Judges rank the teams on their demos." },
        ],
      },
    ],
  },
  {
    id: "brotherhood-blind",
    name: "Brotherhood Blind",
    points: 30,
    minutes: 30,
    prompt: "Guide your blindfolded teammate through the obstacle course using only your voices.",
    sections: [
      {
        title: "How it runs",
        items: [
          { title: "Choose one walker", text: "One member of each team wears the blindfold." },
          { title: "Guide by voice", text: "The rest of the team gives verbal instructions." },
        ],
      },
      {
        title: "Rules",
        items: [
          { title: "Do not touch anything", text: "If the walker hits an obstacle, they are out." },
          { title: "Stay safe", text: "Walk slowly. A spotter stays close and can stop the attempt." },
        ],
      },
    ],
  },
  {
    id: "rapid-fire-quiz",
    name: "Rapid-Fire Quiz",
    points: 20,
    minutes: 30,
    prompt: "15 questions, one at a time. The first team to answer correctly gets the point.",
    start: { label: "Start the quiz", href: "/activities/rapid-fire-quiz/1" },
    sections: [
      {
        title: "Three categories",
        items: [
          { title: "Core Islamic beliefs", text: "5 questions" },
          { title: "Islamic history", text: "5 questions" },
          { title: "Technology", text: "5 questions" },
        ],
      },
      {
        title: "How it runs",
        items: [
          { title: "Question", text: "Each question goes on the screen for every team at once." },
          { title: "Score", text: "One point for the first team with the right answer." },
          { title: "Win", text: "The team with the highest score wins." },
        ],
      },
    ],
  },
  {
    id: "secret-message",
    name: "Decode the Secret Message",
    points: 30,
    minutes: 30,
    prompt: "Your team gets a secret message. Decode it, and earn hints if you are stuck.",
    sections: [
      {
        title: "Three hints, three challenges",
        items: [
          {
            title: "Hint 1: Words of appreciation",
            text: "One team member praises every other teammate, with 2 to 3 genuine sentences each.",
          },
          { title: "Hint 2: Push-ups", text: "One team member completes 15 push-ups." },
          { title: "Hint 3: Team plank", text: "The entire team holds a plank together for 1 minute." },
        ],
      },
      {
        title: "How it runs",
        items: [
          { title: "Decode", text: "Each team receives a message and works out what it says." },
          { title: "Unlock", text: "Finish a challenge to get its hint." },
        ],
      },
    ],
  },
];
