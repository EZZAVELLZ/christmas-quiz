# Christmas Board

A Christmas gift for Mum. She rolls the dice around a festive Monopoly-style board, answers placeholder questions about her four children, and collects a running prize total.

## Edit questions, money, and spaces

All questions, answers, prizes, board names, and jail copy live in [`src/data/quiz.ts`](src/data/quiz.ts).

- Replace the placeholder prompts and answers with real family facts.
- Keep 12 questions. Property spaces reuse those questions around the denser board.
- Give each question a prize amount. Different questions can pay different amounts.
- Children are currently named `Child 1`, `Child 2`, `Child 3`, and `Ezra`.
- Mystery spaces send Mum to jail. After her children break her out, she continues to the next property.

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
