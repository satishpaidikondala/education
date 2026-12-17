import type { InterviewPuzzle } from '../types';

export const INTERVIEW_PUZZLES: InterviewPuzzle[] = [
  {
    puzzle_id: 'puz-01',
    title: '25 Horses — Minimum Races for Top 3',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'You have 25 horses and a race track with 5 lanes (no stopwatch). Find the fastest 3 horses in the minimum number of races.',
    hint_text: 'Run 5 group races first, then race the 5 group winners to eliminate entire groups.',
    solution_md:
      '**Answer: 7 races.**\n1. Races 1-5: Split into 5 groups of 5 (A-E). Keep order in each.\n2. Race 6: Race the 5 winners (`A1, B1, C1, D1, E1`). Suppose `A1 > B1 > C1 > D1 > E1`. `A1` is #1 overall. Eliminate groups D and E.\n3. Race 7: Race the 5 remaining contenders for #2 and #3: `{A2, A3, B1, B2, C1}`.',
    company_tags: ['TCS Digital', 'Infosys SP', 'Amazon'],
  },
  {
    puzzle_id: 'puz-02',
    title: 'Two Eggs & 100 Floors',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'You have 2 identical eggs and a 100-floor building. Find the highest floor from which an egg can drop without breaking in the minimum worst-case drops.',
    hint_text: 'Decrease step size by 1 after every drop so worst-case total drops stay balanced.',
    solution_md:
      '**Answer: 14 drops.** Solve `k(k + 1)/2 >= 100` -> `k = 14`. Drop at floors `14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100`. If Egg 1 breaks on any step, test sequentially from the previous safe floor with Egg 2.',
    company_tags: ['Infosys DSE', 'Accenture', 'Microsoft'],
  },
  {
    puzzle_id: 'puz-03',
    title: 'Bridge & Torch at Night',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'Four people take 1, 2, 5, and 10 minutes to cross a bridge. Max 2 can cross together with 1 torch, moving at the slower pace. Minimum time?',
    hint_text: 'Send the two slowest together while keeping the fast pair separated across turns.',
    solution_md:
      '**Answer: 17 minutes.**\n1. `1 + 2` cross (2m), `1` returns (1m).\n2. `5 + 10` cross (10m), `2` returns (2m).\n3. `1 + 2` cross (2m). Total = `2 + 1 + 10 + 2 + 2 = 17` minutes.',
    company_tags: ['TCS NQT', 'Cognizant', 'Wipro'],
  },
  {
    puzzle_id: 'puz-04',
    title: 'Measure 4 Liters Using 3L & 5L Jugs',
    category: 'Lateral Thinking',
    difficulty: 'Easy',
    problem_statement:
      'With unlimited water and unmarked 3-liter and 5-liter jugs, measure exactly 4 liters.',
    hint_text: 'Fill the 5L jug and pour into 3L first, or fill 3L twice into 5L.',
    solution_md:
      '**Answer:** Fill 5L -> pour into 3L (leaving 2L in 5L). Empty 3L, pour 2L into 3L. Refill 5L and pour 1L to top off 3L -> **4L remains in 5L jug**.',
    company_tags: ['TCS NQT', 'Accenture', 'Capgemini'],
  },
  {
    puzzle_id: 'puz-05',
    title: '3 Light Bulbs Outside Closed Room',
    category: 'Lateral Thinking',
    difficulty: 'Easy',
    problem_statement:
      'Three switches outside correspond to 3 incandescent bulbs inside a closed room. You may enter the room only once. How do you map switches to bulbs?',
    hint_text: 'Incandescent bulbs produce heat as well as light.',
    solution_md:
      'Turn Switch 1 ON for 5 minutes, then turn it OFF. Turn Switch 2 ON and enter. **Lit bulb = Switch 2**, **Warm unlit bulb = Switch 1**, **Cold unlit bulb = Switch 3**.',
    company_tags: ['Infosys', 'TCS', 'Deloitte'],
  },
  {
    puzzle_id: 'puz-06',
    title: 'Gold Bar Divided for 7 Days of Work',
    category: 'Lateral Thinking',
    difficulty: 'Moderate',
    problem_statement:
      'Pay a worker 1/7th of a gold bar each day for 7 days using at most 2 cuts on the bar.',
    hint_text: 'Use binary weights (1, 2, 4) and ask for change.',
    solution_md:
      '**Cut into segments of length 1, 2, and 4** (2 cuts).\nDay 1: Give 1. Day 2: Give 2, take back 1. Day 3: Give 1. Day 4: Give 4, take back 1+2. Continue similarly through Day 7.',
    company_tags: ['Infosys SP', 'TCS Digital'],
  },
  {
    puzzle_id: 'puz-07',
    title: 'Poisoned Wine Bottle & 10 Testers',
    category: 'Strategy',
    difficulty: 'Difficult',
    problem_statement:
      '1 out of 1000 wine bottles is poisoned (kills in 24h). You have 24 hours and 10 testers. How do you find the poisoned bottle?',
    hint_text: '2^10 = 1024. Label each bottle in 10-bit binary.',
    solution_md:
      'Number bottles `0` to `999` in 10-bit binary. Tester `i` drinks a drop from every bottle where bit `i` is `1`. After 24h, the subset of testers affected forms the exact binary index of the poisoned bottle.',
    company_tags: ['Amazon', 'Infosys SP', 'TCS Prime'],
  },
  {
    puzzle_id: 'puz-08',
    title: 'Mislabelled Fruit Jars',
    category: 'Lateral Thinking',
    difficulty: 'Easy',
    problem_statement:
      'Three jars labeled "Apples", "Oranges", and "Mixed" are ALL labeled incorrectly. Pick 1 fruit from 1 jar to fix every label.',
    hint_text: 'Start with the jar labeled "Mixed".',
    solution_md:
      'Pick from the **"Mixed"** jar. Since its label is wrong, if you pull an Apple, that jar MUST be Apples. Then the jar labeled "Oranges" cannot be Oranges (wrong label) or Apples (already found), so it is Mixed, leaving the third as Oranges.',
    company_tags: ['Accenture', 'TCS NQT', 'Deloitte'],
  },
  {
    puzzle_id: 'puz-09',
    title: 'Heavy Ball Among 8 Balls in 2 Weighings',
    category: 'Strategy',
    difficulty: 'Easy',
    problem_statement:
      '8 identical-looking balls; 1 is slightly heavier. Find the heavier ball in just 2 weighings on a balance scale.',
    hint_text: 'Divide into groups of 3, 3, and 2.',
    solution_md:
      'Weigh `3 vs 3`. If balanced, weigh the remaining `1 vs 1` (2nd weighing). If unbalanced, take the heavier group of 3 and weigh `1 vs 1`: heavier side wins, or if equal, the 3rd ball is heavier.',
    company_tags: ['TCS NQT', 'Wipro', 'Cognizant'],
  },
  {
    puzzle_id: 'puz-10',
    title: 'Monty Hall Three-Door Switch',
    category: 'Probability',
    difficulty: 'Easy',
    problem_statement:
      'You pick 1 of 3 doors (1 car, 2 goats). The host opens another door showing a goat and lets you switch. Should you switch?',
    hint_text: 'Switching transfers the 2/3 probability mass of the two unchosen doors.',
    solution_md:
      '**Always switch.** Initial pick has `1/3` chance of car; the other two doors combine for `2/3`. Opening a goat door concentrates that `2/3` chance on the single remaining unopened door.',
    company_tags: ['Deloitte', 'Infosys', 'Accenture'],
  },
  {
    puzzle_id: 'puz-11',
    title: 'Camel & 3000 Bananas Across 1000 km',
    category: 'Strategy',
    difficulty: 'Difficult',
    problem_statement:
      'A camel carries max 1000 bananas and eats 1 banana per km walked (even returning). Max bananas delivered across a 1000 km desert from 3000 starting bananas?',
    hint_text: 'Use intermediate drop points where load shrinks by 1000 bananas at a time.',
    solution_md:
      '**Answer: 533 bananas.**\n- Leg 1 (3000 -> 2000): 5 one-way trips (5 bananas/km) -> `1000 / 5 = 200 km`.\n- Leg 2 (2000 -> 1000): 3 trips (3 bananas/km) -> `1000 / 3 = 333.33 km`.\n- Final `1000 - 533.33 = 466.67 km` -> `1000 - 467 = 533` bananas remain.',
    company_tags: ['Amazon', 'TCS Prime', 'Infosys SP'],
  },
  {
    puzzle_id: 'puz-12',
    title: 'Two Burning Ropes — Measure 45 Minutes',
    category: 'Lateral Thinking',
    difficulty: 'Easy',
    problem_statement:
      'Two uneven ropes each burn in 60 minutes. How do you measure exactly 45 minutes?',
    hint_text: 'Light one rope from both ends simultaneously.',
    solution_md:
      'Light Rope A at **both ends** and Rope B at **one end**. When Rope A finishes (30m), Rope B has 30m left—immediately light Rope B\'s other end so it finishes in `30/2 = 15m`. Total = **45 minutes**.',
    company_tags: ['TCS NQT', 'Infosys', 'Accenture'],
  },
  {
    puzzle_id: 'puz-13',
    title: 'Defective Pill Bottle in 1 Weighing',
    category: 'Lateral Thinking',
    difficulty: 'Moderate',
    problem_statement:
      '5 bottles of pills; normal pills weigh 10g, 1 bottle has 9g pills. Find the defective bottle in 1 weighing on a digital scale.',
    hint_text: 'Take a distinct number of pills from each bottle.',
    solution_md:
      'Take `i` pills from Bottle `i` (`1+2+3+4+5 = 15` pills total). Expected normal weight = `150g`. The deficit `150 - actual_weight` equals the exact defective bottle index.',
    company_tags: ['TCS Digital', 'Infosys', 'Cognizant'],
  },
  {
    puzzle_id: 'puz-14',
    title: '3 Ants on a Triangle Collision Probability',
    category: 'Probability',
    difficulty: 'Easy',
    problem_statement:
      '3 ants sit on vertices of an equilateral triangle and walk along random edges at the same speed. Probability that no two collide?',
    hint_text: 'Count the clockwise-only and counterclockwise-only configurations.',
    solution_md:
      '**Answer: 2 / 8 = 1/4 (25%).** Total direction combos = `2^3 = 8`. Only 2 combos avoid collision: all clockwise or all counterclockwise.',
    company_tags: ['Infosys DSE', 'Deloitte', 'Amazon'],
  },
  {
    puzzle_id: 'puz-15',
    title: '100 Doors Toggled by Factor Passes',
    category: 'Lateral Thinking',
    difficulty: 'Easy',
    problem_statement:
      '100 closed doors. Person `k` toggles every `k`-th door (`k = 1..100`). Which doors stay open at the end?',
    hint_text: 'A door stays open iff it has an odd number of divisors.',
    solution_md:
      '**Answer: Perfect squares (`1, 4, 9, 16, 25, 36, 49, 64, 81, 100` — 10 doors).** Only perfect squares have an odd count of positive divisors.',
    company_tags: ['TCS NQT', 'Accenture', 'Infosys'],
  },
  {
    puzzle_id: 'puz-16',
    title: 'Cut Round Cake into 8 Equal Pieces in 3 Cuts',
    category: 'Lateral Thinking',
    difficulty: 'Easy',
    problem_statement: 'Divide a cylindrical cake into 8 equal pieces using only 3 straight knife cuts.',
    hint_text: 'Think in 3 dimensions, not just 2D top-down.',
    solution_md:
      'Make 2 perpendicular vertical cuts (`+` shape -> 4 quarters), then 1 horizontal cut across the middle equator to slice top and bottom halves (**8 equal pieces**).',
    company_tags: ['TCS NQT', 'Wipro', 'Capgemini'],
  },
  {
    puzzle_id: 'puz-17',
    title: 'Two Trains & Flying Bird Distance',
    category: 'Probability',
    difficulty: 'Moderate',
    problem_statement:
      'Two trains 100 km apart approach each other at 50 km/h each. A bird flies back and forth between them at 75 km/h until they meet. Total distance flown by bird?',
    hint_text: 'Compute total collision time first rather than summing an infinite series.',
    solution_md:
      '**Answer: 75 km.** Relative speed = `50 + 50 = 100 km/h`, so trains collide in `100 / 100 = 1 hour`. Bird flies at `75 km/h` for `1 hour` = **75 km**.',
    company_tags: ['Infosys', 'TCS', 'Deloitte'],
  },
  {
    puzzle_id: 'puz-18',
    title: 'Chocolate Bar Breaks for m x n Grid',
    category: 'Strategy',
    difficulty: 'Easy',
    problem_statement:
      'Minimum straight breaks needed to split an `m x n` chocolate bar into `m * n` unit squares (no stacking allowed)?',
    hint_text: 'Every break increases the total number of pieces by exactly 1.',
    solution_md:
      '**Answer: `m * n - 1` breaks.** Starting from 1 piece, each single break splits 1 piece into 2 (net +1 piece), so reaching `m*n` pieces always takes `m*n - 1` breaks.',
    company_tags: ['Accenture', 'Cognizant', 'Infosys'],
  },
  {
    puzzle_id: 'puz-19',
    title: 'Biased Coin to Fair Flip (Von Neumann)',
    category: 'Probability',
    difficulty: 'Moderate',
    problem_statement:
      'Given a coin with unknown Heads bias `p != 0.5`, simulate a strictly 50/50 fair outcome.',
    hint_text: 'Toss twice and compare HT vs TH.',
    solution_md:
      'Toss twice: `P(HT) = p(1-p)` and `P(TH) = (1-p)p` — strictly equal! Return **Heads on HT**, **Tails on TH**, and repeat if `HH` or `TT`.',
    company_tags: ['Amazon', 'Infosys SP', 'Deloitte'],
  },
  {
    puzzle_id: 'puz-20',
    title: '100 Prisoners Red & Blue Hat Parity',
    category: 'Strategy',
    difficulty: 'Difficult',
    problem_statement:
      '100 prisoners in a single-file line each wear a random Red or Blue hat, seeing only those ahead. Going back-to-front, each guesses their own color once. Max guaranteed survivors?',
    hint_text: 'The last prisoner can communicate odd/even parity of Red hats seen ahead.',
    solution_md:
      '**Answer: 99 guaranteed survivors** (50% chance for the back-most prisoner). Prisoner 100 says "Red" iff there is an odd number of Red hats ahead. Every next prisoner compares parity seen vs heard to deduce their exact hat color.',
    company_tags: ['TCS Prime', 'Infosys SP', 'Google'],
  },
  {
    puzzle_id: 'puz-21',
    title: '100 Coins Blindfolded Split',
    category: 'Lateral Thinking',
    difficulty: 'Moderate',
    problem_statement:
      '100 coins on a table in pitch darkness: 10 are Heads, 90 are Tails. Split them into two piles with the same number of Heads.',
    hint_text: 'Pick 10 coins and flip all 10.',
    solution_md:
      'Pick any **10 coins** into Pile A and leave 90 in Pile B. If Pile A had `h` Heads, Pile B has `10 - h` Heads. Now **flip all 10 coins in Pile A** — Pile A now has `10 - h` Heads, matching Pile B!',
    company_tags: ['Infosys DSE', 'TCS Digital', 'Accenture'],
  },
  {
    puzzle_id: 'puz-22',
    title: 'Ratio of Boys/Girls Stopping After First Boy',
    category: 'Probability',
    difficulty: 'Moderate',
    problem_statement:
      'Every family in a town has children until they have 1 boy, then stops. Assuming 50/50 birth odds, what is the town\'s long-term boy-to-girl ratio?',
    hint_text: 'Check expected value of independent 50/50 births across all pregnancies.',
    solution_md:
      '**Answer: 1 : 1 (50% boys, 50% girls).** Every individual birth has independent 50% boy / 50% girl odds regardless of stopping rule (`1/2 + 1/4 + 1/8 + ... = 1` expected girl per family alongside 1 boy).',
    company_tags: ['Deloitte', 'Infosys SP', 'Amazon'],
  },
  {
    puzzle_id: 'puz-23',
    title: 'Mutilated Chessboard & 31 Dominoes',
    category: 'Lateral Thinking',
    difficulty: 'Moderate',
    problem_statement:
      'Remove two diagonally opposite corners from an 8x8 chessboard. Can 31 dominoes (1x2) cover the remaining 62 squares?',
    hint_text: 'Check the colors of the two removed corner squares.',
    solution_md:
      '**No — impossible.** Opposite corners share the same color (say both white), leaving 32 black and 30 white squares. Every domino covers 1 black + 1 white square, so 31 dominoes require equal color counts.',
    company_tags: ['TCS Prime', 'Infosys DSE'],
  },
  {
    puzzle_id: 'puz-24',
    title: 'Second Largest in Minimum Comparisons',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'Find both the maximum and second maximum among `n` distinct numbers in minimum pairwise comparisons.',
    hint_text: 'Only items that lost directly to the overall winner can be second best.',
    solution_md:
      '**Answer: `n + ceil(log2 n) - 2` comparisons.** Run a knockout tournament (`n - 1` matches) to crown the winner, then run a knockout only among the `ceil(log2 n)` opponents who lost directly to the winner (`ceil(log2 n) - 1` matches).',
    company_tags: ['Amazon', 'Infosys SP', 'TCS Digital'],
  },
  {
    puzzle_id: 'puz-25',
    title: 'Clock Hands Coincide Count in 24 Hours',
    category: 'Probability',
    difficulty: 'Easy',
    problem_statement:
      'How many times do the hour and minute hands of an analog clock coincide in 24 hours?',
    hint_text: 'They overlap 11 times every 12 hours, not 12.',
    solution_md:
      '**Answer: 22 times.** Between 11:00 and 1:00 they coincide only once (at 12:00), giving 11 overlaps per 12 hours = 22 times in 24 hours.',
    company_tags: ['TCS NQT', 'Accenture', 'Cognizant'],
  },
  {
    puzzle_id: 'puz-26',
    title: '8-Person Circular Seating Arrangement (Multi-Clue)',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'Eight friends A, B, C, D, E, F, G, and H sit around a circular table facing the center. A sits directly opposite B. E sits immediately to the left of A, while C sits immediately to the right of A. G sits second to the left of B, and F sits strictly between B and G. D does not sit opposite C. Who sits third to the left of C?',
    hint_text:
      'Fix A at position 0 (12 o-clock) and B at 4 (6 o-clock). Remember facing inward: left is clockwise (+1) and right is counter-clockwise (-1).',
    solution_md:
      '**Answer: D.**\n1. Clockwise positions `0..7` (left = `+1`, right = `-1`): fix `A = 0` and opposite `B = 4`.\n2. `E` is immediately left of `A` (`0 + 1 = 1`); `C` is immediately right of `A` (`0 - 1 = 7`).\n3. `G` is 2nd left of `B` (`4 + 2 = 6`); `F` sits strictly between `B(4)` and `G(6)` -> `F = 5`.\n4. Slots remaining: `2` and `3`. Since `D` is not opposite `C(7)` (not `3`), `D = 2` and `H = 3`.\n5. Order clockwise: `A, E, D, H, B, F, G, C`. Counting 3 seats left (clockwise) from `C(7)`: `A(0) -> E(1) -> D(2)` = **D**.',
    company_tags: ['TCS NQT', 'Infosys SE', 'Cognizant'],
  },
  {
    puzzle_id: 'puz-27',
    title: '3-Generation Family Tree & Married Couples',
    category: 'Lateral Thinking',
    difficulty: 'Moderate',
    problem_statement:
      'In a 7-member family (P, Q, R, S, T, U, V) with exactly two married couples across three generations: P is the grandfather of V. R is the only son of Q and is married to T. S is the unmarried sister of R. U is the daughter of T, and V is U\'s brother. How is S related to U?',
    hint_text: 'Lock married couple 1 (P-Q) in Gen 1, then trace R-T as Gen 2 parents of U and V.',
    solution_md:
      '**Answer: Paternal Aunt.**\n- Gen 1: Couple `P (Male) = Q (Female)`.\n- Gen 2: Their children are `R (Male, only son)` and `S (Female, unmarried sister)`. `R` is married to `T (Female)`.\n- Gen 3: Children of `R` and `T` are `V (Male)` and `U (Female)`.\n- Therefore, `S` is the sister of `U`\'s father (`R`) = **Paternal Aunt**.',
    company_tags: ['Infosys SE', 'Wipro', 'AMCAT'],
  },
  {
    puzzle_id: 'puz-28',
    title: '5-Engineer Sprint Domain Logic Grid',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'Five interns — Ravi, Meera, Karan, Neha, and Arjun — demo five modules (Cloud, Backend, ML, Security, Data) one per day from Monday to Friday. Meera presents Security on Wednesday. The ML demo is on Friday, and Ravi presents immediately before ML on Thursday. Karan presents strictly one day before the Cloud demo. Neha handles Cloud, and Arjun handles neither Data nor Backend. Which engineer presents on Monday and which module?',
    hint_text:
      'Fix Wednesday (Meera-Security), Thursday (Ravi), and Friday (ML) first, then place the consecutive Karan -> Cloud pair.',
    solution_md:
      '**Answer: Karan presents Backend on Monday.**\n1. Fixed slots: `Wed = Meera (Security)`, `Thu = Ravi`, `Fri = ML`.\n2. The only remaining consecutive two-day slot for `(Karan -> Cloud)` is `Mon -> Tue`, so **Mon = Karan** and **Tue = Cloud**.\n3. Neha handles Cloud -> **Tue = Neha (Cloud)**.\n4. Arjun sits in the only open person slot (**Fri = Arjun — ML**), leaving **Thu = Ravi (Data)** and **Mon = Karan (Backend)**.',
    company_tags: ['Infosys DSE', 'Accenture', 'Cognizant'],
  },
  {
    puzzle_id: 'puz-29',
    title: 'Dual Parallel Row Facing Arrangement',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'Eight candidates sit in two parallel rows of 4 facing each other. Row 1 (P, Q, R, S) sits facing South, while Row 2 (A, B, C, D) sits facing North directly opposite them. P sits at the East extreme end of Row 1 and faces D. Q sits strictly between P and R, placing S at the West extreme end. A sits directly opposite Q, and B sits immediately to the left of A (Row 2 North-facing perspective). Who sits directly opposite C?',
    hint_text:
      'Align both rows on West-to-East columns 1..4 so P and D share Column 4 and Q and A share Column 3.',
    solution_md:
      '**Answer: S sits opposite C.**\n- Align columns West -> East (`1..4`):\n  - Row 1 (South-facing): `[Col 1: S, Col 2: R, Col 3: Q, Col 4: P]`.\n  - Row 2 (North-facing): `D` faces `P` (`Col 4`), `A` faces `Q` (`Col 3`). North-facing left moves Westward (`Col 2`), giving `B = Col 2` and leaving `C = Col 1`.\n- Column 1 pairs **S** opposite **C**.',
    company_tags: ['TCS Digital', 'Infosys SE', 'AMCAT'],
  },
  {
    puzzle_id: 'puz-30',
    title: 'Campus Placement Conversion DI Caselet',
    category: 'Lateral Thinking',
    difficulty: 'Moderate',
    problem_statement:
      'Out of 600 final-year students across CSE, ECE, and ME branches: 40% are in CSE, 35% are in ECE, and the rest are in ME. 75% of CSE students, 60% of ECE students, and 40% of ME students received at least one job offer. Among all placed students, 1/6th (16.67%) received multiple offers. How many students received exactly one offer?',
    hint_text:
      'Compute branch totals (`240, 210, 150`) -> sum total placed students (`366`) -> take `5/6` for single offers.',
    solution_md:
      '**Answer: 305 students received exactly one offer.**\n- Branch headcounts: `CSE = 240`, `ECE = 210`, `ME = 150`.\n- Placed students: `0.75 * 240 = 180`, `0.60 * 210 = 126`, `0.40 * 150 = 60`.\n- Total placed = `180 + 126 + 60 = 366`.\n- Multiple-offer students = `366 / 6 = 61` -> Single-offer students = `366 - 61 = 305`.',
    company_tags: ['TCS NQT', 'Infosys DSE', 'Deloitte'],
  },
  {
    puzzle_id: 'puz-31',
    title: '7-Floor Building Allotment Deduction',
    category: 'Strategy',
    difficulty: 'Difficult',
    problem_statement:
      'Seven engineers (A, B, C, D, E, F, G) live on floors 1 to 7 of a building (ground = 1, top = 7). G lives on Floor 1 and C lives on Floor 4. Exactly two people live between C and F. B lives on an even-numbered floor immediately below E. A lives on a floor above D. On which floor does A live?',
    hint_text: 'Fix G=1 and C=4 first. Two floors between C(4) and F forces F=7 because Floor 1 is occupied by G.',
    solution_md:
      '**Answer: A lives on Floor 6 (bottom-to-top: 1-G, 2-B, 3-E, 4-C, 5-D, 6-A, 7-F).**\n1. `G = 1` and `C = 4`.\n2. Two people between `C(4)` and `F`: Floor `1` is occupied by `G`, forcing `F = 7`.\n3. Remaining floors `{2, 3, 5, 6}`: `B` must be on an even floor immediately below `E`. Floor `6` has `F` directly above it, forcing `B = 2` and `E = 3`.\n4. Remaining floors `{5, 6}` with `A` above `D` -> **A = Floor 6**, `D = Floor 5`.',
    company_tags: ['Infosys DSE', 'TCS Digital', 'Cognizant'],
  },
  {
    puzzle_id: 'puz-32',
    title: 'Semiconductor Fab Defect (Bayes Probability)',
    category: 'Probability',
    difficulty: 'Moderate',
    problem_statement:
      'In a chip fabrication plant, Line A produces 60% of total wafers with a 2% defect rate, while Line B produces 40% with a 5% defect rate. If a randomly sampled wafer tests defective, what is the probability that it came from Line B?',
    hint_text: 'Compute P(B and Defective) / [P(A and Defective) + P(B and Defective)].',
    solution_md:
      '**Answer: 5/8 (62.5%).**\n- `P(A ∩ D) = 0.60 * 0.02 = 0.012`.\n- `P(B ∩ D) = 0.40 * 0.05 = 0.020`.\n- `P(B | D) = 0.020 / (0.012 + 0.020) = 20 / 32 = 5/8 = 62.5%`.',
    company_tags: ['Infosys SP', 'TCS Prime', 'Deloitte'],
  },
  {
    puzzle_id: 'puz-33',
    title: 'Split-Lot Inventory Pricing Caselet',
    category: 'Lateral Thinking',
    difficulty: 'Moderate',
    problem_statement:
      'A distributor buys 120 server SSDs at ₹4,000 each. He sells 40% of them at a 10% loss due to minor packaging damage. At what profit percentage must he sell the remaining SSDs to earn a 20% overall profit across all 120 units?',
    hint_text: 'Ignore ₹4,000 completely using weighted average percentage: `0.4*(-10) + 0.6*(x) = +20`.',
    solution_md:
      '**Answer: 40% profit on the remaining SSDs.**\n- `40%` at `-10%` contributes `-4%` to the whole.\n- Target net profit across `100%` is `+20%`, so the remaining `60%` must contribute `+24%` (`20 - (-4)`).\n- Profit % on remaining = `24 / 0.60 = 40%` (`₹5,600` per SSD).',
    company_tags: ['TCS NQT', 'Accenture', 'Wipro'],
  },
  {
    puzzle_id: 'puz-34',
    title: 'Round-Robin League Draws Deduction',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'Five teams (T1..T5) compete in a single round-robin tournament (every pair plays once; Win = 2 pts, Draw = 1 pt each, Loss = 0 pts). At the end, T1..T4 finish with 7, 6, 4, and 2 points respectively, and T1 lost zero matches while beating T2, T3, and T4. How many matches in the entire tournament ended in a draw?',
    hint_text: 'Every match awards 2 total points (`10 * 2 = 20`), so subtract top-4 totals to find T5 points first.',
    solution_md:
      '**Answer: 1 draw (`T1 vs T5`).**\n- Total matches = `C(5,2) = 10` -> total points distributed = `20`.\n- `T5 = 20 - (7 + 6 + 4 + 2) = 1` point (`0W 1D 3L`).\n- `T1 (7 pts, 0 losses)` = `3W 1D 0L`, meaning `T1` beat `T2, T3, T4` and drew `T5`.\n- All remaining points (`T2=6, T3=4, T4=2`) match decisive head-to-head wins (`T2` beats `T3,T4,T5`; `T3` beats `T4,T5`; `T4` beats `T5`), so **exactly 1 match ended in a draw**.',
    company_tags: ['TCS Digital', 'Infosys SP', 'Amazon'],
  },
  {
    puzzle_id: 'puz-35',
    title: 'Multi-Leg Campus Drone Displacement',
    category: 'Lateral Thinking',
    difficulty: 'Easy',
    problem_statement:
      'An autonomous delivery bot starts at Gate A, moves 12 m North, turns East and moves 9 m, turns South and moves 4 m, and finally moves 6 m East to Pad B. What is the straight-line shortest distance and direction from Gate A to Pad B?',
    hint_text: 'Track net North (`+N - S`) and net East (`+E - W`), then apply Pythagorean triplet `(8, 15, 17)`.',
    solution_md:
      '**Answer: 17 meters North-East.**\n- Net North-South = `12 - 4 = 8 m North`.\n- Net East-West = `9 + 6 = 15 m East`.\n- Straight-line distance = `sqrt(8^2 + 15^2) = sqrt(64 + 225) = sqrt(289) = 17 m North-East`.',
    company_tags: ['TCS NQT', 'Cognizant', 'Wipro'],
  },
  {
    puzzle_id: 'puz-36',
    title: 'Expected Rolls to Collect All 4 Distinct Badges',
    category: 'Probability',
    difficulty: 'Difficult',
    problem_statement:
      'Every time you clear a quiz level, you receive one of 4 collectible badges uniformly at random (with replacement). What is the expected number of levels needed to collect all 4 distinct badges?',
    hint_text: 'Use Linearity of Expectation over geometric waiting times: `1 + 4/3 + 4/2 + 4/1`.',
    solution_md:
      '**Answer: 8.33 levels (`25/3`).**\n- Badge #1: probability `4/4 = 1` -> `1` try.\n- Badge #2: `3/4` chance -> `4/3` tries.\n- Badge #3: `2/4` chance -> `4/2 = 2` tries.\n- Badge #4: `1/4` chance -> `4/1 = 4` tries.\n- Total = `1 + 1.333 + 2 + 4 = 25/3 ≈ 8.33`.',
    company_tags: ['Infosys SP', 'TCS Prime', 'Amazon'],
  },
  {
    puzzle_id: 'puz-37',
    title: 'Twin Drifting Clocks Resynchronization',
    category: 'Strategy',
    difficulty: 'Moderate',
    problem_statement:
      'Two 12-hour analog wall clocks are set to true 12:00 PM at noon on Monday. Clock X gains 2 minutes every real hour, while Clock Y loses 1 minute every real hour. After how many hours will both clocks simultaneously show the exact same dial time again?',
    hint_text: 'Combined relative separation speed is `2 + 1 = 3 min/hour`. Both hands align modulo 12 hours (`720 minutes`).',
    solution_md:
      '**Answer: 240 hours (10 days).**\n- Clock X moves `+2 min/hr` relative to real time; Clock Y moves `-1 min/hr`.\n- Relative separation rate = `2 - (-1) = 3 minutes per hour`.\n- On a 12-hour dial (`720 minutes`), they next agree whenever separation hits `720 minutes`: `720 / 3 = 240 hours` (10 days, showing `8:00` on both).',
    company_tags: ['TCS NQT', 'Infosys SE', 'AMCAT'],
  },
  {
    puzzle_id: 'puz-38',
    title: 'Unlabelled Underground Tunnel Wires (Minimum Walks)',
    category: 'Lateral Thinking',
    difficulty: 'Difficult',
    problem_statement:
      'Six unlabelled identical copper wires run through a long conduit between Basement A and Floor B (far apart). With a continuity tester and spare jumpers, how many one-way walks between A and B are needed at minimum to label every wire?',
    hint_text: 'Tie wires into unequal group sizes `(1), (2), (3)` at A so the group size identifies each wire at B.',
    solution_md:
      '**Answer: 2 one-way walks (A -> B, then B -> A).**\n1. At A, leave wire 1 free (`size 1`), twist `{2, 3}` together (`size 2`), and twist `{4, 5, 6}` together (`size 3`).\n2. Walk to B (`Walk 1`): find the connected components using your tester to label group sizes 1, 2, 3 (`W1` is immediately identified!). Break previous ties and twist one wire from each group (`size-2 wire + size-3 wire + W1`) in distinct new groupings (`e.g. W1 + a2`, `b2 + c3`, etc.).\n3. Walk back to A (`Walk 2`): probe which wire in each known A-group connects to W1 -> uniquely resolves all 6 wires!',
    company_tags: ['Infosys SP', 'Amazon', 'Google'],
  },
  {
    puzzle_id: 'puz-39',
    title: '5-Engineer Bonus Pool (Sequential Bargaining)',
    category: 'Strategy',
    difficulty: 'Difficult',
    problem_statement:
      'Five rational engineers ranked A (most senior) to E must divide 100 bonus tokens. A proposes a split and all remaining engineers vote; a proposal passes with >= 50% approval (including proposer), otherwise the proposer is eliminated and the next senior engineer proposes. Each engineer maximizes tokens and breaks ties in favor of eliminating senior proposers. What is the maximum number of tokens A can secure?',
    hint_text: 'Solve backward from the 2-player `{D, E}` endgame up to `{A, B, C, D, E}`.',
    solution_md:
      '**Answer: 98 points (`A:98, B:0, C:1, D:0, E:1`).**\n- `{D, E}`: `D` proposes `(100, 0)` (passes 1/2 = 50%).\n- `{C, D, E}`: `C` needs 2 votes -> bribes `E` with 1 point: `(99, 0, 1)`.\n- `{B, C, D, E}`: `B` needs 2 votes (1 other) -> bribes `D` (who gets 0 under C): `(99, 0, 1, 0)`.\n- `{A, B, C, D, E}`: `A` needs 3 votes (`A` + 2 others) -> bribes `C` and `E` (who each get 0 under B): **`(98, 0, 1, 0, 1)`**.',
    company_tags: ['TCS Prime', 'Infosys SP', 'Microsoft'],
  },
  {
    puzzle_id: 'puz-40',
    title: 'Shuttle Bus Assigned Seat #100 Probability',
    category: 'Probability',
    difficulty: 'Moderate',
    problem_statement:
      '100 interns with assigned seats 1..100 board a 100-seat shuttle sequentially. Intern #1 loses their ticket and picks a seat uniformly at random. Every next intern sits in their assigned seat if free, otherwise chooses uniformly at random among empty seats. What is the probability that Intern #100 gets assigned Seat #100?',
    hint_text: 'Every decision settles before Seat #1 or Seat #100 is ever filled; track only `{Seat 1, Seat 100}`.',
    solution_md:
      '**Answer: 1/2 (50%).**\nBefore Intern #100 boards, either Seat #1 or Seat #100 gets occupied (never anyone else\'s assigned seat remains open except whichever of `#1` or `#100` wasn\'t chosen). By symmetry, Seat #1 and Seat #100 have equal probability at every random step -> exact `50%` (`0.5`).',
    company_tags: ['Deloitte', 'Infosys SP', 'Amazon'],
  },
];

export const INTERVIEW_PUZZLE_MAP = new Map(
  INTERVIEW_PUZZLES.map((puzzle) => [puzzle.puzzle_id, puzzle])
);
