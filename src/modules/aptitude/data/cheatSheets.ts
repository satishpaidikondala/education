import type { CheatSheetDoc } from '../types.js';

export const APTITUDE_CHEAT_SHEETS: CheatSheetDoc[] = [
  {
    id: 'quant-speed-sheet',
    title: 'Quant Speed Sheet (Squares, Fractions & 25 Shortcuts)',
    subtitle: 'Mental calculation lookup tables for TCS NQT, Infosys, and Accenture speed rounds.',
    badge: 'Weeks 1-6',
    estimatedReadMin: 8,
    markdown: `# Quant Speed Sheet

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
| 3/8 | 37.50% | 1/20 | 5.00% |

## 2. Squares (1-30) & Cubes (1-15)
- **Squares:** 11^2=121, 12^2=144, 13^2=169, 14^2=196, 15^2=225, 16^2=256, 17^2=289, 18^2=324, 19^2=361, 20^2=400, 21^2=441, 22^2=484, 23^2=529, 24^2=576, 25^2=625, 26^2=676, 27^2=729, 28^2=784, 29^2=841, 30^2=900.
- **Cubes:** 2^3=8, 3^3=27, 4^3=64, 5^3=125, 6^3=216, 7^3=343, 8^3=512, 9^3=729, 10^3=1000, 11^3=1331, 12^3=1728, 13^3=2197, 14^3=2744, 15^3=3375.

## 3. High-Yield 30-Second Placement Shortcuts
1. **Successive % Change:** \`a + b + (a*b)/100\`. For +x% and -x%, net change is always \`-(x^2)/100%\`.
2. **Product Constant Rule:** If Price increases by \`1/n\`, Consumption decreases by \`1/(n+1)\` (e.g., +25% = +1/4 -> consume 1/5 = -20% less).
3. **CI vs SI (2 Years):** \`CI - SI = P * (r/100)^2\`.
4. **CI vs SI (3 Years):** \`CI - SI = P * (r/100)^2 * (3 + r/100)\`.
5. **Effective CI for 2 Years:** \`2r + r^2/100\` (e.g., 10% for 2y = 21%).
6. **Dishonest Dealer Gain:** \`%Gain = (Error / (TrueValue - Error)) * 100\`.
7. **LCM Work Units:** Set Total Work = \`LCM(days)\` instead of \`1/A + 1/B\`. Never solve work problems with fractions.
8. **M1 D1 H1 / W1 = M2 D2 H2 / W2:** Instant chain-rule equation for men/days/efficiency shifts.
9. **Average Speed (Equal Distances):** Harmonic Mean = \`2ab / (a + b)\`.
10. **Train Passing Pole vs Platform:** Pole distance = \`L_train\`; Platform distance = \`L_train + L_platform\`. Convert \`km/hr -> m/s\` using \`* 5/18\`.
11. **Boats & Streams:** \`u_boat = (D + U)/2\`, \`v_stream = (D - U)/2\`.
12. **Alligation Cross:** Mixture ratio = \`(Dearer - Mean) : (Mean - Cheaper)\`.
13. **Replacement Formula:** \`Final Quantity = Initial * (1 - x/V)^n\`.
14. **Sum of First n Odds:** \`n^2\`. **Sum of First n Evens:** \`n(n+1)\`.
15. **Unit Digit Cycle:** Only 4 powers repeat (\`2, 3, 7, 8\`); \`4\` & \`9\` repeat every 2 powers; \`0, 1, 5, 6\` never change.
16. **Trailing Zeroes in n!:** \`floor(n/5) + floor(n/25) + floor(n/125) + ...\`.
17. **Circular Permutations:** \`(n - 1)!\`; Necklace / symmetric = \`(n - 1)! / 2\`.
18. **Tie & Gap Method:** Tie group as 1 unit (\`* k!\` internal arrangements); place restricted items in gaps (\`n + 1\` slots).
19. **Two-Dice Sums (36 total):** Sum 7 has max ways (6); symmetry drops by 1 per step away from 7.
20. **Clock Angle Formula:** \`|30H - 5.5M|\` degrees (take \`360 - angle\` if reflex needed).
21. **Calendar Odd Days:** 100 years = 5 odd days; 400 years = 0 odd days.
22. **Syllogism Golden Rule:** "All A are B" + "No B is C" -> "No A is C". Two "Some" statements yield no definite conclusion.
23. **Data Sufficiency:** Evaluate Statement I alone first, forget it completely, then test Statement II alone.
24. **DI Estimation:** Check option spread first! If options differ by >5%, round numbers to 2 significant digits.
25. **FUB Precision Check:** Compute to 3 decimals in rough pad, round strictly to 2 decimals on submission.`,
  },
  {
    id: 'grammar-rc-rulebook',
    title: 'Grammar, RC & Infosys Essay Rulebook',
    subtitle: 'Top 10 error-spotting rules, para-jumble linking cues, and a 300-word essay framework.',
    badge: 'Week 7',
    estimatedReadMin: 6,
    markdown: `# Grammar, RC & Essay Rulebook

## 1. Top 10 Placement Grammar Rules
1. **Neither/Either + Singular Verb:** *Neither of the candidates **was** (not were) selected.*
2. **Proximity Rule (Either...or / Neither...nor):** Verb matches the **nearest** subject. (*Neither the manager nor the interns **are** late.*)
3. **As well as / Along with:** Verb agrees with the **first** subject. (*The team lead, along with four devs, **is** attending.*)
4. **Each / Every / Everyone:** Always singular verb and singular pronoun.
5. **Conditional Type 3:** \`If + past perfect (had V3), ... would have + V3\`.
6. **Subjunctive Mood:** *I wish I **were** taller* (never *was* for hypothetical).
7. **Fewer vs Less:** *Fewer* for countable nouns (*fewer bugs*), *Less* for uncountable (*less memory*).
8. **Between vs Among:** *Between* for 2 (or distinct pairs), *Among* for 3+ collective items.
9. **Scarcely / Hardly ... When:** Always pair *Hardly/Scarcely* with **when**, and *No sooner* with **than**.
10. **Redundancy Traps:** Avoid *return back, revert back, discuss about, despite of, comprise of*.

## 2. Para-Jumble 3-Step Method
1. **Find Opening Sentence:** Independent noun phrase (no starting pronouns like *It, They, This, However, Therefore*).
2. **Mandatory Pairs:** Match Acronym introduction -> short form (*Reserve Bank of India -> RBI*), Question -> Answer, or Cause -> Effect (*Because/Therefore*).
3. **Concluding Sentence:** Summary markers (*Thus, Ultimately, In conclusion, Hence*).

## 3. Infosys Essay Template (250-350 Words, 3-4 Paragraphs)
- **Paragraph 1 (60-80 words):** Hook + Context + Clear Thesis Statement taking a balanced stance.
- **Paragraph 2 (100-130 words):** Primary Argument + Concrete Industry/Tech Example + Impact metrics or trade-off.
- **Paragraph 3 (60-80 words):** Counter-perspective / Guardrail + Forward-looking Conclusion restating thesis.`,
  },
  {
    id: 'pseudocode-cs-handbook',
    title: 'Pseudocode, Bitwise & CS MCQ Handbook',
    subtitle: 'Operator precedence traps, recursion trace tables, and Accenture Cloud/Networking quick notes.',
    badge: 'Week 8',
    estimatedReadMin: 7,
    markdown: `# Pseudocode, Bitwise & CS MCQ Handbook

## 1. Bitwise Operator Cheat Table
- \`a ^ a = 0\` and \`a ^ 0 = a\` (XOR cancels duplicates and enables in-place swap).
- \`x << k\` multiplies \`x\` by \`2^k\`. \`x >> k\` integer-divides \`x\` by \`2^k\`.
- \`(n & (n - 1)) == 0\` checks if \`n\` is a power of 2 (for \`n > 0\`).
- \`n & 1\` is \`1\` if odd, \`0\` if even.
- **Short-Circuit Trap:** In \`if (a == 0 || ++b > 2)\`, if \`a == 0\` is true, \`++b\` NEVER executes!

## 2. Recursion Trace Table Strategy
Always write columns: \`Call | n | Before Recur | Recur Return | After Recur\`.
- **Pre-order print:** executes before recursive call.
- **Post-order print:** executes during stack unwind (reverses output order!).
- **Static / Global Variable Trap:** Static counters retain mutated values across sibling recursive branches.

## 3. Accenture Technical & Cloud/Networking Quick Notes
- **OSI 7 Layers (Top-Down):** Application, Presentation, Session, Transport (TCP/UDP), Network (IP/Router), Data Link (MAC/Switch), Physical.
- **HTTP Status Codes:** 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Error.
- **Cloud Models:** IaaS (EC2/VMs), PaaS (Heroku/App Engine), SaaS (Gmail/Salesforce).
- **SQL vs NoSQL:** ACID + joins -> RDBMS (PostgreSQL); flexible schema + horizontal sharding -> NoSQL (MongoDB).`,
  },
];

export const CHEAT_SHEET_MAP = new Map(
  APTITUDE_CHEAT_SHEETS.map((sheet) => [sheet.id, sheet])
);
