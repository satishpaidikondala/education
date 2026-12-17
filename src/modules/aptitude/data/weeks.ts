import type { AptitudeWeek } from '../types';

export const APTITUDE_WEEKS: AptitudeWeek[] = [
  {
    week_number: 1,
    title: 'Number Systems, Percentages, Ratios & Averages',
    subtitle:
      'Divisibility, remainder cycles, HCF/LCM, unit digits, fraction-to-% swaps, averages & partnerships',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 55,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 2,
    title: 'Profit & Loss, CI/SI & Mixtures-Alligation',
    subtitle:
      'Successive discounts, dishonest weights, effective CI rates, installments & weighted alligation cross',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 60,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 3,
    title: 'Time & Work, Pipes & Speed-Distance',
    subtitle:
      'LCM work units, alternate-day & wage shares, chain rule, trains, relative speed & boats/streams',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 60,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 4,
    title: 'P&C, Probability, Mensuration & Statistics',
    subtitle:
      'Gap/tie & circular counting, conditional odds, 2D/3D mensuration & mean-median-mode-SD formulas',
    category_focus: 'Quantitative Aptitude',
    target_pace_sec: 70,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 5,
    title: 'Logical Reasoning & Analytical Deductions',
    subtitle:
      'Series, coding-decoding, direction sense, blood relations, linear/circular seating, syllogisms, clocks & calendars',
    category_focus: 'Logical Reasoning',
    target_pace_sec: 60,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 6,
    title: 'Data Interpretation, Charts & Caselets',
    subtitle:
      'Tables, bar charts, line trends, degree/percent pie breakdowns & multi-clue numerical caselets',
    category_focus: 'Data Interpretation',
    target_pace_sec: 75,
    cheat_sheet_id: 'quant-speed-sheet',
  },
  {
    week_number: 7,
    title: 'Verbal Ability, RC, Cloze & Essay Lab',
    subtitle:
      'Grammar error traps, sentence correction, contextual vocabulary, cloze tests, para-jumbles, RC & 300-word essays',
    category_focus: 'Verbal',
    target_pace_sec: 50,
    cheat_sheet_id: 'grammar-rc-rulebook',
  },
  {
    week_number: 8,
    title: 'Pseudocode, Bitwise & CS Core MCQs',
    subtitle:
      'XOR/bitmasks, recursion trace tables, loop/pointer traps, DBMS/OS/CN & cloud fundamentals',
    category_focus: 'Pseudocode',
    target_pace_sec: 65,
    cheat_sheet_id: 'pseudocode-cs-handbook',
  },
];

export const APTITUDE_WEEK_MAP = new Map(
  APTITUDE_WEEKS.map((week) => [week.week_number, week])
);
