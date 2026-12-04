import type { EliteQuestion } from '../types';
import { ELITE_SCIENCE_QUESTIONS } from './eliteScienceQuestions';
import { ELITE_BIO_ENG_QUESTIONS } from './eliteBioEngQuestions';

export const ELITE_QUESTIONS: EliteQuestion[] = [
  ...ELITE_SCIENCE_QUESTIONS,
  ...ELITE_BIO_ENG_QUESTIONS,
];

export const ELITE_QUESTIONS_BY_ID: Record<string, EliteQuestion> = Object.fromEntries(
  ELITE_QUESTIONS.map((q) => [q.id, q]),
);

export const ELITE_PROVINCES: string[] = Array.from(
  new Set(ELITE_QUESTIONS.map((q) => q.province)),
);

export const ELITE_SCHOOLS: string[] = Array.from(
  new Set(ELITE_QUESTIONS.map((q) => `${q.province}·${q.school}`)),
);
