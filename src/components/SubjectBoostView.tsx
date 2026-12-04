import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Dna,
  Eye,
  EyeOff,
  FlaskConical,
  GraduationCap,
  Layers,
  PenLine,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import type { BookId, StudyProfile, VocabEntry, VocabMastery } from '../types';
import { BOOK_META } from '../data/curriculum';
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
import { MathText } from './MathText';

type BoostTab = 'grammar' | 'vocab' | 'writing' | 'chem' | 'bioMathPhy';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOCAB_PAGE_SIZE = 30;

interface SubjectBoostViewProps {
  profile: StudyProfile;
  onSetVocabMastery: (word: string, status: VocabMastery) => void;
  onToggleGrammarStage: (lessonId: string) => void;
  onToggleBioMemo: (id: string) => void;
  onToggleChemAtlas: (id: string) => void;
}

export const SubjectBoostView: React.FC<SubjectBoostViewProps> = ({
  profile,
  onSetVocabMastery,
  onToggleGrammarStage,
  onToggleBioMemo,
  onToggleChemAtlas,
}) => {
  const [subTab, setSubTab] = useState<BoostTab>('grammar');

  // --- 1. Grammar zero-base state ---
  const [selectedGrammarId, setSelectedGrammarId] = useState<string>(GRAMMAR_LESSONS[0]?.id || 'gr-00');
  const [grammarAnswers, setGrammarAnswers] = useState<Record<string, string>>({});

  // --- 2. Vocab engine state ---
  const [vocabMode, setVocabMode] = useState<'cards' | 'quiz' | 'polysemy'>('cards');
  const [vocabTier, setVocabTier] = useState<'all' | 'core' | 'gaokao' | 'sprint'>('all');
  const [vocabLetter, setVocabLetter] = useState<string>('ALL');
  const [vocabOnlyUnknown, setVocabOnlyUnknown] = useState(false);
  const [vocabQuery, setVocabQuery] = useState('');
  const [vocabPage, setVocabPage] = useState(1);
  const [revealedWords, setRevealedWords] = useState<Record<string, boolean>>({});
  const [hideAllMeanings, setHideAllMeanings] = useState(true);
  const [polysemyHideExam, setPolysemyHideExam] = useState(true);
  const [polysemyReveal, setPolysemyReveal] = useState<Record<string, boolean>>({});

  // Vocab 10-question quiz state
  const [vocabQuizItems, setVocabQuizItems] = useState<
    Array<{ target: VocabEntry; options: string[] }>
  >([]);
  const [vocabQuizPicked, setVocabQuizPicked] = useState<Record<number, string>>({});

  // --- 3. Writing upgrade state ---
  const [upgradeCat, setUpgradeCat] = useState<string>('全部');

  // --- 4. Chem state ---
  const [chemSubMode, setChemSubMode] = useState<'flow' | 'atlas'>('flow');
  const [selectedFlowCaseId, setSelectedFlowCaseId] = useState<string>(CHEM_FLOW_CASES[0]?.id || '');
  const [chemCat, setChemCat] = useState<'全部' | '金属及化合物' | '非金属及化合物' | '核心有机物'>('全部');
  const [chemQuery, setChemQuery] = useState('');
  const [chemQuizMask, setChemQuizMask] = useState(false);
  const [chemRevealCard, setChemRevealCard] = useState<Record<string, boolean>>({});

  // --- 5. Bio & Math/Phy state ---
  const [bioSubMode, setBioSubMode] = useState<'memo' | 'patterns' | 'mathPhy'>('memo');
  const [bioBook, setBioBook] = useState<'all' | BookId>('all');
  const [bioClozeMask, setBioClozeMask] = useState(true);
  const [bioRevealedIds, setBioRevealedIds] = useState<Record<string, boolean>>({});
  const [bioOnlyUndone, setBioOnlyUndone] = useState(false);
  const [mathPhyFilter, setMathPhyFilter] = useState<'all' | 'math' | 'physics'>('all');

  const vocabMastery = profile.vocabMastery || {};
  const grammarDone = profile.grammarStageDone || {};
  const bioMemoDone = profile.bioMemoDone || {};
  const chemAtlasDone = profile.chemAtlasDone || {};

  // Vocab filtered list
  const filteredVocab = useMemo(() => {
    const q = vocabQuery.trim().toLowerCase();
    return VOCAB_LIST.filter((v) => {
      if (vocabTier !== 'all' && v.tier !== vocabTier) return false;
      if (vocabLetter !== 'ALL' && !v.word.toUpperCase().startsWith(vocabLetter)) return false;
      if (vocabOnlyUnknown && vocabMastery[v.word] === 'known') return false;
      if (q) {
        const hay = `${v.word} ${v.meaning} ${v.derivatives.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vocabTier, vocabLetter, vocabOnlyUnknown, vocabQuery, vocabMastery]);

  const vocabStats = useMemo(() => {
    let known = 0;
    let learning = 0;
    for (const v of VOCAB_LIST) {
      const st = vocabMastery[v.word];
      if (st === 'known') known += 1;
      else if (st === 'learning') learning += 1;
    }
    return { known, learning, total: VOCAB_LIST.length };
  }, [vocabMastery]);

  const vocabTotalPages = Math.max(1, Math.ceil(filteredVocab.length / VOCAB_PAGE_SIZE));
  const safeVocabPage = Math.min(vocabPage, vocabTotalPages);
  const pagedVocab = filteredVocab.slice(
    (safeVocabPage - 1) * VOCAB_PAGE_SIZE,
    safeVocabPage * VOCAB_PAGE_SIZE,
  );

  const startVocabQuiz = () => {
    const source = filteredVocab.length >= 4 ? filteredVocab : VOCAB_LIST;
    // Unbiased partial Fisher-Yates pick for 10 target words
    const copy = [...source];
    const pickCount = Math.min(10, copy.length);
    for (let i = 0; i < pickCount; i++) {
      const j = i + Math.floor(Math.random() * (copy.length - i));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const chosen = copy.slice(0, pickCount);
    const quiz = chosen.map((target) => {
      const distractors: string[] = [];
      let guard = 0;
      while (distractors.length < 3 && guard < 80 && VOCAB_LIST.length >= 4) {
        guard += 1;
        const cand = VOCAB_LIST[Math.floor(Math.random() * VOCAB_LIST.length)];
        if (
          cand &&
          cand.word !== target.word &&
          cand.meaning !== target.meaning &&
          !distractors.includes(cand.meaning)
        ) {
          distractors.push(cand.meaning);
        }
      }
      const options = [target.meaning, ...distractors];
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }
      return { target, options };
    });
    setVocabQuizItems(quiz);
    setVocabQuizPicked({});
  };

  const activeGrammar = useMemo(
    () => GRAMMAR_LESSONS.find((l) => l.id === selectedGrammarId) || GRAMMAR_LESSONS[0],
    [selectedGrammarId],
  );

  const upgradeCategories = useMemo(
    () => ['全部', ...Array.from(new Set(WRITING_UPGRADES.map((u) => u.category)))],
    [],
  );

  const filteredUpgrades = useMemo(
    () =>
      upgradeCat === '全部'
        ? WRITING_UPGRADES
        : WRITING_UPGRADES.filter((u) => u.category === upgradeCat),
    [upgradeCat],
  );

  const filteredCompounds = useMemo(() => {
    const q = chemQuery.trim().toLowerCase();
    return CHEM_COMPOUNDS.filter((c) => {
      if (chemCat !== '全部' && c.category !== chemCat) return false;
      if (q) {
        const hay = `${c.name} ${c.alias || ''} ${c.formula} ${c.appearance} ${c.identification} ${c.examTrap}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chemCat, chemQuery]);

  const activeFlowCase = useMemo(
    () => CHEM_FLOW_CASES.find((c) => c.id === selectedFlowCaseId) || CHEM_FLOW_CASES[0],
    [selectedFlowCaseId],
  );

  const filteredBioMemo = useMemo(() => {
    return BIO_MEMO_ITEMS.filter((item) => {
      if (bioBook !== 'all' && item.book !== bioBook) return false;
      if (bioOnlyUndone && bioMemoDone[item.id]) return false;
      return true;
    });
  }, [bioBook, bioOnlyUndone, bioMemoDone]);

  const bioDoneCount = useMemo(
    () => BIO_MEMO_ITEMS.filter((i) => bioMemoDone[i.id]).length,
    [bioMemoDone],
  );

  const chemDoneCount = useMemo(
    () => CHEM_COMPOUNDS.filter((c) => chemAtlasDone[c.id]).length,
    [chemAtlasDone],
  );

  const renderClozeStatement = (statement: string, revealed: boolean) => {
    const parts = statement.split(/(\{\{[^}]+\}\})/g);
    return parts.map((part, i) => {
      if (part.startsWith('{{') && part.endsWith('}}')) {
        const inner = part.slice(2, -2);
        return (
          <span key={i} className={`cloze-chip ${revealed ? 'revealed' : 'masked'}`}>
            {revealed ? inner : '点击查看关键词'}
          </span>
        );
      }
      return <MathText key={i} text={part} inline />;
    });
  };

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">英语 / 化生 / 数理 · 专项提分急救站</h1>
          <p className="page-desc">
            专为 400→211 精准补齐核心短板：小学起点英语语法 10 关急救、{VOCAB_LIST.length} 主词（含派生共{' '}
            {VOCAB_TOTAL_COVERAGE}+ 词）+ {POLYSEMY_LIST.length} 熟词生义、高级写作降维升级、化学工艺流程制取 +{' '}
            {CHEM_COMPOUNDS.length} 化合物图谱、生物 {BIO_MEMO_ITEMS.length} 必背挖空与 8 大题型 + 数理实验基本盘
          </p>
        </div>
      </header>

      {/* SUB-TAB NAVIGATION */}
      <div className="pill-row">
        <button
          type="button"
          className={`pill-tab ${subTab === 'grammar' ? 'active' : ''}`}
          onClick={() => setSubTab('grammar')}
        >
          <GraduationCap size={15} /> 英语零基础语法急救 ({Object.values(grammarDone).filter(Boolean).length}/{GRAMMAR_LESSONS.length})
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'vocab' ? 'active' : ''}`}
          onClick={() => setSubTab('vocab')}
        >
          <BookOpen size={15} /> 英语 {VOCAB_TOTAL_COVERAGE}+ 词库 & 熟词生义
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'writing' ? 'active' : ''}`}
          onClick={() => setSubTab('writing')}
        >
          <PenLine size={15} /> 高级句式 & 写作升格
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'chem' ? 'active' : ''}`}
          onClick={() => setSubTab('chem')}
        >
          <FlaskConical size={15} /> 化学工艺流程 & 化合物图谱
        </button>
        <button
          type="button"
          className={`pill-tab ${subTab === 'bioMathPhy' ? 'active' : ''}`}
          onClick={() => setSubTab('bioMathPhy')}
        >
          <Dna size={15} /> 生物必背/题型 & 数理基本盘
        </button>
      </div>

      {/* ==================== 1. ENGLISH ZERO-BASE GRAMMAR LADDER ==================== */}
      {subTab === 'grammar' && activeGrammar && (
        <div className="boost-split-layout">
          <aside className="card-surface grammar-rail">
            <div className="rail-title">从小学4~5年级起点直通高考</div>
            <div className="grammar-level-list">
              {GRAMMAR_LESSONS.map((lesson) => {
                const isDone = Boolean(grammarDone[lesson.id]);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    className={`grammar-level-btn ${lesson.id === activeGrammar.id ? 'active' : ''} ${isDone ? 'done' : ''}`}
                    onClick={() => setSelectedGrammarId(lesson.id)}
                  >
                    <div className="gl-top">
                      <span className="book-badge">{lesson.levelBadge}</span>
                      {isDone && <CheckCircle2 size={14} className="accent-icon" />}
                    </div>
                    <div className="gl-title">{lesson.title}</div>
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="boost-main-col">
            <div className="card-surface">
              <div className="install-head-row">
                <div>
                  <span className="tag-accent">{activeGrammar.levelBadge}</span>
                  <h2 className="section-h2" style={{ marginTop: 6 }}>
                    {activeGrammar.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className={grammarDone[activeGrammar.id] ? 'btn-primary' : 'btn-outline'}
                  onClick={() => onToggleGrammarStage(activeGrammar.id)}
                >
                  <CheckCircle2 size={15} />
                  {grammarDone[activeGrammar.id] ? '本关已通关' : '标记本关学会'}
                </button>
              </div>

              <div className="plain-intro-box">
                <strong>大白话 1 分钟开窍：</strong>
                <MathText text={activeGrammar.plainIntro} />
              </div>

              <h3 className="sub-h3">核心规则一眼表</h3>
              <div className="boost-table-wrap">
                <table className="boost-table">
                  <thead>
                    <tr>
                      <th>类别 / 概念</th>
                      <th>大白话铁律</th>
                      <th>一眼看懂例句</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeGrammar.formulaTable.map((row, idx) => (
                      <tr key={idx}>
                        <td><strong>{row.label}</strong></td>
                        <td><MathText text={row.rule} inline /></td>
                        <td><MathText text={row.example} inline /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="sub-h3">小白最常踩的 3 个致命错句（❌ → ✅）</h3>
              <div className="error-compare-list">
                {activeGrammar.commonErrors.map((ce, idx) => (
                  <div key={idx} className="error-compare-card">
                    <div className="err-wrong">❌ {ce.wrong}</div>
                    <div className="err-right">✅ {ce.right}</div>
                    <div className="muted-xs">原因：{ce.why}</div>
                  </div>
                ))}
              </div>

              <div className="mnemonic-box" style={{ marginTop: 14 }}>
                <Sparkles size={15} /> <strong>记忆口诀：</strong> {activeGrammar.mnemonic}
              </div>
            </div>

            <div className="card-surface">
              <h3 className="section-h2">即时闯关小测（带中文逐词拆骨解析）</h3>
              <div className="questions-stack">
                {activeGrammar.miniQuiz.map((mq, idx) => {
                  const picked = grammarAnswers[mq.id];
                  const isAnswered = Boolean(picked);
                  const isRight = picked === mq.answer;
                  return (
                    <div key={mq.id} className="mini-quiz-item">
                      <div className="question-prompt">
                        <strong>Q{idx + 1}.</strong> <MathText text={mq.prompt} inline />
                      </div>
                      <div className="options-grid">
                        {mq.options.map((opt) => {
                          let cls = 'option-btn';
                          if (picked === opt.key) cls += ' selected';
                          if (isAnswered) {
                            if (opt.key === mq.answer) cls += ' correct';
                            else if (picked === opt.key) cls += ' wrong';
                          }
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              className={cls}
                              onClick={() =>
                                setGrammarAnswers((prev) => ({ ...prev, [mq.id]: opt.key }))
                              }
                            >
                              <span className="opt-key">{opt.key}</span>
                              <span>{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <div className={`result-feedback ${isRight ? 'result-correct' : 'result-wrong'}`}>
                          <strong>
                            {isRight ? '答对了！' : `答错了（正确答案：${mq.answer}）`}
                          </strong>
                          <div>中文拆骨：{mq.chineseSkeleton}</div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. ENGLISH 3500~5500 VOCABULARY & POLYSEMY ==================== */}
      {subTab === 'vocab' && (
        <div className="questions-stack">
          <div className="card-surface elite-top-bar">
            <div className="segmented-inline">
              <button
                type="button"
                className={`seg-btn ${vocabMode === 'cards' ? 'active' : ''}`}
                onClick={() => setVocabMode('cards')}
              >
                闪卡背词（{VOCAB_LIST.length} 主词 / {VOCAB_TOTAL_COVERAGE}+ 词族）
              </button>
              <button
                type="button"
                className={`seg-btn ${vocabMode === 'quiz' ? 'active' : ''}`}
                onClick={() => {
                  setVocabMode('quiz');
                  if (vocabQuizItems.length === 0) startVocabQuiz();
                }}
              >
                10 词四选一速测
              </button>
              <button
                type="button"
                className={`seg-btn ${vocabMode === 'polysemy' ? 'active' : ''}`}
                onClick={() => setVocabMode('polysemy')}
              >
                高考高频熟词生义（{POLYSEMY_LIST.length}词）
              </button>
            </div>
            <div className="elite-progress-chip">
              已认识 <strong>{vocabStats.known}</strong> · 巩固中 <strong>{vocabStats.learning}</strong> / {vocabStats.total}
            </div>
          </div>

          {vocabMode === 'cards' && (
            <>
              <div className="filter-bar">
                <div className="segmented-inline">
                  {(
                    [
                      ['all', '全部词库'],
                      ['core', '初高中基础'],
                      ['gaokao', '高考3500核心'],
                      ['sprint', '冲120+高阶'],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      className={`seg-btn ${vocabTier === k ? 'active' : ''}`}
                      onClick={() => {
                        setVocabTier(k);
                        setVocabPage(1);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="filter-right-group">
                  <button
                    type="button"
                    className="btn-outline compact-btn"
                    onClick={() => setHideAllMeanings((v) => !v)}
                  >
                    {hideAllMeanings ? <Eye size={14} /> : <EyeOff size={14} />}
                    {hideAllMeanings ? '当前遮释义（点词卡揭晓）' : '当前显示全部释义'}
                  </button>
                  <label className="check-inline-pill">
                    <input
                      type="checkbox"
                      checked={vocabOnlyUnknown}
                      onChange={(e) => {
                        setVocabOnlyUnknown(e.target.checked);
                        setVocabPage(1);
                      }}
                    />
                    <span>仅看未掌握</span>
                  </label>
                  <div className="search-box">
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="搜英文词/中文义…"
                      value={vocabQuery}
                      onChange={(e) => {
                        setVocabQuery(e.target.value);
                        setVocabPage(1);
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="alpha-bar" role="group" aria-label="按首字母跳转">
                <button
                  type="button"
                  className={`alpha-btn ${vocabLetter === 'ALL' ? 'active' : ''}`}
                  onClick={() => {
                    setVocabLetter('ALL');
                    setVocabPage(1);
                  }}
                >
                  ALL
                </button>
                {LETTERS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    className={`alpha-btn ${vocabLetter === ch ? 'active' : ''}`}
                    onClick={() => {
                      setVocabLetter(ch);
                      setVocabPage(1);
                    }}
                  >
                    {ch}
                  </button>
                ))}
              </div>

              <div className="vocab-grid">
                {pagedVocab.map((item) => {
                  const status = vocabMastery[item.word] || 'unseen';
                  const isRevealed = !hideAllMeanings || Boolean(revealedWords[item.word]);
                  return (
                    <div
                      key={item.word}
                      className={`card-surface vocab-card vocab-${status}`}
                      onClick={() =>
                        setRevealedWords((prev) => ({ ...prev, [item.word]: !prev[item.word] }))
                      }
                    >
                      <div className="vocab-top">
                        <strong className="vocab-word">{item.word}</strong>
                        <span className="vocab-pos">{item.pos}</span>
                        <span className={`book-badge ${item.tier === 'sprint' ? 'book-badge-xb' : ''}`}>
                          {item.tier === 'core' ? '基础' : item.tier === 'gaokao' ? '3500核心' : '拓展冲刺'}
                        </span>
                      </div>

                      <div className={`vocab-meaning ${isRevealed ? '' : 'masked-meaning'}`}>
                        {isRevealed ? item.meaning : '点击卡片查看中文考义'}
                      </div>

                      {item.derivatives.length > 0 && (
                        <div className="vocab-deriv">
                          词族：{item.derivatives.join(' / ')}
                        </div>
                      )}

                      <div className="vocab-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={`v-act-btn ${status === 'learning' ? 'active-warm' : ''}`}
                          onClick={() => onSetVocabMastery(item.word, 'learning')}
                        >
                          模糊再背
                        </button>
                        <button
                          type="button"
                          className={`v-act-btn ${status === 'known' ? 'active-ok' : ''}`}
                          onClick={() => onSetVocabMastery(item.word, 'known')}
                        >
                          已认识
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {pagedVocab.length === 0 && (
                <div className="card-surface empty-state">
                  当前筛选条件下暂无匹配词条，可切换字母为 ALL 或清空搜索框浏览全部 {VOCAB_LIST.length} 主词。
                </div>
              )}

              <div className="pagination-bar">
                <button
                  type="button"
                  className="btn-outline"
                  disabled={safeVocabPage <= 1}
                  onClick={() => setVocabPage((p) => Math.max(1, p - 1))}
                >
                  上一页
                </button>
                <span className="muted-xs">
                  第 <strong>{safeVocabPage}</strong> / {vocabTotalPages} 页（筛选命中 {filteredVocab.length} 主词）
                </span>
                <button
                  type="button"
                  className="btn-outline"
                  disabled={safeVocabPage >= vocabTotalPages}
                  onClick={() => setVocabPage((p) => Math.min(vocabTotalPages, p + 1))}
                >
                  下一页
                </button>
              </div>
            </>
          )}

          {vocabMode === 'quiz' && (
            <div className="card-surface">
              <div className="install-head-row" style={{ marginBottom: 14 }}>
                <div>
                  <h2 className="section-h2">10 词四选一速测（自动同步掌握状态）</h2>
                  <p className="muted-xs">
                    答对自动标记「已认识」，答错自动标记「模糊再背」方便反复滚词！本轮已答{' '}
                    <strong>{Object.keys(vocabQuizPicked).length}/{vocabQuizItems.length}</strong> 词 · 答对{' '}
                    <strong>
                      {vocabQuizItems.filter((it, i) => vocabQuizPicked[i] === it.target.meaning).length}
                    </strong>{' '}
                    词
                  </p>
                </div>
                <button type="button" className="btn-primary" onClick={startVocabQuiz}>
                  <RefreshCw size={14} /> 换一组 10 词
                </button>
              </div>

              <div className="questions-stack">
                {vocabQuizItems.map((item, idx) => {
                  const picked = vocabQuizPicked[idx];
                  const answered = Boolean(picked);
                  return (
                    <div key={`${item.target.word}-${idx}`} className="mini-quiz-item">
                      <div className="vocab-quiz-head">
                        <span className="q-index">{idx + 1}</span>
                        <strong className="vocab-word">{item.target.word}</strong>
                        <span className="vocab-pos">{item.target.pos}</span>
                      </div>
                      <div className="options-grid">
                        {item.options.map((opt) => {
                          let cls = 'option-btn';
                          if (picked === opt) cls += ' selected';
                          if (answered) {
                            if (opt === item.target.meaning) cls += ' correct';
                            else if (picked === opt) cls += ' wrong';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              className={cls}
                              disabled={answered}
                              onClick={() => {
                                setVocabQuizPicked((prev) => ({ ...prev, [idx]: opt }));
                                onSetVocabMastery(
                                  item.target.word,
                                  opt === item.target.meaning ? 'known' : 'learning',
                                );
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {vocabMode === 'polysemy' && (
            <div className="card-surface">
              <div className="install-head-row" style={{ marginBottom: 12 }}>
                <div>
                  <h2 className="section-h2">高考阅读/完形杀手：熟词生义 {POLYSEMY_LIST.length} 词专练</h2>
                  <p className="muted-xs">认识单词却读不懂句子？90% 是栽在熟词生义！点卡片揭晓高考冷门考义。</p>
                </div>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setPolysemyHideExam((v) => !v)}
                >
                  {polysemyHideExam ? <Eye size={14} /> : <EyeOff size={14} />}
                  {polysemyHideExam ? '当前遮高考义（点卡自测）' : '显示全部高考义'}
                </button>
              </div>
              <div className="polysemy-grid">
                {POLYSEMY_LIST.map((p) => {
                  const show = !polysemyHideExam || Boolean(polysemyReveal[p.word]);
                  return (
                    <div
                      key={p.word}
                      className="polysemy-card"
                      onClick={() =>
                        setPolysemyReveal((prev) => ({ ...prev, [p.word]: !prev[p.word] }))
                      }
                    >
                      <div className="vocab-top">
                        <strong className="vocab-word">{p.word}</strong>
                        <span className="vocab-pos">{p.pos}</span>
                        <span className="tag-subtle">常见义：{p.commonMeaning}</span>
                      </div>
                      <div className={`poly-exam-meaning ${show ? '' : 'masked-meaning'}`}>
                        {show ? `高考考义：${p.examMeaning}` : '点击揭晓高考冷门考义'}
                      </div>
                      <div className="poly-example">
                        <div>{p.exampleEn}</div>
                        {show && <div className="muted-xs">{p.exampleZh}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== 3. ENGLISH ADVANCED PATTERNS & WRITING UPGRADE ==================== */}
      {subTab === 'writing' && (
        <div className="questions-stack">
          <div className="card-surface">
            <h2 className="section-h2">小学表达 → 高考 211 降维升级对照库（{WRITING_UPGRADES.length} 组）</h2>
            <div className="pill-row" style={{ margin: '10px 0 14px' }}>
              {upgradeCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill-tab ${upgradeCat === cat ? 'active' : ''}`}
                  onClick={() => setUpgradeCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="upgrade-grid">
              {filteredUpgrades.map((u) => (
                <div key={u.id} className="upgrade-card">
                  <div className="badge-row">
                    <span className="book-badge">{u.category}</span>
                    <span className="muted-xs">{u.zhMeaning}</span>
                  </div>
                  <div className="upgrade-pair">
                    <span className="basic-strike">{u.basicExpr}</span>
                    <span className="upgrade-arrow">→</span>
                    <strong className="advanced-hl">{u.advancedExpr}</strong>
                  </div>
                  <div className="upgrade-sample">
                    <div>{u.sampleEn}</div>
                    <div className="muted-xs">{u.sampleZh}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface">
            <h2 className="section-h2">18 套高考 211 万能高级句式模板（作文套用即提档）</h2>
            <div className="pattern-grid">
              {ADVANCED_PATTERNS.map((pt) => (
                <div key={pt.id} className="pattern-card">
                  <div className="badge-row">
                    <strong>{pt.name}</strong>
                    <span className="tag-accent">{pt.scoreImpact}</span>
                  </div>
                  <div className="pattern-struct">{pt.structure}</div>
                  <div className="muted-xs">{pt.usageTip}</div>
                  <div className="upgrade-sample">
                    <div>{pt.exampleEn}</div>
                    <div className="muted-xs">{pt.exampleZh}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="analytics-two-col">
            <div className="card-surface">
              <h2 className="section-h2">应用文 6 大体裁黄金框架</h2>
              <div className="questions-stack">
                {WRITING_GENRE_TEMPLATES.map((g) => (
                  <div key={g.id} className="error-compare-card">
                    <strong>{g.genre}</strong>
                    <div className="muted-xs"><b>开头：</b>{g.opening}</div>
                    <div className="muted-xs"><b>正文衔接：</b>{g.bodyConnectors}</div>
                    <div className="muted-xs"><b>结尾：</b>{g.closing}</div>
                    <div className="pitfall-inline"><b>避坑：</b>{g.pitfall}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface">
              <h2 className="section-h2">读后续写 8 大情绪微动作描写链</h2>
              <div className="questions-stack">
                {EMOTION_PACKS.map((ep) => (
                  <div key={ep.emotion} className="error-compare-card">
                    <div className="badge-row">
                      <strong>{ep.emotion}</strong>
                      <span className="basic-strike">{ep.basicWord}</span>
                    </div>
                    <div className="pill-row" style={{ margin: '6px 0' }}>
                      {ep.advancedPhrases.map((ph) => (
                        <span key={ph} className="tag-accent">{ph}</span>
                      ))}
                    </div>
                    <div className="upgrade-sample">
                      <div>{ep.actionSentence}</div>
                      <div className="muted-xs">{ep.zh}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. CHEMISTRY INDUSTRIAL FLOW & COMPOUNDS ATLAS ==================== */}
      {subTab === 'chem' && (
        <div className="questions-stack">
          <div className="card-surface elite-top-bar">
            <div className="segmented-inline">
              <button
                type="button"
                className={`seg-btn ${chemSubMode === 'flow' ? 'active' : ''}`}
                onClick={() => setChemSubMode('flow')}
              >
                <Layers size={14} /> 化工工艺流程制取宝典（5步通法 + 8大母流程）
              </button>
              <button
                type="button"
                className={`seg-btn ${chemSubMode === 'atlas' ? 'active' : ''}`}
                onClick={() => setChemSubMode('atlas')}
              >
                <FlaskConical size={14} /> 全化合物特征图谱（{CHEM_COMPOUNDS.length}种 · 已背 {chemDoneCount}）
              </button>
            </div>
          </div>

          {chemSubMode === 'flow' ? (
            <>
              <div className="card-surface">
                <h2 className="section-h2">湖北高考 14~15 分工艺流程大题：5 大工序万能采分话术</h2>
                <div className="flow-stages-grid">
                  {CHEM_FLOW_STAGES.map((st) => (
                    <div key={st.stage} className="flow-stage-card">
                      <div className="badge-row">
                        <span className="q-index">第 {st.stage} 步</span>
                        <strong><MathText text={st.title} inline /></strong>
                      </div>
                      <div className="muted-xs" style={{ margin: '4px 0 8px' }}>
                        核心目标：<MathText text={st.goal} inline />
                      </div>
                      <div className="flow-ops-list">
                        {st.commonOps.map((op, i) => (
                          <div key={i} className="flow-op-row">
                            <div><strong><MathText text={op.op} inline /></strong> — <MathText text={op.purpose} inline /></div>
                            <div className="score-phrase">采分原话：<MathText text={op.scorePhrase} inline /></div>
                          </div>
                        ))}
                      </div>
                      <div className="pitfall-inline" style={{ marginTop: 8 }}>
                        <strong>避坑：</strong>
                        {st.pitfalls.map((p, i) => (
                          <div key={i}>• <MathText text={p} inline /></div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-surface">
                <h2 className="section-h2">8 大高考高频真实工业制取母流程全景拆解</h2>
                <div className="pill-row" style={{ margin: '10px 0 14px' }}>
                  {CHEM_FLOW_CASES.map((fc) => (
                    <button
                      key={fc.id}
                      type="button"
                      className={`pill-tab ${activeFlowCase?.id === fc.id ? 'active' : ''}`}
                      onClick={() => setSelectedFlowCaseId(fc.id)}
                    >
                      <MathText text={fc.title.split('（')[0]} inline />
                    </button>
                  ))}
                </div>

                {activeFlowCase && (
                  <div className="flow-case-detail">
                    <div className="badge-row" style={{ marginBottom: 8 }}>
                      <span className="tag-school">{activeFlowCase.sourceTag}</span>
                      <span className="book-badge">原料：<MathText text={activeFlowCase.rawMaterial} inline /></span>
                      <span className="book-badge book-badge-xb">产物：<MathText text={activeFlowCase.targetProduct} inline /></span>
                    </div>
                    <h3 className="sub-h3" style={{ marginTop: 4 }}>
                      <MathText text={activeFlowCase.title} inline />
                    </h3>

                    <div className="flow-arrow-chain">
                      {activeFlowCase.flowSteps.map((step, idx) => (
                        <React.Fragment key={idx}>
                          <div className="flow-node">
                            <span className="flow-num">{idx + 1}</span>
                            <MathText text={step} inline />
                          </div>
                          {idx < activeFlowCase.flowSteps.length - 1 && (
                            <span className="flow-sep">→</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <h4 className="sub-h3">核心方程式（必默写）</h4>
                    <div className="formula-list">
                      {activeFlowCase.keyEquations.map((eq, i) => (
                        <div key={i} className="formula-item">
                          <MathText text={eq} />
                        </div>
                      ))}
                    </div>

                    <h4 className="sub-h3">高频设问与标准采分答案</h4>
                    <div className="questions-stack">
                      {activeFlowCase.highFreqQA.map((qa, i) => (
                        <div key={i} className="error-compare-card">
                          <div><strong>问 {i + 1}：</strong><MathText text={qa.q} inline /></div>
                          <div className="score-phrase"><strong>答：</strong><MathText text={qa.a} inline /></div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="filter-bar">
                <div className="segmented-inline">
                  {(['全部', '金属及化合物', '非金属及化合物', '核心有机物'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`seg-btn ${chemCat === c ? 'active' : ''}`}
                      onClick={() => setChemCat(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="filter-right-group">
                  <button
                    type="button"
                    className="btn-outline compact-btn"
                    onClick={() => setChemQuizMask((v) => !v)}
                  >
                    {chemQuizMask ? <Eye size={14} /> : <EyeOff size={14} />}
                    {chemQuizMask ? '当前抽背遮罩（点卡展开特征）' : '开启特征抽背模式'}
                  </button>
                  <div className="search-box">
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="搜颜色/俗名/检验/化学式…"
                      value={chemQuery}
                      onChange={(e) => setChemQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="compounds-grid">
                {filteredCompounds.map((comp) => {
                  const done = Boolean(chemAtlasDone[comp.id]);
                  const showDetails = !chemQuizMask || Boolean(chemRevealCard[comp.id]);
                  return (
                    <article
                      key={comp.id}
                      className={`card-surface compound-card ${done ? 'done-card' : ''}`}
                      onClick={() =>
                        chemQuizMask &&
                        setChemRevealCard((prev) => ({ ...prev, [comp.id]: !prev[comp.id] }))
                      }
                    >
                      <div className="unit-card-top">
                        <div className="badge-row">
                          <strong className="compound-formula">
                            <MathText text={comp.formula} inline />
                          </strong>
                          <strong>{comp.name}</strong>
                          {comp.alias && <span className="book-badge">{comp.alias}</span>}
                        </div>
                        <button
                          type="button"
                          className={`v-act-btn ${done ? 'active-ok' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleChemAtlas(comp.id);
                          }}
                        >
                          {done ? '已背熟' : '标已背'}
                        </button>
                      </div>

                      <div className="muted-xs">
                        <strong>外观/状态：</strong><MathText text={comp.appearance} inline /> ·{' '}
                        <strong>溶解性：</strong><MathText text={comp.solubility} inline />
                      </div>

                      {showDetails ? (
                        <>
                          <div className="compound-rxns">
                            <strong>核心特征反应：</strong>
                            {comp.keyReactions.map((r, i) => (
                              <div key={i} className="compound-rxn-line">
                                • <MathText text={r} inline />
                              </div>
                            ))}
                          </div>
                          <div className="score-phrase">
                            <strong>特征检验：</strong><MathText text={comp.identification} inline />
                          </div>
                          <div className="pitfall-inline">
                            <strong>高考陷阱：</strong><MathText text={comp.examTrap} inline />
                          </div>
                        </>
                      ) : (
                        <div className="masked-meaning" style={{ padding: '12px 10px' }}>
                          抽背模式：先口述它的核心反应、检验方法和陷阱，再点击卡片核对！
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== 5. BIO MEMO + 8 PATTERNS + MATH/PHY RESCUE ==================== */}
      {subTab === 'bioMathPhy' && (
        <div className="questions-stack">
          <div className="card-surface elite-top-bar">
            <div className="segmented-inline">
              <button
                type="button"
                className={`seg-btn ${bioSubMode === 'memo' ? 'active' : ''}`}
                onClick={() => setBioSubMode('memo')}
              >
                <Dna size={14} /> 生物 {BIO_MEMO_ITEMS.length} 必背黑体字/长句（已背 {bioDoneCount}）
              </button>
              <button
                type="button"
                className={`seg-btn ${bioSubMode === 'patterns' ? 'active' : ''}`}
                onClick={() => setBioSubMode('patterns')}
              >
                <Compass size={14} /> 生物 8 大必考题型破题模板
              </button>
              <button
                type="button"
                className={`seg-btn ${bioSubMode === 'mathPhy' ? 'active' : ''}`}
                onClick={() => setBioSubMode('mathPhy')}
              >
                <Sparkles size={14} /> 加赠：数理基本盘二级结论 & 物理实验急救
              </button>
            </div>
          </div>

          {bioSubMode === 'memo' && (
            <>
              <div className="filter-bar">
                <div className="segmented-inline">
                  <button
                    type="button"
                    className={`seg-btn ${bioBook === 'all' ? 'active' : ''}`}
                    onClick={() => setBioBook('all')}
                  >
                    全部 5 册
                  </button>
                  {(['b1', 'b2', 'xb1', 'xb2', 'xb3'] as BookId[]).map((bk) => (
                    <button
                      key={bk}
                      type="button"
                      className={`seg-btn ${bioBook === bk ? 'active' : ''}`}
                      onClick={() => setBioBook(bk)}
                    >
                      {BOOK_META[bk].label}
                    </button>
                  ))}
                </div>

                <div className="filter-right-group">
                  <button
                    type="button"
                    className="btn-outline compact-btn"
                    onClick={() => setBioClozeMask((v) => !v)}
                  >
                    {bioClozeMask ? <Eye size={14} /> : <EyeOff size={14} />}
                    {bioClozeMask ? '挖空抽背模式（点条目揭晓）' : '当前显示全部关键词'}
                  </button>
                  <label className="check-inline-pill">
                    <input
                      type="checkbox"
                      checked={bioOnlyUndone}
                      onChange={(e) => setBioOnlyUndone(e.target.checked)}
                    />
                    <span>仅看未背熟</span>
                  </label>
                </div>
              </div>

              <div className="bio-memo-list">
                {filteredBioMemo.map((item) => {
                  const done = Boolean(bioMemoDone[item.id]);
                  const revealed = !bioClozeMask || Boolean(bioRevealedIds[item.id]);
                  return (
                    <div
                      key={item.id}
                      className={`card-surface bio-memo-row ${done ? 'done-card' : ''}`}
                      onClick={() =>
                        bioClozeMask &&
                        setBioRevealedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                    >
                      <div className="unit-card-top">
                        <div className="badge-row">
                          <span className={`book-badge ${BOOK_META[item.book].isXb ? 'book-badge-xb' : ''}`}>
                            {BOOK_META[item.book].label}
                          </span>
                          <span className="tag-subtle">{item.topic}</span>
                          <span className="tag-accent">{item.freq}</span>
                        </div>
                        <button
                          type="button"
                          className={`v-act-btn ${done ? 'active-ok' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleBioMemo(item.id);
                          }}
                        >
                          {done ? '已背熟' : '标已背'}
                        </button>
                      </div>
                      <div className="bio-statement">{renderClozeStatement(item.statement, revealed)}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {bioSubMode === 'patterns' && (
            <div className="pattern-grid">
              {BIO_PATTERN_GUIDES.map((g, idx) => (
                <article key={g.id} className="card-surface flow-stage-card">
                  <div className="badge-row">
                    <span className="q-index">题型 {idx + 1}</span>
                    <strong><MathText text={g.title} inline /></strong>
                    <span className="tag-school">{g.examWeight}</span>
                  </div>
                  <div className="muted-xs" style={{ margin: '6px 0' }}>
                    <strong>识别信号：</strong><MathText text={g.recognizeSignal} inline />
                  </div>
                  <div className="flow-ops-list">
                    <strong>破题三步法：</strong>
                    {g.threeStepMethod.map((st, i) => (
                      <div key={i}>
                        {i + 1}. <MathText text={st} inline />
                      </div>
                    ))}
                  </div>
                  <div className="score-phrase" style={{ marginTop: 8 }}>
                    <strong>大题标准采分原话：</strong>
                    {g.standardPhrases.map((sp, i) => (
                      <div key={i}>• <MathText text={sp} inline /></div>
                    ))}
                  </div>
                  <div className="pitfall-inline" style={{ marginTop: 8 }}>
                    <strong>经典失分坑：</strong><MathText text={g.classicTrap} inline />
                  </div>
                </article>
              ))}
            </div>
          )}

          {bioSubMode === 'mathPhy' && (
            <>
              <div className="segmented-inline">
                <button
                  type="button"
                  className={`seg-btn ${mathPhyFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setMathPhyFilter('all')}
                >
                  数理全部 ({MATH_PHY_RESCUE_ITEMS.length})
                </button>
                <button
                  type="button"
                  className={`seg-btn ${mathPhyFilter === 'math' ? 'active' : ''}`}
                  onClick={() => setMathPhyFilter('math')}
                >
                  数学新高考Ⅰ卷二级结论 (12)
                </button>
                <button
                  type="button"
                  className={`seg-btn ${mathPhyFilter === 'physics' ? 'active' : ''}`}
                  onClick={() => setMathPhyFilter('physics')}
                >
                  物理实验读数与电路急救 (10)
                </button>
              </div>

              <div className="compounds-grid">
                {MATH_PHY_RESCUE_ITEMS.filter(
                  (it) => mathPhyFilter === 'all' || it.subject === mathPhyFilter,
                ).map((item) => (
                  <article key={item.id} className="card-surface compound-card">
                    <div className="badge-row">
                      <span className={item.subject === 'math' ? 'tag-accent' : 'tag-sim'}>
                        {item.subject === 'math' ? '数学基本盘' : '物理实验急救'}
                      </span>
                      <span className="book-badge">{item.tag}</span>
                    </div>
                    <h3 className="unit-card-title">
                      <MathText text={item.title} inline />
                    </h3>
                    <div className="formula-item">
                      <MathText text={item.formulaOrRule} />
                    </div>
                    <div className="score-phrase">
                      <strong>考场秒杀技：</strong><MathText text={item.examTrick} inline />
                    </div>
                    <div className="pitfall-inline">
                      <strong>必避雷区：</strong><MathText text={item.pitfall} inline />
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
};
