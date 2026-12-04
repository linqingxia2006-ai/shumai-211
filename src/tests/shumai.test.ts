import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { ALL_UNITS, BOOK_LIST, SUBJECT_LIST, SUBJECT_META, UNITS_BY_ID } from '../data/curriculum';
import { MATH_60_POINTS } from '../data/math60Points';
import { PHYSICS_SIM_META } from '../components/PhysicsSimCanvas';
import {
  ELITE_PROVINCES,
  ELITE_QUESTIONS,
  ELITE_QUESTIONS_BY_ID,
  ELITE_SCHOOLS,
} from '../data/provincialEliteQuestions';
import { POLYSEMY_LIST, VOCAB_LIST, VOCAB_TOTAL_COVERAGE } from '../data/vocab';
import {
  ADVANCED_PATTERNS,
  EMOTION_PACKS,
  GRAMMAR_LESSONS,
  WRITING_GENRE_TEMPLATES,
  WRITING_UPGRADES,
} from '../data/englishBoostData';
import {
  CHEM_COMPOUNDS,
  CHEM_FLOW_CASES,
  CHEM_FLOW_STAGES,
} from '../data/chemistryBoostData';
import {
  BIO_MEMO_ITEMS,
  BIO_PATTERN_GUIDES,
  MATH_PHY_RESCUE_ITEMS,
} from '../data/bioMathPhyBoostData';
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
import { parseLocalDate } from '../utils/date';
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
  it('所有微单元、跨省名校题、工艺流程、化合物图谱、生物必背、数学60考点与物理仿真公式均可被 KaTeX 零报错渲染且无转义损坏', () => {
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

    for (const eq of ELITE_QUESTIONS) {
      allStrings.push({ loc: `elite.${eq.id}.prompt`, text: eq.prompt });
      allStrings.push({ loc: `elite.${eq.id}.answer`, text: eq.answer });
      allStrings.push({ loc: `elite.${eq.id}.exp`, text: eq.explanation });
      if (eq.pitfall) allStrings.push({ loc: `elite.${eq.id}.pitfall`, text: eq.pitfall });
      eq.options?.forEach((o) => allStrings.push({ loc: `elite.${eq.id}.opt.${o.key}`, text: o.text }));
      eq.rubric?.forEach((r, i) => allStrings.push({ loc: `elite.${eq.id}.rubric[${i}]`, text: r.label }));
    }

    for (const st of CHEM_FLOW_STAGES) {
      allStrings.push({ loc: `chemStage.${st.stage}.title`, text: st.title });
      allStrings.push({ loc: `chemStage.${st.stage}.goal`, text: st.goal });
      st.commonOps.forEach((op, i) => {
        allStrings.push({ loc: `chemStage.${st.stage}.op[${i}]`, text: op.op });
        allStrings.push({ loc: `chemStage.${st.stage}.purpose[${i}]`, text: op.purpose });
        allStrings.push({ loc: `chemStage.${st.stage}.phrase[${i}]`, text: op.scorePhrase });
      });
      st.pitfalls.forEach((p, i) => allStrings.push({ loc: `chemStage.${st.stage}.pitfall[${i}]`, text: p }));
    }

    for (const fc of CHEM_FLOW_CASES) {
      allStrings.push({ loc: `chemFlow.${fc.id}.title`, text: fc.title });
      allStrings.push({ loc: `chemFlow.${fc.id}.raw`, text: fc.rawMaterial });
      allStrings.push({ loc: `chemFlow.${fc.id}.prod`, text: fc.targetProduct });
      fc.flowSteps.forEach((s, i) => allStrings.push({ loc: `chemFlow.${fc.id}.step[${i}]`, text: s }));
      fc.keyEquations.forEach((e, i) => allStrings.push({ loc: `chemFlow.${fc.id}.eq[${i}]`, text: e }));
      fc.highFreqQA.forEach((qa, i) => {
        allStrings.push({ loc: `chemFlow.${fc.id}.q[${i}]`, text: qa.q });
        allStrings.push({ loc: `chemFlow.${fc.id}.a[${i}]`, text: qa.a });
      });
    }

    for (const comp of CHEM_COMPOUNDS) {
      allStrings.push({ loc: `chemComp.${comp.id}.formula`, text: comp.formula });
      allStrings.push({ loc: `chemComp.${comp.id}.app`, text: comp.appearance });
      allStrings.push({ loc: `chemComp.${comp.id}.sol`, text: comp.solubility });
      comp.keyReactions.forEach((r, i) => allStrings.push({ loc: `chemComp.${comp.id}.rxn[${i}]`, text: r }));
      allStrings.push({ loc: `chemComp.${comp.id}.ident`, text: comp.identification });
      allStrings.push({ loc: `chemComp.${comp.id}.trap`, text: comp.examTrap });
    }

    for (const b of BIO_MEMO_ITEMS) {
      allStrings.push({ loc: `bioMemo.${b.id}`, text: b.statement });
    }
    for (const g of BIO_PATTERN_GUIDES) {
      allStrings.push({ loc: `bioPat.${g.id}.title`, text: g.title });
      allStrings.push({ loc: `bioPat.${g.id}.sig`, text: g.recognizeSignal });
      g.threeStepMethod.forEach((s, i) => allStrings.push({ loc: `bioPat.${g.id}.step[${i}]`, text: s }));
      g.standardPhrases.forEach((s, i) => allStrings.push({ loc: `bioPat.${g.id}.phrase[${i}]`, text: s }));
      allStrings.push({ loc: `bioPat.${g.id}.trap`, text: g.classicTrap });
    }
    for (const mp of MATH_PHY_RESCUE_ITEMS) {
      allStrings.push({ loc: `mathPhy.${mp.id}.title`, text: mp.title });
      allStrings.push({ loc: `mathPhy.${mp.id}.rule`, text: mp.formulaOrRule });
      allStrings.push({ loc: `mathPhy.${mp.id}.trick`, text: mp.examTrick });
      allStrings.push({ loc: `mathPhy.${mp.id}.pitfall`, text: mp.pitfall });
    }

    for (const gr of GRAMMAR_LESSONS) {
      allStrings.push({ loc: `grammar.${gr.id}.intro`, text: gr.plainIntro });
      gr.formulaTable.forEach((row, i) => {
        allStrings.push({ loc: `grammar.${gr.id}.rule[${i}]`, text: row.rule });
        allStrings.push({ loc: `grammar.${gr.id}.ex[${i}]`, text: row.example });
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
      if (/[\f\t\b\r\v]/.test(item.text)) {
        errors.push(`控制字符转义疑似漏写双反斜杠 @ ${item.loc}: ${JSON.stringify(item.text)}`);
      }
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
    expect(renderedCount).toBeGreaterThan(2500);
  });
});

describe('五科必修一~选择性必修三课程完整性与真实人教版册次校验', () => {
  it('总微单元数为 135，严格匹配各科真实人教版册次（数化生无必修三，物英 6 册齐全），每单元 10~18 分钟且含 >=2 例题', () => {
    expect(ALL_UNITS.length).toBe(135);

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
      'BV1Av4JzLEz9', 'BV1nt411E74F', 'BV1we4y1H7Yd', 'BV1Et411j7zk', 'BV1uP4uzdE43',
      'BV1ugmwB3Ef5', 'BV1LmUdBBEXo', 'BV1rr4y1D7zU', 'BV1R2Y3zxEmg', 'BV1Yx4y137qH', 'BV16sxbezErF',
      'BV1gk1LzfEd6', 'BV1sF411C7oq', 'BV1KmhoziEH9',
      'BV12d4ceBEMm', 'BV1gGeLzFEQn', 'BV1Qi4y1R7tW',
      'BV1J424YAEAL', 'BV1XL411N7Zh', 'BV13G411i71a',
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

  it('全站题库（微单元 + 全国省级示范名校题库共 630+ 题）ID 唯一、选项合法、答案无损坏', () => {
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
            for (const ch of q.answer) expect(keys).toContain(ch);
          }
        } else if (q.type === 'fill') {
          expect(q.answer.trim().length).toBeGreaterThan(0);
        } else if (q.type === 'essay') {
          expect(q.rubric && q.rubric.length >= 2, `${q.id} 解答题缺少采分点`).toBe(true);
        }
      }
    }

    // Validate 210+ provincial elite questions
    expect(ELITE_QUESTIONS.length).toBeGreaterThanOrEqual(200);
    expect(ELITE_PROVINCES.length).toBeGreaterThanOrEqual(8);
    expect(ELITE_SCHOOLS.length).toBeGreaterThanOrEqual(20);

    for (const eq of ELITE_QUESTIONS) {
      totalQuestions += 1;
      typeCounts[eq.type] = (typeCounts[eq.type] || 0) + 1;
      expect(qIds.has(eq.id), `名校题重复ID ${eq.id}`).toBe(false);
      qIds.add(eq.id);
      const unit = UNITS_BY_ID[eq.unitId];
      expect(unit, `名校题 ${eq.id} 关联微单元 ${eq.unitId} 不存在`).toBeDefined();
      expect(unit.subject, `名校题 ${eq.id} 学科不匹配`).toBe(eq.subject);
      expect(eq.school.trim().length).toBeGreaterThan(2);

      if (eq.type === 'single' || eq.type === 'multi') {
        expect(eq.options?.length, `${eq.id} 选项数应为 4`).toBe(4);
        const keys = eq.options!.map((o) => o.key);
        const texts = new Set(eq.options!.map((o) => o.text.trim()));
        expect(texts.size, `${eq.id} 存在重复选项文本`).toBe(4);
        if (eq.type === 'single') expect(keys).toContain(eq.answer);
        else {
          expect(eq.answer.length).toBeGreaterThanOrEqual(2);
          for (const ch of eq.answer) expect(keys).toContain(ch);
        }
      } else if (eq.type === 'fill') {
        expect(eq.answer.trim().length).toBeGreaterThan(0);
        expect(eq.answer.includes('$'), `${eq.id} 填空答案不应含原始 $`).toBe(false);
      } else if (eq.type === 'essay') {
        expect(eq.rubric && eq.rubric.length >= 2, `${eq.id} 解答题缺少采分点`).toBe(true);
      }
    }

    expect(totalQuestions).toBeGreaterThanOrEqual(620);
    expect(typeCounts.single).toBeGreaterThan(300);
    expect(typeCounts.multi).toBeGreaterThan(50);
    expect(typeCounts.fill).toBeGreaterThan(150);
    expect(typeCounts.essay).toBeGreaterThanOrEqual(30);
  });
});

describe('英语词库/零基础语法/写作升格 + 化学工艺/化合物 + 生物必背 + 全屏安装器校验', () => {
  it('英语必会词库 >= 3500 主词且派生词族覆盖 >= 5000 词，零重复、全含中文考义，熟词生义 >= 100', () => {
    expect(VOCAB_LIST.length).toBeGreaterThanOrEqual(3500);
    expect(VOCAB_TOTAL_COVERAGE).toBeGreaterThanOrEqual(5000);
    expect(POLYSEMY_LIST.length).toBeGreaterThanOrEqual(100);

    const seen = new Set<string>();
    for (const v of VOCAB_LIST) {
      const k = v.word.toLowerCase();
      expect(seen.has(k), `重复词汇 ${v.word}`).toBe(false);
      seen.add(k);
      expect(/^[a-zA-Z][a-zA-Z' -]*$/.test(v.word), `非法单词格式 ${v.word}`).toBe(true);
      expect(/[\u4e00-\u9fff]/.test(v.meaning), `缺少中文释义 ${v.word}`).toBe(true);
    }

    const mustHave = [
      'abandon', 'ability', 'academic', 'accelerate', 'contribute', 'environment',
      'guarantee', 'hesitate', 'inevitable', 'opportunity', 'phenomenon',
      'promote', 'significant', 'sustainable', 'volunteer',
    ];
    for (const w of mustHave) {
      expect(seen.has(w), `核心高考词缺失: ${w}`).toBe(true);
    }
  });

  it('英语零基础语法 10 关（30小测）、写作升格/高级句式、化学工艺流程/54化合物、生物100必背（无b3）均完整', () => {
    expect(GRAMMAR_LESSONS).toHaveLength(10);
    const quizCount = GRAMMAR_LESSONS.reduce((s, l) => s + l.miniQuiz.length, 0);
    expect(quizCount).toBe(30);
    expect(WRITING_UPGRADES.length).toBeGreaterThanOrEqual(40);
    expect(ADVANCED_PATTERNS.length).toBeGreaterThanOrEqual(18);
    expect(WRITING_GENRE_TEMPLATES.length).toBeGreaterThanOrEqual(6);
    expect(EMOTION_PACKS.length).toBeGreaterThanOrEqual(6);

    expect(CHEM_FLOW_STAGES).toHaveLength(5);
    expect(CHEM_FLOW_CASES.length).toBeGreaterThanOrEqual(8);
    expect(CHEM_COMPOUNDS.length).toBeGreaterThanOrEqual(50);

    expect(BIO_MEMO_ITEMS).toHaveLength(100);
    for (const b of BIO_MEMO_ITEMS) {
      expect(b.book).not.toBe('b3');
      expect(b.statement).toMatch(/\{\{[^}]+\}\}/);
    }
    expect(BIO_PATTERN_GUIDES).toHaveLength(8);
    expect(MATH_PHY_RESCUE_ITEMS.length).toBeGreaterThanOrEqual(20);
  });

  it('iPad 全屏 WebClip (.mobileconfig)、SW MIME 改写、通用安装引导页 (install.html) 与离线二维码完整有效', () => {
    const profilePath = path.resolve(process.cwd(), 'public/install/shumai-211-ipad.mobileconfig');
    const installHtmlPath = path.resolve(process.cwd(), 'public/install.html');
    const qrSvgPath = path.resolve(process.cwd(), 'public/install/install-qr.svg');
    const viteConfigPath = path.resolve(process.cwd(), 'vite.config.ts');

    const profileXml = fs.readFileSync(profilePath, 'utf-8');
    expect(profileXml).toContain('com.apple.webClip.managed');
    expect(profileXml).toContain('<key>FullScreen</key>');
    expect(profileXml).toContain('<true/>');
    expect(profileXml).toContain('https://linqingxia2006-ai.github.io/shumai-211/');
    expect(profileXml).toContain('<key>Icon</key>');

    const viteConfig = fs.readFileSync(viteConfigPath, 'utf-8');
    expect(viteConfig).toContain('application/x-apple-aspen-config');
    expect(viteConfig).toContain('mobileconfig');

    const installHtml = fs.readFileSync(installHtmlPath, 'utf-8');
    expect(installHtml).toContain('beforeinstallprompt');
    expect(installHtml).toContain('shumai-211-ipad.mobileconfig');
    expect(installHtml).toContain('install-qr.svg');
    expect(installHtml).toContain("window.location.replace('./')");
    expect(installHtml).toContain('isNonSafariIOS');
    expect(installHtml).toContain('waitForSwController');

    const qrSvg = fs.readFileSync(qrSvgPath, 'utf-8');
    expect(qrSvg).toContain('<svg');
    expect(qrSvg.length).toBeGreaterThan(500);
  });
});

describe('四组量化复盘、艾宾浩斯错题、考卷拉分榜、双人互通与审计回归校验', () => {
  it('严格分离四组状态、支持跨午夜刷新、断签多日正确归零、倒退时钟不清空当日进度', () => {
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

    // Next day continues streak
    const profile = createDefaultProfile('测试同学');
    profile.lastActiveDate = '2026-12-02';
    profile.streakDays = 4;
    profile.todayUnitsDone = ['math-b1-01'];
    profile.todayMinutesDone = 14;
    const rolledNext = rolloverProfileForDate(profile, '2026-12-03');
    expect(rolledNext.todayUnitsDone).toHaveLength(0);
    expect(rolledNext.streakDays).toBe(5);

    // Missed 5 days resets streak to 1 (Audit Fix #2)
    const rolledMissed = rolloverProfileForDate(profile, '2026-12-08');
    expect(rolledMissed.streakDays).toBe(1);
    expect(rolledMissed.todayUnitsDone).toHaveLength(0);

    // Backward clock skew does not wipe today's progress (Audit Fix #2)
    const rolledBackward = rolloverProfileForDate(profile, '2026-12-01');
    expect(rolledBackward.todayUnitsDone).toEqual(['math-b1-01']);

    // Malformed date guard
    expect(Number.isNaN(parseLocalDate('invalid').getTime())).toBe(false);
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
    expect(step1.nextReviewDate).toBe('2026-12-04');
    const step2 = advanceMistakeReview(step1, true, '2026-12-04');
    expect(step2.nextReviewDate).toBe('2026-12-08');
    const reset = advanceMistakeReview(step2, false, '2026-12-08');
    expect(reset.stage).toBe(0);
    expect(reset.nextReviewDate).toBe('2026-12-09');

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
    expect(leaderboard[0].unitId).toBe('math-b1-01');
    expect(leaderboard[0].priorityScore).toBe(7.5);
  });

  it('微信 SHUMAI-PK 口令支持尾随标点/JSON引号清洗、名校题互测解析，相册导入严格落入搭子空间', () => {
    const profile = createDefaultProfile('湖北冲211');
    profile.unitProgress['math-b1-01'] = recordUnitCompletion(undefined, 'math-b1-01', 90, '2026-12-03', 5);
    const firstElite = ELITE_QUESTIONS[0];
    profile.mistakes.push({
      id: 'ms-elite-1',
      subject: firstElite.subject,
      unitId: firstElite.unitId,
      questionId: firstElite.id,
      prompt: firstElite.prompt,
      answer: firstElite.answer,
      analysis: firstElite.explanation,
      errorReason: '思路卡壳',
      stage: 0,
      createdAt: '2026-12-03',
      lastReviewedDate: '2026-12-03',
      nextReviewDate: '2026-12-04',
    });

    const code = encodePkCode(profile, ALL_UNITS, '2026-12-03');
    expect(code.startsWith(PK_PREFIX)).toBe(true);

    // Regression test for Audit Fix #4/#5: trailing JSON quote/comma & WeChat punctuation
    const decoded = decodePkCode(`{"pkCode":"${code}",}快来PK！`, UNITS_BY_ID, ELITE_QUESTIONS_BY_ID);
    expect(decoded.nickname).toBe('湖北冲211');
    expect(decoded.totalCompletedUnits).toBe(1);
    expect(decoded.challengeQuestions).toHaveLength(15);
    expect(decoded.challengeQuestions[0].questionId).toBe(firstElite.id);

    const bundle: AlbumShareBundle = {
      kind: 'shumai-album-bundle',
      version: '2.1.0',
      exportedAt: '2026-12-03T00:00:00Z',
      senderNickname: '安卓搭子',
      scope: 'math',
      photos: [
        {
          id: 'alb_mine_math_g1_1',
          owner: 'mine',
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
    expect(res.nextAlbums[0].owner).toBe('partner');
  });
});
