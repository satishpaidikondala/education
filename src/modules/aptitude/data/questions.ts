import type { AptitudeQuestion } from '../types';
import { APTITUDE_QUESTIONS_W1_W4 } from './questions_w1_w4';
import { APTITUDE_QUESTIONS_W5_W8 } from './questions_w5_w8';

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  ...APTITUDE_QUESTIONS_W1_W4,
  ...APTITUDE_QUESTIONS_W5_W8,
];

export const APTITUDE_QUESTION_MAP = new Map(
  APTITUDE_QUESTIONS.map((q) => [q.id, q])
);
