import { evaluateSpeechAttempt, gseToCefr, type CefrLevel } from './speech-evaluator.js';

export type VersantPartId =
  | 'part_a_reading'
  | 'part_b_repeat'
  | 'part_c_short_q'
  | 'part_d_builds'
  | 'part_e_retell'
  | 'part_f_writing';

export interface VersantSectionConfig {
  partId: VersantPartId;
  label: string;
  skillDomain: 'speaking' | 'listening' | 'reading' | 'writing';
  responseTimeoutSec: number;
  allowRerecord: false;
  instructions: string;
}

export const VERSANT_SECTION_CONFIGS: VersantSectionConfig[] = [
  {
    partId: 'part_a_reading',
    label: 'Part A: Read Aloud',
    skillDomain: 'reading',
    responseTimeoutSec: 20,
    allowRerecord: false,
    instructions: 'Read the displayed sentence naturally within 20s. Auto-advances on completion.',
  },
  {
    partId: 'part_b_repeat',
    label: 'Part B: Sentence Repetition',
    skillDomain: 'listening',
    responseTimeoutSec: 15,
    allowRerecord: false,
    instructions: 'Listen via browser speech synthesis and repeat verbatim with zero re-records.',
  },
  {
    partId: 'part_c_short_q',
    label: 'Part C: Short Questions',
    skillDomain: 'listening',
    responseTimeoutSec: 12,
    allowRerecord: false,
    instructions: 'Give a crisp one-phrase or one-word answer within 12s.',
  },
  {
    partId: 'part_d_builds',
    label: 'Part D: Sentence Builds',
    skillDomain: 'speaking',
    responseTimeoutSec: 18,
    allowRerecord: false,
    instructions: 'Reorder the scrambled word groups into a grammatically accurate sentence.',
  },
  {
    partId: 'part_e_retell',
    label: 'Part E: Story Retelling',
    skillDomain: 'speaking',
    responseTimeoutSec: 40,
    allowRerecord: false,
    instructions: 'Listen to the short workplace scenario and retell key facts in your own words.',
  },
  {
    partId: 'part_f_writing',
    label: 'Part F: Email Writing & Typing Speed',
    skillDomain: 'writing',
    responseTimeoutSec: 120,
    allowRerecord: false,
    instructions: 'Target >= 12 WPM and >= 90% spelling/punctuation accuracy.',
  },
];

export interface VersantSectionSubmission {
  partId: VersantPartId;
  promptText: string;
  referenceText?: string;
  studentResponse: string;
  durationSec: number;
}

export interface VersantCompositeReport {
  speakingGse: number;
  listeningGse: number;
  readingGse: number;
  writingGse: number;
  overallGse: number;
  estimatedCefr: CefrLevel;
  typingWpm: number;
  typingAccuracyPct: number;
  sectionScores: Record<VersantPartId, number>;
  clearedCorporateCutoff: boolean;
}

export function scoreVersantMock(
  submissions: VersantSectionSubmission[]
): VersantCompositeReport {
  const buckets: Record<'speaking' | 'listening' | 'reading' | 'writing', number[]> = {
    speaking: [],
    listening: [],
    reading: [],
    writing: [],
  };

  const sectionScores: Record<VersantPartId, number> = {
    part_a_reading: 0,
    part_b_repeat: 0,
    part_c_short_q: 0,
    part_d_builds: 0,
    part_e_retell: 0,
    part_f_writing: 0,
  };

  let typingWpm = 0;
  let typingAccuracyPct = 0;

  for (const item of submissions) {
    const cfg = VERSANT_SECTION_CONFIGS.find((c) => c.partId === item.partId);
    if (!cfg) continue;

    if (item.partId === 'part_f_writing') {
      const words = item.studentResponse.trim().split(/\s+/).filter(Boolean);
      const mins = Math.max(item.durationSec, 10) / 60;
      typingWpm = Math.round(words.length / mins);
      const hasGreeting = /\b(hi|hello|dear|team)\b/i.test(item.studentResponse);
      const hasAction = /\b(please|confirm|schedule|update|share|regards)\b/i.test(
        item.studentResponse
      );
      const evalRes = evaluateSpeechAttempt({
        rawTranscript: item.studentResponse,
        durationSec: item.durationSec,
      });
      const fixPenalty = evalRes.transcriptFixes.length * 6;
      typingAccuracyPct = Math.max(
        60,
        Math.min(100, 96 - fixPenalty - (words.length < 18 ? 15 : 0))
      );
      const writeGse = Math.max(
        25,
        Math.min(
          85,
          Math.round(
            42 +
              (typingWpm >= 12 ? 12 : 4) +
              (typingAccuracyPct >= 90 ? 12 : 4) +
              (hasGreeting ? 5 : 0) +
              (hasAction ? 6 : 0)
          )
        )
      );
      sectionScores[item.partId] = writeGse;
      buckets.writing.push(writeGse);
      continue;
    }

    const evalRes = evaluateSpeechAttempt({
      rawTranscript: item.studentResponse,
      durationSec: item.durationSec,
      referenceText: item.referenceText,
    });
    sectionScores[item.partId] = evalRes.estimatedGse;
    buckets[cfg.skillDomain].push(evalRes.estimatedGse);
  }

  const avgOrDefault = (arr: number[], fallback = 50) =>
    arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : fallback;

  const speakingGse = avgOrDefault(buckets.speaking, 52);
  const listeningGse = avgOrDefault(buckets.listening, 52);
  const readingGse = avgOrDefault(buckets.reading, 52);
  const writingGse = avgOrDefault(buckets.writing, 52);

  const overallGse = Math.round((speakingGse + listeningGse + readingGse + writingGse) / 4);
  return {
    speakingGse,
    listeningGse,
    readingGse,
    writingGse,
    overallGse,
    estimatedCefr: gseToCefr(overallGse),
    typingWpm,
    typingAccuracyPct,
    sectionScores,
    clearedCorporateCutoff: overallGse >= 59,
  };
}
