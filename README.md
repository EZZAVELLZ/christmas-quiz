# Christmas Board

A Christmas gift for Mum. She rolls two dice around a festive board, answers family questions beside the board, and collects a running prize total shown as Money in the bank. Every place is visited once before the final stop, Hawkesyard road.

## Edit questions, money, and spaces

All questions, answers, prizes, board names, and jail copy live in [`src/data/quiz.ts`](src/data/quiz.ts).

- Place questions live in `stopForPlace`. Brownies still uses the placeholder prompt.
- Newquay is the board spelling. Kingsbury girls school asks for Roberta. Penns Lane asks for Tina Turner as a typed answer, and capital letters do not matter. Tamworth asks which country the exchange student swap was in, and the answer is France. Gunter Primary School marks Peter Pan as correct. The Albufiera space asks what the family witnessed in Albufeira, and car crash is correct. Warwick Castle is a multi-select: Ice skating, Bird show, and Meet elves are correct, and she must pick every correct activity and none of the wrong ones. Jousting on horse is wrong because that's dangerous, and Execution is wrong, although would be good. Handsworth college is a thank-you with no question, and Continue pays the same landing prize as Paget Primary School. Wacky Warehouse asks which bone Ezra broke, and left wrist is correct. Alton Towers asks "What is Nathaniel's favourite ride?" Wickerman is correct. The other choices are Storm Force 10, Th13teen, and Battle Galleons. Crete asks "What was the name of the turtle lake you took us to in Crete?" and Lake Kournas is correct. That stop shows the Crete photo with the question, the same way Pete's Sew Good shows its shop photo. Scouts asks which knot Nathaniel learned and got a badge for, and reef knot is correct. That stop shows the Scouts photo with the question, the same way Pete's Sew Good shows its shop photo. Cyprus asks "What was our favourite drink in Cyprus?" There is no typed answer. Mum taps "I got it right", and that button counts as correct. Penns Lane Primary School asks "Sophia did what after school activity in year 6 at Penns Lane Primary School?" and cheer leading is correct. Sunshine Kids Club asks "How many of us used to go to Sunshine Kids Club?" and 5 is correct. After that correct answer it shows "Technically you were #5 when you picked up an extra job for us. Thanks again for always working hard and never complaining to make life easy for us." Pete's Sew Good asks how much profit the first day made in 2013, and £10 is correct. That stop shows the Pete's Sew Good photo with the question and, after a correct answer, the thank-you note. Yenton Primary School has no question. It shows the photo in `public/yenton-nathaniel.jpg` and Continue pays the same landing prize as the other opening stops. Disneyland Paris is now The Theatre. It asks "What is Mica's favourite theatre show?" and Cats is correct. The other choices are Wicked, Hamilton, and Phantom of the Opera. A correct answer pays a normal small stop prize. Four Oaks is now Evesham. Landing there shows the boat-trip message and pays £25, with no quiz.
- The board token is the cut-out player picture in `public/player-marker.png`. It hops once onto each space as Mum moves, instead of sliding.
- Hawkesyard road is the last space before Start. After the helicopter rescue, the cut-out family helicopter in `public/helicopter.png` flies Mum from Jail back to Start. Hawkesyard has no trivia. It shows the cut-out family picture in `public/hawkesyard-family.png` with "Finally home. Thank you for being the best mom ever and here is a little token of appreciation.", flashes confetti, and the bank counts up to £551, growing and glowing green.
- Butlins is now a mystery parcel. After the scripted jail, each mystery landing asks the next question in `mysteryQuestions`. Jane Goodall and the Hamilton lyric are answered by Mum and judged by the family, and she is told if she is correct. The French seam and notches answers are typed, and capital letters do not matter. The letter, Bu, and Simba questions are multiple choice.
- Every named place is visited once, and never again, before Hawkesyard road. Each Memory Lane stop is also visited once. The old 12-landing cap is gone so the trip can visit every place.
- Throwback photos are not on the board yet.
- Scouts, Cyprus, The Theatre, 50p stall, Cat Distribution Centre, Alton Towers, Warwick Castle, Sunshine Kids Club, and Mediterranean Cruise are question places. Mediterranean Cruise shows a boat. Alton Towers is the bottom-right corner. The Theatre is the top-right corner. St Dominics, Haven, and Disneyland Paris are not on the board. Each remaining place appears once.
- A correct answer on the first ten question stops pays the matching amount in `stopPrizes`. Those amounts are small and uneven, and they sum to £189.65, so the bank is about £190 when Mum goes to jail on turn 11. Evesham pays £25 instead of that stop's amount. The tenth opening stop then pays whatever is still needed to reach £189.65, and the tenth roll does not land on Evesham. After the helicopter restores that bank, the helicopter flies her to Start. Later correct answers pay the uneven amounts in `laterPrizes`. Evesham still pays £25. The Theatre pays a normal small stop prize. The last place before Hawkesyard road pays whatever is still needed to reach £350. Mystery questions pay £0. Memory Lane pays £0. Hawkesyard road then counts the bank up from £350 to £551.
- Children are currently named `Child 1`, `Child 2`, `Child 3`, and `Ezra`.
- The first ten rolls are random, and each lands on a named place that asks a question. The eleventh roll lands on a mystery gift and sends Mum to jail. She needs a double to leave and misses three times. A popup says she must spend 80% of her money, the bank falls to 20% and turns red, then Child 1, Child 2, Child 3, and Ezra save her by helicopter and the money rises back to the full amount and turns green.
- After that first jail visit, later mystery landings cycle through `mysteryQuestions`, one question per landing. A later jail landing is just visiting.
- Memory Lane stops are board spaces 5, 15, 25, and 35. After the jail rescue, the trip lands on each Memory Lane once. City Hospital, 17/08/1997, shows `public/memory-1997.jpg`. Good Hope Hospital, 28/04/1999, shows both `public/memory-1999.jpg` and `public/memory-1999-2.jpg`. Good Hope Hospital, 10/12/2004, shows `public/memory-2004.jpg`. Good Hope Hospital, 07/03/2013, shows `public/memory-2013.jpg`. Leave `image` empty to keep the placeholder, or put a picture in `public/` and set `image` to that filename. Memory Lane pays £0.
- The Theatre asks "What is Mica's favourite theatre show?" Cats is correct. A correct answer pays a normal small stop prize.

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
