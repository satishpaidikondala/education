export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface TranscriptFix {
  original: string;
  corrected: string;
  ruleTag: string;
  explanation: string;
}

export interface FourPillarScores {
  fluencyPace: number;
  grammarPrecision: number;
  pronunciationClarity: number;
  corporateVocabulary: number;
}

export interface SpeechEvalInput {
  rawTranscript: string;
  durationSec: number;
  silentPausesCount?: number;
  referenceText?: string;
  keyPhrases?: string[];
  pronunciationOverride?: number;
}

export interface SpeechEvalResult {
  rawTranscript: string;
  correctedTranscript: string;
  transcriptFixes: TranscriptFix[];
  fourPillarScores: FourPillarScores;
  wpmPace: number;
  silentPausesCount: number;
  fillerWordsDetected: Record<string, number>;
  fillerPer100Words: number;
  estimatedGse: number;
  estimatedCefr: CefrLevel;
}

const FILLER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'um', regex: /\bum+\b/gi },
  { label: 'uh', regex: /\buh+\b/gi },
  { label: 'like', regex: /\blike\b/gi },
  { label: 'actually', regex: /\bactually\b/gi },
  { label: 'basically', regex: /\bbasically\b/gi },
  { label: 'you know', regex: /\byou know\b/gi },
];

const INDIAN_ENGLISH_RULES: Array<{
  regex: RegExp;
  corrected: string;
  ruleTag: string;
  explanation: string;
}> = [
  {
    regex: /\brevert back\b/gi,
    corrected: 'reply',
    ruleTag: 'redundancy_traps',
    explanation: '"Revert" already means return; use "reply" or "respond" in corporate speech.',
  },
  {
    regex: /\breturn back\b/gi,
    corrected: 'return',
    ruleTag: 'redundancy_traps',
    explanation: 'Avoid redundant "back" after "return".',
  },
  {
    regex: /\bdiscuss about\b/gi,
    corrected: 'discuss',
    ruleTag: 'preposition_redundancy',
    explanation: '"Discuss" is transitive and takes the topic directly without "about".',
  },
  {
    regex: /\bdespite of\b/gi,
    corrected: 'despite',
    ruleTag: 'preposition_redundancy',
    explanation: 'Use either "despite" alone or "in spite of".',
  },
  {
    regex: /\bdidn't (?:knew|went|did|saw)\b/gi,
    corrected: "didn't know/go/do/see",
    ruleTag: 'tense_auxiliary_consistency',
    explanation: 'After "did / didn\'t", always use the base infinitive verb form.',
  },
  {
    regex: /\bmore better\b/gi,
    corrected: 'much better',
    ruleTag: 'double_comparative',
    explanation: 'Never stack "more" before a comparative like "better".',
  },
  {
    regex: /\bmyself ([A-Z][a-z]+)\b/g,
    corrected: 'I am $1',
    ruleTag: 'self_intro_pronoun',
    explanation: 'Open self-introductions with "I am <Name>" rather than reflexive "Myself <Name>".',
  },
  {
    regex: /\bi am having\b/gi,
    corrected: 'I have',
    ruleTag: 'stative_verb_tense',
    explanation: 'Use simple present "I have" instead of continuous "I am having" for possession/skills.',
  },
];

export function gseToCefr(gse: number): CefrLevel {
  if (gse >= 85) return 'C2';
  if (gse >= 76) return 'C1';
  if (gse >= 59) return 'B2';
  if (gse >= 43) return 'B1';
  if (gse >= 30) return 'A2';
  return 'A1';
}

export function evaluateSpeechAttempt(input: SpeechEvalInput): SpeechEvalResult {
  const rawTranscript = input.rawTranscript.trim();
  const words = rawTranscript.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const durationMinutes = Math.max(input.durationSec, 1) / 60;
  const wpmPace = wordCount > 0 ? Math.round(wordCount / durationMinutes) : 0;

  const fillerWordsDetected: Record<string, number> = {};
  let totalFillers = 0;
  for (const fp of FILLER_PATTERNS) {
    const matches = rawTranscript.match(fp.regex);
    if (matches && matches.length > 0) {
      fillerWordsDetected[fp.label] = matches.length;
      totalFillers += matches.length;
    }
  }
  const fillerPer100Words =
    wordCount > 0 ? Math.round((totalFillers / wordCount) * 1000) / 10 : 0;

  let corrected = rawTranscript;
  const transcriptFixes: TranscriptFix[] = [];

  for (const rule of INDIAN_ENGLISH_RULES) {
    const match = rawTranscript.match(rule.regex);
    if (match && match.length > 0) {
      const sampleOriginal = match[0];
      const replacement = sampleOriginal.replace(rule.regex, rule.corrected);
      corrected = corrected.replace(rule.regex, rule.corrected);
      transcriptFixes.push({
        original: sampleOriginal,
        corrected: replacement,
        ruleTag: rule.ruleTag,
        explanation: rule.explanation,
      });
    }
  }

  // Also strip overt hesitation markers from the clean corporate rewrite
  corrected = corrected
    .replace(/\b(um+|uh+)\b[,\s]*/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Score 4 pillars deterministically (0-100)
  const silentPausesCount = Math.max(0, Math.round(input.silentPausesCount ?? 0));
  const pacePenalty =
    wpmPace === 0
      ? 65
      : wpmPace < 110
        ? Math.min(30, Math.round((125 - wpmPace) * 0.7))
        : wpmPace > 165
          ? Math.min(25, Math.round((wpmPace - 150) * 0.6))
          : 0;
  const fillerPenalty = fillerPer100Words > 2 ? Math.min(28, Math.round((fillerPer100Words - 2) * 5)) : 0;
  const pausePenalty = Math.min(20, silentPausesCount * 4);
  const fluencyPace = Math.max(20, Math.min(98, 92 - pacePenalty - fillerPenalty - pausePenalty));

  const grammarPrecision = Math.max(
    30,
    Math.min(96, 92 - transcriptFixes.length * 10 - (wordCount < 20 ? 18 : 0))
  );

  let pronunciationClarity = input.pronunciationOverride ?? 84;
  if (input.referenceText) {
    const refWords = input.referenceText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);
    const spokenSet = new Set(
      rawTranscript
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(Boolean)
    );
    if (refWords.length > 0) {
      const matched = refWords.filter((w) => spokenSet.has(w)).length;
      pronunciationClarity = Math.max(25, Math.round((matched / refWords.length) * 96));
    }
  }

  const keyHits = (input.keyPhrases ?? []).filter((kp) =>
    rawTranscript.toLowerCase().includes(kp.toLowerCase())
  ).length;
  const uniqueRatio =
    wordCount > 0
      ? new Set(words.map((w) => w.toLowerCase().replace(/[^a-z]/g, ''))).size / wordCount
      : 0;
  const corporateVocabulary = Math.max(
    35,
    Math.min(96, Math.round(58 + uniqueRatio * 28 + keyHits * 6))
  );

  const avgPillar =
    (fluencyPace + grammarPrecision + pronunciationClarity + corporateVocabulary) / 4;
  const estimatedGse = Math.max(10, Math.min(90, Math.round(18 + (avgPillar / 100) * 66)));

  return {
    rawTranscript,
    correctedTranscript: corrected || rawTranscript,
    transcriptFixes,
    fourPillarScores: {
      fluencyPace,
      grammarPrecision,
      pronunciationClarity,
      corporateVocabulary,
    },
    wpmPace,
    silentPausesCount,
    fillerWordsDetected,
    fillerPer100Words,
    estimatedGse,
    estimatedCefr: gseToCefr(estimatedGse),
  };
}
