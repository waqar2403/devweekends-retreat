export type Activity = {
  id: string;
  name: string;
  points: number;
  minutes: number;
  /** The one line everybody should read first. */
  prompt: string;
  /** A button on the page that opens the activity. */
  start?: { label: string; href: string };
  /** Coded messages, which the host shares out between the teams. */
  messages?: string[];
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
    prompt: "15 questions, 30 seconds each. Answer right and fast to score more.",
    start: { label: "Join the quiz", href: "/activities/rapid-fire-quiz/play" },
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
          { title: "Join", text: "Open the quiz on your phone and pick your team." },
          { title: "Answer", text: "Tap an answer before the 30 seconds end. A team's first answer is final." },
          { title: "Score", text: "A right answer is worth 1,000 points at the start and 500 at the end. The highest score wins." },
        ],
      },
    ],
  },
  {
    id: "secret-message",
    name: "Decode the Secret Message",
    points: 30,
    minutes: 30,
    prompt: "Your team gets a secret message. Decode it, then do what it asks.",
    messages: [
      "MPUK GLLZOHU IOHP HUK ALSS OPT AOL ADV XBHSPAPLZ PU ZBYHO HS XHZHZ HFHO ADLUAF ZPE",
      "KNSI EJJXMFS GMFN FSI YJQQ MNR BMFY XZWFM FQ MZOZWFY FDFM YJS HFQQX YMJ GJQNJAJWX",
      "ORWM INNBQJW KQJR JWM CNUU QRV FQJC LXVNB FRCQ QJAMBQRY RW BDAJQ JBQ BQJAQ JHJQ BRG",
      "FITIS IAWSU NNOER DDTEA ZTHAH EEICA ELNHL SLGOA HHSTS AIWHR NMEEX BTARX HHDIX AEVNX",
      "FEEA ILCA NLIY DHDA ZIEH EMIT EHNH SOSI HWUR ABRT NEAY BLHE HIAI AESG IVHH AEST NRHX DSUX TDRX",
      "FAHHWM IIEEIA NATLTI DNWPHD ZDOEIA ETTANH EEHCSA SLIHUY HLNORA AHGTAH NISHHT BMTEAW HTORLO",
    ],
    sections: [
      {
        title: "How it runs",
        items: [
          { title: "Your message", text: "The host gives each team a number. Work on the message with that number." },
          { title: "Decode", text: "Work out what the message says, then do what it asks." },
        ],
      },
    ],
  },
];
