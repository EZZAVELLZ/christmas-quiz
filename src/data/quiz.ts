/**
 * Edit this file to replace placeholders with real questions, answers, money, and board names.
 * Keep 12 questions. Each question prize can be a different amount.
 * Children are named with placeholders only: Child 1, Child 2, Child 3, and Ezra.
 */

export const currency = "£";

export const gift = {
  title: "Christmas Board",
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

export type SpaceKind = "start" | "property" | "mystery" | "jail" | "rest";

export type BoardSpace = {
  name: string;
  shortName: string;
  kind: SpaceKind;
  questionId?: number;
  color?: string;
};

/**
 * 20 spaces, clockwise from Christmas Eve.
 * Property spaces use questionId to pick a question from the list above.
 * Mystery spaces send Mum to jail.
 */
export const board: BoardSpace[] = [
  { name: "Christmas Eve", shortName: "Start", kind: "start" },
  { name: "Stocking Lane", shortName: "Stocking", kind: "property", questionId: 1, color: "#b4232c" },
  { name: "Holly Close", shortName: "Holly", kind: "property", questionId: 2, color: "#b4232c" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Mistletoe Mews", shortName: "Mistletoe", kind: "property", questionId: 3, color: "#b4232c" },
  { name: "Jail", shortName: "Jail", kind: "jail" },
  { name: "Gingerbread Gate", shortName: "Ginger", kind: "property", questionId: 4, color: "#1f7a45" },
  { name: "Candy Cane Court", shortName: "Candy", kind: "property", questionId: 5, color: "#1f7a45" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Tinsel Terrace", shortName: "Tinsel", kind: "property", questionId: 6, color: "#1f7a45" },
  { name: "Hot Cocoa Stop", shortName: "Cocoa", kind: "rest" },
  { name: "Pudding Place", shortName: "Pudding", kind: "property", questionId: 7, color: "#1d4e89" },
  { name: "Bauble Boulevard", shortName: "Bauble", kind: "property", questionId: 8, color: "#1d4e89" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Sleigh Street", shortName: "Sleigh", kind: "property", questionId: 9, color: "#1d4e89" },
  { name: "Carol Corner", shortName: "Carols", kind: "rest" },
  { name: "Wreath Way", shortName: "Wreath", kind: "property", questionId: 10, color: "#d4a017" },
  { name: "Starlight Square", shortName: "Starlight", kind: "property", questionId: 11, color: "#d4a017" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "North Pole Road", shortName: "North Pole", kind: "property", questionId: 12, color: "#d4a017" },
];

export const jailIndex = board.findIndex((space) => space.kind === "jail");

export const copy = {
  welcomeLead:
    "Roll the dice, travel the Christmas board, and answer a question on each property. Right answers add money. Mystery parcels send you to jail, and your four children will break you out.",
  mysteryTitle: "Mystery prize!",
  mysteryLead: "You unwrap the parcel… and it is a one-way ticket to jail.",
  jailTitle: "You're in jail",
  jailLead: "Don't worry. Your four children are on the way to break you out.",
  rescueLead: "The children pick the lock, share a hug, and send you on to the next property.",
  restLead: "A quiet Christmas stop. Catch your breath, then roll again.",
  jailVisitLead: "Just visiting. Nobody is keeping you here, so you can roll again.",
  finishLead: "You made it all the way round the Christmas board.",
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
