import type { VocabEntry } from '../../types';
import { VOCAB_AC_RAW } from './vocabAC';
import { VOCAB_DG_RAW } from './vocabDG';
import { VOCAB_HL_RAW } from './vocabHL';
import { VOCAB_MP_RAW } from './vocabMP';
import { VOCAB_QS_RAW } from './vocabQS';
import { VOCAB_TZ_RAW } from './vocabTZ';

export { POLYSEMY_LIST } from './polysemy';

function parseVocabLines(rawGroups: string[][]): VocabEntry[] {
  const seen = new Set<string>();
  const entries: VocabEntry[] = [];

  for (const group of rawGroups) {
    for (const line of group) {
      const parts = line.split('|');
      if (parts.length < 4) continue;
      const word = parts[0].trim();
      const key = word.toLowerCase();
      if (!word || seen.has(key)) continue;
      seen.add(key);

      const pos = parts[1].trim();
      const meaning = parts[2].trim();
      const tierRaw = parts[3].trim();
      const tier: VocabEntry['tier'] =
        tierRaw === 'core' || tierRaw === 'gaokao' || tierRaw === 'sprint'
          ? tierRaw
          : 'gaokao';
      const derivatives = (parts[4] || '')
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.toLowerCase() !== key);

      entries.push({ word, pos, meaning, tier, derivatives });
    }
  }

  entries.sort((a, b) => a.word.toLowerCase().localeCompare(b.word.toLowerCase()));
  return entries;
}

export const VOCAB_LIST: VocabEntry[] = parseVocabLines([
  VOCAB_AC_RAW,
  VOCAB_DG_RAW,
  VOCAB_HL_RAW,
  VOCAB_MP_RAW,
  VOCAB_QS_RAW,
  VOCAB_TZ_RAW,
]);

/** Total unique word-family coverage (headwords + distinct derived words) */
export const VOCAB_TOTAL_COVERAGE: number = (() => {
  const allForms = new Set<string>();
  for (const v of VOCAB_LIST) {
    allForms.add(v.word.toLowerCase());
    for (const d of v.derivatives) {
      allForms.add(d.toLowerCase());
    }
  }
  return allForms.size;
})();
