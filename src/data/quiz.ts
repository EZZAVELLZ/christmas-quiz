/**
 * Edit this file to replace placeholders with real questions, answers, and money.
 * Keep exactly 12 questions. Each question prize must be a different amount.
 * Children are named with placeholders only: Child 1, Child 2, Child 3, and Ezra.
 */

export const currency = "£";

export const gift = {
  title: "Christmas Quiz",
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

export const wheelGame = {
  title: "Spin the wheel",
  intro: "Give the Christmas wheel a spin. Wherever it lands, that prize is yours.",
  slices: [
    { label: "£10", amount: 10 },
    { label: "£25", amount: 25 },
    { label: "£15", amount: 15 },
    { label: "£40", amount: 40 },
    { label: "£20", amount: 20 },
    { label: "£50", amount: 50 },
    { label: "£30", amount: 30 },
    { label: "£75", amount: 75 },
  ],
};

export const coinGame = {
  title: "Coin push",
  intro:
    "Like Tipping Point: tap Push and watch the shelf. Every coin that falls off the front edge adds money.",
  coinValue: 5,
  pushes: 6,
  startCoins: 10,
};

export const mazeGame = {
  title: "Christmas maze",
  intro: "Steer through the maze with the arrows. A prize waits at the end.",
  prize: 35,
};

export type FlowStep =
  | { type: "question"; questionId: number }
  | { type: "wheel" }
  | { type: "coins" }
  | { type: "maze" };

/** Mix of questions and games. Edit the order here if you like. */
export const flow: FlowStep[] = [
  { type: "question", questionId: 1 },
  { type: "question", questionId: 2 },
  { type: "question", questionId: 3 },
  { type: "wheel" },
  { type: "question", questionId: 4 },
  { type: "question", questionId: 5 },
  { type: "coins" },
  { type: "question", questionId: 6 },
  { type: "question", questionId: 7 },
  { type: "question", questionId: 8 },
  { type: "maze" },
  { type: "question", questionId: 9 },
  { type: "question", questionId: 10 },
  { type: "question", questionId: 11 },
  { type: "question", questionId: 12 },
];

export function money(amount: number): string {
  return `${currency}${amount}`;
}

export function questionById(id: number): Question {
  const found = questions.find((q) => q.id === id);
  if (!found) throw new Error(`Missing question ${id}`);
  return found;
}
