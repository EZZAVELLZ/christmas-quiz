/**
 * Edit this file to replace placeholders with real questions, answers, money, and board names.
 * Keep 12 questions. Each question prize can be a different amount.
 * Children are named with placeholders only: Child 1, Child 2, Child 3, and Ezra.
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

export const questions: Question[] = [
  {
    id: 1,
    child: "Child 1",
    prompt: "Placeholder: which child is called Child 1?",
    choices: ["Child 1", "Child 2", "Child 3", "Ezra"],
    answer: "Child 1",
    prize: 8,
  },
  {
    id: 2,
    child: "Child 2",
    prompt: "Placeholder: which child is called Child 2?",
    choices: ["Ezra", "Child 2", "Child 1", "Child 3"],
    answer: "Child 2",
    prize: 12,
  },
  {
    id: 3,
    child: "Child 3",
    prompt: "Placeholder: which child is called Child 3?",
    choices: ["Child 2", "Child 3", "Ezra", "Child 1"],
    answer: "Child 3",
    prize: 16,
  },
  {
    id: 4,
    child: "Ezra",
    prompt: "Placeholder: which child is named Ezra?",
    choices: ["Child 1", "Child 3", "Ezra", "Child 2"],
    answer: "Ezra",
    prize: 20,
  },
  {
    id: 5,
    child: "Child 1",
    prompt: "Placeholder fact: Child 1 is one of Mum's four children. Who is Child 1?",
    choices: ["Child 3", "Child 1", "Ezra", "Child 2"],
    answer: "Child 1",
    prize: 24,
  },
  {
    id: 6,
    child: "Child 2",
    prompt: "Placeholder fact: this question is about Child 2. Which child is that?",
    choices: ["Child 2", "Child 1", "Child 3", "Ezra"],
    answer: "Child 2",
    prize: 28,
  },
  {
    id: 7,
    child: "Child 3",
    prompt: "Placeholder fact: Mum has a child called Child 3. Who is it?",
    choices: ["Ezra", "Child 1", "Child 3", "Child 2"],
    answer: "Child 3",
    prize: 32,
  },
  {
    id: 8,
    child: "Ezra",
    prompt: "Placeholder fact: one of the four children is Ezra. Which one?",
    choices: ["Child 2", "Ezra", "Child 3", "Child 1"],
    answer: "Ezra",
    prize: 36,
  },
  {
    id: 9,
    child: "Child 1",
    prompt: "Placeholder: the child listed first in this quiz data is?",
    choices: ["Child 1", "Ezra", "Child 2", "Child 3"],
    answer: "Child 1",
    prize: 40,
  },
  {
    id: 10,
    child: "Child 2",
    prompt: "Placeholder: the child listed second in this quiz data is?",
    choices: ["Child 3", "Child 1", "Child 2", "Ezra"],
    answer: "Child 2",
    prize: 45,
  },
  {
    id: 11,
    child: "Child 3",
    prompt: "Placeholder: the child listed third in this quiz data is?",
    choices: ["Ezra", "Child 3", "Child 2", "Child 1"],
    answer: "Child 3",
    prize: 55,
  },
  {
    id: 12,
    child: "Ezra",
    prompt: "Placeholder: the child listed fourth in this quiz data, and named in the gift, is?",
    choices: ["Child 1", "Child 2", "Child 3", "Ezra"],
    answer: "Ezra",
    prize: 70,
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
 * Place names are spelled as Ezra wrote them. The 22 names repeat to fill the
 * property spaces and the two rest corners. Start, Jail, and mystery gifts stay
 * as non-place spaces.
 * Property spaces use questionId to pick a question from the list above.
 * The first mystery sends Mum to jail. Later jail trips ask a surprise question.
 * Memory Lane stops sit on spaces 5, 15, 25, and 35, where stations sit on a Monopoly board.
 * Tamworth and Albufiera moved one space on so those place names stay on the board.
 * Repeated place spaces also hold St Martins rag market, Handsworth college, and Kingsbury girls school.
 */
export const board: BoardSpace[] = [
  { name: "Start", shortName: "Start", kind: "start" },
  { name: "Hawkesyard road", shortName: "Hawkesyard road", kind: "property", questionId: 1, color: "#8d4b32" },
  { name: "Penns Lane", shortName: "Penns Lane", kind: "property", questionId: 2, color: "#8d4b32" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "St Dominics", shortName: "St Dominics", kind: "property", questionId: 3, color: "#7ec8e3" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "City Hospital", shortName: "City Hospital", kind: "property", questionId: 5, color: "#7ec8e3" },
  { name: "Good Hope Hospital", shortName: "Good Hope Hospital", kind: "property", questionId: 6, color: "#7ec8e3" },
  { name: "Paget Primary School", shortName: "Paget Primary School", kind: "property", questionId: 7, color: "#7ec8e3" },
  { name: "Jail", shortName: "Jail", kind: "jail" },
  { name: "Yenton Primary School", shortName: "Yenton Primary School", kind: "property", questionId: 8, color: "#c4519a" },
  { name: "Gunter Primary School", shortName: "Gunter Primary School", kind: "property", questionId: 9, color: "#c4519a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Penns Lane Primary School", shortName: "Penns Lane Primary School", kind: "property", questionId: 10, color: "#c4519a" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Tamworth", shortName: "Tamworth", kind: "property", questionId: 11, color: "#e08a2c" },
  { name: "Birmingham Rockets", shortName: "Birmingham Rockets", kind: "property", questionId: 12, color: "#e08a2c" },
  { name: "Brownies", shortName: "Brownies", kind: "property", questionId: 1, color: "#e08a2c" },
  { name: "Wacky Warehouse", shortName: "Wacky Warehouse", kind: "property", questionId: 2, color: "#e08a2c" },
  { name: "Disneyland Paris", shortName: "Disneyland Paris", kind: "rest" },
  { name: "Montego Bay", shortName: "Montego Bay", kind: "property", questionId: 3, color: "#d64545" },
  { name: "Cyprus", shortName: "Cyprus", kind: "property", questionId: 4, color: "#d64545" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Crete", shortName: "Crete", kind: "property", questionId: 5, color: "#d64545" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Albufiera", shortName: "Albufiera", kind: "property", questionId: 6, color: "#f0d24a" },
  { name: "Butlins", shortName: "Butlins", kind: "property", questionId: 7, color: "#f0d24a" },
  { name: "Haven", shortName: "Haven", kind: "property", questionId: 8, color: "#f0d24a" },
  { name: "Nequay", shortName: "Nequay", kind: "property", questionId: 9, color: "#f0d24a" },
  { name: "Hawkesyard road", shortName: "Hawkesyard road", kind: "rest" },
  { name: "St Martins rag market", shortName: "St Martins rag market", kind: "property", questionId: 10, color: "#3f9a4a" },
  { name: "Handsworth college", shortName: "Handsworth college", kind: "property", questionId: 11, color: "#3f9a4a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Four Oaks", shortName: "Four Oaks", kind: "property", questionId: 12, color: "#3f9a4a" },
  { name: "Memory Lane", shortName: "Memory Lane", kind: "memory" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Kingsbury girls school", shortName: "Kingsbury girls school", kind: "property", questionId: 2, color: "#2f6fbf" },
  { name: "Paget Primary School", shortName: "Paget Primary School", kind: "property", questionId: 3, color: "#2f6fbf" },
  { name: "Yenton Primary School", shortName: "Yenton Primary School", kind: "property", questionId: 4, color: "#2f6fbf" },
];

export const jailIndex = board.findIndex((space) => space.kind === "jail");

/** Leave image empty to show the placeholder. To use a real picture later, put the file in public/ and set image to that filename. */
export const memoryStops = [
  {
    index: 5,
    image: "",
    place: "City Hospital",
    date: "17/08/1997",
  },
  {
    index: 15,
    image: "",
    place: "Good Hope Hospital",
    date: "28/04/1999",
  },
  {
    index: 25,
    image: "",
    place: "Good Hope Hospital",
    date: "10/12/2004",
  },
  {
    index: 35,
    image: "",
    place: "Good Hope Hospital",
    date: "07/03/2013",
  },
] as const;

/** Leave a photo empty to show the placeholder. To use a real photo later, put the file in public/ and set that slot to the filename. */
export const disneylandParis = {
  prize: 25,
  photos: ["", "", ""] as const,
};

export const surpriseQuestion: Question = {
  id: 100,
  child: "Ezra",
  prompt: "Placeholder surprise: which child is named Ezra?",
  choices: ["Child 1", "Child 2", "Child 3", "Ezra"],
  answer: "Ezra",
  prize: 15,
};

export function memoryStopAt(index: number) {
  return memoryStops.find((stop) => stop.index === index);
}

export function memoryImageSrc(image: string) {
  if (!image) return `${import.meta.env.BASE_URL}memory-placeholder.svg`;
  if (image.startsWith("http") || image.startsWith("/")) return image;
  return `${import.meta.env.BASE_URL}${image}`;
}

export const copy = {
  welcomeLead:
    "Roll two dice, travel the Christmas board, and answer a question on each property. Right answers add money. The first mystery gift sends you to jail. Later jail trips ask a surprise question. Memory Lane stops show a picture.",
  mysteryTitle: "Mystery prize!",
  mysteryLead: "You unwrap the parcel… and it is a one-way ticket to jail.",
  jailTitle: "You're in jail",
  jailLead: "You need to roll a double to get out.",
  jailFailLead: "Not a double. You stay in jail.",
  rescueLead:
    "Her 4 kids have broken her out of jail and taken her away in a helicopter: Child 1, Child 2, Child 3, and Ezra.",
  restLead: "A quiet Christmas stop. Catch your breath, then roll again.",
  jailVisitLead: "Just visiting. Nobody is keeping you here, so you can roll again.",
  finishLead: "That is the end of this Christmas trip around the board.",
};

export function money(amount: number): string {
  return `${currency}${amount}`;
}

export function questionById(id: number): Question {
  const found = questions.find((q) => q.id === id);
  if (!found) throw new Error(`Missing question ${id}`);
  return found;
}

export function nextPropertyIndex(from: number): number {
  for (let step = 1; step <= board.length; step += 1) {
    const index = (from + step) % board.length;
    if (board[index]?.kind === "property") return index;
  }
  return from;
}
