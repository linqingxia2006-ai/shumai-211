import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Camera,
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  PenTool,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  EBBINGHAUS_INTERVALS,
  ERROR_REASONS,
  type ErrorReason,
  type MistakeItem,
  type SubjectId,
} from '../types';
import { ALL_UNITS, SUBJECT_LIST, SUBJECT_META, UNITS_BY_ID } from '../data/curriculum';
import { isMistakeDue, recommendUnitsForDescription } from '../utils/schedule';
import { compressImageFile, deleteImageFromDb, getManyImagesFromDb, saveImageToDb } from '../utils/mediaDb';
import { MathText } from './MathText';

interface MistakesViewProps {
  mistakes: MistakeItem[];
  todayStr: string;
  onReviewMistake: (id: string, mastered: boolean) => void;
  onAddMistake: (
    item: Omit<MistakeItem, 'id' | 'stage' | 'createdAt' | 'lastReviewedDate' | 'nextReviewDate'>,
  ) => void;
  onDeleteMistake: (id: string) => void;
  onJumpToUnit: (unitId: string) => void;
  onToggleScratchpad: (contextTitle?: string) => void;
  scratchpadOpen: boolean;
}

export const MistakesView: React.FC<MistakesViewProps> = ({
  mistakes,
  todayStr,
  onReviewMistake,
  onAddMistake,
  onDeleteMistake,
  onJumpToUnit,
  onToggleScratchpad,
  scratchpadOpen,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [modeFilter, setModeFilter] = useState<'due' | 'all' | 'mastered'>('due');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  // Manual entry state
  const [newSubj, setNewSubj] = useState<SubjectId>('math');
  const [newPrompt, setNewPrompt] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newAnalysis, setNewAnalysis] = useState('');
  const [newReason, setNewReason] = useState<ErrorReason>('思路卡壳');
  const [newUnitId, setNewUnitId] = useState('');
  const [newPhotoId, setNewPhotoId] = useState<string | undefined>(undefined);
  const [newPhotoPreview, setNewPhotoPreview] = useState<string | null>(null);
  const [photoMap, setPhotoMap] = useState<Record<string, string>>({});
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const photoIdsKey = useMemo(
    () => mistakes.map((m) => m.photoId).filter(Boolean).join(','),
    [mistakes],
  );

  useEffect(() => {
    const ids = mistakes.map((m) => m.photoId).filter((x): x is string => Boolean(x));
    if (ids.length === 0) return;
    let alive = true;
    getManyImagesFromDb(ids).then((loaded) => {
      if (alive) setPhotoMap((prev) => ({ ...prev, ...loaded }));
    });
    return () => {
      alive = false;
    };
  }, [photoIdsKey, mistakes]);

  const suggestions = useMemo(
    () => recommendUnitsForDescription(newPrompt, ALL_UNITS, newSubj, 3),
    [newPrompt, newSubj],
  );

  const dueCount = useMemo(
    () => mistakes.filter((m) => isMistakeDue(m, todayStr)).length,
    [mistakes, todayStr],
  );

  const masteredCount = useMemo(
    () => mistakes.filter((m) => m.stage >= EBBINGHAUS_INTERVALS.length).length,
    [mistakes],
  );

  const visibleMistakes = useMemo(() => {
    return mistakes.filter((m) => {
      if (subjectFilter !== 'all' && m.subject !== subjectFilter) return false;
      if (modeFilter === 'due') return isMistakeDue(m, todayStr);
      if (modeFilter === 'mastered') return m.stage >= EBBINGHAUS_INTERVALS.length;
      return true;
    });
  }, [mistakes, subjectFilter, modeFilter, todayStr]);

  const handlePhotoUpload = async (fileList: File[]) => {
    const file = fileList[0];
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFile(file);
      const pid = `mistake_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await saveImageToDb(pid, dataUrl);
      if (newPhotoId) {
        void deleteImageFromDb(newPhotoId);
      }
      setNewPhotoId(pid);
      setNewPhotoPreview(dataUrl);
      setPhotoMap((prev) => ({ ...prev, [pid]: dataUrl }));
    } catch {
      // ignore invalid image
    }
  };

  const handleCancelForm = () => {
    if (newPhotoId) {
      void deleteImageFromDb(newPhotoId);
      setNewPhotoId(undefined);
      setNewPhotoPreview(null);
    }
    setShowAddForm(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim()) return;
    const chosenUnitId = newUnitId || suggestions[0]?.unit.id;
    onAddMistake({
      subject: newSubj,
      unitId: chosenUnitId,
      prompt: newPrompt.trim(),
      answer: newAnswer.trim() || '见解析/附图',
      analysis: newAnalysis.trim() || '结合对应微单元考点复盘',
      errorReason: newReason,
      photoId: newPhotoId,
    });
    setNewPrompt('');
    setNewAnswer('');
    setNewAnalysis('');
    setNewUnitId('');
    setNewPhotoId(undefined);
    setNewPhotoPreview(null);
    setShowAddForm(false);
    setModeFilter('all');
  };

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">五科统一艾宾浩斯智能错题本</h1>
          <p className="page-desc">
            严格按 <strong>1 / 2 / 4 / 7 / 15 天</strong> 遗忘曲线排程复盘。答对推进下一轮，卡壳自动重置回第 1 天。
          </p>
        </div>
        <div className="header-actions-inline">
          <button
            type="button"
            className={`btn-outline ${scratchpadOpen ? 'active' : ''}`}
            onClick={() => onToggleScratchpad('错题重做演算草稿')}
          >
            <PenTool size={15} />
            <span>{scratchpadOpen ? '收起草稿板' : '分屏草稿板'}</span>
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowAddForm((v) => !v)}
          >
            <Plus size={15} />
            <span>手动录错题</span>
          </button>
        </div>
      </header>

      {/* EBBINGHAUS OVERVIEW */}
      <div className="mistake-kpi-row">
        <button
          type="button"
          className={`kpi-chip-card ${modeFilter === 'due' ? 'active' : ''}`}
          onClick={() => setModeFilter('due')}
        >
          <span className="muted-xs">今日到期复盘</span>
          <strong>{dueCount} 题</strong>
        </button>
        <button
          type="button"
          className={`kpi-chip-card ${modeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setModeFilter('all')}
        >
          <span className="muted-xs">五科累计错题</span>
          <strong>{mistakes.length} 题</strong>
        </button>
        <button
          type="button"
          className={`kpi-chip-card ${modeFilter === 'mastered' ? 'active' : ''}`}
          onClick={() => setModeFilter('mastered')}
        >
          <span className="muted-xs">已过 15 天彻底攻克</span>
          <strong>{masteredCount} 题</strong>
        </button>
      </div>

      {/* MANUAL ADD MISTAKE FORM */}
      {showAddForm && (
        <form className="card-surface form-card" onSubmit={handleCreate}>
          <h2 className="section-h2">录入五科新错题（支持 $KaTeX$ 公式与拍照附图）</h2>
          <div className="form-row-2">
            <label className="form-field">
              <span>学科</span>
              <select
                className="text-input"
                value={newSubj}
                onChange={(e) => setNewSubj(e.target.value as SubjectId)}
              >
                {SUBJECT_LIST.map((s) => (
                  <option key={s} value={s}>
                    {SUBJECT_META[s].name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>错因归类</span>
              <select
                className="text-input"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value as ErrorReason)}
              >
                {ERROR_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="form-field">
            <span>题目简述 / 易错点（支持行内 $公式$）</span>
            <textarea
              className="text-input"
              rows={2}
              placeholder="例如：含参二次不等式 $ax^2-2ax+3>0$ 恒成立漏讨论 $a=0$"
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              required
            />
          </label>

          {suggestions.length > 0 && (
            <div className="recommend-strip">
              <span className="muted-xs">自动推荐关联微单元：</span>
              {suggestions.map(({ unit }) => (
                <button
                  key={unit.id}
                  type="button"
                  className={`rec-chip ${(newUnitId || suggestions[0]?.unit.id) === unit.id ? 'active' : ''}`}
                  onClick={() => setNewUnitId(unit.id)}
                >
                  <MathText text={unit.title} inline />
                </button>
              ))}
            </div>
          )}

          <div className="form-row-2">
            <label className="form-field">
              <span>正确答案</span>
              <input
                type="text"
                className="text-input"
                placeholder="例如：$a \\in [0, 3)$"
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
              />
            </label>
            <label className="form-field">
              <span>解析 / 避坑一句总结</span>
              <input
                type="text"
                className="text-input"
                placeholder="例如：二次项含参必先试 $a=0$！"
                value={newAnalysis}
                onChange={(e) => setNewAnalysis(e.target.value)}
              />
            </label>
          </div>

          <div className="dual-photo-buttons">
            <label className="btn-outline file-label-btn">
              <Camera size={15} />
              <span>直接拍照附图</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={(e) => {
                  const picked = Array.from(e.target.files || []);
                  e.target.value = '';
                  void handlePhotoUpload(picked);
                }}
              />
            </label>
            <label className="btn-outline file-label-btn">
              <ImageIcon size={15} />
              <span>从平板相册选图</span>
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const picked = Array.from(e.target.files || []);
                  e.target.value = '';
                  void handlePhotoUpload(picked);
                }}
              />
            </label>
            {newPhotoPreview && (
              <img src={newPhotoPreview} alt="错题预览" className="mini-thumb" />
            )}
          </div>

          <div className="form-footer">
            <button type="button" className="btn-ghost" onClick={handleCancelForm}>
              取消
            </button>
            <button type="submit" className="btn-primary">
              保存并排入第 1 天复盘
            </button>
          </div>
        </form>
      )}

      {/* SUBJECT FILTER */}
      <div className="pill-row">
        <button
          type="button"
          className={`pill-tab ${subjectFilter === 'all' ? 'active' : ''}`}
          onClick={() => setSubjectFilter('all')}
        >
          全五科
        </button>
        {SUBJECT_LIST.map((sid) => {
          const cnt = mistakes.filter((m) => m.subject === sid).length;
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

      {/* MISTAKE CARDS */}
      <div className="mistakes-list">
        {visibleMistakes.map((m) => {
          const subj = SUBJECT_META[m.subject];
          const due = isMistakeDue(m, todayStr);
          const revealed = !!revealedIds[m.id];
          const unit = m.unitId ? UNITS_BY_ID[m.unitId] : undefined;
          const imgSrc = m.photoId ? photoMap[m.photoId] : undefined;

          return (
            <article key={m.id} className={`card-surface mistake-card ${due ? 'is-due' : ''}`}>
              <div className="mistake-head">
                <div className="badge-row">
                  <span className="subject-badge" style={{ backgroundColor: subj.softBg, color: subj.accentColor }}>
                    {subj.name}
                  </span>
                  <span className="tag-subtle">{m.errorReason}</span>
                  {due && <span className="due-badge">今日到期</span>}
                  {m.stage >= EBBINGHAUS_INTERVALS.length && (
                    <span className="status-pill status-mastered">已彻底攻克</span>
                  )}
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  title="删除该错题"
                  onClick={() => onDeleteMistake(m.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {/* Ebbinghaus 1/2/4/7/15 progress dots */}
              <div className="ebbinghaus-bar">
                <Brain size={14} />
                <span className="muted-xs">艾宾浩斯周期：</span>
                {EBBINGHAUS_INTERVALS.map((day, idx) => (
                  <span
                    key={day}
                    className={`eb-step ${m.stage > idx ? 'done' : m.stage === idx ? 'current' : ''}`}
                  >
                    第{day}天
                  </span>
                ))}
                <span className="muted-xs" style={{ marginLeft: 'auto' }}>
                  下次复盘：{m.stage >= EBBINGHAUS_INTERVALS.length ? '已完结' : m.nextReviewDate}
                </span>
              </div>

              <div className="mistake-prompt">
                <MathText text={m.prompt} />
              </div>

              {imgSrc && (
                <button
                  type="button"
                  className="photo-preview-btn"
                  onClick={() => setLightboxSrc(imgSrc)}
                >
                  <img src={imgSrc} alt="错题照片" className="mistake-photo" />
                </button>
              )}

              {!revealed ? (
                <div className="mistake-actions">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setRevealedIds((prev) => ({ ...prev, [m.id]: true }))}
                  >
                    <Eye size={14} />
                    <span>独立重做完，翻开答案解析</span>
                  </button>
                  {unit && (
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => onJumpToUnit(unit.id)}
                    >
                      去微单元：<MathText text={unit.title} inline /> <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="mistake-revealed">
                  <div className="question-explanation">
                    <div>
                      <strong>参考答案：</strong>
                      <MathText text={m.answer} inline />
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <strong>解析避坑：</strong>
                      <MathText text={m.analysis} inline />
                    </div>
                  </div>
                  <div className="mistake-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => {
                        onReviewMistake(m.id, true);
                        setRevealedIds((prev) => ({ ...prev, [m.id]: false }));
                      }}
                    >
                      <CheckCircle2 size={15} />
                      <span>顺畅拿下 → 推进下一记忆周期</span>
                    </button>
                    <button
                      type="button"
                      className="btn-danger-outline"
                      onClick={() => {
                        onReviewMistake(m.id, false);
                        setRevealedIds((prev) => ({ ...prev, [m.id]: false }));
                      }}
                    >
                      <RotateCcw size={15} />
                      <span>还是卡壳 → 重置回第 1 天</span>
                    </button>
                    {unit && (
                      <button
                        type="button"
                        className="text-link-btn"
                        onClick={() => onJumpToUnit(unit.id)}
                      >
                        去微单元补课 <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {visibleMistakes.length === 0 && (
          <div className="card-surface empty-state">
            {modeFilter === 'due'
              ? '今天没有到期未复盘的错题！去「微单元精学室」刷题，错题会自动加入艾宾浩斯计划。'
              : '暂无错题记录。点击右上角「手动录错题」或在微单元刷题页点击「收入错题本」。'}
          </div>
        )}
      </div>

      {lightboxSrc && (
        <div className="lightbox-overlay" onClick={() => setLightboxSrc(null)}>
          <img src={lightboxSrc} alt="大图预览" className="lightbox-img" />
        </div>
      )}
    </section>
  );
};
