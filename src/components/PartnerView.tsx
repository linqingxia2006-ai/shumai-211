import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  ClipboardPaste,
  FileUp,
  Share2,
  Swords,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  PartnerPkSnapshot,
  ProfileSlot,
  StudyProfile,
  SubjectId,
} from '../types';
import { ALL_UNITS, SUBJECT_LIST, SUBJECT_META, UNITS_BY_ID } from '../data/curriculum';
import { ELITE_QUESTIONS_BY_ID } from '../data/provincialEliteQuestions';
import { decodePkCode, encodePkCode } from '../utils/pkSync';
import { classifyUnitBucket, gradeMultiChoice, normalizeFillAnswer } from '../utils/schedule';
import { shareOrDownloadJson } from '../utils/mediaDb';
import { MathText } from './MathText';
import { DesktopInstallerCard } from './DesktopInstallerCard';

interface PartnerViewProps {
  activeProfile: ProfileSlot;
  profiles: Record<ProfileSlot, StudyProfile>;
  todayStr: string;
  canInstallPwa?: boolean;
  isStandalone?: boolean;
  onPromptInstall?: () => void;
  onSwitchProfile: (slot: ProfileSlot) => void;
  onUpdateNickname: (nickname: string) => void;
  onSavePartnerSnapshot: (snap: PartnerPkSnapshot) => void;
  onRecordPkQuiz: (score: number, total: number) => void;
}

export const PartnerView: React.FC<PartnerViewProps> = ({
  activeProfile,
  profiles,
  todayStr,
  canInstallPwa = false,
  isStandalone = false,
  onPromptInstall = () => {},
  onSwitchProfile,
  onUpdateNickname,
  onSavePartnerSnapshot,
  onRecordPkQuiz,
}) => {
  const me = profiles[activeProfile];
  const partner = me.partnerSnapshot;

  const [pasteText, setPasteText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 15-question PK challenge state
  const [quizActive, setQuizActive] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string | string[]>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const myPkCode = useMemo(
    () => encodePkCode(me, ALL_UNITS, todayStr),
    [me, todayStr],
  );

  const myStats = useMemo(() => {
    const subjectCompleted: Record<SubjectId, number> = {
      math: 0,
      physics: 0,
      chemistry: 0,
      biology: 0,
      english: 0,
    };
    let totalCompleted = 0;
    let totalMastered = 0;
    for (const u of ALL_UNITS) {
      const b = classifyUnitBucket(me.unitProgress[u.id], todayStr);
      if (b !== 'unlearned') {
        totalCompleted += 1;
        subjectCompleted[u.subject] += 1;
      }
      if (b === 'mastered') totalMastered += 1;
    }
    return { subjectCompleted, totalCompleted, totalMastered };
  }, [me.unitProgress, todayStr]);

  const handleCopyCode = async () => {
    setErrorMsg(null);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(myPkCode);
      } else {
        const ta = document.createElement('textarea');
        ta.value = myPkCode;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setFeedback('已复制你的微信 PK 口令！直接粘贴发给 iPad/安卓搭子，对方 1 秒同步！');
    } catch {
      setFeedback('请长按下方口令框全选复制发给搭子。');
    }
  };

  const handleParseCode = (rawInput?: string) => {
    const text = (rawInput ?? pasteText).trim();
    setErrorMsg(null);
    if (!text) {
      setErrorMsg('请先粘贴搭子发来的 SHUMAI-PK:... 口令。');
      return;
    }
    try {
      const snap = decodePkCode(text, UNITS_BY_ID, ELITE_QUESTIONS_BY_ID);
      onSavePartnerSnapshot(snap);
      setPasteText('');
      setQuizActive(false);
      setQuizAnswers({});
      setQuizSubmitted(false);
      setFeedback(`已同步「${snap.nickname}」的最新五科进度与 ${snap.challengeQuestions.length} 道互测错题！`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '口令解析失败');
    }
  };

  const handleClipboardPaste = async () => {
    setErrorMsg(null);
    try {
      const text = await navigator.clipboard.readText();
      setPasteText(text);
      handleParseCode(text);
    } catch {
      setErrorMsg('当前浏览器需手动长按下方输入框粘贴，再点「解析同步」。');
    }
  };

  const handleSharePkJson = async () => {
    const mode = await shareOrDownloadJson(
      `shumai-pk-${me.nickname || 'me'}.json`,
      { kind: 'shumai-pk-file', pkCode: myPkCode, exportedAt: new Date().toISOString() },
      `${me.nickname} 的数脉 PK 进度包`,
    );
    setFeedback(
      mode === 'shared'
        ? '已调用系统分享菜单（可直接选微信发给搭子）！'
        : '已下载 PK 文件，发给搭子后对方点击「导入 PK 文件」即可！',
    );
  };

  const handleImportPkFile = async (fileList: File[]) => {
    const f = fileList[0];
    if (!f) return;
    setErrorMsg(null);
    try {
      const text = await f.text();
      // Try structured JSON first so trailing JSON quotes/commas never pollute raw SHUMAI-PK extraction!
      try {
        const parsed = JSON.parse(text) as { pkCode?: string };
        if (parsed && typeof parsed.pkCode === 'string' && parsed.pkCode.includes('SHUMAI-PK:')) {
          handleParseCode(parsed.pkCode);
          return;
        }
      } catch {
        // Not JSON; fall through to raw text token parsing
      }
      if (text.includes('SHUMAI-PK:')) {
        handleParseCode(text);
        return;
      }
      throw new Error('文件中未包含有效的 SHUMAI-PK 数据');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '导入 PK 文件失败');
    }
  };

  const handleSubmitPkQuiz = () => {
    if (!partner) return;
    let correctCount = 0;
    for (const q of partner.challengeQuestions) {
      const ans = quizAnswers[q.id];
      if (q.type === 'single') {
        if (ans === q.answer) correctCount += 1;
      } else if (q.type === 'multi') {
        const res = gradeMultiChoice(Array.isArray(ans) ? ans : [], q.answer, 6);
        if (res.status === 'correct') correctCount += 1;
      } else {
        if (normalizeFillAnswer(String(ans || '')) === normalizeFillAnswer(q.answer)) {
          correctCount += 1;
        }
      }
    }
    setQuizSubmitted(true);
    onRecordPkQuiz(correctCount, partner.challengeQuestions.length);
    setFeedback(`15 题搭子错题互测完成！你答对 ${correctCount} / ${partner.challengeQuestions.length} 题！`);
  };

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">双人共享（iPad ↔ 安卓平板互通 PK）</h1>
          <p className="page-desc">
            同平板一键切双档案，跨设备用微信复制粘贴 <code>SHUMAI-PK:...</code> 口令 1 秒同步进度对比与 15 道错题互测！
          </p>
        </div>
      </header>

      {feedback && <div className="toast-inline">{feedback}</div>}
      {errorMsg && <div className="toast-inline toast-error">{errorMsg}</div>}

      {/* SAME-TABLET DUAL PROFILE SWITCHER */}
      <div className="card-surface dual-profile-bar">
        <div className="profile-switcher-left">
          <Users size={18} />
          <div>
            <div className="section-h3" style={{ margin: 0 }}>同平板双人档案切换</div>
            <div className="muted-xs">两份学习进度、错题本与考卷完全隔离，随时一键切换</div>
          </div>
        </div>
        <div className="segmented-inline">
          <button
            type="button"
            className={`seg-btn ${activeProfile === 'primary' ? 'active' : ''}`}
            onClick={() => onSwitchProfile('primary')}
          >
            <UserCheck size={14} /> {profiles.primary.nickname}
          </button>
          <button
            type="button"
            className={`seg-btn ${activeProfile === 'partnerLocal' ? 'active' : ''}`}
            onClick={() => onSwitchProfile('partnerLocal')}
          >
            <UserCheck size={14} /> {profiles.partnerLocal.nickname}
          </button>
        </div>
        <label className="nickname-inline">
          <span className="muted-xs">当前昵称：</span>
          <input
            type="text"
            className="text-input compact-input"
            value={me.nickname}
            onChange={(e) => onUpdateNickname(e.target.value)}
            maxLength={18}
          />
        </label>
      </div>

      {/* CROSS-DEVICE WECHAT PK CODE EXCHANGE */}
      <div className="analytics-two-col">
        <div className="card-surface">
          <h2 className="section-h2">
            <ClipboardCopy size={16} /> 发出我的进度与 15 题挑战
          </h2>
          <p className="muted-xs" style={{ marginBottom: 8 }}>
            免传文件！点「一键复制口令」发到微信，搭子在 iPad 或安卓平板上粘贴即可 1 秒同步：
          </p>
          <textarea
            className="text-input code-textarea"
            readOnly
            rows={3}
            value={myPkCode}
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="action-row-wrap">
            <button type="button" className="btn-primary" onClick={handleCopyCode}>
              <ClipboardCopy size={15} /> 一键复制微信 PK 口令
            </button>
            <button type="button" className="btn-outline" onClick={handleSharePkJson}>
              <Share2 size={15} /> Web Share 分享文件
            </button>
          </div>
        </div>

        <div className="card-surface">
          <h2 className="section-h2">
            <ClipboardPaste size={16} /> 接收搭子的 PK 口令 / 文件
          </h2>
          <p className="muted-xs" style={{ marginBottom: 8 }}>
            把搭子微信发来的 <code>SHUMAI-PK:...</code> 粘贴进来，或导入搭子分享的 JSON 文件：
          </p>
          <textarea
            className="text-input code-textarea"
            rows={3}
            placeholder="在此粘贴 SHUMAI-PK:... 口令"
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
          />
          <div className="action-row-wrap">
            <button type="button" className="btn-primary" onClick={() => handleParseCode()}>
              解析并同步对比
            </button>
            <button type="button" className="btn-outline" onClick={handleClipboardPaste}>
              <ClipboardPaste size={15} /> 读剪贴板一键同步
            </button>
            {/* Relaxed accept prevents Huawei/Xiaomi/OPPO Android file picker from graying out .json! */}
            <label className="btn-outline file-label-btn">
              <FileUp size={15} />
              <span>导入 PK 文件</span>
              <input
                type="file"
                accept="*/*,.json,application/json,text/plain"
                hidden
                onChange={(e) => {
                  const picked = Array.from(e.target.files || []);
                  e.target.value = '';
                  void handleImportPkFile(picked);
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* PK COMPARISON BOARD */}
      {partner ? (
        <div className="card-surface pk-board">
          <div className="pk-board-head">
            <div>
              <h2 className="section-h2">
                <Trophy size={17} /> {me.nickname} VS {partner.nickname} · 冲 211 实时进度榜
              </h2>
              <div className="muted-xs">搭子同步时间：{partner.updatedAt}</div>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setQuizActive((v) => !v);
                setQuizSubmitted(false);
              }}
            >
              <Swords size={15} />
              <span>{quizActive ? '收起错题互测' : `挑战搭子的 ${partner.challengeQuestions.length} 道错题`}</span>
            </button>
          </div>

          <div className="pk-summary-grid">
            <div className="pk-metric-box">
              <span className="muted-xs">已学微单元总数</span>
              <div className="pk-vs-num">
                <strong>{myStats.totalCompleted}</strong>
                <span>vs</span>
                <strong>{partner.totalCompletedUnits}</strong>
              </div>
            </div>
            <div className="pk-metric-box">
              <span className="muted-xs">长效已掌握</span>
              <div className="pk-vs-num">
                <strong>{myStats.totalMastered}</strong>
                <span>vs</span>
                <strong>{partner.totalMasteredUnits}</strong>
              </div>
            </div>
            <div className="pk-metric-box">
              <span className="muted-xs">连续打卡天数</span>
              <div className="pk-vs-num">
                <strong>{me.streakDays}天</strong>
                <span>vs</span>
                <strong>{partner.streakDays}天</strong>
              </div>
            </div>
            <div className="pk-metric-box">
              <span className="muted-xs">今日已投入分钟</span>
              <div className="pk-vs-num">
                <strong>{me.todayMinutesDone}m</strong>
                <span>vs</span>
                <strong>{partner.todayMinutes}m</strong>
              </div>
            </div>
          </div>

          <div className="pk-subject-bars">
            {SUBJECT_LIST.map((sid) => {
              const s = SUBJECT_META[sid];
              const maxInSubj = ALL_UNITS.filter((u) => u.subject === sid).length;
              const mine = myStats.subjectCompleted[sid];
              const theirs = partner.subjectCompleted[sid] || 0;
              return (
                <div key={sid} className="pk-subj-row">
                  <div className="pk-subj-label">
                    <span style={{ color: s.accentColor, fontWeight: 700 }}>{s.name}</span>
                    <span className="muted-xs">
                      我 {mine}/{maxInSubj} · 搭子 {theirs}/{maxInSubj}
                    </span>
                  </div>
                  <div className="dual-bars">
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${Math.round((mine / maxInSubj) * 100)}%` }}
                      />
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill warm"
                        style={{ width: `${Math.round((theirs / maxInSubj) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 15-QUESTION MISTAKE PK CHALLENGE */}
          {quizActive && (
            <div className="pk-quiz-arena">
              <h3 className="section-h3">
                <Swords size={16} /> 搭子精选 {partner.challengeQuestions.length} 题互测挑战
                {me.lastPkQuizScore && (
                  <span className="muted-xs" style={{ marginLeft: 10 }}>
                    上次战绩：{me.lastPkQuizScore.score}/{me.lastPkQuizScore.total}
                  </span>
                )}
              </h3>
              {partner.challengeQuestions.map((q, idx) => (
                <div key={q.id} className="pk-q-item">
                  <div className="badge-row">
                    <span className="q-index">PK 第 {idx + 1} 题</span>
                    <span className="tag-subtle">{SUBJECT_META[q.subject].name}</span>
                  </div>
                  <div className="question-prompt">
                    <MathText text={q.prompt} />
                  </div>
                  {q.options && q.options.length > 0 ? (
                    <div className="options-grid">
                      {q.options.map((opt) => {
                        const cur = quizAnswers[q.id];
                        const selected =
                          q.type === 'multi'
                            ? Array.isArray(cur) && cur.includes(opt.key)
                            : cur === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            className={`option-btn ${selected ? 'selected' : ''}`}
                            onClick={() => {
                              if (q.type === 'multi') {
                                const prev = Array.isArray(cur) ? cur : [];
                                const next = prev.includes(opt.key)
                                  ? prev.filter((k) => k !== opt.key)
                                  : [...prev, opt.key].sort();
                                setQuizAnswers((a) => ({ ...a, [q.id]: next }));
                              } else {
                                setQuizAnswers((a) => ({ ...a, [q.id]: opt.key }));
                              }
                            }}
                          >
                            <span className="opt-key">{opt.key}</span>
                            <MathText text={opt.text} inline />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <input
                      type="text"
                      className="text-input"
                      placeholder="输入你的作答"
                      value={typeof quizAnswers[q.id] === 'string' ? (quizAnswers[q.id] as string) : ''}
                      onChange={(e) => setQuizAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    />
                  )}
                  {quizSubmitted && (
                    <div className="question-explanation">
                      <strong>答案：</strong> <MathText text={q.answer} inline /> ·{' '}
                      <MathText text={q.analysis} inline />
                    </div>
                  )}
                </div>
              ))}
              <button type="button" className="btn-primary" onClick={handleSubmitPkQuiz}>
                <CheckCircle2 size={16} /> 交卷计算互测得分
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="card-surface empty-state">
          还没有同步搭子的进度。复制上方口令微信发给搭子，再把搭子的 <code>SHUMAI-PK:...</code> 粘贴进来，即可开启双人五科对比与 15 题错题互测！
        </div>
      )}

      <DesktopInstallerCard
        canInstallPwa={canInstallPwa}
        isStandalone={isStandalone}
        onPromptInstall={onPromptInstall}
        compact
      />
    </section>
  );
};
