import React, { useState } from 'react';
import { ArrowRight, Grid2x2, SlidersHorizontal } from 'lucide-react';
import type { PhysicsSimId, ThemeMode } from '../types';
import { PHYSICS_SIM_META, PhysicsSimCanvas } from './PhysicsSimCanvas';
import { MathText } from './MathText';

interface PhysicsLabViewProps {
  theme: ThemeMode;
  onJumpToUnit: (unitId: string) => void;
}

export const PhysicsLabView: React.FC<PhysicsLabViewProps> = ({ theme, onJumpToUnit }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'focus'>('grid');
  const [activeSim, setActiveSim] = useState<PhysicsSimId>('chase');

  const activeMeta = PHYSICS_SIM_META.find((m) => m.id === activeSim) || PHYSICS_SIM_META[0];

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1 className="page-title">物理 6 大 60fps 动态仿真实验室</h1>
          <p className="page-desc">
            支持 3×2 一屏实时全览或单模型精细调参（暂停 / 0.5× 慢放 / 重播 / 矢量半透明底衬零重叠）。
          </p>
        </div>
        <div className="segmented-inline">
          <button
            type="button"
            className={`seg-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <Grid2x2 size={15} />
            <span>3×2 一屏全览</span>
          </button>
          <button
            type="button"
            className={`seg-btn ${viewMode === 'focus' ? 'active' : ''}`}
            onClick={() => setViewMode('focus')}
          >
            <SlidersHorizontal size={15} />
            <span>单模型调参</span>
          </button>
        </div>
      </header>

      {viewMode === 'grid' ? (
        <div className="physics-grid-3x2">
          {PHYSICS_SIM_META.map((item) => (
            <div key={item.id} className="physics-grid-cell">
              <PhysicsSimCanvas
                simId={item.id}
                theme={theme}
                compact
                onExpand={() => {
                  setActiveSim(item.id);
                  setViewMode('focus');
                }}
              />
              <div className="physics-grid-footer">
                <div className="physics-formula-mini">
                  <MathText text={`$${item.keyFormula}$`} inline />
                </div>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => onJumpToUnit(item.unitId)}
                >
                  去配套微单元 <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="physics-focus-layout">
          <div className="sim-selector-pills">
            {PHYSICS_SIM_META.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pill-tab ${activeSim === item.id ? 'active' : ''}`}
                onClick={() => setActiveSim(item.id)}
              >
                {item.order}. {item.shortTitle}
              </button>
            ))}
          </div>

          <PhysicsSimCanvas simId={activeSim} theme={theme} />

          <div className="card-surface sim-formula-strip">
            <div>
              <div className="muted-xs">本模型高考核心公式</div>
              <MathText text={`$$${activeMeta.keyFormula}$$`} />
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onJumpToUnit(activeMeta.unitId)}
            >
              进入对应物理微单元精学与刷题 <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
