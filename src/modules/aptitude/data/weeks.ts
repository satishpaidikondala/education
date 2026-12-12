import type { AptitudeWeek } from '../types.js';

export const APTITUDE_WEEKS: AptitudeWeek[] = [
  {
    week_number: 1,
    title: 'Number Systems, Percentages & Ratios',
    subtitle: 'Fraction-to-% fluency, divisibility rules, remainder cycles & ratio scaling',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 55,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 2,
    title: 'Profit, Loss, Interest & Mixtures',
    subtitle: 'Successive % change, effective CI rate, alligation cross & partnership ratios',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 60,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 3,
    title: 'Time & Work, Pipes & Speed-Distance',
    subtitle: 'LCM work units, relative speed, boats/streams & FUB numerical accuracy',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 60,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 4,
    title: 'Permutations, Combinations & Probability',
    subtitle: 'Gap/tie methods, complementary counting, conditional probability & dice grids',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 70,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 5,
    title: 'Logical Reasoning & Deductions',
    subtitle: 'Syllogisms (Venn), circular seating, blood relation trees & data sufficiency',
    category_focus: 'Logical Reasoning',
    target_pace_sec: 60,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 6,
    title: 'Data Interpretation & Multi-Chart Sets',
    subtitle: 'Visual ratio estimation, CAGR shortcuts, stacked bar & pie-table caselets',
    category_focus: 'Data Interpretation',
    target_pace_sec: 75,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 7,
    title: 'Verbal Ability, RC & Infosys Essay Lab',
    subtitle: 'Top 10 grammar traps, para-jumble anchors, RC tone & 300-word structured essays',
    category_focus: 'Verbal',
    target_pace_sec: 50,
    cheat_sheet_id: 'grammar-rc-rulebook',
  },
  {
    week_number: 8,
    title: 'Pseudocode, Bitwise Traps & Tech MCQs',
    subtitle: 'XOR swaps, recursion trees, loop complexity, cloud & networking fundamentals',
    category_focus: 'Pseudocode',
    target_pace_sec: 65,
    cheat_sheet_id: 'pseudocode-cs-handbook',
  },
];

export const APTITUDE_WEEK_MAP = new Map(
  APTITUDE_WEEKS.map((week) => [week.week_number, week])
);
