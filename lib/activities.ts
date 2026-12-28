export type CodedMessage = { text: string; hints: string[] };

export type Activity = {
  id: string;
  name: string;
  points: number;
  minutes: number;
  /** The one line everybody should read first. */
  prompt: string;
  /** A button on the page that starts the activity on the big screen. */
  start?: { label: string; href: string };
  /** Coded messages, one for each team. The hints go with the challenges, in order. */
  messages?: CodedMessage[];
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
    messages: [
      {
        text: "MPUK GLLZOHU IOHP HUK ALSS OPT AOL ADV XBHSPAPLZ PU ZBYHO HS XHZHZ HFHO ADLUAF ZPE",
        hints: [
          "Every letter is shifted by the same number.",
          "The first word is FIND.",
          "Move every letter back by 7.",
        ],
      },
      {
        text: "KNSI EJJXMFS GMFN FSI YJQQ MNR BMFY XZWFM FQ MZOZWFY FDFM YJS HFQQX YMJ GJQNJAJWX",
        hints: [
          "Every letter is shifted by the same number.",
          "The first word is FIND.",
          "Move every letter back by 5.",
        ],
      },
      {
        text: "ORWM INNBQJW KQJR JWM CNUU QRV FQJC LXVNB FRCQ QJAMBQRY RW BDAJQ JBQ BQJAQ JHJQ BRG",
        hints: [
          "Every letter is shifted by the same number.",
          "The first word is FIND.",
          "Move every letter back by 9.",
        ],
      },
      {
        text: "FITIS IAWSU NNOER DDTEA ZTHAH EEICA ELNHL SLGOA HHSTS AIWHR NMEEX BTARX HHDIX AEVNX",
        hints: [
          "No letter was changed, only moved.",
          "The first word is FIND.",
          "Read the first letter of every group, then the second letter of every group, and so on.",
        ],
      },
      {
        text: "FEEA ILCA NLIY DHDA ZIEH EMIT EHNH SOSI HWUR ABRT NEAY BLHE HIAI AESG IVHH AEST NRHX DSUX TDRX",
        hints: [
          "No letter was changed, only moved.",
          "The first word is FIND.",
          "Read the first letter of every group, then the second letter of every group, and so on.",
        ],
      },
      {
        text: "FAHHWM IIEEIA NATLTI DNWPHD ZDOEIA ETTANH EEHCSA SLIHUY HLNORA AHGTAH NISHHT BMTEAW HTORLO",
        hints: [
          "No letter was changed, only moved.",
          "The first word is FIND.",
          "Read the first letter of every group, then the second letter of every group, and so on.",
        ],
      },
    ],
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
          { title: "Your message", text: "The host gives each team a number. Work on the message with that number." },
          { title: "Decode", text: "Work out what the message says, then do what it asks." },
          { title: "Unlock", text: "Call the host when you are ready. They watch your challenge, then open the hint under your message." },
        ],
      },
    ],
  },
];
