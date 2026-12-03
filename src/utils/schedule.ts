import {
  DAILY_MINUTE_TO_UNITS,
  EBBINGHAUS_INTERVALS,
  TIER_META,
  type DailyMinutes,
  type ErrorReason,
  type ExamRecord,
  type MicroUnit,
  type MistakeItem,
  type ReviewCycleDays,
  type SubjectId,
  type UnitBucket,
  type UnitProgress,
} from '../types';
import { addDays, isOnOrBefore } from './date';

export interface BucketSummary {
  bucket: UnitBucket;
  label: string;
  shortLabel: string;
  count: number;
  minutes: number;
  units: MicroUnit[];
}

export function classifyUnitBucket(
  progress: UnitProgress | undefined,
  todayStr: string,
): UnitBucket {
  if (!progress || progress.reviewCount <= 0) {
    return 'unlearned';
  }
  if (progress.manualMastered || (progress.reviewCount >= 3 && progress.bestAccuracy >= 80)) {
    return 'mastered';
  }
  if (isOnOrBefore(progress.nextReviewDate, todayStr)) {
    return 'due';
  }
  return 'consolidating';
}

export function computeFourBuckets(
  units: MicroUnit[],
  progressMap: Record<string, UnitProgress>,
  todayStr: string,
): Record<UnitBucket, BucketSummary> {
  const result: Record<UnitBucket, BucketSummary> = {
    unlearned: {
      bucket: 'unlearned',
      label: '待复习（未完成）',
      shortLabel: '待复习',
      count: 0,
      minutes: 0,
      units: [],
    },
    due: {
      bucket: 'due',
      label: '3~7天到期需再过一遍',
      shortLabel: '到期复盘',
      count: 0,
      minutes: 0,
      units: [],
    },
    consolidating: {
      bucket: 'consolidating',
      label: '已复习（巩固中）',
      shortLabel: '巩固中',
      count: 0,
      minutes: 0,
      units: [],
    },
    mastered: {
      bucket: 'mastered',
      label: '长效已掌握',
      shortLabel: '已掌握',
      count: 0,
      minutes: 0,
      units: [],
    },
  };

  for (const unit of units) {
    const bucket = classifyUnitBucket(progressMap[unit.id], todayStr);
    result[bucket].count += 1;
    result[bucket].minutes += unit.minutes;
    result[bucket].units.push(unit);
  }

  return result;
}

export function recordUnitCompletion(
  prev: UnitProgress | undefined,
  unitId: string,
  accuracy: number,
  todayStr: string,
  reviewCycleDays: ReviewCycleDays,
): UnitProgress {
  const prevCount = prev?.reviewCount ?? 0;
  // Avoid inflating reviewCount twice on the same day unless first pass
  const sameDay = prev?.lastReviewedDate === todayStr;
  const nextCount = prevCount === 0 ? 1 : sameDay ? prevCount : prevCount + 1;
  const bestAccuracy = Math.max(prev?.bestAccuracy ?? 0, accuracy);

  // Adaptive review spacing: 1st pass -> reviewCycleDays (3/5/7), 2nd pass -> reviewCycleDays + 2, 3rd -> long-term 14d
  const intervalDays =
    nextCount === 1
      ? reviewCycleDays
      : nextCount === 2
        ? Math.min(7, reviewCycleDays + 2)
        : 14;

  return {
    unitId,
    reviewCount: nextCount,
    lastReviewedDate: todayStr,
    nextReviewDate: addDays(todayStr, intervalDays),
    bestAccuracy,
    lastAccuracy: accuracy,
    attempts: (prev?.attempts ?? 0) + 1,
    manualMastered: prev?.manualMastered || (nextCount >= 3 && bestAccuracy >= 80),
  };
}

export function getDailyRecommendedUnits(
  units: MicroUnit[],
  progressMap: Record<string, UnitProgress>,
  todayStr: string,
  dailyMinutes: DailyMinutes,
): MicroUnit[] {
  const targetCount = DAILY_MINUTE_TO_UNITS[dailyMinutes];
  const buckets = computeFourBuckets(units, progressMap, todayStr);
  // Prioritize overdue reviews first, then unlearned units distributed across subjects
  const picked: MicroUnit[] = [];
  for (const u of buckets.due.units) {
    if (picked.length >= targetCount) break;
    picked.push(u);
  }

  if (picked.length < targetCount) {
    // Round-robin across subjects for balanced daily study
    const subjectOrder: SubjectId[] = ['math', 'physics', 'english', 'chemistry', 'biology'];
    const bySubject: Record<SubjectId, MicroUnit[]> = {
      math: [],
      physics: [],
      chemistry: [],
      biology: [],
      english: [],
    };
    for (const u of buckets.unlearned.units) {
      bySubject[u.subject].push(u);
    }
    let idx = 0;
    let guard = 0;
    while (picked.length < targetCount && guard < 100) {
      guard += 1;
      const subj = subjectOrder[idx % subjectOrder.length];
      const next = bySubject[subj].shift();
      if (next) picked.push(next);
      idx += 1;
      if (subjectOrder.every((s) => bySubject[s].length === 0)) break;
    }
  }
  return picked;
}

export function advanceMistakeReview(
  item: MistakeItem,
  masteredThisTime: boolean,
  todayStr: string,
): MistakeItem {
  if (!masteredThisTime) {
    return {
      ...item,
      stage: 0,
      lastReviewedDate: todayStr,
      nextReviewDate: addDays(todayStr, EBBINGHAUS_INTERVALS[0]),
    };
  }
  const nextStage = item.stage + 1;
  if (nextStage >= EBBINGHAUS_INTERVALS.length) {
    return {
      ...item,
      stage: EBBINGHAUS_INTERVALS.length,
      lastReviewedDate: todayStr,
      nextReviewDate: addDays(todayStr, 30),
    };
  }
  return {
    ...item,
    stage: nextStage,
    lastReviewedDate: todayStr,
    nextReviewDate: addDays(todayStr, EBBINGHAUS_INTERVALS[nextStage]),
  };
}

export function isMistakeDue(item: MistakeItem, todayStr: string): boolean {
  if (item.stage >= EBBINGHAUS_INTERVALS.length) return false;
  return isOnOrBefore(item.nextReviewDate, todayStr);
}

/**
 * Match a student's short mistake description to the best micro-units across all 5 subjects.
 */
export function recommendUnitsForDescription(
  description: string,
  allUnits: MicroUnit[],
  subjectHint?: SubjectId,
  limit = 4,
): { unit: MicroUnit; score: number; matchedTerms: string[] }[] {
  const text = description.trim().toLowerCase();
  if (!text) {
    const fallback = subjectHint
      ? allUnits.filter((u) => u.subject === subjectHint).slice(0, limit)
      : allUnits.slice(0, limit);
    return fallback.map((unit) => ({ unit, score: 1, matchedTerms: [] }));
  }

  // Extract 2-char bigrams + tokens for robust Chinese & English fuzzy matching
  const rawTokens = text
    .split(/[\s,，。；;、：:()（）/\-_]+/)
    .filter((t) => t.length >= 1);

  const scored: { unit: MicroUnit; score: number; matchedTerms: string[] }[] = [];

  for (const unit of allUnits) {
    let score = 0;
    const matchedTerms: string[] = [];

    if (subjectHint && unit.subject === subjectHint) {
      score += 4;
    }

    const haystack = [unit.title, unit.chapter, ...unit.keywords, ...unit.pitfalls]
      .join(' ')
      .toLowerCase();

    for (const kw of unit.keywords) {
      const k = kw.toLowerCase();
      if (text.includes(k)) {
        score += 10 + Math.min(6, k.length);
        matchedTerms.push(kw);
      } else if (k.length >= 2) {
        // Check 2-char overlap
        for (let i = 0; i <= k.length - 2; i++) {
          const gram = k.slice(i, i + 2);
          if (text.includes(gram)) {
            score += 3;
            if (!matchedTerms.includes(kw)) matchedTerms.push(kw);
            break;
          }
        }
      }
    }

    for (const tok of rawTokens) {
      if (tok.length >= 2 && haystack.includes(tok)) {
        score += 5;
        if (!matchedTerms.includes(tok)) matchedTerms.push(tok);
      }
    }

    if (score > (subjectHint && unit.subject === subjectHint ? 4 : 0)) {
      scored.push({ unit, score, matchedTerms: matchedTerms.slice(0, 3) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 0) return scored.slice(0, limit);

  const fallback = subjectHint
    ? allUnits.filter((u) => u.subject === subjectHint).slice(0, limit)
    : allUnits.slice(0, limit);
  return fallback.map((unit) => ({ unit, score: 1, matchedTerms: [] }));
}

export interface PriorityGapItem {
  key: string;
  unitId?: string;
  unitTitle: string;
  subject: SubjectId;
  totalLostScore: number;
  priorityScore: number; // sum(lostScore * boostFactor)
  count: number;
  topReason: ErrorReason;
}

export function computeExamGapLeaderboard(
  exams: ExamRecord[],
  unitsById: Record<string, MicroUnit>,
): {
  leaderboard: PriorityGapItem[];
  reasonDistribution: { reason: ErrorReason; count: number; lostScore: number }[];
  totalLost: number;
} {
  const byKey = new Map<
    string,
    {
      unitId?: string;
      unitTitle: string;
      subject: SubjectId;
      totalLostScore: number;
      priorityScore: number;
      count: number;
      reasons: Record<string, number>;
    }
  >();

  const reasonMap = new Map<ErrorReason, { count: number; lostScore: number }>();
  let totalLost = 0;

  for (const exam of exams) {
    for (const m of exam.mistakes) {
      totalLost += m.lostScore;
      const factor = TIER_META[m.tier].boostFactor;
      const unit = m.unitId ? unitsById[m.unitId] : undefined;
      const key = unit ? unit.id : `${exam.subject}::${m.description.slice(0, 14)}`;
      const existing = byKey.get(key);
      if (existing) {
        existing.totalLostScore += m.lostScore;
        existing.priorityScore += m.lostScore * factor;
        existing.count += 1;
        existing.reasons[m.errorReason] = (existing.reasons[m.errorReason] || 0) + 1;
      } else {
        byKey.set(key, {
          unitId: unit?.id,
          unitTitle: unit ? `${unit.title}` : m.description || '未归类错题',
          subject: unit ? unit.subject : exam.subject,
          totalLostScore: m.lostScore,
          priorityScore: m.lostScore * factor,
          count: 1,
          reasons: { [m.errorReason]: 1 },
        });
      }

      const r = reasonMap.get(m.errorReason) || { count: 0, lostScore: 0 };
      r.count += 1;
      r.lostScore += m.lostScore;
      reasonMap.set(m.errorReason, r);
    }
  }

  const leaderboard: PriorityGapItem[] = Array.from(byKey.entries())
    .map(([key, v]) => {
      const topReason = (Object.entries(v.reasons).sort((a, b) => b[1] - a[1])[0]?.[0] ||
        '思路卡壳') as ErrorReason;
      return {
        key,
        unitId: v.unitId,
        unitTitle: v.unitTitle,
        subject: v.subject,
        totalLostScore: Number(v.totalLostScore.toFixed(1)),
        priorityScore: Number(v.priorityScore.toFixed(1)),
        count: v.count,
        topReason,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const reasonDistribution = Array.from(reasonMap.entries())
    .map(([reason, v]) => ({ reason, ...v }))
    .sort((a, b) => b.lostScore - a.lostScore);

  return { leaderboard, reasonDistribution, totalLost };
}

/**
 * Grade a New Gaokao multiple-choice question:
 * Full score (6 pts) if exact match, partial (2 or 3 pts) if non-empty subset with no wrong option, 0 otherwise.
 */
export function gradeMultiChoice(
  selectedKeys: string[],
  correctAnswer: string,
  maxPoints = 6,
): { score: number; status: 'correct' | 'partial' | 'wrong' } {
  const chosen = Array.from(new Set(selectedKeys.map((k) => k.toUpperCase()))).sort();
  const target = Array.from(new Set(correctAnswer.toUpperCase().split(''))).sort();
  if (chosen.length === 0) return { score: 0, status: 'wrong' };
  const hasWrong = chosen.some((k) => !target.includes(k));
  if (hasWrong) return { score: 0, status: 'wrong' };
  if (chosen.length === target.length) return { score: maxPoints, status: 'correct' };
  // New Gaokao partial scoring: 2 points per correct option for 3-option answer, 3 points for 2-option answer
  const perOpt = target.length === 2 ? Math.floor(maxPoints / 2) : Math.floor(maxPoints / target.length);
  return { score: Math.max(1, perOpt * chosen.length), status: 'partial' };
}

export function normalizeFillAnswer(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, '')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/，/g, ',')
    .replace(/－|—/g, '-')
    .replace(/＋/g, '+')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/＝/g, '=')
    .toLowerCase();
}
