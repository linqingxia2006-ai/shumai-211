import type {
  EliteQuestion,
  MicroUnit,
  PartnerPkSnapshot,
  PkChallengeItem,
  StudyProfile,
  SubjectId,
} from '../types';
import { classifyUnitBucket } from './schedule';
import { getTodayStr } from './date';

export const PK_PREFIX = 'SHUMAI-PK:';

interface CompactPkPayload {
  v: 2;
  n: string; // nickname
  u: string; // updatedAt
  s: number; // streakDays
  t: number; // todayMinutes
  c: number; // totalCompletedUnits
  m: number; // totalMasteredUnits
  sb: [number, number, number, number, number]; // [math, physics, chemistry, biology, english]
  e: number; // avgExamRate
  q: Array<
    | [0, string, string] // ref to built-in unitId + questionId (also supports elite questionId)
    | [1, SubjectId, string, string, string] // custom prompt, answer, analysis
  >;
}

const SUBJECT_ORDER: SubjectId[] = ['math', 'physics', 'chemistry', 'biology', 'english'];

/** Truncate without cutting in the middle of an inline $...$ LaTeX expression */
function safeFormulaSlice(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  let sliced = text.slice(0, maxLen);
  const dollarCount = (sliced.match(/\$/g) || []).length;
  if (dollarCount % 2 !== 0) {
    const lastDollar = sliced.lastIndexOf('$');
    if (lastDollar > 0) sliced = sliced.slice(0, lastDollar);
  }
  return `${sliced.trimEnd()}…`;
}

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encode a student's study profile + up to 15 mistake-challenge questions into
 * a compact WeChat-friendly `SHUMAI-PK:...` sync token.
 */
export function encodePkCode(
  profile: StudyProfile,
  allUnits: MicroUnit[],
  todayStr: string = getTodayStr(),
): string {
  const subjectCompleted: Record<SubjectId, number> = {
    math: 0,
    physics: 0,
    chemistry: 0,
    biology: 0,
    english: 0,
  };
  let totalCompleted = 0;
  let totalMastered = 0;

  for (const unit of allUnits) {
    const bucket = classifyUnitBucket(profile.unitProgress[unit.id], todayStr);
    if (bucket !== 'unlearned') {
      totalCompleted += 1;
      subjectCompleted[unit.subject] += 1;
    }
    if (bucket === 'mastered') {
      totalMastered += 1;
    }
  }

  const avgExamRate =
    profile.exams.length > 0
      ? Math.round(
          (profile.exams.reduce(
            (sum, ex) => sum + (ex.totalScore > 0 ? ex.obtainedScore / ex.totalScore : 0),
            0,
          ) /
            profile.exams.length) *
            100,
        )
      : 0;

  // Build up to 15 mistake challenge items (prioritize user's real mistakes, top up with key questions so partner always gets 15 challenges)
  const challengeRefs: CompactPkPayload['q'] = [];
  const usedKeys = new Set<string>();

  for (const m of profile.mistakes) {
    if (challengeRefs.length >= 15) break;
    if (m.unitId && m.questionId) {
      const k = `${m.unitId}::${m.questionId}`;
      if (!usedKeys.has(k)) {
        usedKeys.add(k);
        challengeRefs.push([0, m.unitId, m.questionId]);
      }
    } else {
      challengeRefs.push([
        1,
        m.subject,
        safeFormulaSlice(m.prompt, 120),
        safeFormulaSlice(m.answer, 60),
        safeFormulaSlice(m.analysis, 120),
      ]);
    }
  }

  // Fill remaining slots up to 15 using representative single/multi questions across 5 subjects
  if (challengeRefs.length < 15) {
    for (const unit of allUnits) {
      if (challengeRefs.length >= 15) break;
      const q = unit.questions.find((item) => item.type === 'single' || item.type === 'multi');
      if (q) {
        const k = `${unit.id}::${q.id}`;
        if (!usedKeys.has(k)) {
          usedKeys.add(k);
          challengeRefs.push([0, unit.id, q.id]);
        }
      }
    }
  }

  const payload: CompactPkPayload = {
    v: 2,
    n: profile.nickname || '高一冲211搭子',
    u: new Date().toISOString().slice(0, 16).replace('T', ' '),
    s: profile.streakDays,
    t: profile.todayMinutesDone,
    c: totalCompleted,
    m: totalMastered,
    sb: SUBJECT_ORDER.map((s) => subjectCompleted[s]) as [number, number, number, number, number],
    e: avgExamRate,
    q: challengeRefs,
  };

  return `${PK_PREFIX}${utf8ToBase64Url(JSON.stringify(payload))}`;
}

export function decodePkCode(
  rawText: string,
  unitsById: Record<string, MicroUnit>,
  eliteById?: Record<string, EliteQuestion>,
): PartnerPkSnapshot {
  const cleaned = rawText.trim();
  const idx = cleaned.indexOf(PK_PREFIX);
  if (idx === -1) {
    throw new Error('未识别到 SHUMAI-PK: 口令前缀，请完整复制微信口令后再粘贴。');
  }
  const afterPrefix = cleaned.slice(idx + PK_PREFIX.length);
  const tokenMatch = afterPrefix.match(/^[A-Za-z0-9_-]+/);
  const token = tokenMatch ? tokenMatch[0] : '';
  if (!token) {
    throw new Error('PK 口令内容为空或格式损坏，请让搭子重新点击「一键复制口令」。');
  }
  let parsed: CompactPkPayload;
  try {
    parsed = JSON.parse(base64UrlToUtf8(token)) as CompactPkPayload;
  } catch {
    throw new Error('PK 口令格式损坏或不完整，请让搭子重新点击「一键复制口令」。');
  }

  if (!parsed || parsed.v !== 2 || !Array.isArray(parsed.sb)) {
    throw new Error('PK 口令版本不匹配。');
  }

  const subjectCompleted: Record<SubjectId, number> = {
    math: parsed.sb[0] || 0,
    physics: parsed.sb[1] || 0,
    chemistry: parsed.sb[2] || 0,
    biology: parsed.sb[3] || 0,
    english: parsed.sb[4] || 0,
  };

  const challengeQuestions: PkChallengeItem[] = [];
  for (let i = 0; i < (parsed.q || []).length; i++) {
    const entry = parsed.q[i];
    if (entry[0] === 0) {
      const unit = unitsById[entry[1]];
      const q = unit?.questions.find((item) => item.id === entry[2]);
      if (unit && q) {
        challengeQuestions.push({
          id: `${unit.id}-${q.id}`,
          subject: unit.subject,
          unitId: unit.id,
          questionId: q.id,
          prompt: q.prompt,
          answer: q.answer,
          analysis: q.explanation,
          options: q.options,
          type: q.type,
        });
      } else if (eliteById && eliteById[entry[2]]) {
        const eq = eliteById[entry[2]];
        challengeQuestions.push({
          id: `elite-${eq.id}`,
          subject: eq.subject,
          unitId: eq.unitId,
          questionId: eq.id,
          prompt: eq.prompt,
          answer: eq.answer,
          analysis: eq.explanation,
          options: eq.options,
          type: eq.type,
        });
      }
    } else if (entry[0] === 1) {
      challengeQuestions.push({
        id: `custom-pk-${i}`,
        subject: entry[1],
        prompt: entry[2],
        answer: entry[3],
        analysis: entry[4],
        type: 'fill',
      });
    }
  }

  return {
    nickname: parsed.n || '学习搭子',
    updatedAt: parsed.u || getTodayStr(),
    streakDays: parsed.s || 0,
    todayMinutes: parsed.t || 0,
    totalCompletedUnits: parsed.c || 0,
    totalMasteredUnits: parsed.m || 0,
    subjectCompleted,
    avgExamRate: parsed.e || 0,
    challengeQuestions,
  };
}
