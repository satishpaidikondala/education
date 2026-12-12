export type CompanyMockSlug = 'tcs-nqt' | 'infosys-se-dse' | 'accenture';

export interface MockSectionBlueprint {
  sectionId: string;
  label: string;
  partLabel: string;
  durationSec: number;
  questionCount: number;
  cutoffScore: number;
  categories: string[];
  allowFub: boolean;
  allowEssay?: boolean;
  calculatorEnabled: boolean;
  nonRevisitable: boolean;
  instructions: string;
}

export interface CompanyMockBlueprint {
  slug: CompanyMockSlug;
  companyName: string;
  examTitle: string;
  subtitle: string;
  totalDurationMinutes: number;
  sections: MockSectionBlueprint[];
  unlockMinWeek: number;
}

export const COMPANY_MOCK_BLUEPRINTS: Record<CompanyMockSlug, CompanyMockBlueprint> = {
  'tcs-nqt': {
    slug: 'tcs-nqt',
    companyName: 'TCS NQT',
    examTitle: 'TCS National Qualifier Test (Foundation + Advanced)',
    subtitle: 'Strict sectional timers, non-revisitable question lock, basic calculator, and FUB numerics in Part B.',
    totalDurationMinutes: 111,
    unlockMinWeek: 6,
    sections: [
      {
        sectionId: 'numerical',
        label: 'Numerical Ability',
        partLabel: 'Part A • Foundation',
        durationSec: 25 * 60,
        questionCount: 5,
        cutoffScore: 3,
        categories: ['Quantitative Aptitude', 'Data Interpretation'],
        allowFub: false,
        calculatorEnabled: true,
        nonRevisitable: true,
        instructions: 'Non-revisitable once submitted. Restricted 4-function + sqrt calculator active.',
      },
      {
        sectionId: 'verbal',
        label: 'Verbal Ability',
        partLabel: 'Part A • Foundation',
        durationSec: 25 * 60,
        questionCount: 4,
        cutoffScore: 2,
        categories: ['Verbal'],
        allowFub: false,
        calculatorEnabled: false,
        nonRevisitable: true,
        instructions: 'Grammar error spotting, para-jumbles, and RC inference.',
      },
      {
        sectionId: 'reasoning',
        label: 'Reasoning Ability',
        partLabel: 'Part A • Foundation',
        durationSec: 26 * 60,
        questionCount: 4,
        cutoffScore: 2,
        categories: ['Logical Reasoning'],
        allowFub: false,
        calculatorEnabled: true,
        nonRevisitable: true,
        instructions: 'Arrangements, syllogisms, blood relations, and data sufficiency.',
      },
      {
        sectionId: 'advanced_quant_reasoning',
        label: 'Advanced Quant & Reasoning (FUB)',
        partLabel: 'Part B • Advanced',
        durationSec: 35 * 60,
        questionCount: 4,
        cutoffScore: 2,
        categories: ['Quantitative Aptitude', 'Logical Reasoning', 'Data Interpretation'],
        allowFub: true,
        calculatorEnabled: true,
        nonRevisitable: true,
        instructions: 'Includes Fill-Up-the-Box (FUB) numeric questions with +-0.01 rounding tolerance.',
      },
    ],
  },
  'infosys-se-dse': {
    slug: 'infosys-se-dse',
    companyName: 'Infosys SE / DSE',
    examTitle: 'Infosys Online Assessment (SE / DSE / SP)',
    subtitle: 'Sectional hard-locks covering Reasoning, Math, Verbal, Pseudocode, Numerical Puzzles, and 250-350 word Essay.',
    totalDurationMinutes: 110,
    unlockMinWeek: 6,
    sections: [
      {
        sectionId: 'logical_reasoning',
        label: 'Logical Reasoning',
        partLabel: 'Section 1',
        durationSec: 25 * 60,
        questionCount: 4,
        cutoffScore: 2,
        categories: ['Logical Reasoning'],
        allowFub: true,
        calculatorEnabled: true,
        nonRevisitable: true,
        instructions: 'Data sufficiency, visual logic, and deductions.',
      },
      {
        sectionId: 'mathematical_ability',
        label: 'Mathematical Ability',
        partLabel: 'Section 2',
        durationSec: 35 * 60,
        questionCount: 4,
        cutoffScore: 2,
        categories: ['Quantitative Aptitude', 'Data Interpretation'],
        allowFub: true,
        calculatorEnabled: true,
        nonRevisitable: true,
        instructions: 'Permutation, probability, DI, and time-speed-distance.',
      },
      {
        sectionId: 'verbal_ability',
        label: 'Verbal Ability',
        partLabel: 'Section 3',
        durationSec: 20 * 60,
        questionCount: 3,
        cutoffScore: 2,
        categories: ['Verbal'],
        allowFub: false,
        calculatorEnabled: false,
        nonRevisitable: true,
        instructions: 'Sentence correction and critical reading.',
      },
      {
        sectionId: 'pseudocode',
        label: 'Pseudocode Tracing',
        partLabel: 'Section 4',
        durationSec: 10 * 60,
        questionCount: 3,
        cutoffScore: 2,
        categories: ['Pseudocode'],
        allowFub: true,
        calculatorEnabled: false,
        nonRevisitable: true,
        instructions: 'Bitwise operators, recursion stack traces, and loop invariants.',
      },
      {
        sectionId: 'numerical_puzzles',
        label: 'Numerical Puzzles',
        partLabel: 'Section 5',
        durationSec: 10 * 60,
        questionCount: 2,
        cutoffScore: 1,
        categories: ['Quantitative Aptitude', 'Logical Reasoning'],
        allowFub: true,
        calculatorEnabled: true,
        nonRevisitable: true,
        instructions: 'Grid pattern puzzles and missing number matrices.',
      },
      {
        sectionId: 'essay_writing',
        label: 'Essay Writing (250-350 words)',
        partLabel: 'Section 6',
        durationSec: 10 * 60,
        questionCount: 1,
        cutoffScore: 1,
        categories: ['Verbal'],
        allowFub: false,
        allowEssay: true,
        calculatorEnabled: false,
        nonRevisitable: true,
        instructions: 'Write 250-350 words structured into at least 3 clear paragraphs.',
      },
    ],
  },
  accenture: {
    slug: 'accenture',
    companyName: 'Accenture',
    examTitle: 'Accenture Cognitive & Technical Assessment',
    subtitle: 'Cognitive & Verbal block (no calculator) followed by Numerical, Pseudocode, Cloud & Networking MCQs.',
    totalDurationMinutes: 90,
    unlockMinWeek: 6,
    sections: [
      {
        sectionId: 'cognitive_verbal',
        label: 'Cognitive Reasoning & Verbal',
        partLabel: 'Stage 1',
        durationSec: 50 * 60,
        questionCount: 6,
        cutoffScore: 4,
        categories: ['Logical Reasoning', 'Verbal'],
        allowFub: false,
        calculatorEnabled: false,
        nonRevisitable: false,
        instructions: 'Calculator is disabled during Cognitive Reasoning & Verbal blocks.',
      },
      {
        sectionId: 'technical_numerical',
        label: 'Numerical, Pseudocode, Cloud & Networking',
        partLabel: 'Stage 2',
        durationSec: 40 * 60,
        questionCount: 6,
        cutoffScore: 4,
        categories: ['Quantitative Aptitude', 'Pseudocode', 'Data Interpretation'],
        allowFub: true,
        calculatorEnabled: true,
        nonRevisitable: false,
        instructions: 'Links directly to Track 03 Communication Readiness upon completion.',
      },
    ],
  },
};

export interface EssayEvaluation {
  wordCount: number;
  paragraphCount: number;
  passed: boolean;
  feedback: string;
}

export function evaluateInfosysEssay(text: string): EssayEvaluation {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      wordCount: 0,
      paragraphCount: 0,
      passed: false,
      feedback: 'Essay is empty. Aim for 250-350 words across 3 structured paragraphs.',
    };
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  const paragraphs = trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const wordCount = words.length;
  const paragraphCount = paragraphs.length;
  const passed = wordCount >= 250 && wordCount <= 350 && paragraphCount >= 3;

  let feedback = 'Meets Infosys word-count (250-350) and 3-paragraph structure.';
  if (wordCount < 250) {
    feedback = `Too short (${wordCount}/250 min words). Add supporting examples in body paragraphs.`;
  } else if (wordCount > 350) {
    feedback = `Over word limit (${wordCount}/350 max words). Tighten phrasing cleanly.`;
  } else if (paragraphCount < 3) {
    feedback = `Good word count (${wordCount}), but split into at least 3 paragraphs (Intro, Body, Conclusion).`;
  }

  return { wordCount, paragraphCount, passed, feedback };
}
