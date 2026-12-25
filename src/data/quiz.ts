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

export type SpaceKind = "start" | "property" | "mystery" | "jail" | "rest";

export type BoardSpace = {
  name: string;
  shortName: string;
  kind: SpaceKind;
  questionId?: number;
  color?: string;
};

/**
 * 40 spaces, 11 along each side including the corners.
 * Clockwise from Christmas Eve at the bottom-left.
 * Property spaces use questionId to pick a question from the list above.
 * Mystery spaces send Mum to jail.
 */
export const board: BoardSpace[] = [
  { name: "Christmas Eve", shortName: "Start", kind: "start" },
  { name: "Stocking Lane", shortName: "Stocking", kind: "property", questionId: 1, color: "#8d4b32" },
  { name: "Holly Close", shortName: "Holly", kind: "property", questionId: 2, color: "#8d4b32" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Mistletoe Mews", shortName: "Mistletoe", kind: "property", questionId: 3, color: "#7ec8e3" },
  { name: "Pine Needle Path", shortName: "Pine", kind: "property", questionId: 4, color: "#7ec8e3" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Ribbon Row", shortName: "Ribbon", kind: "property", questionId: 5, color: "#7ec8e3" },
  { name: "Icicle Inlet", shortName: "Icicle", kind: "property", questionId: 6, color: "#7ec8e3" },
  { name: "Garland Grove", shortName: "Garland", kind: "property", questionId: 7, color: "#7ec8e3" },
  { name: "Jail", shortName: "Jail", kind: "jail" },
  { name: "Gingerbread Gate", shortName: "Ginger", kind: "property", questionId: 8, color: "#c4519a" },
  { name: "Candy Cane Court", shortName: "Candy", kind: "property", questionId: 9, color: "#c4519a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Tinsel Terrace", shortName: "Tinsel", kind: "property", questionId: 10, color: "#c4519a" },
  { name: "Plum Pudding Place", shortName: "Plum", kind: "property", questionId: 11, color: "#e08a2c" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Cinnamon Close", shortName: "Cinnamon", kind: "property", questionId: 12, color: "#e08a2c" },
  { name: "Nutmeg Nook", shortName: "Nutmeg", kind: "property", questionId: 1, color: "#e08a2c" },
  { name: "Clove Crescent", shortName: "Clove", kind: "property", questionId: 2, color: "#e08a2c" },
  { name: "Hot Cocoa Stop", shortName: "Cocoa", kind: "rest" },
  { name: "Pudding Place", shortName: "Pudding", kind: "property", questionId: 3, color: "#d64545" },
  { name: "Bauble Boulevard", shortName: "Bauble", kind: "property", questionId: 4, color: "#d64545" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Sleigh Street", shortName: "Sleigh", kind: "property", questionId: 5, color: "#d64545" },
  { name: "Starlight Square", shortName: "Star", kind: "property", questionId: 6, color: "#f0d24a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Lantern Lane", shortName: "Lantern", kind: "property", questionId: 7, color: "#f0d24a" },
  { name: "Bell Tower Bend", shortName: "Bell", kind: "property", questionId: 8, color: "#f0d24a" },
  { name: "Choir Court", shortName: "Choir", kind: "property", questionId: 9, color: "#f0d24a" },
  { name: "Carol Corner", shortName: "Carols", kind: "rest" },
  { name: "Wreath Way", shortName: "Wreath", kind: "property", questionId: 10, color: "#3f9a4a" },
  { name: "Fir Tree Fold", shortName: "Fir", kind: "property", questionId: 11, color: "#3f9a4a" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Angel Avenue", shortName: "Angel", kind: "property", questionId: 12, color: "#3f9a4a" },
  { name: "North Pole Road", shortName: "North Pole", kind: "property", questionId: 1, color: "#2f6fbf" },
  { name: "Mystery Parcel", shortName: "Mystery", kind: "mystery" },
  { name: "Snowflake Street", shortName: "Snowflake", kind: "property", questionId: 2, color: "#2f6fbf" },
  { name: "Present Parade", shortName: "Present", kind: "property", questionId: 3, color: "#2f6fbf" },
  { name: "Yuletide Yard", shortName: "Yuletide", kind: "property", questionId: 4, color: "#2f6fbf" },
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
