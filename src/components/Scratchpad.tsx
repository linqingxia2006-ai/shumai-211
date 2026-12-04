import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  Grid,
  Hand,
  PenTool,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../types';

interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
}

interface Stroke {
  points: StrokePoint[];
  colorIdx: number;
  width: number;
  isEraser: boolean;
}

type PaperStyle = 'grid' | 'lined' | 'blank';

interface ScratchpadProps {
  theme: ThemeMode;
  mode: 'docked' | 'drawer';
  contextTitle?: string;
  onClose: () => void;
}

const PEN_COLORS_PAPER = [
  { id: 'ink', label: '墨黑', hex: '#1F2421' },
  { id: 'red', label: '批注红', hex: '#B9382C' },
  { id: 'blue', label: '演算蓝', hex: '#235B8C' },
  { id: 'jade', label: '重点绿', hex: '#1E6B52' },
];

const PEN_COLORS_DARK = [
  { id: 'ink', label: '米白', hex: '#ECE7DF' },
  { id: 'red', label: '批注红', hex: '#E67A6E' },
  { id: 'blue', label: '演算蓝', hex: '#74B3E6' },
  { id: 'jade', label: '重点绿', hex: '#63C29F' },
];

let persistedStrokes: Stroke[] = [];

export const Scratchpad: React.FC<ScratchpadProps> = ({
  theme,
  mode,
  contextTitle,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const strokesRef = useRef<Stroke[]>(persistedStrokes);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  const palette = theme === 'paper' ? PEN_COLORS_PAPER : PEN_COLORS_DARK;
  const [colorIdx, setColorIdx] = useState(0);
  const [lineWidth, setLineWidth] = useState(2.4);
  const [isEraser, setIsEraser] = useState(false);
  const [penOnly, setPenOnly] = useState(false);
  const [paperStyle, setPaperStyle] = useState<PaperStyle>('grid');
  const [strokeCount, setStrokeCount] = useState(persistedStrokes.length);
  const [lastPointerHint, setLastPointerHint] = useState<string>('支持 Apple Pencil / M-Pencil / 灵感笔 / S-Pen');

  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      ctx.fillStyle = theme === 'paper' ? '#FCF9F3' : '#191C1A';
      ctx.fillRect(0, 0, w, h);

      if (paperStyle === 'blank') return;
      ctx.save();
      ctx.strokeStyle = theme === 'paper' ? 'rgba(130, 118, 96, 0.14)' : 'rgba(220, 215, 200, 0.08)';
      ctx.lineWidth = 1;
      const step = 28;
      if (paperStyle === 'grid') {
        for (let x = step; x < w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();
    },
    [paperStyle, theme],
  );

  const drawSingleStroke = useCallback(
    (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
      const pts = stroke.points;
      if (pts.length === 0) return;
      const activePalette = theme === 'paper' ? PEN_COLORS_PAPER : PEN_COLORS_DARK;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke.isEraser
        ? theme === 'paper'
          ? '#FCF9F3'
          : '#191C1A'
        : (activePalette[stroke.colorIdx]?.hex || activePalette[0].hex);

      if (pts.length === 1) {
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, Math.max(1, stroke.width * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const midX = (p0.x + p1.x) / 2;
        const midY = (p0.y + p1.y) / 2;
        const pressureFactor = stroke.isEraser ? 1 : 0.65 + 0.75 * p1.pressure;
        ctx.lineWidth = Math.max(1, stroke.width * pressureFactor);
        ctx.beginPath();
        if (i === 1) {
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(midX, midY);
        } else {
          const prevMidX = (pts[i - 2].x + p0.x) / 2;
          const prevMidY = (pts[i - 2].y + p0.y) / 2;
          ctx.moveTo(prevMidX, prevMidY);
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
        }
        ctx.stroke();
      }
      ctx.restore();
    },
    [theme],
  );

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackground(ctx, w, h);
    for (const s of strokesRef.current) {
      drawSingleStroke(ctx, s);
    }
    if (activeStrokeRef.current) {
      drawSingleStroke(ctx, activeStrokeRef.current);
    }
  }, [drawBackground, drawSingleStroke]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      redrawAll();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [redrawAll]);

  useEffect(() => {
    redrawAll();
  }, [theme, paperStyle, redrawAll]);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rawPressure = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5;
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      pressure: Math.min(1, Math.max(0.2, rawPressure)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Palm rejection: ignore finger/palm touches when penOnly is active
    if (penOnly && e.pointerType === 'touch') {
      return;
    }
    // Reject secondary touch points while drawing
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) {
      return;
    }
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some Android browsers may throw if pointer is synthetic or canceled
    }
    activePointerIdRef.current = e.pointerId;

    if (e.pointerType === 'pen') {
      setLastPointerHint('已识别手写笔压感输入（防误触最佳）');
    }

    const pt = getLocalCoords(e);
    // Support stylus tail eraser button (button === 5 on S-Pen / M-Pencil)
    const stylusTailEraser = e.pointerType === 'pen' && (e.button === 5 || e.buttons === 32);
    const useEraser = isEraser || stylusTailEraser;

    activeStrokeRef.current = {
      points: [pt],
      colorIdx,
      width: useEraser ? 22 : lineWidth,
      isEraser: useEraser,
    };
    redrawAll();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId || !activeStrokeRef.current) return;
    e.preventDefault();
    const nativeEv = e.nativeEvent as PointerEvent;
    const coalesced =
      typeof nativeEv.getCoalescedEvents === 'function' ? nativeEv.getCoalescedEvents() : [];

    if (coalesced.length > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      for (const ce of coalesced) {
        const pressure = ce.pointerType === 'pen' && ce.pressure > 0 ? ce.pressure : 0.5;
        activeStrokeRef.current.points.push({
          x: ce.clientX - rect.left,
          y: ce.clientY - rect.top,
          pressure: Math.min(1, Math.max(0.2, pressure)),
        });
      }
    } else {
      activeStrokeRef.current.points.push(getLocalCoords(e));
    }
    redrawAll();
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    if (activeStrokeRef.current) {
      strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
      persistedStrokes = strokesRef.current;
      activeStrokeRef.current = null;
      setStrokeCount(strokesRef.current.length);
    }
    activePointerIdRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    redrawAll();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    persistedStrokes = strokesRef.current;
    setStrokeCount(strokesRef.current.length);
    redrawAll();
  };

  const handleClear = () => {
    strokesRef.current = [];
    persistedStrokes = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redrawAll();
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `shumai-draft-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const cyclePaper = () => {
    setPaperStyle((prev) => (prev === 'grid' ? 'lined' : prev === 'lined' ? 'blank' : 'grid'));
  };

  return (
    <aside
      className={`scratchpad-shell ${mode === 'docked' ? 'scratchpad-docked' : 'scratchpad-drawer'}`}
      aria-label="手写草稿板"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="scratchpad-header">
        <div className="scratchpad-title-wrap">
          <PenTool size={16} />
          <div>
            <div className="scratchpad-title">演算草稿板</div>
            {contextTitle && <div className="scratchpad-sub">{contextTitle}</div>}
          </div>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} title="收起草稿板">
          <X size={18} />
        </button>
      </div>

      <div className="scratchpad-toolbar">
        <div className="scratchpad-colors">
          {palette.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={`color-dot-btn ${!isEraser && colorIdx === idx ? 'active' : ''}`}
              style={{ backgroundColor: c.hex }}
              title={c.label}
              onClick={() => {
                setIsEraser(false);
                setColorIdx(idx);
              }}
            />
          ))}
        </div>

        <div className="scratchpad-tools">
          <button
            type="button"
            className={`mini-tool-btn ${penOnly ? 'active' : ''}`}
            onClick={() => setPenOnly((v) => !v)}
            title="开启后仅响应手写笔，手掌搭在屏幕不误触"
          >
            <Hand size={14} />
            <span>{penOnly ? '仅笔防误触:开' : '仅笔防误触'}</span>
          </button>

          <button
            type="button"
            className={`mini-tool-btn ${isEraser ? 'active' : ''}`}
            onClick={() => setIsEraser((v) => !v)}
            title="橡皮擦"
          >
            <Eraser size={14} />
          </button>

          <button
            type="button"
            className="mini-tool-btn"
            onClick={cyclePaper}
            title="切换方格纸/横线纸/白纸"
          >
            <Grid size={14} />
          </button>

          <button
            type="button"
            className="mini-tool-btn"
            onClick={handleUndo}
            disabled={strokeCount === 0}
            title="撤销上一笔"
          >
            <Undo2 size={14} />
          </button>

          <button
            type="button"
            className="mini-tool-btn"
            onClick={handleClear}
            disabled={strokeCount === 0}
            title="清空草稿"
          >
            <Trash2 size={14} />
          </button>

          <button
            type="button"
            className="mini-tool-btn"
            onClick={handleDownloadPng}
            title="保存草稿图片"
          >
            <Download size={14} />
          </button>
        </div>
      </div>

      <div className="scratchpad-width-row">
        <span className="muted-xs">笔锋粗细</span>
        <input
          type="range"
          min={1.4}
          max={5.5}
          step={0.3}
          value={lineWidth}
          onChange={(e) => {
            setIsEraser(false);
            setLineWidth(parseFloat(e.target.value));
          }}
        />
        <span className="muted-xs">{lastPointerHint}</span>
      </div>

      <div
        ref={containerRef}
        className="scratchpad-canvas-wrap"
        onContextMenu={(e) => e.preventDefault()}
      >
        <canvas
          ref={canvasRef}
          className="scratchpad-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
    </aside>
  );
};
