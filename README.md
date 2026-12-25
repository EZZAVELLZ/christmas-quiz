# Christmas Board

A Christmas gift for Mum. She rolls two dice around a festive board, answers placeholder questions about her four children beside the board, and collects a running prize total shown as Money in the bank. The trip lasts at most 12 landings.

## Edit questions, money, and spaces

All questions, answers, prizes, board names, and jail copy live in [`src/data/quiz.ts`](src/data/quiz.ts).

- Replace the placeholder prompts and answers with real family facts.
- Keep 12 questions. Property spaces reuse those questions around the denser board.
- Give each question a prize amount. Different questions can pay different amounts.
- Children are currently named `Child 1`, `Child 2`, `Child 3`, and `Ezra`.
- The fifth roll lands on a mystery gift and sends Mum to jail. She needs a double to leave, misses three times, then Child 1, Child 2, Child 3, and Ezra break her out by helicopter.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The production build uses the GitHub Pages base path `/christmas-quiz/`.
