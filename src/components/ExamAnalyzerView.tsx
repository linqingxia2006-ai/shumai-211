import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Camera,
  FilePlus2,
  Image as ImageIcon,
  PlusCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ERROR_REASONS,
  TIER_META,
  type DifficultyTier,
  type ErrorReason,
  type ExamMistakeEntry,
  type ExamRecord,
  type MistakeItem,
  type SubjectId,
} from '../types';
import { ALL_UNITS, SUBJECT_LIST, SUBJECT_META, UNITS_BY_ID } from '../data/curriculum';
import { computeExamGapLeaderboard, recommendUnitsForDescription } from '../utils/schedule';
import { compressImageFile, deleteImageFromDb, getManyImagesFromDb, saveImageToDb } from '../utils/mediaDb';
import { getTodayStr } from '../utils/date';
import { MathText } from './MathText';

interface ExamAnalyzerViewProps {
  exams: ExamRecord[];
  onSaveExam: (exam: ExamRecord) => void;
  onDeleteExam: (examId: string) => void;
  onJumpToUnit: (unitId: string) => void;
  onAddMistake: (
    item: Omit<MistakeItem, 'id' | 'stage' | 'createdAt' | 'lastReviewedDate' | 'nextReviewDate'>,
  ) => void;
}

export const ExamAnalyzerView: React.FC<ExamAnalyzerViewProps> = ({
  exams,
  onSaveExam,
  onDeleteExam,
  onJumpToUnit,
  onAddMistake,
}) => {
  const [selectedExamId, setSelectedExamId] = useState<string | null>(exams[0]?.id || null);
  const [creating, setCreating] = useState(exams.length === 0);

  // New exam form
  const [subject, setSubject] = useState<SubjectId>('math');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayStr());
  const [totalScore, setTotalScore] = useState(150);
  const [obtainedScore, setObtainedScore] = useState(92);
  const [targetScore, setTargetScore] = useState(118);

  // Add mistake to selected exam
  const [qNo, setQNo] = useState('');
  const [desc, setDesc] = useState('');
  const [lostScore, setLostScore] = useState(5);
  const [tier, setTier] = useState<DifficultyTier>('mid');
  const [reason, setReason] = useState<ErrorReason>('思路卡壳');
  const [pickedUnitId, setPickedUnitId] = useState('');

  // Images cache from IndexedDB
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const selectedExam = exams.find((e) => e.id === selectedExamId) || exams[0] || null;

  const allExamPhotoIds = useMemo(
    () => exams.flatMap((e) => e.photoIds),
    [exams],
  );

  useEffect(() => {
    if (allExamPhotoIds.length === 0) return;
    let alive = true;
    getManyImagesFromDb(allExamPhotoIds).then((map) => {
      if (alive) setPhotoUrls((prev) => ({ ...prev, ...map }));
    });
    return () => {
      alive = false;
    };
  }, [allExamPhotoIds]);

  const gapReport = useMemo(
    () => computeExamGapLeaderboard(exams, UNITS_BY_ID),
    [exams],
  );

  const recommendedUnits = useMemo(
    () =>
      recommendUnitsForDescription(desc, ALL_UNITS, selectedExam?.subject || subject, 4),
    [desc, selectedExam?.subject, subject],
  );

  const handleSubjectPreset = (s: SubjectId) => {
    setSubject(s);
    const full = s === 'math' || s === 'english' ? 150 : 100;
    setTotalScore(full);
    setObtainedScore(full === 150 ? 92 : 62);
    setTargetScore(full === 150 ? 118 : 82);
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    const safeTotal = Number.isFinite(totalScore) ? Math.max(10, totalScore) : 100;
    const safeObtained = Number.isFinite(obtainedScore)
      ? Math.min(safeTotal, Math.max(0, obtainedScore))
      : 0;
    const safeTarget = Number.isFinite(targetScore)
      ? Math.min(safeTotal, Math.max(0, targetScore))
      : safeTotal;
    const newExam: ExamRecord = {
      id: `exam_${Date.now()}`,
      subject,
      title: title.trim() || `${SUBJECT_META[subject].name}月考/联考卷 (${date})`,
      date,
      totalScore: safeTotal,
      obtainedScore: safeObtained,
      targetScore: safeTarget,
      photoIds: [],
      mistakes: [],
    };
    onSaveExam(newExam);
    setSelectedExamId(newExam.id);
    setTitle('');
    setCreating(false);
    setStatusMsg('考卷已建档！现在可拍照上传卷面并登记错题，系统将自动计算拉分项优先级。');
  };

  const handleUploadExamPhotos = async (fileList: File[]) => {
    if (fileList.length === 0 || !selectedExam) return;
    setUploading(true);
    try {
      const newIds: string[] = [];
      const newUrlMap: Record<string, string> = {};
      for (const file of fileList) {
        const { dataUrl } = await compressImageFile(file, 1500, 0.78);
        const id = `examimg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        await saveImageToDb(id, dataUrl);
        newIds.push(id);
        newUrlMap[id] = dataUrl;
      }
      setPhotoUrls((prev) => ({ ...prev, ...newUrlMap }));
      onSaveExam({
        ...selectedExam,
        photoIds: [...selectedExam.photoIds, ...newIds],
      });
      setStatusMsg(`成功压缩并保存 ${newIds.length} 张考卷图片到离线 IndexedDB！`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : '图片处理失败');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveExamPhoto = async (photoId: string) => {
    if (!selectedExam) return;
    await deleteImageFromDb(photoId);
    onSaveExam({
      ...selectedExam,
      photoIds: selectedExam.photoIds.filter((id) => id !== photoId),
    });
  };

  const handleAddExamMistake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExam || !desc.trim()) return;
    const matchedUnitId = pickedUnitId || recommendedUnits[0]?.unit.id;
    const safeLost = Number.isFinite(lostScore)
      ? Math.min(selectedExam.totalScore, Math.max(0.5, lostScore))
      : 1;
    const entry: ExamMistakeEntry = {
      id: `em_${Date.now()}`,
      questionNo: qNo.trim() || `第${selectedExam.mistakes.length + 1}错题`,
      description: desc.trim(),
      lostScore: safeLost,
      tier,
      errorReason: reason,
      unitId: matchedUnitId,
    };
    onSaveExam({
      ...selectedExam,
      mistakes: [entry, ...selectedExam.mistakes],
    });
    setQNo('');
    setDesc('');
    setPickedUnitId('');
    setStatusMsg('错题已记入拉分项榜单！');
  };

  const handleRemoveExamMistake = (entryId: string) => {
    if (!selectedExam) return;
    onSaveExam({
      ...selectedExam,
      mistakes: selectedExam.mistakes.filter((m) => m.id !== entryId),
    });
  };

  const maxReasonLost = Math.max(
    1,
    ...gapReport.reasonDistribution.map((r) => r.lostScore),
  );

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">考卷拍照上传与拉分项自动分析</h1>
          <p className="page-desc">
            五科月考/武汉六校/期中卷一键存档；按「<strong>失分 × 易提分系数</strong>」自动排榜，精准锁定冲 211 见效最快的补课微单元！
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setCreating((v) => !v)}
        >
          <FilePlus2 size={15} />
          <span>新建五科考卷</span>
        </button>
      </header>

      {statusMsg && <div className="toast-inline">{statusMsg}</div>}

      {/* CREATE NEW EXAM FORM */}
      {creating && (
        <form className="card-surface form-card" onSubmit={handleCreateExam}>
          <h2 className="section-h2">建立新考卷档案</h2>
          <div className="form-row-3">
            <label className="form-field">
              <span>学科</span>
              <select
                className="text-input"
                value={subject}
                onChange={(e) => handleSubjectPreset(e.target.value as SubjectId)}
              >
                {SUBJECT_LIST.map((s) => (
                  <option key={s} value={s}>
                    {SUBJECT_META[s].name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>考卷名称</span>
              <input
                type="text"
                className="text-input"
                placeholder="如：高一上第一次月考数学"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="form-field">
              <span>考试日期</span>
              <input
                type="date"
                className="text-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </div>
          <div className="form-row-3">
            <label className="form-field">
              <span>满分</span>
              <input
                type="number"
                className="text-input"
                value={totalScore}
                onChange={(e) => setTotalScore(+e.target.value)}
              />
            </label>
            <label className="form-field">
              <span>实得分数</span>
              <input
                type="number"
                className="text-input"
                value={obtainedScore}
                onChange={(e) => setObtainedScore(+e.target.value)}
              />
            </label>
            <label className="form-field">
              <span>211 阶段目标分</span>
              <input
                type="number"
                className="text-input"
                value={targetScore}
                onChange={(e) => setTargetScore(+e.target.value)}
              />
            </label>
          </div>
          <div className="form-footer">
            {exams.length > 0 && (
              <button type="button" className="btn-ghost" onClick={() => setCreating(false)}>
                取消
              </button>
            )}
            <button type="submit" className="btn-primary">
              创建考卷
            </button>
          </div>
        </form>
      )}

      {/* GAP PRIORITY LEADERBOARD + ERROR REASON BAR CHART */}
      {gapReport.leaderboard.length > 0 && (
        <div className="analytics-two-col">
          <div className="card-surface">
            <h2 className="section-h2">
              <Sparkles size={16} /> 拉分项优先级榜（失分 × 易提分系数）
            </h2>
            <p className="muted-xs" style={{ marginBottom: 10 }}>
              系数：基础送分 1.5× · 中档拉分 1.2× · 压轴拔高 0.6×（先抢回顶部送分与中档！）
            </p>
            <div className="leaderboard-list">
              {gapReport.leaderboard.slice(0, 6).map((item, idx) => {
                const s = SUBJECT_META[item.subject];
                return (
                  <div key={item.key} className="leader-row">
                    <span className={`rank-badge rank-${idx + 1}`}>{idx + 1}</span>
                    <div className="leader-main">
                      <div className="leader-title">
                        <span className="subject-badge" style={{ backgroundColor: s.softBg, color: s.accentColor }}>
                          {s.shortName}
                        </span>
                        <MathText text={item.unitTitle} inline />
                      </div>
                      <div className="muted-xs">
                        累计失分 {item.totalLostScore} 分 · 提分潜力值{' '}
                        <strong>{item.priorityScore}</strong> · 主因：{item.topReason}
                      </div>
                    </div>
                    {item.unitId && (
                      <button
                        type="button"
                        className="btn-outline compact-btn"
                        onClick={() => onJumpToUnit(item.unitId!)}
                      >
                        去补课 <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card-surface">
            <h2 className="section-h2">
              <BarChart3 size={16} /> 错因失分分布图（共统计 {gapReport.totalLost} 分失分）
            </h2>
            <div className="reason-chart">
              {gapReport.reasonDistribution.map((r) => {
                const pct = Math.round((r.lostScore / maxReasonLost) * 100);
                return (
                  <div key={r.reason} className="reason-bar-row">
                    <div className="reason-bar-head">
                      <span>{r.reason}</span>
                      <span>
                        <strong>{r.lostScore} 分</strong> ({r.count} 题)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill warm" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* EXAM SELECTOR & DETAIL */}
      {exams.length > 0 && selectedExam && (
        <div className="exam-workspace">
          <div className="pill-row">
            {exams.map((ex) => {
              const s = SUBJECT_META[ex.subject];
              return (
                <button
                  key={ex.id}
                  type="button"
                  className={`pill-tab ${selectedExam.id === ex.id ? 'active' : ''}`}
                  onClick={() => setSelectedExamId(ex.id)}
                >
                  [{s.shortName}] {ex.title} ({ex.obtainedScore}/{ex.totalScore})
                </button>
              );
            })}
          </div>

          <div className="card-surface exam-detail-card">
            <div className="exam-detail-head">
              <div>
                <div className="badge-row">
                  <span
                    className="subject-badge"
                    style={{
                      backgroundColor: SUBJECT_META[selectedExam.subject].softBg,
                      color: SUBJECT_META[selectedExam.subject].accentColor,
                    }}
                  >
                    {SUBJECT_META[selectedExam.subject].name}
                  </span>
                  <span className="muted-xs">{selectedExam.date}</span>
                </div>
                <h2 className="unit-title" style={{ marginTop: 6 }}>
                  {selectedExam.title}
                </h2>
                <div className="muted-xs">
                  实得 <strong>{selectedExam.obtainedScore}</strong> / {selectedExam.totalScore} 分 · 目标{' '}
                  <strong>{selectedExam.targetScore}</strong> 分（还差{' '}
                  {Math.max(0, selectedExam.targetScore - selectedExam.obtainedScore)} 分达标）
                </div>
              </div>
              <button
                type="button"
                className="btn-danger-outline compact-btn"
                onClick={() => {
                  onDeleteExam(selectedExam.id);
                  setSelectedExamId(null);
                }}
              >
                <Trash2 size={14} /> 删除考卷
              </button>
            </div>

            {/* DUAL PHOTO BUTTONS (NO CAPTURE LOCK ON ANDROID GALLERY!) */}
            <div className="exam-photo-section">
              <div className="dual-photo-buttons">
                <label className="btn-primary file-label-btn">
                  <Camera size={15} />
                  <span>{uploading ? '压缩保存中…' : '直接拍照上传卷面'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    hidden
                    onChange={(e) => {
                      const picked = Array.from(e.target.files || []);
                      e.target.value = '';
                      void handleUploadExamPhotos(picked);
                    }}
                  />
                </label>

                <label className="btn-outline file-label-btn">
                  <ImageIcon size={15} />
                  <span>从平板相册选图（支持多选）</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      const picked = Array.from(e.target.files || []);
                      e.target.value = '';
                      void handleUploadExamPhotos(picked);
                    }}
                  />
                </label>
              </div>

              {selectedExam.photoIds.length > 0 && (
                <div className="exam-photo-grid">
                  {selectedExam.photoIds.map((pid, idx) => (
                    <div key={pid} className="exam-photo-tile">
                      {photoUrls[pid] ? (
                        <img
                          src={photoUrls[pid]}
                          alt={`卷面第${idx + 1}页`}
                          onClick={() => setLightboxSrc(photoUrls[pid])}
                        />
                      ) : (
                        <div className="photo-loading">加载图片中…</div>
                      )}
                      <button
                        type="button"
                        className="photo-del-chip"
                        onClick={() => handleRemoveExamPhoto(pid)}
                        title="移除此页图片"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ADD MISTAKE ENTRY WITH AUTO UNIT RECOMMENDATION */}
            <form className="exam-mistake-form" onSubmit={handleAddExamMistake}>
              <h3 className="section-h3">登记本卷失分错题（自动匹配五科对应微单元）</h3>
              <div className="form-row-3">
                <label className="form-field">
                  <span>题号</span>
                  <input
                    type="text"
                    className="text-input"
                    placeholder="如：第8题 / 第17题(2)"
                    value={qNo}
                    onChange={(e) => setQNo(e.target.value)}
                  />
                </label>
                <label className="form-field">
                  <span>失分</span>
                  <input
                    type="number"
                    step={0.5}
                    min={0.5}
                    className="text-input"
                    value={lostScore}
                    onChange={(e) => setLostScore(+e.target.value)}
                  />
                </label>
                <label className="form-field">
                  <span>难度档位（易提分系数）</span>
                  <select
                    className="text-input"
                    value={tier}
                    onChange={(e) => setTier(e.target.value as DifficultyTier)}
                  >
                    <option value="basic">基础送分（1.5× 必抢）</option>
                    <option value="mid">中档拉分（1.2× 核心）</option>
                    <option value="hard">压轴拔高（0.6× 选攻）</option>
                  </select>
                </label>
              </div>

              <div className="form-row-2">
                <label className="form-field">
                  <span>错题简述（输入关键词即刻自动推荐微单元）</span>
                  <input
                    type="text"
                    className="text-input"
                    placeholder="如：基本不等式1的代换取不到等号 / 斜面静摩擦力方向判断错"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    required
                  />
                </label>
                <label className="form-field">
                  <span>错因标签</span>
                  <select
                    className="text-input"
                    value={reason}
                    onChange={(e) => setReason(e.target.value as ErrorReason)}
                  >
                    {ERROR_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="recommend-strip">
                <span className="muted-xs">智能推荐对应微单元：</span>
                {recommendedUnits.map(({ unit, matchedTerms }) => {
                  const chosen = (pickedUnitId || recommendedUnits[0]?.unit.id) === unit.id;
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      className={`rec-chip ${chosen ? 'active' : ''}`}
                      onClick={() => setPickedUnitId(unit.id)}
                    >
                      <span>
                        [{SUBJECT_META[unit.subject].shortName}]{' '}
                        <MathText text={unit.title} inline />
                      </span>
                      {matchedTerms.length > 0 && (
                        <small className="muted-xs">({matchedTerms[0]})</small>
                      )}
                    </button>
                  );
                })}
              </div>

              <button type="submit" className="btn-primary">
                <PlusCircle size={15} /> 加入拉分项统计
              </button>
            </form>

            {/* RECORDED MISTAKES ON THIS EXAM */}
            {selectedExam.mistakes.length > 0 && (
              <div className="exam-mistakes-list">
                {selectedExam.mistakes.map((m) => {
                  const u = m.unitId ? UNITS_BY_ID[m.unitId] : undefined;
                  const boost = (m.lostScore * TIER_META[m.tier].boostFactor).toFixed(1);
                  return (
                    <div key={m.id} className="exam-mistake-row">
                      <div className="exam-mistake-info">
                        <div className="badge-row">
                          <strong>{m.questionNo}</strong>
                          <span className="due-badge">-{m.lostScore}分</span>
                          <span className="tag-accent">
                            {TIER_META[m.tier].label} · 提分权 {boost}
                          </span>
                          <span className="tag-subtle">{m.errorReason}</span>
                        </div>
                        <div style={{ marginTop: 4 }}>{m.description}</div>
                        {u && (
                          <div className="muted-xs" style={{ marginTop: 2 }}>
                            关联微单元：<MathText text={u.title} inline />
                          </div>
                        )}
                      </div>
                      <div className="exam-mistake-btns">
                        {u && (
                          <button
                            type="button"
                            className="btn-outline compact-btn"
                            onClick={() => onJumpToUnit(u.id)}
                          >
                            去补课 <ArrowRight size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-ghost compact-btn"
                          onClick={() => {
                            onAddMistake({
                              subject: selectedExam.subject,
                              unitId: m.unitId,
                              sourceTag: `${selectedExam.title} ${m.questionNo}`,
                              prompt: `【${selectedExam.title} ${m.questionNo}】${m.description}`,
                              answer: '对照卷面订正与微单元公式',
                              analysis: `失分 ${m.lostScore} 分（${TIER_META[m.tier].label}，错因：${m.errorReason}）`,
                              errorReason: m.errorReason,
                              photoId: selectedExam.photoIds[0],
                            });
                            setStatusMsg(`已将「${m.questionNo}」导入艾宾浩斯智能错题本！`);
                          }}
                        >
                          转错题本
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => handleRemoveExamMistake(m.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {lightboxSrc && (
        <div className="lightbox-overlay" onClick={() => setLightboxSrc(null)}>
          <img src={lightboxSrc} alt="考卷原图" className="lightbox-img" />
        </div>
      )}
    </section>
  );
};
