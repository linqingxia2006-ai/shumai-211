import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, HelpCircle, ShieldAlert } from 'lucide-react';
import type { DiagStatus, MathDiagPoint } from '../types';
import { MATH_60_POINTS } from '../data/math60Points';
import { MathText } from './MathText';

interface Math60DiagViewProps {
  statusMap: Record<string, DiagStatus>;
  onUpdateStatus: (pointId: string, status: DiagStatus) => void;
  onJumpToUnit: (unitId: string) => void;
}

const STATUS_META: Record<DiagStatus, { label: string; short: string; cls: string }> = {
  unknown: { label: '未诊断', short: '未诊', cls: 'diag-unknown' },
  weak: { label: '薄弱红灯（优先补）', short: '薄弱', cls: 'diag-weak' },
  shaky: { label: '待稳黄灯（容易错）', short: '待稳', cls: 'diag-shaky' },
  solid: { label: '熟练绿灯（稳拿分）', short: '熟练', cls: 'diag-solid' },
};

export const Math60DiagView: React.FC<Math60DiagViewProps> = ({
  statusMap,
  onUpdateStatus,
  onJumpToUnit,
}) => {
  const [selectedId, setSelectedId] = useState<string>(MATH_60_POINTS[0].id);
  const [filterStatus, setFilterStatus] = useState<'all' | DiagStatus>('all');

  const chapters = useMemo(() => {
    const groups = new Map<string, MathDiagPoint[]>();
    for (const pt of MATH_60_POINTS) {
      const list = groups.get(pt.chapter) || [];
      list.push(pt);
      groups.set(pt.chapter, list);
    }
    return Array.from(groups.entries());
  }, []);

  const counts = useMemo(() => {
    const c: Record<DiagStatus, number> = { unknown: 0, weak: 0, shaky: 0, solid: 0 };
    for (const pt of MATH_60_POINTS) {
      const st = statusMap[pt.id] || 'unknown';
      c[st] += 1;
    }
    return c;
  }, [statusMap]);

  const selectedPoint =
    MATH_60_POINTS.find((p) => p.id === selectedId) || MATH_60_POINTS[0];
  const selectedStatus = statusMap[selectedPoint.id] || 'unknown';

  const selectNextUndiagnosed = () => {
    const next = MATH_60_POINTS.find((p) => (statusMap[p.id] || 'unknown') === 'unknown')
      || MATH_60_POINTS.find((p) => (statusMap[p.id] || 'unknown') === 'weak');
    if (next) setSelectedId(next.id);
  };

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">数学必修一深度 60 考点诊断热力图</h1>
          <p className="page-desc">
            人教A版必修一五大章拆解至 60 个原子考点。点击任意色块标定掌握度，一键跳转对应微单元定向补洞。
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={selectNextUndiagnosed}>
          <HelpCircle size={15} />
          <span>定位下一个待诊/薄弱考点</span>
        </button>
      </header>

      {/* SUMMARY STATS STRIP */}
      <div className="diag-stats-row">
        {(['weak', 'shaky', 'solid', 'unknown'] as DiagStatus[]).map((st) => (
          <button
            key={st}
            type="button"
            className={`diag-stat-card ${STATUS_META[st].cls} ${filterStatus === st ? 'active' : ''}`}
            onClick={() => setFilterStatus(filterStatus === st ? 'all' : st)}
          >
            <div className="diag-stat-label">{STATUS_META[st].label}</div>
            <div className="diag-stat-num">
              {counts[st]} <span>/ 60</span>
            </div>
          </button>
        ))}
      </div>

      <div className="math60-layout">
        {/* HEATMAP GRID */}
        <div className="math60-chapters">
          {chapters.map(([chapName, pts]) => {
            const solidInChap = pts.filter((p) => (statusMap[p.id] || 'unknown') === 'solid').length;
            const visiblePts =
              filterStatus === 'all'
                ? pts
                : pts.filter((p) => (statusMap[p.id] || 'unknown') === filterStatus);
            return (
              <div key={chapName} className="card-surface chapter-heat-card">
                <div className="chapter-heat-head">
                  <h2>{chapName}</h2>
                  <span className="muted-xs">
                    熟练 {solidInChap} / {pts.length}
                  </span>
                </div>
                <div className="heat-tiles-grid">
                  {visiblePts.map((pt) => {
                    const st = statusMap[pt.id] || 'unknown';
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        className={`heat-tile ${STATUS_META[st].cls} ${selectedId === pt.id ? 'selected' : ''}`}
                        onClick={() => setSelectedId(pt.id)}
                        title={`#${pt.index} ${pt.title}`}
                      >
                        <span className="tile-num">{String(pt.index).padStart(2, '0')}</span>
                        <span className="tile-title">
                          <MathText text={pt.title} inline />
                        </span>
                      </button>
                    );
                  })}
                  {visiblePts.length === 0 && (
                    <div className="muted-xs">本章暂无该状态考点</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* INSPECTOR PANEL */}
        <aside className="card-surface math60-inspector">
          <div className="badge-row">
            <span className="tag-accent">考点 #{String(selectedPoint.index).padStart(2, '0')}</span>
            <span className="tag-subtle">{selectedPoint.gaokaoFreq}</span>
          </div>
          <h2 className="inspector-title">
            <MathText text={selectedPoint.title} inline />
          </h2>
          <div className="muted-xs">{selectedPoint.chapter}</div>

          <div className="inspector-block">
            <div className="inspector-label">核心公式 / 判据</div>
            <MathText text={selectedPoint.formula} />
          </div>

          <div className="inspector-block pitfall-tint">
            <div className="inspector-label">
              <ShieldAlert size={14} /> 最高频丢分坑
            </div>
            <MathText text={selectedPoint.pitfall} />
          </div>

          <div className="inspector-block">
            <div className="inspector-label">标定当前掌握状态（即时更新热力图）</div>
            <div className="diag-btn-grid">
              {(['weak', 'shaky', 'solid', 'unknown'] as DiagStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`diag-pick-btn ${STATUS_META[st].cls} ${selectedStatus === st ? 'active' : ''}`}
                  onClick={() => onUpdateStatus(selectedPoint.id, st)}
                >
                  {st === 'solid' && <CheckCircle2 size={14} />}
                  {st === 'weak' && <Flame size={14} />}
                  <span>{STATUS_META[st].short}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn-primary full-width"
            onClick={() => onJumpToUnit(selectedPoint.unitId)}
          >
            <span>一键跳转对应微单元补课刷题</span>
            <ArrowRight size={15} />
          </button>
        </aside>
      </div>
    </section>
  );
};
