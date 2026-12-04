import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Layers,
  Lightbulb,
  PenTool,
  PlusCircle,
  Search,
  Sparkles,
  Target,
  Video,
} from 'lucide-react';
import {
  DAILY_MINUTE_TO_UNITS,
  TIER_META,
  type BookId,
  type MicroUnit,
  type MistakeItem,
  type PracticeQuestion,
  type StudyProfile,
  type SubjectId,
  type ThemeMode,
  type UnitBucket,
} from '../types';
import { ALL_UNITS, BOOK_LIST, BOOK_META, SUBJECT_LIST, SUBJECT_META } from '../data/curriculum';
import {
  classifyUnitBucket,
  computeFourBuckets,
  getDailyRecommendedUnits,
  gradeMultiChoice,
  normalizeFillAnswer,
} from '../utils/schedule';
import { MathText } from './MathText';
import { PhysicsSimCanvas } from './PhysicsSimCanvas';

const MATH_SYMBOL_BAR = [
  '∞',
  '∪',
  '∩',
  '∈',
  '⊆',
  '∅',
  '≤',
  '≥',
  '≠',
  '√',
  'π',
  '°',
  '±',
  'θ',
  'α',
  '/',
  '(-∞,',
  ',+∞)',
];

interface StudyRoomViewProps {
  profile: StudyProfile;
  theme: ThemeMode;
  todayStr: string;
  selectedUnitId: string | null;
  onSelectUnit: (unitId: string | null) => void;
  onCompleteUnit: (unitId: string, accuracy: number) => void;
  onToggleMastered: (unitId: string) => void;
  onAddMistake: (item: Omit<MistakeItem, 'id' | 'stage' | 'createdAt' | 'lastReviewedDate' | 'nextReviewDate'>) => void;
  onToggleScratchpad: (contextTitle?: string) => void;
  scratchpadOpen: boolean;
}

export const StudyRoomView: React.FC<StudyRoomViewProps> = ({
  profile,
  theme,
  todayStr,
  selectedUnitId,
  onSelectUnit,
  onCompleteUnit,
  onToggleMastered,
  onAddMistake,
  onToggleScratchpad,
  scratchpadOpen,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [bookFilter, setBookFilter] = useState<'all' | BookId>('all');
  const [bucketFilter, setBucketFilter] = useState<'all' | UnitBucket>('all');
  const [query, setQuery] = useState('');

  // Inside micro-unit 3-step loop state
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [expandedExamples, setExpandedExamples] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [rubricChecked, setRubricChecked] = useState<Record<string, number[]>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [addedMistakes, setAddedMistakes] = useState<Record<string, boolean>>({});
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);

  const fourBuckets = useMemo(
    () => computeFourBuckets(ALL_UNITS, profile.unitProgress, todayStr),
    [profile.unitProgress, todayStr],
  );

  const recommendedToday = useMemo(
    () => getDailyRecommendedUnits(ALL_UNITS, profile.unitProgress, todayStr, profile.dailyMinutes),
    [profile.unitProgress, todayStr, profile.dailyMinutes],
  );

  const availableBooks: BookId[] = useMemo(
    () => (subjectFilter === 'all' ? BOOK_LIST : SUBJECT_META[subjectFilter].books),
    [subjectFilter],
  );

  const effectiveBookFilter: 'all' | BookId =
    bookFilter === 'all' || availableBooks.includes(bookFilter) ? bookFilter : 'all';

  useEffect(() => {
    if (bookFilter !== 'all' && !availableBooks.includes(bookFilter)) {
      setBookFilter('all');
    }
  }, [availableBooks, bookFilter]);

  const filteredUnits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_UNITS.filter((u) => {
      if (subjectFilter !== 'all' && u.subject !== subjectFilter) return false;
      if (effectiveBookFilter !== 'all' && u.book !== effectiveBookFilter) return false;
      const b = classifyUnitBucket(profile.unitProgress[u.id], todayStr);
      if (bucketFilter !== 'all' && b !== bucketFilter) return false;
      if (q) {
        const hay = `${u.title} ${u.chapter} ${u.keywords.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjectFilter, effectiveBookFilter, bucketFilter, query, profile.unitProgress, todayStr]);

  const activeUnit: MicroUnit | null = useMemo(
    () => (selectedUnitId ? ALL_UNITS.find((u) => u.id === selectedUnitId) || null : null),
    [selectedUnitId],
  );

  useEffect(() => {
    setActiveStep(1);
    setExpandedExamples({});
    setAnswers({});
    setRubricChecked({});
    setSubmitted({});
    setAddedMistakes({});
    setCompletionBanner(null);
  }, [selectedUnitId]);

  const openUnit = (unitId: string) => {
    onSelectUnit(unitId);
  };

  const evaluateQuestion = (
    q: PracticeQuestion,
  ): { earned: number; max: number; status: 'correct' | 'partial' | 'wrong' } => {
    if (q.type === 'single') {
      const max = q.points ?? 5;
      const picked = typeof answers[q.id] === 'string' ? answers[q.id] : '';
      return picked === q.answer
        ? { earned: max, max, status: 'correct' }
        : { earned: 0, max, status: 'wrong' };
    }
    if (q.type === 'multi') {
      const max = q.points ?? 6;
      const picked = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
      const res = gradeMultiChoice(picked, q.answer, max);
      return { earned: res.score, max, status: res.status };
    }
    if (q.type === 'fill') {
      const max = q.points ?? 5;
      const raw = typeof answers[q.id] === 'string' ? (answers[q.id] as string) : '';
      const norm = normalizeFillAnswer(raw);
      const validList = [q.answer, ...(q.acceptAlternatives || [])].map(normalizeFillAnswer);
      return validList.includes(norm)
        ? { earned: max, max, status: 'correct' }
        : { earned: 0, max, status: 'wrong' };
    }
    // Essay rubric self-evaluation
    const steps = q.rubric || [];
    const max = steps.reduce((s, r) => s + r.points, 0) || 10;
    const checkedIndices = rubricChecked[q.id] || [];
    const earned = checkedIndices.reduce((s, idx) => s + (steps[idx]?.points || 0), 0);
    const status = earned >= max ? 'correct' : earned >= max * 0.6 ? 'partial' : 'wrong';
    return { earned, max, status };
  };

  const handleSettleUnit = () => {
    if (!activeUnit) return;
    const allSub: Record<string, boolean> = {};
    let totalEarned = 0;
    let totalMax = 0;
    for (const q of activeUnit.questions) {
      allSub[q.id] = true;
      const r = evaluateQuestion(q);
      totalEarned += r.earned;
      totalMax += r.max;
    }
    setSubmitted(allSub);
    const acc = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 100;
    onCompleteUnit(activeUnit.id, acc);
    setCompletionBanner(
      `本微单元实战得分 ${totalEarned}/${totalMax}（正确率 ${acc}%），已计入今日打卡并排入 ${profile.reviewCycleDays} 天复盘队列！`,
    );
  };

  const targetUnitsCount = DAILY_MINUTE_TO_UNITS[profile.dailyMinutes];
  const todayDoneCount = profile.todayUnitsDone.length;
  const dailyPct = Math.min(100, Math.round((todayDoneCount / targetUnitsCount) * 100));

  // ===================== DETAIL VIEW: 3-STEP MICRO-UNIT STUDIO =====================
  if (activeUnit) {
    const subj = SUBJECT_META[activeUnit.subject];
    const prog = profile.unitProgress[activeUnit.id];
    const bucket = classifyUnitBucket(prog, todayStr);

    return (
      <section className="page-section unit-workspace">
        <div className="unit-topbar">
          <button type="button" className="btn-ghost" onClick={() => onSelectUnit(null)}>
            <ArrowLeft size={16} />
            <span>返回五科清单</span>
          </button>
          <div className="unit-topbar-actions">
            <button
              type="button"
              className={`btn-outline ${bucket === 'mastered' ? 'is-mastered' : ''}`}
              onClick={() => onToggleMastered(activeUnit.id)}
            >
              <CheckCircle2 size={15} />
              <span>{bucket === 'mastered' ? '已标长效掌握' : '标为长效掌握'}</span>
            </button>
            <button
              type="button"
              className={`btn-outline ${scratchpadOpen ? 'active' : ''}`}
              onClick={() => onToggleScratchpad(activeUnit.title)}
            >
              <PenTool size={15} />
              <span>{scratchpadOpen ? '收起草稿板' : '分屏草稿板'}</span>
            </button>
          </div>
        </div>

        <div className="card-surface unit-hero">
          <div className="unit-meta-row">
            <span className="subject-badge" style={{ backgroundColor: subj.softBg, color: subj.accentColor }}>
              {subj.name} · {subj.edition}
            </span>
            <span className={`book-badge ${BOOK_META[activeUnit.book].isXb ? 'book-badge-xb' : ''}`}>
              {BOOK_META[activeUnit.book].fullLabel}
            </span>
            <span className="muted-xs">{activeUnit.chapter}</span>
            <span className="time-pill">
              <Clock size={12} /> {activeUnit.minutes} 分钟微单元
            </span>
          </div>
          <h1 className="unit-title">
            <MathText text={activeUnit.title} inline />
          </h1>
          <div className="score-tip-bar">
            <Target size={16} />
            <MathText text={activeUnit.targetScoreTip} inline />
          </div>

          <div className="step-tabs">
            <button
              type="button"
              className={`step-tab ${activeStep === 1 ? 'active' : ''}`}
              onClick={() => setActiveStep(1)}
            >
              <span className="step-num">①</span>
              <span>考点公式 / 避坑 / B站精讲</span>
            </button>
            <button
              type="button"
              className={`step-tab ${activeStep === 2 ? 'active' : ''}`}
              onClick={() => setActiveStep(2)}
            >
              <span className="step-num">②</span>
              <span>典型例题拆解 ({activeUnit.examples.length}道)</span>
            </button>
            <button
              type="button"
              className={`step-tab ${activeStep === 3 ? 'active' : ''}`}
              onClick={() => setActiveStep(3)}
            >
              <span className="step-num">③</span>
              <span>湖北联考分层刷题 ({activeUnit.questions.length}题)</span>
            </button>
          </div>
        </div>

        {/* STEP 1: FORMULAS + MNEMONIC + PITFALLS + BILIBILI + OPTIONAL PHYSICS SIM */}
        {activeStep === 1 && (
          <div className="step-panel">
            <div className="card-surface">
              <h2 className="section-h2">
                <BookOpen size={17} /> 核心考点与公式定理
              </h2>
              <ul className="formula-list">
                {activeUnit.formulas.map((f, idx) => (
                  <li key={idx} className="formula-item">
                    <MathText text={f} />
                  </li>
                ))}
              </ul>

              <div className="mnemonic-box">
                <Sparkles size={16} />
                <div>
                  <div className="mnemonic-label">高一提分口诀</div>
                  <MathText text={activeUnit.mnemonic} />
                </div>
              </div>
            </div>

            <div className="card-surface pitfall-card">
              <h2 className="section-h2">
                <AlertTriangle size={17} /> 高频避坑清单（400→211 绝不再丢冤枉分）
              </h2>
              <ul className="pitfall-list">
                {activeUnit.pitfalls.map((p, idx) => (
                  <li key={idx}>
                    <MathText text={p} />
                  </li>
                ))}
              </ul>
            </div>

            {activeUnit.simId && (
              <div className="embedded-sim-wrap">
                <div className="embedded-sim-banner">
                  本微单元内嵌 60fps 交互仿真模型：拖动滑块验证结论，支持 0.5× 慢放
                </div>
                <PhysicsSimCanvas simId={activeUnit.simId} theme={theme} />
              </div>
            )}

            <div className="card-surface">
              <h2 className="section-h2">
                <Video size={17} /> 配套 B 站名师真课直链（联网即看）
              </h2>
              <div className="video-list">
                {activeUnit.videos.map((v) => (
                  <a
                    key={v.bv}
                    href={`https://www.bilibili.com/video/${v.bv}`}
                    target="_blank"
                    rel="noreferrer"
                    className="bili-link-card"
                  >
                    <div>
                      <div className="bili-title">{v.title}</div>
                      <div className="bili-meta">
                        <span>{v.teacher}</span>
                        <code>{v.bv}</code>
                      </div>
                    </div>
                    <ExternalLink size={16} />
                  </a>
                ))}
              </div>
            </div>

            <div className="step-nav-footer">
              <button type="button" className="btn-primary" onClick={() => setActiveStep(2)}>
                考点过关，进入第②步：典型例题拆解 →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: WORKED EXAMPLES */}
        {activeStep === 2 && (
          <div className="step-panel">
            {activeUnit.examples.map((ex, idx) => {
              const isOpen = expandedExamples[ex.id] !== false;
              return (
                <article key={ex.id} className="card-surface example-card">
                  <div className="example-head">
                    <div className="badge-row">
                      <span className="tag-accent">例题 {idx + 1} · {ex.tag}</span>
                      {ex.source && <span className="tag-subtle">{ex.source}</span>}
                    </div>
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() =>
                        setExpandedExamples((prev) => ({ ...prev, [ex.id]: !isOpen }))
                      }
                    >
                      {isOpen ? '收起解析自测' : '展开分步解析'}
                    </button>
                  </div>

                  <div className="example-prompt">
                    <MathText text={ex.prompt} />
                  </div>

                  <div className="first-reaction-box">
                    <Lightbulb size={15} />
                    <div>
                      <span className="fr-label">破题第一反应：</span>
                      <MathText text={ex.firstReaction} inline />
                    </div>
                  </div>

                  {isOpen && (
                    <div className="example-solution">
                      <ol className="steps-ol">
                        {ex.steps.map((st, sIdx) => (
                          <li key={sIdx}>
                            <MathText text={st} />
                          </li>
                        ))}
                      </ol>
                      <div className="mini-pitfall">
                        <strong>避坑提醒：</strong>
                        <MathText text={ex.pitfall} inline />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            <div className="step-nav-footer">
              <button type="button" className="btn-ghost" onClick={() => setActiveStep(1)}>
                ← 回看考点公式
              </button>
              <button type="button" className="btn-primary" onClick={() => setActiveStep(3)}>
                例题吃透，进入第③步：分层实战刷题 →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: TIERED PRACTICE */}
        {activeStep === 3 && (
          <div className="step-panel">
            {completionBanner && (
              <div className="completion-banner">
                <CheckCircle2 size={18} />
                <span>{completionBanner}</span>
              </div>
            )}

            {activeUnit.questions.map((q, qIdx) => {
              const isSub = !!submitted[q.id];
              const res = isSub ? evaluateQuestion(q) : null;
              const tierInfo = TIER_META[q.tier];

              return (
                <article key={q.id} className="card-surface question-card">
                  <div className="question-head">
                    <div className="badge-row">
                      <span className="q-index">第 {qIdx + 1} 题</span>
                      <span className="tag-accent">
                        {q.type === 'single'
                          ? '单选题'
                          : q.type === 'multi'
                            ? '新高考多选（少选得部分分）'
                            : q.type === 'fill'
                              ? '填空题'
                              : '解答采分自评'}
                      </span>
                      <span className="tag-subtle">{tierInfo.label}</span>
                      {q.sourceTag && <span className="tag-school">{q.sourceTag}</span>}
                    </div>
                    {res && (
                      <span className={`grade-chip grade-${res.status}`}>
                        {res.status === 'correct'
                          ? `满分 ${res.earned}/${res.max}`
                          : res.status === 'partial'
                            ? `部分得分 ${res.earned}/${res.max}`
                            : `待补漏 ${res.earned}/${res.max}`}
                      </span>
                    )}
                  </div>

                  <div className="question-prompt">
                    <MathText text={q.prompt} />
                  </div>

                  {/* SINGLE CHOICE */}
                  {q.type === 'single' && q.options && (
                    <div className="options-grid">
                      {q.options.map((opt) => {
                        const selected = answers[q.id] === opt.key;
                        const isRight = isSub && opt.key === q.answer;
                        const isWrongPick = isSub && selected && opt.key !== q.answer;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            className={`option-btn ${selected ? 'selected' : ''} ${isRight ? 'correct' : ''} ${isWrongPick ? 'wrong' : ''}`}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))}
                          >
                            <span className="opt-key">{opt.key}</span>
                            <MathText text={opt.text} inline />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* MULTI CHOICE */}
                  {q.type === 'multi' && q.options && (
                    <div className="options-grid">
                      {q.options.map((opt) => {
                        const cur = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
                        const selected = cur.includes(opt.key);
                        const inTarget = q.answer.includes(opt.key);
                        const isRight = isSub && inTarget;
                        const isWrongPick = isSub && selected && !inTarget;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            className={`option-btn ${selected ? 'selected' : ''} ${isRight ? 'correct' : ''} ${isWrongPick ? 'wrong' : ''}`}
                            onClick={() => {
                              const next = selected
                                ? cur.filter((k) => k !== opt.key)
                                : [...cur, opt.key].sort();
                              setAnswers((prev) => ({ ...prev, [q.id]: next }));
                            }}
                          >
                            <span className="opt-key">{opt.key}</span>
                            <MathText text={opt.text} inline />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* FILL IN THE BLANK + MATH SYMBOL BAR */}
                  {q.type === 'fill' && (
                    <div className="fill-wrap">
                      <input
                        type="text"
                        className="text-input"
                        placeholder="输入你的答案（可点下方数学符号快捷条）"
                        value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      />
                      <div className="symbol-bar" role="group" aria-label="数学理化符号快捷条">
                        {MATH_SYMBOL_BAR.map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            className="symbol-chip"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: `${typeof prev[q.id] === 'string' ? prev[q.id] : ''}${sym}`,
                              }))
                            }
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ESSAY RUBRIC SELF-ASSESSMENT */}
                  {q.type === 'essay' && q.rubric && (
                    <div className="essay-rubric-box">
                      <div className="muted-xs">
                        先用右侧「分屏草稿板」完整演算，再对照高考采分点诚实勾选已写出步骤：
                      </div>
                      <div className="rubric-list">
                        {q.rubric.map((step, rIdx) => {
                          const cur = rubricChecked[q.id] || [];
                          const checked = cur.includes(rIdx);
                          return (
                            <label key={rIdx} className={`rubric-item ${checked ? 'checked' : ''}`}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  const next = checked
                                    ? cur.filter((x) => x !== rIdx)
                                    : [...cur, rIdx];
                                  setRubricChecked((prev) => ({ ...prev, [q.id]: next }));
                                }}
                              />
                              <MathText text={step.label} inline />
                              <span className="rubric-pts">+{step.points}分</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="question-actions">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setSubmitted((prev) => ({ ...prev, [q.id]: true }))}
                    >
                      核对解析
                    </button>

                    <button
                      type="button"
                      className={`btn-ghost ${addedMistakes[q.id] ? 'is-added' : ''}`}
                      disabled={!!addedMistakes[q.id]}
                      onClick={() => {
                        onAddMistake({
                          subject: activeUnit.subject,
                          unitId: activeUnit.id,
                          questionId: q.id,
                          sourceTag: q.sourceTag || activeUnit.title,
                          prompt: q.prompt,
                          answer: q.answer,
                          analysis: q.explanation,
                          errorReason: '思路卡壳',
                        });
                        setAddedMistakes((prev) => ({ ...prev, [q.id]: true }));
                      }}
                    >
                      <PlusCircle size={14} />
                      <span>{addedMistakes[q.id] ? '已入艾宾浩斯错题本' : '收入错题本'}</span>
                    </button>
                  </div>

                  {isSub && (
                    <div className="question-explanation">
                      <div>
                        <strong>参考答案：</strong>
                        <MathText text={q.answer} inline />
                      </div>
                      <div style={{ marginTop: 6 }}>
                        <strong>精讲解析：</strong>
                        <MathText text={q.explanation} inline />
                      </div>
                      {q.pitfall && (
                        <div className="mini-pitfall" style={{ marginTop: 6 }}>
                          <strong>避坑：</strong>
                          <MathText text={q.pitfall} inline />
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            <div className="step-nav-footer">
              <button type="button" className="btn-ghost" onClick={() => setActiveStep(2)}>
                ← 回看典型例题
              </button>
              <button type="button" className="btn-primary" onClick={handleSettleUnit}>
                <CheckCircle2 size={16} />
                <span>提交整组实战并完成本微单元打卡</span>
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  // ===================== LIST VIEW: 4-GROUP QUANTIFIED STUDY ROOM =====================
  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">五科微单元精学室（必修一 ~ 选择性必修三）</h1>
          <p className="page-desc">
            人教A版数学（5册）/ 人教版物英（6册）与化生（5册）真实新教材全覆盖 · 共 {ALL_UNITS.length} 个 10~18 分钟可量化微单元
          </p>
        </div>
        <div className="header-actions-inline">
          <button
            type="button"
            className={`btn-outline ${scratchpadOpen ? 'active' : ''}`}
            onClick={() => onToggleScratchpad('自由演算草稿')}
          >
            <PenTool size={15} />
            <span>{scratchpadOpen ? '收起草稿板' : '分屏草稿板'}</span>
          </button>
        </div>
      </header>

      {/* DAILY MISSION BAR */}
      <div className="card-surface daily-mission-card">
        <div className="daily-mission-top">
          <div>
            <div className="mission-eyebrow">
              <Flame size={15} /> 连续冲刺 {profile.streakDays} 天 · 今日最低配置 {profile.dailyMinutes} 分钟（{targetUnitsCount} 微单元）
            </div>
            <div className="mission-progress-text">
              今日已完成 <strong>{todayDoneCount} / {targetUnitsCount}</strong> 个微单元 · 已投入{' '}
              <strong>{profile.todayMinutesDone}</strong> 分钟（复盘周期：{profile.reviewCycleDays} 天，午夜自动刷新）
            </div>
          </div>
          <div className="daily-pct-badge">{dailyPct}%</div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${dailyPct}%` }} />
        </div>
        {recommendedToday.length > 0 && (
          <div className="today-rec-strip">
            <span className="muted-xs">今日优先微单元：</span>
            {recommendedToday.slice(0, 4).map((u) => {
              const s = SUBJECT_META[u.subject];
              const isDue = classifyUnitBucket(profile.unitProgress[u.id], todayStr) === 'due';
              return (
                <button
                  key={u.id}
                  type="button"
                  className="rec-chip"
                  onClick={() => openUnit(u.id)}
                >
                  <span style={{ color: s.accentColor, fontWeight: 700 }}>[{s.shortName}]</span>
                  <span className="rec-chip-title">
                    <MathText text={u.title} inline />
                  </span>
                  {isDue && <span className="due-dot">到期</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* STRICT 4-GROUP QUANTIFIED BUCKETS */}
      <div className="four-buckets-grid">
        {(['unlearned', 'due', 'consolidating', 'mastered'] as UnitBucket[]).map((bKey) => {
          const info = fourBuckets[bKey];
          const active = bucketFilter === bKey;
          return (
            <button
              key={bKey}
              type="button"
              className={`bucket-card bucket-${bKey} ${active ? 'active' : ''}`}
              onClick={() => setBucketFilter(active ? 'all' : bKey)}
            >
              <div className="bucket-label">{info.label}</div>
              <div className="bucket-stats">
                <span className="bucket-num">{info.count}</span>
                <span className="bucket-unit">个微单元</span>
              </div>
              <div className="bucket-mins">
                <Clock size={12} /> 剩余约 {info.minutes} 分钟
              </div>
            </button>
          );
        })}
      </div>

      {/* FILTERS */}
      <div className="filter-bar">
        <div className="pill-row">
          <button
            type="button"
            className={`pill-tab ${subjectFilter === 'all' ? 'active' : ''}`}
            onClick={() => setSubjectFilter('all')}
          >
            全五科 ({ALL_UNITS.length})
          </button>
          {SUBJECT_LIST.map((sid) => {
            const s = SUBJECT_META[sid];
            const count = ALL_UNITS.filter((u) => u.subject === sid).length;
            return (
              <button
                key={sid}
                type="button"
                className={`pill-tab ${subjectFilter === sid ? 'active' : ''}`}
                onClick={() => setSubjectFilter(sid)}
              >
                {s.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="filter-right-group">
          <div className="segmented-inline" role="group" aria-label="教材册次筛选">
            <button
              type="button"
              className={`seg-btn ${effectiveBookFilter === 'all' ? 'active' : ''}`}
              onClick={() => setBookFilter('all')}
            >
              全部册次
            </button>
            {availableBooks.map((bk) => (
              <button
                key={bk}
                type="button"
                className={`seg-btn ${effectiveBookFilter === bk ? 'active' : ''}`}
                onClick={() => setBookFilter(bk)}
              >
                {BOOK_META[bk].label}
              </button>
            ))}
          </div>

          <div className="search-box">
            <Search size={14} />
            <input
              type="text"
              placeholder="搜考点/公式/章节…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* UNITS GRID */}
      <div className="units-grid">
        {filteredUnits.map((unit) => {
          const s = SUBJECT_META[unit.subject];
          const prog = profile.unitProgress[unit.id];
          const bucket = classifyUnitBucket(prog, todayStr);
          return (
            <article
              key={unit.id}
              className={`card-surface unit-card bucket-border-${bucket}`}
              onClick={() => openUnit(unit.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openUnit(unit.id);
                }
              }}
            >
              <div className="unit-card-top">
                <div className="badge-row">
                  <span className="subject-badge" style={{ backgroundColor: s.softBg, color: s.accentColor }}>
                    {s.name}
                  </span>
                  <span className={`book-badge ${BOOK_META[unit.book].isXb ? 'book-badge-xb' : ''}`}>
                    {BOOK_META[unit.book].label}
                  </span>
                  {unit.simId && <span className="tag-sim">含60fps仿真</span>}
                </div>
                <span className={`status-pill status-${bucket}`}>
                  {bucket === 'unlearned'
                    ? '待复习'
                    : bucket === 'due'
                      ? '到期需复盘'
                      : bucket === 'consolidating'
                        ? `巩固中(${prog?.reviewCount}次)`
                        : '长效掌握'}
                </span>
              </div>

              <h3 className="unit-card-title">
                <MathText text={unit.title} inline />
              </h3>
              <div className="unit-card-chapter">{unit.chapter}</div>

              <div className="unit-card-foot">
                <span>
                  <Clock size={12} /> {unit.minutes}分钟
                </span>
                <span>
                  <Layers size={12} /> {unit.examples.length}例题 · {unit.questions.length}实战
                </span>
                {prog && prog.reviewCount > 0 ? (
                  <span>最高 {prog.bestAccuracy}% · 下次 {prog.nextReviewDate.slice(5)}</span>
                ) : (
                  <span>B站 {unit.videos[0]?.bv}</span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {filteredUnits.length === 0 && (
        <div className="empty-state card-surface">
          当前筛选条件下没有微单元，点击上方分组卡片或清空搜索词即可查看全部。
        </div>
      )}
    </section>
  );
};
