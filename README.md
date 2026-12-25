# Christmas Board

A Christmas gift for Mum. She rolls two dice around a festive board, answers family questions beside the board, and collects a running prize total shown as Money in the bank. The trip lasts at most 12 landings.

## Edit questions, money, and spaces

All questions, answers, prizes, board names, and jail copy live in [`src/data/quiz.ts`](src/data/quiz.ts).

- Place questions live in `stopForPlace`. Places without a finished question still use the placeholder prompts.
- Newquay is the board spelling. Kingsbury girls school asks for Roberta. Penns Lane asks for Tina Turner as a typed answer, and capital letters do not matter. Tamworth asks which country the exchange student swap was in, and the answer is France. Gunter Primary School marks Peter Pan as correct. The Albufiera space asks what the family witnessed in Albufeira, and car crash is correct. Warwick Castle is a multi-select: Ice skating, Bird show, and Meet elves are correct, and she must pick every correct activity and none of the wrong ones. Jousting on horse is wrong because that's dangerous, and Execution is wrong, although would be good. Handsworth college is a thank-you with no question, and Continue pays the same landing prize as Paget Primary School. Wacky Warehouse asks which bone Ezra broke, and left wrist is correct. Alton Towers asks "What is Nathaniel's favourite ride?" and keeps placeholder choices until Ezra sends the real answers. Four Oaks is now Evesham. Landing there shows the boat-trip message and pays £25, with no quiz.
- The board token is the cut-out player picture in `public/player-marker.png`. It hops once onto each space as Mum moves, instead of sliding.
- Hawkesyard road is the last space before Start. After the helicopter rescue, the cut-out helicopter in `public/helicopter.png` flies Mum from Jail to Hawkesyard road.
- Throwback photos are not on the board yet.
- Sunshine Kids Club, Scouts, 50p stall, Cat Distribution Centre, Alton Towers, Warwick Castle, and Mediterranean Cruise are question places. Mediterranean Cruise shows a boat. Alton Towers is the bottom-right corner. St Dominics and Haven are not on the board. Each remaining place appears once.
- A correct answer on the first ten question stops pays the matching amount in `stopPrizes`. Those amounts are small and uneven, and they sum to £189.65, so the bank is about £190 when Mum goes to jail on turn 11. Evesham pays £25 instead of that stop's amount. The tenth opening stop then pays whatever is still needed to reach £189.65, and the tenth roll does not land on Evesham. After the helicopter restores that bank, the helicopter flies her to Hawkesyard road, the space just before Start. A correct Hawkesyard answer sets the bank to £551 rather than adding £551 on top. The story path does not land on Memory Lane or Disneyland Paris before the finale. Memory Lane and the surprise question pay £0. Disneyland Paris pays £50 if it is landed on outside that story path.
- Children are currently named `Child 1`, `Child 2`, `Child 3`, and `Ezra`.
- The first ten rolls are random, and each lands on a named place that asks a question. The eleventh roll lands on a mystery gift and sends Mum to jail. She needs a double to leave and misses three times. A popup says she must spend 80% of her money, the bank falls to 20% and turns red, then Child 1, Child 2, Child 3, and Ezra save her by helicopter and the money rises back to the full amount and turns green.
- After that first jail visit, a later mystery or jail landing asks the surprise question in `surpriseQuestion`.
- Memory Lane stops are board spaces 5, 15, 25, and 35. Each stop in `memoryStops` shows a hospital name and date. Leave `image` empty to keep the placeholder, or put a picture in `public/` and set `image` to that filename.
- Landing on Disneyland Paris awards the prize in `disneylandParis` and shows its photo slots. Leave a photo empty to keep the placeholder, or put a picture in `public/` and set that slot to the filename.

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
