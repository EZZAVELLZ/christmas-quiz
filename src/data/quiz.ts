/**
 * Edit this file to replace placeholders with real questions, answers, money, and board names.
 * A correct answer pays the prize for that stop, and a full playthrough finishes at £551.
 * Real place questions are in `realStops`. Other places still use the placeholder questions.
 */

export const currency = "£";

export const gift = {
  title: "MOM-OPOLY",
  forWhom: "Mum",
  fromWhom: "Ezra",
  children: ["Child 1", "Child 2", "Child 3", "Ezra"] as const,
};

export type ChildName = (typeof gift.children)[number];

export type Question = {
  id: number;
  child: ChildName;
  prompt: string;
  choices: string[];
  answer: string;
  prize: number;
};

export type PlaceStop =
  | {
      kind: "choice";
      prompt: string;
      choices: string[];
      answer: string;
      thanks?: string;
      image?: string;
      alt?: string;
      placeholder?: boolean;
      answersPending?: boolean;
    }
  | { kind: "text"; prompt: string; answer: string }
  | { kind: "match"; prompt: string; pairs: { person: string; item: string }[] }
  | {
      kind: "multi";
      prompt: string;
      choices: { label: string; correct: boolean; note?: string }[];
    }
  | { kind: "perform"; prompt: string }
  | { kind: "spoken"; prompt: string }
  | { kind: "fact"; prompt: string }
  | { kind: "photo"; prompt: string; image: string; alt: string }
  | { kind: "gift"; prompt: string; prize: number };

export const questions: Question[] = [
  {
    id: 1,
    child: "Child 1",
    prompt: "Placeholder: which child is called Child 1?",
    choices: ["Child 1", "Child 2", "Child 3", "Ezra"],
    answer: "Child 1",
    prize: 50,
  },
  {
    id: 2,
    child: "Child 2",
    prompt: "Placeholder: which child is called Child 2?",
    choices: ["Ezra", "Child 2", "Child 1", "Child 3"],
    answer: "Child 2",
    prize: 50,
  },
  {
    id: 3,
    child: "Child 3",
    prompt: "Placeholder: which child is called Child 3?",
    choices: ["Child 2", "Child 3", "Ezra", "Child 1"],
    answer: "Child 3",
    prize: 50,
  },
  {
    id: 4,
    child: "Ezra",
    prompt: "Placeholder: which child is named Ezra?",
    choices: ["Child 1", "Child 3", "Ezra", "Child 2"],
    answer: "Ezra",
    prize: 50,
  },
  {
    id: 5,
    child: "Child 1",
    prompt: "Placeholder fact: Child 1 is one of Mum's four children. Who is Child 1?",
    choices: ["Child 3", "Child 1", "Ezra", "Child 2"],
    answer: "Child 1",
    prize: 50,
  },
  {
    id: 6,
    child: "Child 2",
    prompt: "Placeholder fact: this question is about Child 2. Which child is that?",
    choices: ["Child 2", "Child 1", "Child 3", "Ezra"],
    answer: "Child 2",
    prize: 50,
  },
  {
    id: 7,
    child: "Child 3",
    prompt: "Placeholder fact: Mum has a child called Child 3. Who is it?",
    choices: ["Ezra", "Child 1", "Child 3", "Child 2"],
    answer: "Child 3",
    prize: 50,
  },
  {
    id: 8,
    child: "Ezra",
    prompt: "Placeholder fact: one of the four children is Ezra. Which one?",
    choices: ["Child 2", "Ezra", "Child 3", "Child 1"],
    answer: "Ezra",
    prize: 50,
  },
  {
    id: 9,
    child: "Child 1",
    prompt: "Placeholder: the child listed first in this quiz data is?",
    choices: ["Child 1", "Ezra", "Child 2", "Child 3"],
    answer: "Child 1",
    prize: 50,
  },
  {
    id: 10,
    child: "Child 2",
    prompt: "Placeholder: the child listed second in this quiz data is?",
    choices: ["Child 3", "Child 1", "Child 2", "Ezra"],
    answer: "Child 2",
    prize: 50,
  },
  {
    id: 11,
    child: "Child 3",
    prompt: "Placeholder: the child listed third in this quiz data is?",
    choices: ["Ezra", "Child 3", "Child 2", "Child 1"],
    answer: "Child 3",
    prize: 50,
  },
  {
    id: 12,
    child: "Ezra",
    prompt: "Placeholder: the child listed fourth in this quiz data, and named in the gift, is?",
    choices: ["Child 1", "Child 2", "Child 3", "Ezra"],
    answer: "Ezra",
    prize: 51,
  },
];

/** The first ten correct question stops pay these small uneven amounts. They sum to £189.65. */
export const stopPrizes = [8.2, 15.65, 13.4, 24.15, 11.8, 19.55, 16.3, 27.1, 21.45, 32.05] as const;

export const finaleTotal = 551;
export const eveshamPrize = 25;
export const jailBankTarget = Math.round(stopPrizes.reduce((sum, prize) => sum + prize, 0) * 100) / 100;
export const preHawkesyardTarget = 350;
export const laterPrizes = [3.2, 4.15, 2.8, 5.05, 3.6, 4.45, 2.95, 5.3, 3.75, 4.9, 2.55, 5.15] as const;

export function prizeForStop(landing: number) {
  if (landing >= 1 && landing <= 10) return stopPrizes[landing - 1] ?? 0;
  if (landing === 12) return finaleTotal;
  return 0;
}

export function placesLeftAfter(visited: string[], current: string) {
  return board.filter(
    (space) =>
      (space.kind === "property" || space.kind === "rest") &&
      space.name &&
      space.name !== "Hawkesyard road" &&
      space.name !== current &&
      !visited.includes(space.name),
  ).length;
}

/** Evesham pays £25. The tenth opening stop tops the bank up to the jail total. The last place before Hawkesyard tops the bank up to £350. */
export function openingPrize(landing: number, place: string, paidSoFar: number, placesLeft = 1) {
  if (placesLeft === 0 && landing > 10) return Math.max(0, Math.round((preHawkesyardTarget - paidSoFar) * 100) / 100);
  if (place === "Evesham") return eveshamPrize;
  if (landing >= 1 && landing <= 10) {
    if (landing === 10) return Math.round((jailBankTarget - paidSoFar) * 100) / 100;
    return stopPrizes[landing - 1] ?? 0;
  }
  if (landing > 10) return laterPrizes[(landing - 11) % laterPrizes.length] ?? 0;
  return 0;
}

export const hawkesyardMessage =
  "Finally home. Thank you for being the best mom ever and here is a little token of appreciation.";

export type MysteryQuestion =
  | { kind: "judge"; prompt: string; answer: string }
  | { kind: "text"; prompt: string; answers: string[] }
  | { kind: "choice"; prompt: string; choices: string[]; answer: string };

export const mysteryQuestions: MysteryQuestion[] = [
  {
    kind: "judge",
    prompt:
      "Who is the British primatologist famous for spending over 60 years studying wild chimpanzees in Tanzania's Gombe Stream National Park?",
    answer: "Jane Goodall",
  },
  {
    kind: "text",
    prompt:
      "What technique involves sewing a seam, trimming it, turning the fabric right-side out, and sewing a second seam to completely enclose the raw edges?",
    answers: ["a french seam", "french seam"],
  },
  {
    kind: "text",
    prompt: "What are the small, triangular or diamond-shaped symbols printed along the edges of paper sewing patterns called?",
    answers: ["notches"],
  },
  {
    kind: "judge",
    prompt: "Finish the lyric: Yo I'm just like my country, I'm ... Young, scrappy and hungry, and I'm not throwing away my shot.",
    answer: "SHOT",
  },
  {
    kind: "choice",
    prompt: "What colour did you write the furious letter to Sophia's teacher in sixth form?",
    choices: ["blue", "red", "black", "purple"],
    answer: "red",
  },
  {
    kind: "choice",
    prompt: "What is Bu's favourite pastime?",
    choices: [
      "sitting on your fabric",
      "biting your ankles",
      "telling you off when you're singing/talking too loud",
      "all of the above",
    ],
    answer: "all of the above",
  },
  {
    kind: "choice",
    prompt: "What was Simba's favourite game?",
    choices: [
      "stealing Bu's breakfast",
      "jumping into the fridge",
      "hide and seek",
      "somersaulting over Bu to get into the garden",
      "Simba's favourite game was any game he thought of in that moment",
    ],
    answer: "Simba's favourite game was any game he thought of in that moment",
  },
];

export type SpaceKind = "start" | "property" | "mystery" | "jail" | "rest" | "memory";

export type BoardSpace = {
  name: string;
  shortName: string;
  kind: SpaceKind;
  questionId?: number;
  color?: string;
};

/**
 * 40 spaces, 11 along each side including the corners.
 * Clockwise from Start at the bottom-left.
 * Place names are spelled as Ezra wrote them, except Nequay, which is shown as Newquay. Each place appears once, and the
 * order is mixed. Duplicate spaces stay blank for now.
 * City Hospital and Good Hope Hospital are not board spaces. Memory Lane still
 * names them.
 * Start, Jail, and mystery gifts stay as non-place spaces.
 * Property spaces use stopForPlace. Places without a finished question fall back to questionId.
 * The first mystery sends Mum to jail. Later jail trips ask a surprise question.
 * Memory Lane stops sit on spaces 5, 15, 25, and 35, where stations sit on a Monopoly board.
 */
export const board: BoardSpace[] = [
  { name: "Start", shortName: "Start", kind: "start" },
  { name: "Crete", shortName: "Crete", kind: "property", questionId: 1, color: "#8d4b32" },
  { name: "Pete's sew good", shortName: "Pete's sew good", kind: "property", questionId: 2, color: "#8d4b32" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Newquay", shortName: "Newquay", kind: "property", questionId: 3, color: "#7ec8e3" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "50p stall", shortName: "50p stall", kind: "property", questionId: 5, color: "#7ec8e3" },
  { name: "Cat Distribution Centre", shortName: "Cat Distribution Centre", kind: "property", questionId: 6, color: "#7ec8e3" },
  { name: "Tamworth", shortName: "Tamworth", kind: "property", questionId: 7, color: "#7ec8e3" },
  { name: "Jail", shortName: "Jail", kind: "jail" },
  { name: "Warwick Castle", shortName: "Warwick Castle", kind: "property", questionId: 3, color: "#2f6fbf" },
  { name: "Penns Lane", shortName: "Penns Lane", kind: "property", questionId: 9, color: "#c4519a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Mediterranean Cruise", shortName: "Mediterranean Cruise", kind: "property", questionId: 10, color: "#c4519a" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Yenton Primary School", shortName: "Yenton Primary School", kind: "property", questionId: 11, color: "#e08a2c" },
  { name: "Albufiera", shortName: "Albufiera", kind: "property", questionId: 12, color: "#e08a2c" },
  { name: "Gunter Primary School", shortName: "Gunter Primary School", kind: "property", questionId: 1, color: "#e08a2c" },
  { name: "Cyprus", shortName: "Cyprus", kind: "property", questionId: 2, color: "#e08a2c" },
  { name: "The Theatre", shortName: "The Theatre", kind: "property", questionId: 3, color: "#d64545" },
  { name: "Brownies", shortName: "Brownies", kind: "property", questionId: 3, color: "#d64545" },
  { name: "Kingsbury girls school", shortName: "Kingsbury girls school", kind: "property", questionId: 8, color: "#d64545" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Handsworth college", shortName: "Handsworth college", kind: "property", questionId: 5, color: "#d64545" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Wacky Warehouse", shortName: "Wacky Warehouse", kind: "property", questionId: 6, color: "#f0d24a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Paget Primary School", shortName: "Paget Primary School", kind: "property", questionId: 8, color: "#f0d24a" },
  { name: "Birmingham Rockets", shortName: "Birmingham Rockets", kind: "property", questionId: 9, color: "#f0d24a" },
  { name: "Alton Towers", shortName: "Alton Towers", kind: "property", questionId: 1, color: "#3f9a4a" },
  { name: "Montego Bay", shortName: "Montego Bay", kind: "property", questionId: 10, color: "#3f9a4a" },
  { name: "Evesham", shortName: "Evesham", kind: "property", color: "#3f9a4a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Penns Lane Primary School", shortName: "Penns Lane Primary School", kind: "property", questionId: 12, color: "#3f9a4a" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Sunshine Kids Club", shortName: "Sunshine Kids Club", kind: "property", questionId: 2, color: "#2f6fbf" },
  { name: "Scouts", shortName: "Scouts", kind: "property", questionId: 4, color: "#2f6fbf" },
  { name: "Hawkesyard road", shortName: "Hawkesyard road", kind: "property", questionId: 4, color: "#c4519a" },
];

export const jailIndex = board.findIndex((space) => space.kind === "jail");
export const hawkesyardIndex = board.findIndex((space) => space.name === "Hawkesyard road");

/** Leave image empty to show the placeholder. To use a real picture later, put the file in public/ and set image to that filename. */
export const memoryStops = [
  {
    index: 5,
    image: "memory-1997.jpg",
    place: "City Hospital",
    date: "17/08/1997",
    prize: 0,
  },
  {
    index: 15,
    image: "memory-1999.jpg",
    images: ["memory-1999.jpg", "memory-1999-2.jpg"],
    place: "Good Hope Hospital",
    date: "28/04/1999",
    prize: 0,
  },
  {
    index: 25,
    image: "memory-2004.jpg",
    place: "Good Hope Hospital",
    date: "10/12/2004",
    prize: 0,
  },
  {
    index: 35,
    image: "memory-2013.jpg",
    place: "Good Hope Hospital",
    date: "07/03/2013",
    prize: 0,
  },
] as const;

export const surpriseQuestion: Question = {
  id: 100,
  child: "Ezra",
  prompt: "Placeholder surprise: which child is named Ezra?",
  choices: ["Child 1", "Child 2", "Child 3", "Ezra"],
  answer: "Ezra",
  prize: 0,
};

export function memoryStopAt(index: number) {
  return memoryStops.find((stop) => stop.index === index);
}

export function memoryImageSrc(image: string, fallback = "memory-placeholder.svg") {
  if (!image) return `${import.meta.env.BASE_URL}${fallback}`;
  if (image.startsWith("http") || image.startsWith("/")) return image;
  return `${import.meta.env.BASE_URL}${image}`;
}

export const copy = {
  welcomeLead:
    "Roll two dice, travel the Christmas board, and answer a question on each property. Right answers add money. The first mystery gift sends you to jail. Later mystery parcels ask a question. Memory Lane stops show a picture.",
  mysteryTitle: "Mystery prize!",
  mysteryLead: "You unwrap the parcel… and it is a one-way ticket to jail.",
  jailTitle: "You're in jail",
  jailLead: "You need to roll a double to get out.",
  jailFailLead: "Not a double. You stay in jail.",
  rescueLead:
    "Her kids save her in the helicopter: Child 1, Child 2, Child 3, and Ezra. The helicopter takes her back to Start.",
  restLead: "A quiet Christmas stop. Catch your breath, then roll again.",
  jailVisitLead: "Just visiting. Nobody is keeping you here, so you can roll again.",
  finishLead: "That is the end of this Christmas trip around the board.",
};

export function money(amount: number): string {
  const value = Math.round(amount * 100) / 100;
  return `${currency}${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

export function questionById(id: number): Question {
  const found = questions.find((q) => q.id === id);
  if (!found) throw new Error(`Missing question ${id}`);
  return found;
}

const realStops: Record<string, PlaceStop> = {
  Crete: {
    kind: "choice",
    prompt: "What was the name of the turtle lake you took us to in Crete?",
    choices: ["Lake Agia", "Lake Vouliagmenni", "Lake Kournas", "Lake Votomos"],
    answer: "Lake Kournas",
    image: "crete.jpg",
    alt: "Crete",
  },
  "Birmingham Rockets": {
    kind: "perform",
    prompt: "What is the hand sign for travelling? Mum performs it; the family judges and lets her pass.",
  },
  "Cat Distribution Centre": {
    kind: "choice",
    prompt: "What was the name of our first ever cat?",
    choices: ["JK", "JD", "Sugar", "Maisie"],
    answer: "Maisie",
  },
  "Montego Bay": {
    kind: "choice",
    prompt: "Where was our favourite place to go in Jamaica?",
    choices: ["Dunns River", "Country", "Margaritaville", "KFC"],
    answer: "Margaritaville",
  },
  "Paget Primary School": {
    kind: "fact",
    prompt:
      "Thank you for always looking out for me. Like when you would come to check up on me at playtimes even when you wouldn't let me know you were there.",
  },
  "Handsworth college": {
    kind: "fact",
    prompt:
      "We think it is very cool that you were a teacher and in many ways you still are. It's even cooler that you were helping people that are often overlooked in society, even going out of your way to help them outside of your working hours. A very special person.",
  },
  "Wacky Warehouse": {
    kind: "choice",
    prompt: "Ezra broke which bone on which limb at a wacky warehouse?",
    choices: ["left wrist", "right elbow", "right thumb", "right wrist"],
    answer: "left wrist",
  },
  "Gunter Primary School": {
    kind: "choice",
    prompt: "What did Mica dress up as for her birthday party?",
    choices: ["Cat", "Clown", "Peter Pan", "Princess"],
    answer: "Peter Pan",
  },
  "Pete's sew good": {
    kind: "choice",
    prompt: "How much profit did you make on your first day of running Pete's Sew Good in 2013?",
    choices: ["£1", "£100", "£200", "£10"],
    answer: "£10",
    image: "petes-sew-good.jpg",
    alt: "Pete's Sew Good",
    thanks:
      "Thank you for putting your all into life for us, waking up every day to provide us the security and nice things we have. You've come a long way since £10.",
  },
  Newquay: {
    kind: "choice",
    prompt: "What was the worst part of going to Newquay?",
    choices: ["The long drive", "Putting up the awning", "Parking at the beach"],
    answer: "Putting up the awning",
  },
  "50p stall": {
    kind: "match",
    prompt: "Match each child to the item.",
    pairs: [
      { person: "Nathaniel", item: "Vintage Basketball Jersey" },
      { person: "Ezra", item: "Sword" },
      { person: "Mica", item: "Ornament" },
      { person: "Sophia", item: "Handheld mirror" },
    ],
  },
  "Kingsbury girls school": {
    kind: "text",
    prompt: "Your old stomping ground. But who was your favourite stomping mate?",
    answer: "Roberta",
  },
  "Mediterranean Cruise": {
    kind: "choice",
    prompt: "Who's most likely to need a brown paper bag on a cruise?",
    choices: ["Ezra", "Mica", "Sophia", "Nathaniel"],
    answer: "Sophia",
  },
  Tamworth: {
    kind: "choice",
    prompt: "In what country did you do an exchange student swap?",
    choices: ["Spain", "France", "Jamaica", "Italy"],
    answer: "France",
  },
  "Penns Lane": {
    kind: "text",
    prompt: "What was your costume for Halloween at Penns Lane?",
    answer: "Tina Turner",
  },
  Albufiera: {
    kind: "choice",
    prompt: "What did we witness during our Christmas trip to Albufeira?",
    choices: ["car crash", "christmas carolling", "fireworks"],
    answer: "car crash",
  },
  "Alton Towers": {
    kind: "choice",
    prompt: "What is Nathaniel's favourite ride?",
    choices: ["Wickerman", "Storm Force 10", "Th13teen", "Battle Galleons"],
    answer: "Wickerman",
  },
  Scouts: {
    kind: "choice",
    prompt: "What type of knot did Nathaniel learn and get a badge for at Scouts?",
    choices: ["bow knot", "tie knot", "reef knot", "I think knot"],
    answer: "reef knot",
    image: "scouts.jpg",
    alt: "Scouts",
  },
  Cyprus: {
    kind: "spoken",
    prompt: "What was our favourite drink in Cyprus?",
  },
  "The Theatre": {
    kind: "choice",
    prompt: "What is Mica's favourite theatre show?",
    choices: ["Cats", "Wicked", "Hamilton", "Phantom of the Opera"],
    answer: "Cats",
  },
  "Penns Lane Primary School": {
    kind: "choice",
    prompt: "Sophia did what after school activity in year 6 at Penns Lane Primary School?",
    choices: ["kung fu", "swimming", "cheer leading", "break dancing"],
    answer: "cheer leading",
  },
  "Sunshine Kids Club": {
    kind: "choice",
    prompt: "How many of us used to go to Sunshine Kids Club?",
    choices: ["2", "3", "4", "5"],
    answer: "5",
    thanks:
      "Technically you were #5 when you picked up an extra job for us. Thanks again for always working hard and never complaining to make life easy for us.",
  },
  "Yenton Primary School": {
    kind: "photo",
    prompt: "Nathaniel",
    image: "yenton-nathaniel.jpg",
    alt: "Nathaniel at Yenton Primary School",
  },
  Evesham: {
    kind: "gift",
    prompt: "Woohoo you're going on a boat trip, here's £25 in case you get stuck (whoops)",
    prize: 25,
  },
  "Warwick Castle": {
    kind: "multi",
    prompt: "What activities can we do at Warwick Castle?",
    choices: [
      { label: "Ice skating", correct: true },
      { label: "Bird show", correct: true },
      { label: "Jousting on horse", correct: false, note: "that's dangerous" },
      { label: "Execution", correct: false, note: "although would be good" },
      { label: "Meet elves", correct: true },
    ],
  },
};

export function stopForPlace(name: string, questionId?: number): PlaceStop {
  const real = realStops[name];
  if (real) return real;
  const fallback = questionById(questionId ?? 0);
  return {
    kind: "choice",
    prompt: fallback.prompt,
    choices: fallback.choices,
    answer: fallback.answer,
    placeholder: true,
  };
}

export function nextPropertyIndex(from: number): number {
  for (let step = 1; step <= board.length; step += 1) {
    const index = (from + step) % board.length;
    if (board[index]?.kind === "property") return index;
  }
  return from;
}
