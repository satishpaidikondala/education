import type { CheatSheetDoc } from '../types';

export const APTITUDE_CHEAT_SHEETS: CheatSheetDoc[] = [
  {
    id: 'quant-speed-sheet',
    title: 'Quant, Logical & DI Speed Handbook (R.S. Aggarwal + FACE Prep)',
    subtitle:
      'Squares, fractions, remainder cycles, mensuration, statistics, syllogism Venn rules, clocks/calendars & DI estimation.',
    badge: 'Weeks 1-6',
    estimatedReadMin: 12,
    markdown: `# Quant, Logical & DI Speed Handbook

## 1. Essential Fraction-to-Percentage Conversions
| Fraction | Percentage | Fraction | Percentage |
| :--- | :--- | :--- | :--- |
| 1/2 | 50.00% | 1/11 | 9.09% |
| 1/3 | 33.33% | 1/12 | 8.33% |
| 1/4 | 25.00% | 1/13 | 7.69% |
| 1/5 | 20.00% | 1/14 | 7.14% |
| 1/6 | 16.67% | 1/15 | 6.67% |
| 1/7 | 14.28% | 1/16 | 6.25% |
| 1/8 | 12.50% | 1/17 | 5.88% |
| 1/9 | 11.11% | 1/18 | 5.55% |
| 1/10 | 10.00% | 1/19 | 5.26% |
| 3/8 | 37.50% | 5/8 | 62.50% |
| 2/7 | 28.57% | 3/7 | 42.86% |

## 2. Squares (1-30), Cubes (1-15) & Powers of 2
- **Squares:** 11^2=121, 12^2=144, 13^2=169, 14^2=196, 15^2=225, 16^2=256, 17^2=289, 18^2=324, 19^2=361, 20^2=400, 21^2=441, 22^2=484, 23^2=529, 24^2=576, 25^2=625, 26^2=676, 27^2=729, 28^2=784, 29^2=841, 30^2=900.
- **Cubes:** 2^3=8, 3^3=27, 4^3=64, 5^3=125, 6^3=216, 7^3=343, 8^3=512, 9^3=729, 10^3=1000, 11^3=1331, 12^3=1728, 13^3=2197, 14^3=2744, 15^3=3375.
- **Powers of 2:** 2^4=16, 2^5=32, 2^6=64, 2^7=128, 2^8=256, 2^9=512, 2^10=1024.
- **Pythagorean Triplets:** (3,4,5), (5,12,13), (7,24,25), (8,15,17), (9,40,41), (20,21,29).

## 3. Number System, Divisibility & Remainder Theorems
1. **Divisibility Rules:**
   - \`4\` / \`8\`: Last 2 digits / last 3 digits divisible.
   - \`3\` / \`9\`: Sum of digits divisible by 3 / 9.
   - \`11\`: \`|(Sum of odd-positioned digits) - (Sum of even-positioned digits)|\` divisible by 11 (\`0, 11, 22...\`).
   - \`7, 11, 13\` combined (\`1001 = 7 * 11 * 13\`): Any 6-digit \`abcabc\` is divisible by 7, 11, and 13.
2. **HCF & LCM Identities:** \`HCF * LCM = a * b\`; \`HCF(a/b, c/d) = HCF(a,c) / LCM(b,d)\`; \`LCM(a/b, c/d) = LCM(a,c) / HCF(b,d)\`.
3. **Unit Digit Cyclicity:** Cyclicity 4 for \`2, 3, 7, 8\` (take exponent mod 4; if remainder 0, use power 4); cyclicity 2 for \`4, 9\`; fixed \`0, 1, 5, 6\`.
4. **Remainder Shortcuts:** \`(km + 1)^n mod m = 1\`, \`(km - 1)^n mod m = (-1)^n\`. Euler totient \`phi(p) = p - 1\` for prime \`p\`: \`a^(p-1) ≡ 1 (mod p)\`.
5. **Trailing Zeroes in n!:** \`floor(n/5) + floor(n/25) + floor(n/125) + ...\`.
6. **Number of Factors of \`N = p^a * q^b * r^c\`:** \`(a + 1)(b + 1)(c + 1)\`. (Odd only for perfect squares!)

## 4. Arithmetic Speed Formulas (R.S. Aggarwal + FACE Prep)
7. **Successive % Change:** \`a + b + (ab)/100\`. Equal \`+x%\` and \`-x%\` always yields net \`-(x^2)/100%\` loss.
8. **Product Constant Rule:** If Price goes up by \`1/n\`, reduce Consumption by \`1/(n + 1)\` (e.g., \`+25% = +1/4 -> -1/5 = -20%\`).
9. **Profit/Loss & Markup:** \`SP = MP * (1 - d/100) = CP * (1 + p/100)\`; \`CP : MP = (100 - d%) : (100 + p%)\`.
10. **Dishonest Dealer Gain:** \`%Gain = (Error / Actual_Weight_Delivered) * 100\`.
11. **CI vs SI Differences:** 2 Years -> \`P * (r/100)^2\`; 3 Years -> \`P * (r/100)^2 * (3 + r/100)\`.
12. **Partnership Share:** \`Profit Ratio = Sum(Capital_i * Months_i)\`.
13. **Alligation Cross:** \`Cheaper / Dearer = (Dearer - Mean) / (Mean - Cheaper)\`.
14. **Repeated Replacement:** \`Pure Left = V * (1 - x/V)^n\`.
15. **LCM Work Units & Chain Rule:** Set \`Work = LCM(days)\`; use \`(M1 * D1 * H1) / W1 = (M2 * D2 * H2) / W2\`.
16. **Harmonic Mean Avg Speed:** \`2ab / (a + b)\` (equal distances); \`km/h * 5/18 = m/s\`.
17. **Trains & Boats:** Platform pass = \`(L_train + L_platform) / v\`; \`u_boat = (D + U)/2\`, \`v_stream = (D - U)/2\`.

## 5. P&C, Probability, Mensuration & Elementary Statistics
18. **Circular & Gap/Tie Counting:** Circular = \`(n - 1)!\`; Necklace = \`(n - 1)!/2\`; No two together = \`(n!) * P(n+1, r)\`.
19. **Two-Dice Sums (36 total):** Sum 7 has 6 ways; each step away from 7 drops by 1 way.
20. **2D & 3D Mensuration:**
    - Circle Area = \`pi * r^2\`, Sector Arc = \`(theta/360)*2*pi*r\`.
    - Equilateral Triangle Area = \`(sqrt(3)/4) * a^2\`.
    - Cylinder Volume = \`pi * r^2 * h\`, CSA = \`2*pi*r*h\`.
    - Cone Volume = \`(1/3)*pi*r^2*h\`, Slant \`l = sqrt(r^2 + h^2)\`, CSA = \`pi*r*l\`.
    - Sphere Volume = \`(4/3)*pi*r^3\`, TSA = \`4*pi*r^2\`.
21. **Elementary Statistics:**
    - Empirical Relationship (moderately skewed): \`Mode = 3*Median - 2*Mean\`.
    - **Standard Deviation (SD):** Shift invariance (+k to every value keeps SD unchanged); Scaling by \`k\` multiplies SD by \`|k|\` and Variance by \`k^2\`.

## 6. Logical Reasoning & Data Interpretation Playbook
22. **Coding-Decoding E-J-O-T-Y:** Positions \`E=5, J=10, O=15, T=20, Y=25\`. Opposite pair sums = \`27\` (\`A<->Z, B<->Y, ..., M<->N\`).
23. **Syllogisms (Venn Rules):**
    - "All A are B" + "No B is C" => "No A is C".
    - Two "Some" premises NEVER yield a definite universal or cross link.
    - **Either-Or Check:** Two conclusions with same Subject-Predicate pair, both individually doubtful, forming a complementary pair (\`Some + No\` or \`All + Some Not\`).
24. **Clock Angle & Overlap:** Angle = \`|30H - 5.5M|\`; hands coincide 11 times in 12h (**22 times/day**) and sit at 90 degrees **44 times/day**.
25. **Calendar Odd Days:** Ordinary year = \`1\` odd day; Leap year = \`2\` odd days; \`100 yrs = 5, 200 yrs = 3, 300 yrs = 1, 400 yrs = 0\`. Week codes: \`0=Sun, 1=Mon, ..., 6=Sat\`.
26. **Data Interpretation (DI):** \`100% pie = 360 deg => 1% = 3.6 deg\` (\`18 deg = 5%\`, \`36 deg = 10%\`, \`54 deg = 15%\`). Compare ratios by cross-multiplying before dividing!`,
  },
  {
    id: 'grammar-rc-rulebook',
    title: 'Grammar, Vocab, RC & Essay Rulebook (TCS / Infosys / Accenture)',
    subtitle:
      'Top 15 grammar error-spotting rules, cloze collocations, para-jumble anchors, RC tone filters & 300-word essay structure.',
    badge: 'Week 7',
    estimatedReadMin: 8,
    markdown: `# Grammar, Vocab, RC & Essay Rulebook

## 1. Top 15 Campus Placement Grammar Traps
1. **Neither/Either + Singular Verb:** *Neither of the candidates **was** (not were) selected.*
2. **Proximity Rule (Either...or / Neither...nor / Not only...but also):** Verb agrees with the **nearest** subject. (*Neither the manager nor the interns **were** informed.*)
3. **As well as / Along with / Together with / In addition to:** Verb agrees with the **first** subject. (*The team lead, along with four devs, **is** attending.*)
4. **Each / Every / Everyone / Anyone / Nobody:** Always takes a singular verb and singular pronoun.
5. **Conditional Types (Zero/1/2/3):**
   - Type 2 (Hypothetical): \`If + V2 (were), ... would + V1\`.
   - Type 3 (Past Unreal): \`If + had + V3, ... would have + V3\`.
6. **Subjunctive Mood:** *I wish I **were** an architect* (never *was* for hypothetical).
7. **Fewer vs Less:** *Fewer* for countable nouns (*fewer bugs*), *Less* for uncountable (*less latency*).
8. **Between vs Among:** *Between* for 2 (or fixed pairwise relationships), *Among* for 3+ collective entities.
9. **Scarcely / Hardly ... When vs No Sooner ... Than:** Pair *Hardly/Scarcely* with **when**, and *No sooner* with **than** (never *then*!).
10. **Redundancy Traps:** Eliminate *return back, revert back, discuss about, despite of, comprise of, repeat again, enter into (a room)*.
11. **Dangling / Misplaced Modifiers:** Subject right after an opening participle phrase MUST perform that action. (*"Walking into the server room, **the engineer noticed** a blinking LED."*)
12. **Parallelism:** Items joined by *and, or, both...and, rather than* must share identical grammatical form (gerund-gerund or infinitive-infinitive).
13. **Since vs For:** *Since* precedes a fixed point in time (*since 2022*); *For* precedes duration (*for 3 years*).
14. **Preposition Collisions:** *Good **at** algorithms*, *Comply **with** rules*, *Prefer X **to** Y*, *Prevent **from** + V-ing*, *Senior **to***.
15. **Active to Passive Voice Conversion:** Preserve tense (\`V2 -> was/were + V3\`, \`has/have + V3 -> has/have been + V3\`, continuous \`+ being + V3\`).

## 2. Cloze Test & Sentence Completion Indicators
- **Contrast Connectors:** *Although, though, yet, however, despite, notwithstanding, albeit* -> blank opposes the premise tone.
- **Reinforcement Connectors:** *Moreover, furthermore, consequently, corroborate, underscore* -> blank matches premise direction.
- **High-Yield Placement Vocabulary:**
  - *Mitigate / Alleviate* (reduce severity) vs *Exacerbate / Aggravate* (worsen)
  - *Ephemeral / Transient* (short-lived) vs *Ubiquitous / Pervasive* (everywhere)
  - *Pragmatic* (practical) vs *Dogmatic* (rigidly opinionated)
  - *Ambiguous / Equivocal* (unclear) vs *Lucid / Explicit* (crystal clear)
  - *Redundant / Superfluous* (unnecessary) vs *Indispensable* (essential)

## 3. Para-Jumble & Reading Comprehension 3-Step Method
1. **Opening Sentence:** Standalone noun introduction (reject sentences starting with *It, They, This, These, However, Therefore, Thus*).
2. **Mandatory Pairs:** Acronym definition -> short form (*Large Language Models -> LLMs*), Problem -> Solution, Question -> Answer, Pronoun -> Antecedent.
3. **RC Trap Detector:** Immediately eliminate choices with extreme qualifiers (*always, never, only, completely impossible, all engineers*) unless stated verbatim.

## 4. Infosys & Wipro Essay Template (250-350 Words, 3-4 Paragraphs)
- **Paragraph 1 (65-80 words):** Hook + Modern Industry Context + Clear Thesis Statement taking a balanced stance.
- **Paragraph 2 (115-140 words):** Primary Argument + Concrete Tech/Workplace Example + Measurable Impact.
- **Paragraph 3 (65-80 words):** Counter-perspective / Guardrail + Forward-looking Conclusion restating thesis.`,
  },
  {
    id: 'pseudocode-cs-handbook',
    title: 'Pseudocode, Bitwise & CS Core Handbook (Accenture / Infosys / Cognizant)',
    subtitle:
      'Operator precedence, bitwise & short-circuit traps, recursion/pointer trace tables, DBMS/SQL, OS & Cloud/Networking.',
    badge: 'Week 8',
    estimatedReadMin: 9,
    markdown: `# Pseudocode, Bitwise & CS Core Handbook

## 1. Bitwise & Precedence Quick Reference
- \`a ^ a = 0\`, \`a ^ 0 = a\` (XOR cancels duplicates and enables in-place 3-line swap).
- \`x << k\` multiplies \`x\` by \`2^k\`; \`x >> k\` integer-divides \`x\` by \`2^k\`.
- \`(n & (n - 1)) == 0\` tests power of 2 (for \`n > 0\`); \`n & -n\` isolates lowest set bit.
- \`n & 1\` is \`1\` if odd, \`0\` if even.
- **Precedence Trap:** Shifts (\`<<, >>\`) evaluate BEFORE bitwise AND/XOR/OR (\`&, ^, |\`), and comparison (\`==, !=, <\`) binds TIGHTER than \`&\`, \`^\`, \`|\`! Parenthesize \`(n & 1) == 0\`.
- **Short-Circuit Evaluation:**
  - \`if (A || ++B)\` skips \`++B\` when \`A\` is \`true\`.
  - \`if (A && ++B)\` skips \`++B\` when \`A\` is \`false\`.
- **Pre vs Post Increment:** \`x = i++\` assigns old \`i\` then increments; \`x = ++i\` increments first then assigns.

## 2. Recursion & Loop Complexity Trace Strategy
1. Always draw trace table: \`Call | Arg n | Before Call | Return Value | After Call\`.
2. **Pre-call print** prints descending; **Post-call print** prints ascending (stack unwind).
3. **Static / Global Variable Trap:** Static locals retain state across sibling recursive calls — never re-initialized to 0!
4. **Loop Time Complexities:**
   - \`for (i = 1; i <= n; i *= 2)\` -> \`O(log n)\`
   - \`for (i = 1; i <= n; i++) for (j = i; j <= n; j += i)\` (Harmonic sum) -> \`O(n log n)\`
   - \`T(n) = 2T(n/2) + n\` -> \`O(n log n)\`

## 3. Cognizant / Wipro / Accenture Technical MCQ Rapid Sheet
- **HTTP Status Codes:** \`200 OK\`, \`201 Created\`, \`400 Bad Request\`, \`401 Unauthorized\` (unauthenticated), \`403 Forbidden\` (authenticated without role permission), \`404 Not Found\`, \`429 Too Many Requests\`, \`503 Service Unavailable\`.
- **OSI 7 Layers:** 7.App (HTTP/DNS) -> 6.Pres (TLS) -> 5.Session -> 4.Transport (TCP/UDP) -> 3.Network (IP/ICMP) -> 2.Data Link (MAC/Switch) -> 1.Physical.
- **TCP vs UDP:** TCP = reliable, ordered, 3-way handshake (\`SYN, SYN-ACK, ACK\`); UDP = connectionless, low latency (DNS/streaming).
- **OS Concepts:**
  - **Deadlock 4 Coffman Conditions:** Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.
  - **Belady's Anomaly:** Occurs in **FIFO** page replacement (LRU/Optimal are stack algorithms and immune).
  - **Thrashing:** Excessive paging when active working set > physical RAM.
- **DBMS / SQL:**
  - **ACID:** Atomicity, Consistency, Isolation, Durability.
  - **Normalization:** \`1NF\` atomic cells -> \`2NF\` no partial key dependency -> \`3NF\` no transitive non-key dependency -> \`BCNF\` every determinant is superkey.
  - \`WHERE\` filters rows BEFORE \`GROUP BY\`; \`HAVING\` filters aggregated groups AFTER \`GROUP BY\`.
- **Cloud Models:** \`IaaS\` (VMs/Networking: EC2) -> \`PaaS\` (Managed Runtime: Heroku/App Engine) -> \`SaaS\` (End-user app: Gmail/Slack).`,
  },
];

export const CHEAT_SHEET_MAP = new Map(
  APTITUDE_CHEAT_SHEETS.map((sheet) => [sheet.id, sheet])
);
