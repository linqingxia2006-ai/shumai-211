import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Search,
  Trophy,
} from 'lucide-react';
import type {
  EliteQuestion,
  ErrorReason,
  QuestionType,
  StudyProfile,
  SubjectId,
} from '../types';
import { SUBJECT_LIST, SUBJECT_META, UNITS_BY_ID } from '../data/curriculum';
import { ELITE_PROVINCES, ELITE_QUESTIONS } from '../data/provincialEliteQuestions';
import { gradeMultiChoice, normalizeFillAnswer } from '../utils/schedule';
import { MathText } from './MathText';

const MATH_SYMBOLS = ['√', 'π', '∞', '≤', '≥', '≠', '±', '°', '∈', '∪', '∩', '∅', '^', '/'];
const PAGE_SIZE = 10;

interface EliteDrillViewProps {
  profile: StudyProfile;
  todayStr: string;
  onRecordEliteResult: (questionId: string, correct: boolean) => void;
  onAddMistake: (payload: {
    subject: SubjectId;
    unitId?: string;
    questionId?: string;
    sourceTag?: string;
    prompt: string;
    answer: string;
    analysis: string;
    errorReason: ErrorReason;
  }) => void;
  onJumpToUnit: (unitId: string) => void;
  onToggleScratchpad: (contextTitle?: string) => void;
  scratchpadOpen: boolean;
}

export const EliteDrillView: React.FC<EliteDrillViewProps> = ({
  profile,
  onRecordEliteResult,
  onAddMistake,
  onJumpToUnit,
  onToggleScratchpad,
  scratchpadOpen,
}) => {
  const [mode, setMode] = useState<'browse' | 'timed'>('browse');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [provinceFilter, setProvinceFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [onlyUnfinished, setOnlyUnfinished] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  // Per-question interactive state
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [rubricChecked, setRubricChecked] = useState<Record<string, number[]>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [addedMistakes, setAddedMistakes] = useState<Record<string, boolean>>({});

  // Timed 15-minute 5-question sprint state
  const [timedSubject, setTimedSubject] = useState<'all' | SubjectId>('all');
  const [timedPaper, setTimedPaper] = useState<EliteQuestion[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timedFinished, setTimedFinished] = useState(false);
  const [timedSettled, setTimedSettled] = useState(false);

  const doneMap = profile.eliteQuestionDone || {};

  useEffect(() => {
    if (!timerRunning || timedFinished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimedFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timedFinished]);

  const filteredQuestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ELITE_QUESTIONS.filter((item) => {
      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
      if (provinceFilter !== 'all' && item.province !== provinceFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (onlyUnfinished && doneMap[item.id]?.correct) return false;
      if (q) {
        const hay = `${item.school} ${item.province} ${item.examFocus} ${item.prompt} ${item.sourceTag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjectFilter, provinceFilter, typeFilter, onlyUnfinished, query, doneMap]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredQuestions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [subjectFilter, provinceFilter, typeFilter, onlyUnfinished, query]);

  const stats = useMemo(() => {
    const entries = Object.values(doneMap);
    const done = entries.length;
    const correct = entries.filter((e) => e.correct).length;
    return { done, correct, total: ELITE_QUESTIONS.length };
  }, [doneMap]);

  const evaluateQuestion = (
    q: EliteQuestion,
  ): { earned: number; max: number; status: 'correct' | 'partial' | 'wrong' } => {
    if (q.type === 'single') {
      const max = q.points || 5;
      const ans = String(answers[q.id] || '');
      const ok = ans === q.answer;
      return { earned: ok ? max : 0, max, status: ok ? 'correct' : 'wrong' };
    }
    if (q.type === 'multi') {
      const max = q.points || 6;
      const chosen = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
      const res = gradeMultiChoice(chosen, q.answer, max);
      return { earned: res.score, max, status: res.status };
    }
    if (q.type === 'fill') {
      const max = q.points || 5;
      const raw = normalizeFillAnswer(String(answers[q.id] || ''));
      const candidates = [q.answer, ...(q.acceptAlternatives || [])].map(normalizeFillAnswer);
      const ok = raw.length > 0 && candidates.includes(raw);
      return { earned: ok ? max : 0, max, status: ok ? 'correct' : 'wrong' };
    }
    const rubric = q.rubric || [];
    const max = rubric.reduce((s, r) => s + r.points, 0) || q.points || 10;
    const checked = rubricChecked[q.id] || [];
    const earned = checked.reduce((s, idx) => s + (rubric[idx]?.points || 0), 0);
    const status = earned >= max * 0.8 ? 'correct' : earned > 0 ? 'partial' : 'wrong';
    return { earned, max, status };
  };

  // Auto-record scores when 15-minute countdown expires naturally
  useEffect(() => {
    if (!timedFinished || timedSettled || timedPaper.length === 0) return;
    setTimedSettled(true);
    const nextSub: Record<string, boolean> = {};
    for (const q of timedPaper) {
      nextSub[q.id] = true;
      const ev = evaluateQuestion(q);
      onRecordEliteResult(q.id, ev.status === 'correct');
    }
    setSubmitted((prev) => ({ ...prev, ...nextSub }));
  }, [timedFinished, timedSettled, timedPaper]);

  const handleSubmitOne = (q: EliteQuestion) => {
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
    const res = evaluateQuestion(q);
    onRecordEliteResult(q.id, res.status === 'correct');
  };

  const handleAddToMistakes = (q: EliteQuestion) => {
    onAddMistake({
      subject: q.subject,
      unitId: q.unitId,
      questionId: q.id,
      sourceTag: `${q.province}·${q.school}`,
      prompt: q.prompt,
      answer: q.answer,
      analysis: q.explanation,
      errorReason: '思路卡壳',
    });
    setAddedMistakes((prev) => ({ ...prev, [q.id]: true }));
  };

  const startTimedSprint = (subj: 'all' | SubjectId = timedSubject) => {
    const pool = ELITE_QUESTIONS.filter((q) => subj === 'all' || q.subject === subj);
    const fisherYates = <T,>(arr: T[]): T[] => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const priority = pool.filter((q) => !doneMap[q.id]?.correct);
    const rest = pool.filter((q) => doneMap[q.id]?.correct);
    const picked = [...fisherYates(priority), ...fisherYates(rest)].slice(0, 5);

    setTimedSubject(subj);
    setTimedPaper(picked);
    setSecondsLeft(15 * 60);
    setTimerRunning(true);
    setTimedFinished(false);
    setTimedSettled(false);
    setSubmitted((prev) => {
      const next = { ...prev };
      picked.forEach((p) => delete next[p.id]);
      return next;
    });
    setAnswers((prev) => {
      const next = { ...prev };
      picked.forEach((p) => delete next[p.id]);
      return next;
    });
    setRubricChecked((prev) => {
      const next = { ...prev };
      picked.forEach((p) => delete next[p.id]);
      return next;
    });
  };

  const finishTimedSprint = () => {
    setTimerRunning(false);
    setTimedFinished(true);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderQuestionCard = (q: EliteQuestion, indexNum: number) => {
    const s = SUBJECT_META[q.subject];
    const isSub = Boolean(submitted[q.id]) || (mode === 'timed' && timedFinished);
    const evalRes = isSub ? evaluateQuestion(q) : null;
    const linkedUnit = UNITS_BY_ID[q.unitId];
    const hist = doneMap[q.id];

    return (
      <article key={q.id} className="card-surface question-card">
        <div className="question-head">
          <div className="badge-row">
            <span className="q-index">第 {indexNum} 题</span>
            <span className="subject-badge" style={{ backgroundColor: s.softBg, color: s.accentColor }}>
              {s.name}
            </span>
            <span className="tag-school">
              {q.province} · {q.school}
            </span>
            <span className="book-badge book-badge-xb">{q.examFocus}</span>
            <span className="tag-subtle">
              {q.type === 'single'
                ? '单选'
                : q.type === 'multi'
                  ? '新高考多选'
                  : q.type === 'fill'
                    ? '填空'
                    : '解答/写作自评'}
            </span>
            {hist && (
              <span className={`status-pill ${hist.correct ? 'status-mastered' : 'status-due'}`}>
                {hist.correct ? '曾答对' : '待二刷'}
              </span>
            )}
          </div>
          {linkedUnit && (
            <button
              type="button"
              className="btn-ghost compact-btn"
              onClick={() => onJumpToUnit(linkedUnit.id)}
              title={`补课微单元：${linkedUnit.title}`}
            >
              回炉微单元 <ArrowRight size={13} />
            </button>
          )}
        </div>

        <div className="question-prompt">
          <MathText text={q.prompt} />
        </div>

        {(q.type === 'single' || q.type === 'multi') && q.options && (
          <div className="options-grid">
            {q.options.map((opt) => {
              const selected =
                q.type === 'single'
                  ? answers[q.id] === opt.key
                  : Array.isArray(answers[q.id]) && (answers[q.id] as string[]).includes(opt.key);
              const isRight = q.answer.includes(opt.key);
              let cls = 'option-btn';
              if (selected) cls += ' selected';
              if (isSub) {
                if (isRight) cls += ' correct';
                else if (selected && !isRight) cls += ' wrong';
              }
              return (
                <button
                  key={opt.key}
                  type="button"
                  className={cls}
                  disabled={isSub}
                  onClick={() => {
                    if (q.type === 'single') {
                      setAnswers((prev) => ({ ...prev, [q.id]: opt.key }));
                    } else {
                      setAnswers((prev) => {
                        const cur = Array.isArray(prev[q.id]) ? (prev[q.id] as string[]) : [];
                        const next = cur.includes(opt.key)
                          ? cur.filter((k) => k !== opt.key)
                          : [...cur, opt.key].sort();
                        return { ...prev, [q.id]: next };
                      });
                    }
                  }}
                >
                  <span className="opt-key">{opt.key}</span>
                  <MathText text={opt.text} inline />
                </button>
              );
            })}
          </div>
        )}

        {q.type === 'fill' && (
          <div className="fill-answer-box">
            <input
              type="text"
              className="text-input"
              placeholder="输入答案（可用下方快捷符号条）…"
              value={String(answers[q.id] || '')}
              disabled={isSub}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
            />
            {!isSub && (
              <div className="symbol-bar">
                {MATH_SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    className="symbol-btn"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: `${String(prev[q.id] || '')}${sym}` }))
                    }
                  >
                    {sym}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {q.type === 'essay' && q.rubric && (
          <div className="rubric-box">
            <div className="muted-xs" style={{ marginBottom: 6 }}>
              先在右侧草稿板演算/列提纲，再逐条勾选你做出的采分点（系统自动算分）：
            </div>
            {q.rubric.map((step, rIdx) => {
              const checked = (rubricChecked[q.id] || []).includes(rIdx);
              return (
                <label key={rIdx} className={`rubric-row ${checked ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isSub}
                    onChange={() => {
                      setRubricChecked((prev) => {
                        const cur = prev[q.id] || [];
                        const next = cur.includes(rIdx)
                          ? cur.filter((i) => i !== rIdx)
                          : [...cur, rIdx];
                        return { ...prev, [q.id]: next };
                      });
                    }}
                  />
                  <span className="rubric-label">
                    <MathText text={step.label} inline />
                  </span>
                  <span className="rubric-pts">+{step.points}分</span>
                </label>
              );
            })}
          </div>
        )}

        <div className="question-actions-row">
          {mode === 'browse' && !isSub && (
            <button type="button" className="btn-primary" onClick={() => handleSubmitOne(q)}>
              <CheckCircle2 size={15} /> 提交批改
            </button>
          )}
          {mode === 'browse' && isSub && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setSubmitted((prev) => ({ ...prev, [q.id]: false }));
                setAnswers((prev) => ({ ...prev, [q.id]: q.type === 'multi' ? [] : '' }));
                setRubricChecked((prev) => ({ ...prev, [q.id]: [] }));
              }}
            >
              <RotateCcw size={14} /> 重做此题
            </button>
          )}
          {isSub && (
            <button
              type="button"
              className={`btn-outline ${addedMistakes[q.id] ? 'btn-muted' : ''}`}
              disabled={addedMistakes[q.id]}
              onClick={() => handleAddToMistakes(q)}
            >
              <BookmarkPlus size={14} /> {addedMistakes[q.id] ? '已进错题本' : '收入艾宾浩斯错题本'}
            </button>
          )}
        </div>

        {isSub && evalRes && (
          <div className={`result-feedback result-${evalRes.status}`}>
            <div className="result-head">
              <strong>
                {evalRes.status === 'correct'
                  ? `回答正确（+${evalRes.earned}/${evalRes.max} 分）`
                  : evalRes.status === 'partial'
                    ? `部分得分（+${evalRes.earned}/${evalRes.max} 分）`
                    : `本题失分（0/${evalRes.max} 分）`}
              </strong>
              <span>
                参考答案：<MathText text={q.answer} inline />
              </span>
            </div>
            <div className="result-exp">
              <MathText text={q.explanation} />
            </div>
            {q.pitfall && (
              <div className="pitfall-inline">
                <strong>避坑提醒：</strong>
                <MathText text={q.pitfall} inline />
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  const timedSummary = useMemo(() => {
    if (!timedFinished || timedPaper.length === 0) return null;
    let earned = 0;
    let max = 0;
    let correctCnt = 0;
    for (const q of timedPaper) {
      const r = evaluateQuestion(q);
      earned += r.earned;
      max += r.max;
      if (r.status === 'correct') correctCnt += 1;
    }
    return { earned, max, correctCnt, total: timedPaper.length };
  }, [timedFinished, timedPaper, answers, rubricChecked]);

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">全国省级示范重点高中 · 湖北同源名校刷题营</h1>
          <p className="page-desc">
            严选湖北（华师一/黄冈/武汉二中）及新高考Ⅰ卷强省名校（长郡/雅礼/南师附中/镇海/华南师大附中/山东省实验/衡水/福州一中）共{' '}
            <strong>{ELITE_QUESTIONS.length}</strong> 道高提分精选真题与工艺/语法/遗传专项题
          </p>
        </div>
        <div className="header-actions-inline">
          <button
            type="button"
            className={`btn-outline ${scratchpadOpen ? 'active' : ''}`}
            onClick={() => onToggleScratchpad('名校题演算草稿')}
          >
            <PenTool size={15} /> {scratchpadOpen ? '收起草稿板' : '分屏草稿板'}
          </button>
        </div>
      </header>

      {/* STATS & MODE SWITCH */}
      <div className="card-surface elite-top-bar">
        <div className="segmented-inline">
          <button
            type="button"
            className={`seg-btn ${mode === 'browse' ? 'active' : ''}`}
            onClick={() => setMode('browse')}
          >
            <Award size={14} /> 按省市名校专项精刷（{ELITE_QUESTIONS.length}题）
          </button>
          <button
            type="button"
            className={`seg-btn ${mode === 'timed' ? 'active' : ''}`}
            onClick={() => {
              setMode('timed');
              if (timedPaper.length === 0) startTimedSprint(timedSubject);
            }}
          >
            <Clock size={14} /> 15 分钟名校限时微测（考场练节奏）
          </button>
        </div>
        <div className="elite-progress-chip">
          <Trophy size={15} /> 已练 <strong>{stats.done}/{stats.total}</strong> 题 · 已攻克{' '}
          <strong>{stats.correct}</strong> 题
        </div>
      </div>

      {mode === 'browse' ? (
        <>
          <div className="filter-bar">
            <div className="pill-row">
              <button
                type="button"
                className={`pill-tab ${subjectFilter === 'all' ? 'active' : ''}`}
                onClick={() => setSubjectFilter('all')}
              >
                全五科 ({ELITE_QUESTIONS.length})
              </button>
              {SUBJECT_LIST.map((sid) => {
                const cnt = ELITE_QUESTIONS.filter((q) => q.subject === sid).length;
                return (
                  <button
                    key={sid}
                    type="button"
                    className={`pill-tab ${subjectFilter === sid ? 'active' : ''}`}
                    onClick={() => setSubjectFilter(sid)}
                  >
                    {SUBJECT_META[sid].name} ({cnt})
                  </button>
                );
              })}
            </div>

            <div className="filter-right-group">
              <select
                className="select-input compact-select"
                aria-label="按省份名校筛选"
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value)}
              >
                <option value="all">全部省市（{ELITE_PROVINCES.length}省）</option>
                {ELITE_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}名校
                  </option>
                ))}
              </select>

              <select
                className="select-input compact-select"
                aria-label="按题型筛选"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | QuestionType)}
              >
                <option value="all">全部题型</option>
                <option value="single">单选题</option>
                <option value="multi">新高考多选</option>
                <option value="fill">填空题</option>
                <option value="essay">解答 / 写作采分题</option>
              </select>

              <label className="check-inline-pill">
                <input
                  type="checkbox"
                  checked={onlyUnfinished}
                  onChange={(e) => setOnlyUnfinished(e.target.checked)}
                />
                <span>仅看未攻克</span>
              </label>

              <div className="search-box">
                <Search size={14} />
                <input
                  type="text"
                  placeholder="搜名校/工艺流程/语法…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="questions-stack">
            {pageItems.map((q, idx) => renderQuestionCard(q, (safePage - 1) * PAGE_SIZE + idx + 1))}
            {pageItems.length === 0 && (
              <div className="card-surface empty-state">
                当前筛选条件下暂无题目，点击「全部省市」或清空关键词即可查看全部 {ELITE_QUESTIONS.length} 道名校精选！
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="pagination-bar">
              <button
                type="button"
                className="btn-outline"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                上一页
              </button>
              <span className="muted-xs">
                第 <strong>{safePage}</strong> / {totalPages} 页（共 {filteredQuestions.length} 题）
              </span>
              <button
                type="button"
                className="btn-outline"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                下一页
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="questions-stack">
          <div className="card-surface timed-control-card">
            <div className="timed-left">
              <div className="muted-xs">选择限时微测范围（每次智能抽取 5 道优先未攻克名校题）：</div>
              <div className="pill-row" style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className={`pill-tab ${timedSubject === 'all' ? 'active' : ''}`}
                  onClick={() => startTimedSprint('all')}
                >
                  五科混合冲刺
                </button>
                {SUBJECT_LIST.map((sid) => (
                  <button
                    key={sid}
                    type="button"
                    className={`pill-tab ${timedSubject === sid ? 'active' : ''}`}
                    onClick={() => startTimedSprint(sid)}
                  >
                    {SUBJECT_META[sid].name}专项
                  </button>
                ))}
              </div>
            </div>
            <div className="timed-clock-box">
              <div className={`timer-readout ${secondsLeft <= 120 ? 'danger' : ''}`}>
                <Clock size={18} /> {formatTimer(secondsLeft)}
              </div>
              <div className="action-row-wrap">
                {!timedFinished && (
                  <>
                    <button
                      type="button"
                      className="btn-outline compact-btn"
                      onClick={() => setTimerRunning((v) => !v)}
                    >
                      {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                      {timerRunning ? '暂停' : '继续'}
                    </button>
                    <button type="button" className="btn-primary compact-btn" onClick={finishTimedSprint}>
                      <CheckCircle2 size={14} /> 交卷批改
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="btn-outline compact-btn"
                  onClick={() => startTimedSprint(timedSubject)}
                >
                  <RotateCcw size={14} /> 换一组新卷
                </button>
              </div>
            </div>
          </div>

          {timedSummary && (
            <div className="toast-inline">
              本轮 15 分钟名校微测完成：得分 <strong>{timedSummary.earned} / {timedSummary.max}</strong>（全对{' '}
              <strong>{timedSummary.correctCnt}/{timedSummary.total}</strong> 题）！
              <button
                type="button"
                className="btn-primary compact-btn"
                style={{ marginLeft: 12 }}
                onClick={() => {
                  timedPaper.forEach((q) => {
                    if (evaluateQuestion(q).status !== 'correct' && !addedMistakes[q.id]) {
                      handleAddToMistakes(q);
                    }
                  });
                }}
              >
                一键把本次失分题全收进错题本
              </button>
            </div>
          )}

          {timedPaper.map((q, idx) => renderQuestionCard(q, idx + 1))}
        </div>
      )}
    </section>
  );
};
