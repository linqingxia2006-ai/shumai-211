import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { ALL_UNITS, BOOK_LIST, SUBJECT_LIST, SUBJECT_META, UNITS_BY_ID } from '../data/curriculum';
import { MATH_60_POINTS } from '../data/math60Points';
import { PHYSICS_SIM_META } from '../components/PhysicsSimCanvas';
import {
  advanceMistakeReview,
  classifyUnitBucket,
  computeExamGapLeaderboard,
  computeFourBuckets,
  gradeMultiChoice,
  isMistakeDue,
  recommendUnitsForDescription,
  recordUnitCompletion,
} from '../utils/schedule';
import { decodePkCode, encodePkCode, PK_PREFIX } from '../utils/pkSync';
import {
  createDefaultProfile,
  importAlbumBundleAsPartner,
  rolloverProfileForDate,
  type AlbumShareBundle,
} from '../utils/storage';
import type { ExamRecord, MistakeItem, PhysicsSimId } from '../types';

function extractMathExpressions(text: string): Array<{ expr: string; display: boolean }> {
  const out: Array<{ expr: string; display: boolean }> = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    if (m[1] !== undefined) out.push({ expr: m[1].trim(), display: true });
    else if (m[2] !== undefined) out.push({ expr: m[2].trim(), display: false });
  }
  return out;
}

describe('全站 KaTeX 零报错与数据纯净度校验', () => {
  it('所有微单元、例题、习题、数学60考点与物理仿真公式均可被 KaTeX 零报错渲染且无转义损坏', () => {
    const allStrings: Array<{ loc: string; text: string }> = [];

    for (const u of ALL_UNITS) {
      allStrings.push({ loc: `${u.id}.title`, text: u.title });
      allStrings.push({ loc: `${u.id}.tip`, text: u.targetScoreTip });
      allStrings.push({ loc: `${u.id}.mnemonic`, text: u.mnemonic });
      u.formulas.forEach((f, i) => allStrings.push({ loc: `${u.id}.formula[${i}]`, text: f }));
      u.pitfalls.forEach((p, i) => allStrings.push({ loc: `${u.id}.pitfall[${i}]`, text: p }));
      u.examples.forEach((ex) => {
        allStrings.push({ loc: `${u.id}.${ex.id}.prompt`, text: ex.prompt });
        allStrings.push({ loc: `${u.id}.${ex.id}.fr`, text: ex.firstReaction });
        ex.steps.forEach((s, i) => allStrings.push({ loc: `${u.id}.${ex.id}.step[${i}]`, text: s }));
        allStrings.push({ loc: `${u.id}.${ex.id}.pitfall`, text: ex.pitfall });
      });
      u.questions.forEach((q) => {
        allStrings.push({ loc: `${u.id}.${q.id}.prompt`, text: q.prompt });
        allStrings.push({ loc: `${u.id}.${q.id}.answer`, text: q.answer });
        allStrings.push({ loc: `${u.id}.${q.id}.exp`, text: q.explanation });
        if (q.pitfall) allStrings.push({ loc: `${u.id}.${q.id}.pitfall`, text: q.pitfall });
        q.options?.forEach((o) => allStrings.push({ loc: `${u.id}.${q.id}.opt.${o.key}`, text: o.text }));
        q.rubric?.forEach((r, i) => allStrings.push({ loc: `${u.id}.${q.id}.rubric[${i}]`, text: r.label }));
      });
    }

    for (const pt of MATH_60_POINTS) {
      allStrings.push({ loc: `${pt.id}.title`, text: pt.title });
      allStrings.push({ loc: `${pt.id}.formula`, text: pt.formula });
      allStrings.push({ loc: `${pt.id}.pitfall`, text: pt.pitfall });
    }

    for (const sim of PHYSICS_SIM_META) {
      allStrings.push({ loc: `sim.${sim.id}`, text: `$$${sim.keyFormula}$$` });
    }

    let renderedCount = 0;
    const errors: string[] = [];

    for (const item of allStrings) {
      // Detect accidental single-backslash JS escape chars like \f \t \b \r inside formulas
      if (/[\f\t\b\r\v]/.test(item.text)) {
        errors.push(`控制字符转义疑似漏写双反斜杠 @ ${item.loc}: ${JSON.stringify(item.text)}`);
      }
      // Verify balanced dollar signs (outside $$ pairs)
      const strippedDisplay = item.text.replace(/\$\$[\s\S]+?\$\$/g, '');
      const dollarCount = (strippedDisplay.match(/\$/g) || []).length;
      if (dollarCount % 2 !== 0) {
        errors.push(`未闭合的 $ 符号 @ ${item.loc}: ${item.text}`);
      }

      const exprs = extractMathExpressions(item.text);
      const bareCmdRegex =
        /(?<![\\a-zA-Z])(sqrt|frac|sin|cos|tan|alpha|beta|theta|lambda|omega|Delta|Phi|Sigma|Rightarrow|iff|subseteq|varnothing|infty|xrightarrow|leftrightarrow)(?![a-zA-Z])/;
      for (const { expr, display } of exprs) {
        renderedCount += 1;
        const strippedText = expr.replace(/\\text\{[^}]*\}/g, '');
        const bareHit = strippedText.match(bareCmdRegex);
        if (bareHit) {
          errors.push(`疑似漏反斜杠的 LaTeX 命令 "${bareHit[1]}" @ ${item.loc} [${expr}]`);
        }
        try {
          katex.renderToString(expr, {
            displayMode: display,
            throwOnError: true,
            strict: 'ignore',
          });
        } catch (err) {
          errors.push(
            `KaTeX 解析失败 @ ${item.loc} [${expr}]: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    }

    expect(errors).toEqual([]);
    expect(renderedCount).toBeGreaterThan(800);
  });
});

describe('五科必修一~选择性必修三课程完整性与真实人教版册次校验', () => {
  it('总微单元数为 135，严格匹配各科真实人教版册次（数化生无必修三，物英 6 册齐全），每单元 10~18 分钟且含 >=2 例题', () => {
    expect(ALL_UNITS.length).toBe(135);

    // Official 2019 PEP textbook list verification (no non-existent books)
    expect(SUBJECT_META.math.books).toEqual(['b1', 'b2', 'xb1', 'xb2', 'xb3']);
    expect(SUBJECT_META.physics.books).toEqual(['b1', 'b2', 'b3', 'xb1', 'xb2', 'xb3']);
    expect(SUBJECT_META.chemistry.books).toEqual(['b1', 'b2', 'xb1', 'xb2', 'xb3']);
    expect(SUBJECT_META.biology.books).toEqual(['b1', 'b2', 'xb1', 'xb2', 'xb3']);
    expect(SUBJECT_META.english.books).toEqual(['b1', 'b2', 'b3', 'xb1', 'xb2', 'xb3']);

    for (const subj of SUBJECT_LIST) {
      const validBooks = SUBJECT_META[subj].books;
      for (const bk of BOOK_LIST) {
        const subset = ALL_UNITS.filter((u) => u.subject === subj && u.book === bk);
        if (validBooks.includes(bk)) {
          expect(subset.length, `缺少 ${subj} ${bk}`).toBeGreaterThanOrEqual(4);
        } else {
          expect(subset.length, `${subj} 不应存在教材册次 ${bk}`).toBe(0);
        }
      }
    }

    const ids = new Set<string>();
    for (const u of ALL_UNITS) {
      expect(ids.has(u.id)).toBe(false);
      ids.add(u.id);
      expect(u.minutes).toBeGreaterThanOrEqual(10);
      expect(u.minutes).toBeLessThanOrEqual(18);
      expect(u.examples.length).toBeGreaterThanOrEqual(2);
      expect(u.questions.length).toBeGreaterThanOrEqual(3);
      expect(u.videos.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('包含用户指定的全部 23 个真实 B 站 BV 视频直链', () => {
    const requiredBvs = [
      // 数学一数
      'BV1Av4JzLEz9', 'BV1nt411E74F', 'BV1we4y1H7Yd', 'BV1Et411j7zk', 'BV1uP4uzdE43',
      'BV1ugmwB3Ef5', 'BV1LmUdBBEXo', 'BV1rr4y1D7zU', 'BV1R2Y3zxEmg', 'BV1Yx4y137qH', 'BV16sxbezErF',
      // 物理黄夫人
      'BV1gk1LzfEd6', 'BV1sF411C7oq', 'BV1KmhoziEH9',
      // 化学一化儿
      'BV12d4ceBEMm', 'BV1gGeLzFEQn', 'BV1Qi4y1R7tW',
      // 生物汉水丑生
      'BV1J424YAEAL', 'BV1XL411N7Zh', 'BV13G411i71a',
      // 英语
      'BV1v1W9zREyN', 'BV1MSUNYREJi', 'BV1WgUpBREep',
    ];
    const present = new Set(ALL_UNITS.flatMap((u) => u.videos.map((v) => v.bv)));
    for (const bv of requiredBvs) {
      expect(present.has(bv), `缺少指定 BV: ${bv}`).toBe(true);
    }
  });

  it('物理 6 大仿真模型全部内嵌到对应物理微单元且数学必修一精确包含 60 个诊断考点', () => {
    const requiredSims: PhysicsSimId[] = [
      'chase',
      'slope',
      'vertical',
      'projectile',
      'circular',
      'efield',
    ];
    const embeddedSims = new Set(ALL_UNITS.map((u) => u.simId).filter(Boolean));
    for (const sim of requiredSims) {
      expect(embeddedSims.has(sim)).toBe(true);
    }

    expect(MATH_60_POINTS).toHaveLength(60);
    for (const pt of MATH_60_POINTS) {
      expect(UNITS_BY_ID[pt.unitId]).toBeDefined();
    }
  });

  it('全站题库校验：每道题 ID 唯一、选项无重复、单选/多选答案合法、解答题含采分点、BV 号格式合法', () => {
    const qIds = new Set<string>();
    let totalQuestions = 0;
    const typeCounts: Record<string, number> = { single: 0, multi: 0, fill: 0, essay: 0 };

    for (const u of ALL_UNITS) {
      for (const v of u.videos) {
        expect(v.bv).toMatch(/^BV[0-9A-Za-z]{10}$/);
      }
      for (const q of u.questions) {
        totalQuestions += 1;
        typeCounts[q.type] = (typeCounts[q.type] || 0) + 1;
        expect(qIds.has(q.id), `重复题目ID ${q.id}`).toBe(false);
        qIds.add(q.id);
        expect(q.prompt.trim().length).toBeGreaterThan(4);
        expect(q.explanation.trim().length).toBeGreaterThan(4);

        if (q.type === 'single' || q.type === 'multi') {
          expect(q.options?.length, `${q.id} 选项数应为 4`).toBe(4);
          const keys = q.options!.map((o) => o.key);
          const texts = new Set(q.options!.map((o) => o.text.trim()));
          expect(texts.size, `${q.id} 存在重复选项文本`).toBe(4);
          if (q.type === 'single') {
            expect(keys).toContain(q.answer);
          } else {
            expect(q.answer.length).toBeGreaterThanOrEqual(2);
            for (const ch of q.answer) {
              expect(keys).toContain(ch);
            }
          }
        } else if (q.type === 'fill') {
          expect(q.answer.trim().length).toBeGreaterThan(0);
        } else if (q.type === 'essay') {
          expect(q.rubric && q.rubric.length >= 2, `${q.id} 解答题缺少采分点`).toBe(true);
        }
      }
    }

    expect(totalQuestions).toBeGreaterThanOrEqual(400);
    expect(typeCounts.single).toBeGreaterThan(100);
    expect(typeCounts.multi).toBeGreaterThan(20);
    expect(typeCounts.fill).toBeGreaterThan(60);
    expect(typeCounts.essay).toBeGreaterThanOrEqual(15);
  });
});

describe('四组量化复盘、艾宾浩斯错题、考卷拉分榜与双人互通逻辑校验', () => {
  it('严格分离四组状态并量化数量与分钟，支持跨午夜刷新', () => {
    const p1 = recordUnitCompletion(undefined, 'math-b1-01', 90, '2026-12-01', 3);
    expect(classifyUnitBucket(p1, '2026-12-02')).toBe('consolidating');
    expect(classifyUnitBucket(p1, '2026-12-04')).toBe('due');

    const p2 = recordUnitCompletion(p1, 'math-b1-01', 95, '2026-12-04', 3);
    const p3 = recordUnitCompletion(p2, 'math-b1-01', 92, '2026-12-09', 3);
    expect(classifyUnitBucket(p3, '2026-12-10')).toBe('mastered');

    const buckets = computeFourBuckets(ALL_UNITS, { 'math-b1-01': p3 }, '2026-12-10');
    expect(buckets.mastered.count).toBe(1);
    expect(buckets.unlearned.count).toBe(ALL_UNITS.length - 1);
    expect(
      buckets.unlearned.minutes + buckets.due.minutes + buckets.consolidating.minutes + buckets.mastered.minutes,
    ).toBe(ALL_UNITS.reduce((s, u) => s + u.minutes, 0));

    const profile = createDefaultProfile('测试同学');
    profile.lastActiveDate = '2026-12-02';
    profile.todayUnitsDone = ['math-b1-01'];
    profile.todayMinutesDone = 14;
    const rolled = rolloverProfileForDate(profile, '2026-12-03');
    expect(rolled.todayUnitsDone).toHaveLength(0);
    expect(rolled.todayMinutesDone).toBe(0);
    expect(rolled.streakDays).toBe(2);
  });

  it('艾宾浩斯 1/2/4/7/15 周期推进与重置正确，新高考多选部分给分准确', () => {
    const item: MistakeItem = {
      id: 'm1',
      subject: 'math',
      prompt: 'test',
      answer: 'A',
      analysis: 'ok',
      errorReason: '概念不清',
      stage: 0,
      createdAt: '2026-12-01',
      lastReviewedDate: '2026-12-01',
      nextReviewDate: '2026-12-02',
    };
    expect(isMistakeDue(item, '2026-12-02')).toBe(true);
    const step1 = advanceMistakeReview(item, true, '2026-12-02');
    expect(step1.stage).toBe(1);
    expect(step1.nextReviewDate).toBe('2026-12-04'); // +2天
    const step2 = advanceMistakeReview(step1, true, '2026-12-04');
    expect(step2.nextReviewDate).toBe('2026-12-08'); // +4天
    const reset = advanceMistakeReview(step2, false, '2026-12-08');
    expect(reset.stage).toBe(0);
    expect(reset.nextReviewDate).toBe('2026-12-09'); // 回第1天

    expect(gradeMultiChoice(['A', 'B'], 'ABC', 6)).toEqual({ score: 4, status: 'partial' });
    expect(gradeMultiChoice(['A', 'D'], 'ABC', 6)).toEqual({ score: 0, status: 'wrong' });
    expect(gradeMultiChoice(['A', 'B', 'C'], 'ABC', 6)).toEqual({ score: 6, status: 'correct' });
  });

  it('考卷拉分项按 失分×易提分系数 排序，并智能匹配对应微单元', () => {
    const recs = recommendUnitsForDescription('斜面摩擦力正交分解方向判断错了', ALL_UNITS, 'physics', 3);
    expect(recs[0].unit.id).toBe('phy-b1-04');

    const exams: ExamRecord[] = [
      {
        id: 'e1',
        subject: 'math',
        title: '月考',
        date: '2026-12-01',
        totalScore: 150,
        obtainedScore: 95,
        targetScore: 120,
        photoIds: [],
        mistakes: [
          { id: 'em1', questionNo: '19', description: '压轴大题', lostScore: 10, tier: 'hard', errorReason: '思路卡壳', unitId: 'math-b1-10' },
          { id: 'em2', questionNo: '3', description: '含参集合漏空集', lostScore: 5, tier: 'basic', errorReason: '审题漏条件', unitId: 'math-b1-01' },
        ],
      },
    ];
    const { leaderboard } = computeExamGapLeaderboard(exams, UNITS_BY_ID);
    // basic: 5 * 1.5 = 7.5 > hard: 10 * 0.6 = 6.0
    expect(leaderboard[0].unitId).toBe('math-b1-01');
    expect(leaderboard[0].priorityScore).toBe(7.5);
  });

  it('微信 SHUMAI-PK 口令编解码无损互通且含 15 题互测；相册导入严格落入搭子空间', () => {
    const profile = createDefaultProfile('湖北冲211');
    profile.unitProgress['math-b1-01'] = recordUnitCompletion(undefined, 'math-b1-01', 90, '2026-12-03', 5);
    const code = encodePkCode(profile, ALL_UNITS, '2026-12-03');
    expect(code.startsWith(PK_PREFIX)).toBe(true);

    const decoded = decodePkCode(`快来看看我的进度：\n${code}`, UNITS_BY_ID);
    expect(decoded.nickname).toBe('湖北冲211');
    expect(decoded.totalCompletedUnits).toBe(1);
    expect(decoded.challengeQuestions).toHaveLength(15);

    const bundle: AlbumShareBundle = {
      kind: 'shumai-album-bundle',
      version: '2.1.0',
      exportedAt: '2026-12-03T00:00:00Z',
      senderNickname: '安卓搭子',
      scope: 'math',
      photos: [
        {
          id: 'alb_mine_math_g1_1',
          owner: 'mine', // Sender's own album
          subject: 'math',
          grade: 'g1',
          note: '高一数学板书',
          createdAt: '2026-12-03T00:00:00Z',
          dataUrl: 'data:image/jpeg;base64,/9j/4AAQ',
        },
      ],
    };
    const res = importAlbumBundleAsPartner([], bundle);
    expect(res.added).toBe(1);
    expect(res.nextAlbums[0].owner).toBe('partner'); // Strictly isolated into partner's album!
  });
});
