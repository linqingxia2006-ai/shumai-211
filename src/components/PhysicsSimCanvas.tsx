import React, { useEffect, useRef, useState } from 'react';
import { Gauge, Maximize2, Pause, Play, RotateCcw } from 'lucide-react';
import type { PhysicsSimId, ThemeMode } from '../types';

export interface PhysicsSimMeta {
  id: PhysicsSimId;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  unitId: string;
  keyFormula: string;
}

export const PHYSICS_SIM_META: PhysicsSimMeta[] = [
  {
    id: 'chase',
    order: 1,
    title: '① 匀变速追及相遇与同步 v-t 图',
    shortTitle: '追及相遇 + v-t 图',
    subtitle: '共速临界瞬间与面积相对位移可视化',
    unitId: 'phy-b1-02',
    keyFormula: 'v_A(t^*) = v_B(t^*) \\iff \\Delta x \\text{ 达极值}',
  },
  {
    id: 'slope',
    order: 2,
    title: '② 斜面物块受力分析与正交分解',
    shortTitle: '斜面正交分解',
    subtitle: 'mg / N / f / mg·sinθ 实时滑动判据',
    unitId: 'phy-b1-04',
    keyFormula: '\\tan\\theta > \\mu \\Rightarrow a = g(\\sin\\theta - \\mu\\cos\\theta)',
  },
  {
    id: 'vertical',
    order: 3,
    title: '③ 自由落体与竖直上抛频闪轨迹',
    shortTitle: '自由落体与上抛频闪',
    subtitle: '等时频闪 1:3:5:7 与上下对称速度',
    unitId: 'phy-b1-03',
    keyFormula: 'h_1:h_2:h_3 = 1:3:5, \\quad H = \\frac{v_0^2}{2g}',
  },
  {
    id: 'projectile',
    order: 4,
    title: '④ 平抛双投影与 tanα = 2tanθ',
    shortTitle: '平抛双投影与2倍正切',
    subtitle: '水平匀速 + 竖直自由落体 + 反延过中点',
    unitId: 'phy-b2-01',
    keyFormula: '\\tan\\alpha = 2\\tan\\theta, \\quad x_{\\text{交}} = \\frac{x}{2}',
  },
  {
    id: 'circular',
    order: 5,
    title: '⑤ 竖直面圆周运动（轻绳 vs 轻杆）',
    shortTitle: '竖直圆周（绳/杆切换）',
    subtitle: '临界速度 √(gR) vs 0 与支持力/拉力切换',
    unitId: 'phy-b2-02',
    keyFormula: 'v_{\\text{绳}} \\ge \\sqrt{gR}, \\quad v_{\\text{杆}} \\ge 0',
  },
  {
    id: 'efield',
    order: 6,
    title: '⑥ 带电粒子电场加速 + 偏转类平抛',
    shortTitle: '电场加速+偏转示波管',
    subtitle: '消去比荷 q/m，出射反延过板心 (L/2, 0)',
    unitId: 'phy-b3-02',
    keyFormula: 'y = \\frac{U_2 L^2}{4 U_1 d}, \\quad \\tan\\phi = \\frac{U_2 L}{2 U_1 d}',
  },
];

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Palette {
  bg: string;
  panel: string;
  ink: string;
  muted: string;
  grid: string;
  pillBg: string;
  pillBorder: string;
  jade: string;
  blue: string;
  amber: string;
  crimson: string;
  olive: string;
}

function getPalette(theme: ThemeMode): Palette {
  if (theme === 'charcoal') {
    return {
      bg: '#181B19',
      panel: '#202421',
      ink: '#ECE7DF',
      muted: '#9CA69F',
      grid: 'rgba(236, 231, 223, 0.08)',
      pillBg: 'rgba(22, 26, 24, 0.88)',
      pillBorder: 'rgba(236, 231, 223, 0.22)',
      jade: '#5BB893',
      blue: '#6FAEE0',
      amber: '#E59C5A',
      crimson: '#E6766A',
      olive: '#9DC46C',
    };
  }
  return {
    bg: '#FAF7F1',
    panel: '#F2ECE0',
    ink: '#1E2421',
    muted: '#5D6660',
    grid: 'rgba(60, 52, 40, 0.09)',
    pillBg: 'rgba(252, 250, 245, 0.90)',
    pillBorder: 'rgba(40, 46, 42, 0.16)',
    jade: '#1E6B52',
    blue: '#265E8D',
    amber: '#C46427',
    crimson: '#B8392E',
    olive: '#4E7534',
  };
}

function rectsOverlap(a: RectBox, b: RectBox, pad = 3): boolean {
  return !(
    a.x + a.w + pad < b.x ||
    b.x + b.w + pad < a.x ||
    a.y + a.h + pad < b.y ||
    b.y + b.h + pad < a.y
  );
}

/**
 * Draw a crisp pill badge with semi-transparent backing plate and automatic
 * anti-overlap nudging so vector labels NEVER collide.
 */
function drawNonOverlappingPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  anchorX: number,
  anchorY: number,
  color: string,
  pal: Palette,
  placed: RectBox[],
  bounds: { w: number; h: number },
  fontSize = 11,
) {
  ctx.save();
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif`;
  const metrics = ctx.measureText(text);
  const padX = 6;
  const boxW = Math.ceil(metrics.width + padX * 2);
  const boxH = fontSize + 8;

  // Try candidate offsets spiralling away from anchor until zero overlap
  const offsets: [number, number][] = [
    [0, 0],
    [0, -boxH - 4],
    [0, boxH + 4],
    [boxW * 0.65, 0],
    [-boxW * 0.65, 0],
    [boxW * 0.55, -boxH - 4],
    [-boxW * 0.55, -boxH - 4],
    [boxW * 0.55, boxH + 4],
    [-boxW * 0.55, boxH + 4],
    [0, -(boxH + 4) * 2],
    [0, (boxH + 4) * 2],
  ];

  let chosen: RectBox = {
    x: Math.min(Math.max(4, anchorX - boxW / 2), bounds.w - boxW - 4),
    y: Math.min(Math.max(4, anchorY - boxH / 2), bounds.h - boxH - 4),
    w: boxW,
    h: boxH,
  };

  for (const [dx, dy] of offsets) {
    const cx = Math.min(Math.max(4, anchorX + dx - boxW / 2), bounds.w - boxW - 4);
    const cy = Math.min(Math.max(4, anchorY + dy - boxH / 2), bounds.h - boxH - 4);
    const cand: RectBox = { x: cx, y: cy, w: boxW, h: boxH };
    if (!placed.some((p) => rectsOverlap(cand, p))) {
      chosen = cand;
      break;
    }
  }

  placed.push(chosen);

  // Rounded backdrop pill
  const r = 5;
  ctx.beginPath();
  ctx.moveTo(chosen.x + r, chosen.y);
  ctx.lineTo(chosen.x + chosen.w - r, chosen.y);
  ctx.quadraticCurveTo(chosen.x + chosen.w, chosen.y, chosen.x + chosen.w, chosen.y + r);
  ctx.lineTo(chosen.x + chosen.w, chosen.y + chosen.h - r);
  ctx.quadraticCurveTo(chosen.x + chosen.w, chosen.y + chosen.h, chosen.x + chosen.w - r, chosen.y + chosen.h);
  ctx.lineTo(chosen.x + r, chosen.y + chosen.h);
  ctx.quadraticCurveTo(chosen.x, chosen.y + chosen.h, chosen.x, chosen.y + chosen.h - r);
  ctx.lineTo(chosen.x, chosen.y + r);
  ctx.quadraticCurveTo(chosen.x, chosen.y, chosen.x + r, chosen.y);
  ctx.closePath();

  ctx.fillStyle = pal.pillBg;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, chosen.x + chosen.w / 2, chosen.y + chosen.h / 2 + 0.5);
  ctx.restore();
}

function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  dx: number,
  dy: number,
  color: string,
  label: string,
  pal: Palette,
  placed: RectBox[],
  bounds: { w: number; h: number },
  dashed = false,
  fontSize = 11,
) {
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const x1 = x0 + dx;
  const y1 = y0 + dy;
  const angle = Math.atan2(dy, dx);
  const head = Math.min(10, Math.max(6, len * 0.25));

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = dashed ? 1.8 : 2.5;
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - head * Math.cos(angle - 0.42), y1 - head * Math.sin(angle - 0.42));
  ctx.lineTo(x1 - head * Math.cos(angle + 0.42), y1 - head * Math.sin(angle + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (label) {
    const ux = dx / len;
    const uy = dy / len;
    const lx = x1 + ux * 16;
    const ly = y1 + uy * 14;
    drawNonOverlappingPill(ctx, label, lx, ly, color, pal, placed, bounds, fontSize);
  }
}

interface PhysicsSimCanvasProps {
  simId: PhysicsSimId;
  theme: ThemeMode;
  compact?: boolean;
  onExpand?: () => void;
}

export const PhysicsSimCanvas: React.FC<PhysicsSimCanvasProps> = ({
  simId,
  theme,
  compact = false,
  onExpand,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [playing, setPlaying] = useState(true);
  const [slowMo, setSlowMo] = useState(false);

  // Per-simulation interactive parameters
  // 1. Chase
  const [chaseVa, setChaseVa] = useState(16);
  const [chaseAa, setChaseAa] = useState(-2.5);
  const [chaseVb, setChaseVb] = useState(6);
  const [chaseGap, setChaseGap] = useState(22);

  // 2. Slope
  const [slopeDeg, setSlopeDeg] = useState(32);
  const [slopeMu, setSlopeMu] = useState(0.4);
  const [slopeMass, setSlopeMass] = useState(2);

  // 3. Vertical
  const [vertV0, setVertV0] = useState(22);
  const [vertG, setVertG] = useState(10);
  const [vertMode, setVertMode] = useState<'both' | 'free' | 'throw'>('both');

  // 4. Projectile
  const [projV0, setProjV0] = useState(16);
  const [projH, setProjH] = useState(28);

  // 5. Circular
  const [circType, setCircType] = useState<'rope' | 'rod'>('rope');
  const [circV0, setCircV0] = useState(8.2);
  const [circR, setCircR] = useState(1.2);

  // 6. E-Field
  const [efU1, setEfU1] = useState(240);
  const [efU2, setEfU2] = useState(120);
  const [efL, setEfL] = useState(12);
  const [efD, setEfD] = useState(5);

  const simTimeRef = useRef(0);
  const paramsRef = useRef({
    playing,
    slowMo,
    theme,
    compact,
    chaseVa,
    chaseAa,
    chaseVb,
    chaseGap,
    slopeDeg,
    slopeMu,
    slopeMass,
    vertV0,
    vertG,
    vertMode,
    projV0,
    projH,
    circType,
    circV0,
    circR,
    efU1,
    efU2,
    efL,
    efD,
  });

  paramsRef.current = {
    playing,
    slowMo,
    theme,
    compact,
    chaseVa,
    chaseAa,
    chaseVb,
    chaseGap,
    slopeDeg,
    slopeMu,
    slopeMass,
    vertV0,
    vertG,
    vertMode,
    projV0,
    projH,
    circType,
    circV0,
    circR,
    efU1,
    efU2,
    efL,
    efD,
  };

  const resetSim = () => {
    simTimeRef.current = 0;
    setPlaying(true);
  };

  useEffect(() => {
    simTimeRef.current = 0;
  }, [simId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    let rafId = 0;
    let lastTs = performance.now();

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    const renderFrame = (now: number) => {
      const dtRaw = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const p = paramsRef.current;
      const dt = p.playing ? dtRaw * (p.slowMo ? 0.5 : 1) : 0;
      simTimeRef.current += dt;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        if (w > 20 && h > 20) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const pal = getPalette(p.theme);
          const placed: RectBox[] = [];
          const bounds = { w, h };

          // Fill clean warm surface
          ctx.fillStyle = pal.bg;
          ctx.fillRect(0, 0, w, h);

          // Subtle measurement grid
          ctx.strokeStyle = pal.grid;
          ctx.lineWidth = 1;
          const gStep = p.compact ? 26 : 32;
          for (let gx = gStep; gx < w; gx += gStep) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }
          for (let gy = gStep; gy < h; gy += gStep) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(w, gy);
            ctx.stroke();
          }

          const fs = p.compact ? 10 : 11;

          // =================================================================
          // 1. CHASE + SYNC v-t GRAPH
          // =================================================================
          if (simId === 'chase') {
            const T_MAX = 7.5;
            if (simTimeRef.current > T_MAX) simTimeRef.current = 0;
            const t = simTimeRef.current;

            const vA0 = p.chaseVa;
            const aA = p.chaseAa;
            const vB0 = p.chaseVb;
            const x0 = p.chaseGap;

            const tStopA = aA < 0 ? -vA0 / aA : 99;
            const evalA = (tau: number) => {
              const eff = Math.min(tau, tStopA);
              const v = Math.max(0, vA0 + aA * eff);
              const x = vA0 * eff + 0.5 * aA * eff * eff;
              return { x, v };
            };

            const curA = evalA(t);
            const curBx = x0 + vB0 * t;

            // Critical equal velocity moment
            const tCrit = aA !== 0 ? (vB0 - vA0) / aA : -1;
            const hasCrit = tCrit > 0 && tCrit < T_MAX && tCrit <= tStopA;
            const critDx = hasCrit ? evalA(tCrit).x - (x0 + vB0 * tCrit) : -999;
            // Check exact catch-up over [0, T_MAX] for accelerating or constant-speed cases too
            let everCatches = hasCrit && critDx >= 0;
            if (!everCatches) {
              const endDiff = evalA(T_MAX).x - (x0 + vB0 * T_MAX);
              everCatches = endDiff >= 0;
            }
            const willCollide = everCatches;

            // Top track region
            const trackY = h * 0.27;
            const leftPad = 24;
            const rightPad = 20;
            const trackW = w - leftPad - rightPad;
            const maxX = Math.max(90, x0 + vB0 * T_MAX + 10);
            const mapX = (xm: number) => leftPad + (Math.min(xm, maxX) / maxX) * trackW;

            ctx.strokeStyle = pal.muted;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(leftPad, trackY + 12);
            ctx.lineTo(w - rightPad, trackY + 12);
            ctx.stroke();

            const axPx = mapX(curA.x);
            const bxPx = mapX(curBx);

            // Car A
            ctx.fillStyle = pal.crimson;
            ctx.fillRect(axPx - 14, trackY - 6, 28, 16);
            drawNonOverlappingPill(ctx, `A: ${curA.v.toFixed(1)}m/s`, axPx, trackY - 20, pal.crimson, pal, placed, bounds, fs);

            // Car B
            ctx.fillStyle = pal.blue;
            ctx.fillRect(bxPx - 14, trackY - 6, 28, 16);
            drawNonOverlappingPill(ctx, `B: ${vB0.toFixed(1)}m/s`, bxPx, trackY - 20, pal.blue, pal, placed, bounds, fs);

            // Live gap bracket
            const gapNow = curBx - curA.x;
            const midCar = (axPx + bxPx) / 2;
            drawNonOverlappingPill(
              ctx,
              gapNow <= 0 ? '已追上/相撞!' : `间距 Δx=${gapNow.toFixed(1)}m`,
              midCar,
              trackY + 26,
              gapNow <= 0 ? pal.crimson : pal.jade,
              pal,
              placed,
              bounds,
              fs,
            );

            // Bottom synchronized v-t graph
            const gx0 = 40;
            const gx1 = w - 20;
            const gy1 = h - 22;
            const gy0 = h * 0.48;
            const vMax = Math.max(24, vA0 + 4, vB0 + 6);
            const mapT = (tau: number) => gx0 + (tau / T_MAX) * (gx1 - gx0);
            const mapV = (vel: number) => gy1 - (Math.max(0, vel) / vMax) * (gy1 - gy0);

            // Axes
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(gx0, gy0 - 6);
            ctx.lineTo(gx0, gy1);
            ctx.lineTo(gx1, gy1);
            ctx.stroke();

            // Shaded relative displacement area up to min(t, tCrit)
            const tShadeEnd = hasCrit ? Math.min(t, tCrit) : t;
            ctx.save();
            ctx.fillStyle = willCollide ? 'rgba(184, 57, 46, 0.16)' : 'rgba(30, 107, 82, 0.16)';
            ctx.beginPath();
            ctx.moveTo(mapT(0), mapV(vB0));
            for (let i = 0; i <= 30; i++) {
              const tau = (tShadeEnd * i) / 30;
              ctx.lineTo(mapT(tau), mapV(evalA(tau).v));
            }
            ctx.lineTo(mapT(tShadeEnd), mapV(vB0));
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            // B line (constant speed)
            ctx.strokeStyle = pal.blue;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(mapT(0), mapV(vB0));
            ctx.lineTo(mapT(T_MAX), mapV(vB0));
            ctx.stroke();

            // A line
            ctx.strokeStyle = pal.crimson;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(mapT(0), mapV(vA0));
            const tAEnd = Math.min(T_MAX, tStopA);
            ctx.lineTo(mapT(tAEnd), mapV(evalA(tAEnd).v));
            if (tStopA < T_MAX) ctx.lineTo(mapT(T_MAX), mapV(0));
            ctx.stroke();

            // Critical point marker
            if (hasCrit) {
              const cx = mapT(tCrit);
              const cy = mapV(vB0);
              ctx.save();
              ctx.setLineDash([4, 4]);
              ctx.strokeStyle = pal.amber;
              ctx.beginPath();
              ctx.moveTo(cx, gy0);
              ctx.lineTo(cx, gy1);
              ctx.stroke();
              ctx.restore();
              ctx.fillStyle = pal.amber;
              ctx.beginPath();
              ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
              ctx.fill();
              drawNonOverlappingPill(ctx, `共速 t=${tCrit.toFixed(1)}s`, cx, cy - 16, pal.amber, pal, placed, bounds, fs);
            }

            // Current time cursor
            const tx = mapT(t);
            ctx.strokeStyle = pal.jade;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(tx, gy0);
            ctx.lineTo(tx, gy1);
            ctx.stroke();

            // Axis labels
            ctx.fillStyle = pal.muted;
            ctx.font = `600 ${fs}px sans-serif`;
            ctx.fillText('v/(m·s⁻¹)', gx0 - 24, gy0 - 10);
            ctx.fillText('t/s', gx1 - 16, gy1 + 14);
            drawNonOverlappingPill(
              ctx,
              `t=${t.toFixed(1)}s | ${willCollide ? '共速前已相撞' : '安全未相撞'}`,
              w - 92,
              18,
              willCollide ? pal.crimson : pal.jade,
              pal,
              placed,
              bounds,
              fs,
            );
          }

          // =================================================================
          // 2. INCLINED PLANE FORCES & ORTHOGONAL DECOMPOSITION
          // =================================================================
          else if (simId === 'slope') {
            const rad = (p.slopeDeg * Math.PI) / 180;
            const g = 10;
            const mg = p.slopeMass * g;
            const mgSin = mg * Math.sin(rad);
            const mgCos = mg * Math.cos(rad);
            const fMax = p.slopeMu * mgCos;
            const isSliding = Math.tan(rad) > p.slopeMu + 1e-4;
            const fVal = isSliding ? fMax : mgSin;
            const acc = isSliding ? g * (Math.sin(rad) - p.slopeMu * Math.cos(rad)) : 0;

            // Ramp geometry
            const rampBaseY = h * 0.84;
            const rampRightX = w * 0.86;
            const rampLenPx = Math.min(w * 0.68, (h * 0.56) / Math.max(0.2, Math.sin(rad)));
            const topX = rampRightX - rampLenPx * Math.cos(rad);
            const topY = rampBaseY - rampLenPx * Math.sin(rad);

            // Draw wedge
            ctx.save();
            ctx.fillStyle = pal.panel;
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(topX, topY);
            ctx.lineTo(rampRightX, rampBaseY);
            ctx.lineTo(topX, rampBaseY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Angle arc
            ctx.beginPath();
            ctx.strokeStyle = pal.amber;
            ctx.arc(rampRightX, rampBaseY, 34, Math.PI, Math.PI + rad, false);
            ctx.stroke();
            ctx.restore();

            // Block slide position along ramp
            const maxTravel = Math.max(40, rampLenPx - 95);
            let sPx = 0;
            if (isSliding) {
              const travelTime = Math.sqrt((2 * maxTravel) / Math.max(15, acc * 24));
              if (simTimeRef.current > travelTime + 0.8) simTimeRef.current = 0;
              const tEff = Math.min(simTimeRef.current, travelTime);
              sPx = 0.5 * acc * 24 * tEff * tEff;
            } else {
              sPx = maxTravel * 0.38;
            }

            const distAlong = 48 + Math.min(sPx, maxTravel);
            const ux = Math.cos(rad);
            const uy = Math.sin(rad);
            const nx = Math.sin(rad); // outward normal x
            const ny = -Math.cos(rad); // outward normal y

            const blockH = p.compact ? 22 : 28;
            const blockW = p.compact ? 32 : 42;
            const cx = topX + ux * distAlong + nx * (blockH / 2);
            const cy = topY + uy * distAlong + ny * (blockH / 2);

            // Draw rotated block
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rad);
            ctx.fillStyle = pal.blue;
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 1.6;
            ctx.fillRect(-blockW / 2, -blockH / 2, blockW, blockH);
            ctx.strokeRect(-blockW / 2, -blockH / 2, blockW, blockH);
            ctx.restore();

            // Orthogonal axes dashed
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = pal.muted;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(cx - ux * 60, cy - uy * 60);
            ctx.lineTo(cx + ux * 75, cy + uy * 75);
            ctx.moveTo(cx - nx * 60, cy - ny * 60);
            ctx.lineTo(cx + nx * 75, cy + ny * 75);
            ctx.stroke();
            ctx.restore();

            const vecScale = (p.compact ? 42 : 66) / Math.max(12, mg);
            const mgLen = mg * vecScale;
            const nLen = mgCos * vecScale;
            const fLen = fVal * vecScale;
            const sinLen = mgSin * vecScale;

            // Draw real forces + decomposed components with anti-overlap pills
            drawVectorArrow(ctx, cx, cy, 0, mgLen, pal.crimson, `mg=${mg.toFixed(0)}N`, pal, placed, bounds, false, fs);
            drawVectorArrow(ctx, cx, cy, nx * nLen, ny * nLen, pal.jade, `N=${mgCos.toFixed(1)}N`, pal, placed, bounds, false, fs);
            drawVectorArrow(
              ctx,
              cx,
              cy,
              -ux * fLen,
              -uy * fLen,
              pal.amber,
              `${isSliding ? 'f滑' : 'f静'}=${fVal.toFixed(1)}N`,
              pal,
              placed,
              bounds,
              false,
              fs,
            );
            drawVectorArrow(ctx, cx, cy, ux * sinLen, uy * sinLen, pal.blue, `mg·sinθ=${mgSin.toFixed(1)}N`, pal, placed, bounds, true, fs);
            drawVectorArrow(ctx, cx, cy, -nx * nLen, -ny * nLen, pal.olive, `mg·cosθ`, pal, placed, bounds, true, fs);

            // Status HUD pill
            drawNonOverlappingPill(
              ctx,
              `θ=${p.slopeDeg}° tanθ=${Math.tan(rad).toFixed(2)} ${isSliding ? '>' : '≤'} μ=${p.slopeMu.toFixed(2)} | ${isSliding ? `下滑 a=${acc.toFixed(2)}m/s²` : '静止平衡 a=0'}`,
              w * 0.5,
              18,
              isSliding ? pal.crimson : pal.jade,
              pal,
              placed,
              bounds,
              fs,
            );
          }

          // =================================================================
          // 3. FREE FALL & VERTICAL THROW STROBOSCOPIC MOTION
          // =================================================================
          else if (simId === 'vertical') {
            const g = p.vertG;
            const v0 = p.vertV0;
            const tUp = v0 / g;
            const tTotal = 2 * tUp;
            const H = (v0 * v0) / (2 * g);
            const cycle = Math.max(3.2, tTotal + 0.9);
            if (simTimeRef.current > cycle) simTimeRef.current = 0;
            const t = Math.min(simTimeRef.current, tTotal);

            const topPad = 36;
            const botPad = 24;
            const groundY = h - botPad;
            const scaleY = (groundY - topPad) / Math.max(12, H * 1.12);

            // Ground line
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(20, groundY);
            ctx.lineTo(w - 20, groundY);
            ctx.stroke();

            // Apex reference line
            const apexY = groundY - H * scaleY;
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = pal.amber;
            ctx.beginPath();
            ctx.moveTo(20, apexY);
            ctx.lineTo(w - 20, apexY);
            ctx.stroke();
            ctx.restore();

            const dtStrobe = Math.max(0.3, tUp / 4);

            // Left lane: Free fall from H
            if (p.vertMode === 'both' || p.vertMode === 'free') {
              const xFree = p.vertMode === 'both' ? w * 0.30 : w * 0.5;
              const tFallMax = Math.sqrt((2 * H) / g);
              const tFall = Math.min(t, tFallMax);

              // Strobe ghosts & 1:3:5:7 markers
              let prevY = apexY;
              for (let k = 1; k <= 4; k++) {
                const tk = k * dtStrobe;
                if (tk > tFall + 0.01 || tk > tFallMax) break;
                const drop = 0.5 * g * tk * tk;
                const py = apexY + drop * scaleY;
                ctx.fillStyle = pal.blue;
                ctx.globalAlpha = 0.32;
                ctx.beginPath();
                ctx.arc(xFree, py, 5.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;

                if (!p.compact && py - prevY > 14) {
                  ctx.fillStyle = pal.muted;
                  ctx.font = `600 ${fs}px sans-serif`;
                  ctx.fillText(`${2 * k - 1}份`, xFree - 46, (prevY + py) / 2 + 4);
                }
                prevY = py;
              }

              const curDrop = 0.5 * g * tFall * tFall;
              const curY = apexY + curDrop * scaleY;
              ctx.fillStyle = pal.blue;
              ctx.beginPath();
              ctx.arc(xFree, curY, 8, 0, Math.PI * 2);
              ctx.fill();
              drawVectorArrow(ctx, xFree, curY, 0, Math.min(48, g * tFall * 1.6), pal.blue, `自由落体 v=${(g * tFall).toFixed(1)}`, pal, placed, bounds, false, fs);
            }

            // Right lane: Vertical upward throw
            if (p.vertMode === 'both' || p.vertMode === 'throw') {
              const xThrow = p.vertMode === 'both' ? w * 0.68 : w * 0.5;
              // Strobe trace (upward slightly left, downward slightly right to visualize symmetry!)
              for (let tk = 0; tk <= t; tk += dtStrobe) {
                const yM = Math.max(0, v0 * tk - 0.5 * g * tk * tk);
                const py = groundY - yM * scaleY;
                const xOff = tk <= tUp ? -10 : 10;
                ctx.fillStyle = tk <= tUp ? pal.jade : pal.crimson;
                ctx.globalAlpha = 0.35;
                ctx.beginPath();
                ctx.arc(xThrow + xOff, py, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
              }

              const yNow = Math.max(0, v0 * t - 0.5 * g * t * t);
              const vNow = v0 - g * t;
              const pyNow = groundY - yNow * scaleY;
              const xOffNow = t <= tUp ? -10 : 10;

              ctx.fillStyle = vNow >= 0 ? pal.jade : pal.crimson;
              ctx.beginPath();
              ctx.arc(xThrow + xOffNow, pyNow, 8, 0, Math.PI * 2);
              ctx.fill();
              drawVectorArrow(
                ctx,
                xThrow + xOffNow,
                pyNow,
                0,
                Math.max(-46, Math.min(46, -vNow * 1.6)),
                vNow >= 0 ? pal.jade : pal.crimson,
                `上抛 v=${vNow.toFixed(1)}m/s`,
                pal,
                placed,
                bounds,
                false,
                fs,
              );
            }

            drawNonOverlappingPill(
              ctx,
              `最大高度 H=${H.toFixed(1)}m | 上升 t=${tUp.toFixed(2)}s | 1:3:5:7频闪`,
              w * 0.5,
              17,
              pal.amber,
              pal,
              placed,
              bounds,
              fs,
            );
          }

          // =================================================================
          // 4. PROJECTILE MOTION + DUAL PROJECTIONS + tanα = 2tanθ
          // =================================================================
          else if (simId === 'projectile') {
            const g = 10;
            const v0 = p.projV0;
            const H = p.projH;
            const tFlight = Math.sqrt((2 * H) / g);
            const xMax = v0 * tFlight;
            if (simTimeRef.current > tFlight + 1.0) simTimeRef.current = 0;
            const t = Math.min(simTimeRef.current, tFlight);

            const originX = 48;
            const originY = 44;
            const plotW = w - originX - 34;
            const plotH = h - originY - 30;
            const scale = Math.min(plotW / Math.max(15, xMax * 1.08), plotH / Math.max(10, H * 1.08));

            const curX = v0 * t;
            const curY = 0.5 * g * t * t;
            const px = originX + curX * scale;
            const py = originY + curY * scale;

            // Ground & Projection tracks
            const groundY = originY + H * scale;
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(originX - 10, groundY);
            ctx.lineTo(w - 14, groundY);
            ctx.moveTo(originX, originY);
            ctx.lineTo(w - 14, originY); // horizontal shadow rail
            ctx.moveTo(originX, originY);
            ctx.lineTo(originX, groundY); // vertical shadow rail
            ctx.stroke();

            // Full parabolic guide
            ctx.save();
            ctx.strokeStyle = pal.jade;
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i <= 48; i++) {
              const tau = (t * i) / 48;
              const gx = originX + v0 * tau * scale;
              const gy = originY + 0.5 * g * tau * tau * scale;
              if (i === 0) ctx.moveTo(gx, gy);
              else ctx.lineTo(gx, gy);
            }
            ctx.stroke();

            // Projection dashed lines
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = pal.muted;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(px, originY);
            ctx.lineTo(px, py);
            ctx.lineTo(originX, py);
            ctx.stroke();

            // Displacement line (origin -> ball)
            ctx.strokeStyle = pal.blue;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([5, 3]);
            ctx.beginPath();
            ctx.moveTo(originX, originY);
            ctx.lineTo(px, py);
            ctx.stroke();

            // Velocity backward tangent -> exact midpoint (x/2, 0)!
            if (t > 0.12) {
              const midX = originX + (curX / 2) * scale;
              ctx.strokeStyle = pal.amber;
              ctx.lineWidth = 1.5;
              ctx.setLineDash([3, 3]);
              ctx.beginPath();
              ctx.moveTo(midX, originY);
              ctx.lineTo(px, py);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = pal.amber;
              ctx.beginPath();
              ctx.arc(midX, originY, 4, 0, Math.PI * 2);
              ctx.fill();
              if (!p.compact) {
                drawNonOverlappingPill(ctx, '中点 x/2', midX, originY - 14, pal.amber, pal, placed, bounds, fs);
              }
            }
            ctx.restore();

            // Horizontal shadow ball (uniform v0)
            ctx.fillStyle = pal.blue;
            ctx.beginPath();
            ctx.arc(px, originY, 5.5, 0, Math.PI * 2);
            ctx.fill();

            // Vertical shadow ball (free fall)
            ctx.fillStyle = pal.crimson;
            ctx.beginPath();
            ctx.arc(originX, py, 5.5, 0, Math.PI * 2);
            ctx.fill();

            // Main projectile ball
            ctx.fillStyle = pal.jade;
            ctx.beginPath();
            ctx.arc(px, py, 7.5, 0, Math.PI * 2);
            ctx.fill();

            const vy = g * t;
            const vScale = p.compact ? 1.4 : 2.1;
            drawVectorArrow(ctx, px, py, v0 * vScale, 0, pal.blue, `vx=${v0.toFixed(0)}`, pal, placed, bounds, true, fs);
            drawVectorArrow(ctx, px, py, 0, vy * vScale, pal.crimson, `vy=${vy.toFixed(1)}`, pal, placed, bounds, true, fs);
            drawVectorArrow(ctx, px, py, v0 * vScale, vy * vScale, pal.amber, `v`, pal, placed, bounds, false, fs);

            const tanTheta = curX > 0.05 ? curY / curX : 0;
            const tanAlpha = vy / v0;
            drawNonOverlappingPill(
              ctx,
              `tanα=${tanAlpha.toFixed(2)} = 2×tanθ(${tanTheta.toFixed(2)}) | t=${t.toFixed(2)}s`,
              w * 0.54,
              17,
              pal.jade,
              pal,
              placed,
              bounds,
              fs,
            );
          }

          // =================================================================
          // 5. VERTICAL CIRCULAR MOTION (ROPE vs ROD TOGGLE)
          // =================================================================
          else if (simId === 'circular') {
            const g = 10;
            const R = p.circR;
            const vBot = p.circV0;
            const m = 1;
            const cx = w * 0.48;
            const cy = h * 0.55;
            const rPx = Math.min(w * 0.30, h * 0.34);

            // Check critical condition at top
            const vTopSq = vBot * vBot - 4 * g * R;
            const vCritRope = Math.sqrt(g * R);
            const canPassTopRope = vTopSq >= g * R;
            const canPassTopRod = vTopSq >= 0;

            // Compute angle theta from bottom (theta = 0 at bottom, pi at top)
            // Use smooth energy-aware angular integration approximation
            const baseOmega = Math.max(1.2, vBot / (R * 1.4));
            const rawAngle = (simTimeRef.current * baseOmega) % (Math.PI * 2);

            let theta = rawAngle;
            let slackWarning = false;

            if (p.circType === 'rope' && !canPassTopRope) {
              // Rope slackens when cos(theta_from_top) gives T = 0 => h = (vBot^2 + gR)/(3g)
              const hDetach = Math.min(2 * R, (vBot * vBot + g * R) / (3 * g));
              const maxCos = Math.max(-1, Math.min(1, 1 - hDetach / R));
              const maxTheta = Math.acos(maxCos); // angle from bottom
              // Oscillate or pause near detachment to highlight slackening!
              theta = Math.min(rawAngle % (maxTheta + 0.6), maxTheta);
              if (theta >= maxTheta - 0.05) slackWarning = true;
            } else if (p.circType === 'rod' && !canPassTopRod) {
              const hMax = Math.min(2 * R, (vBot * vBot) / (2 * g));
              const maxTheta = Math.acos(Math.max(-1, Math.min(1, 1 - hMax / R)));
              theta = maxTheta * Math.sin(simTimeRef.current * 2.2);
            }

            // Screen position: bottom is (cx, cy + rPx), counterclockwise
            const bx = cx + rPx * Math.sin(theta);
            const by = cy + rPx * Math.cos(theta);
            const hNow = R * (1 - Math.cos(theta));
            const vSqNow = Math.max(0, vBot * vBot - 2 * g * hNow);
            const vNow = Math.sqrt(vSqNow);

            // Radial inward force T (positive = inward pull, negative = outward rod support)
            // T - mg*cos(theta) = m v^2 / R => T = m v^2 / R + mg cos(theta)
            const radialForce = (m * vSqNow) / R + m * g * Math.cos(theta);
            const fCentripetal = (m * vSqNow) / R;

            // Draw circle track
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = pal.muted;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // Draw rope or rigid rod
            ctx.strokeStyle = p.circType === 'rod' ? pal.amber : slackWarning ? pal.crimson : pal.ink;
            ctx.lineWidth = p.circType === 'rod' ? 4.5 : 2;
            if (p.circType === 'rope' && slackWarning) ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.setLineDash([]);

            // Pivot O
            ctx.fillStyle = pal.ink;
            ctx.beginPath();
            ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
            ctx.fill();

            // Bob
            ctx.fillStyle = slackWarning ? pal.crimson : pal.jade;
            ctx.beginPath();
            ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
            ctx.fill();

            // Vectors
            const fScale = p.compact ? 1.2 : 1.7;
            drawVectorArrow(ctx, bx, by, 0, Math.min(52, m * g * fScale * 2), pal.crimson, `mg=${(m * g).toFixed(0)}N`, pal, placed, bounds, false, fs);

            // Inward unit vector
            const inX = (cx - bx) / rPx;
            const inY = (cy - by) / rPx;
            const forceMagPx = Math.min(62, Math.abs(radialForce) * fScale);
            if (Math.abs(radialForce) > 0.3) {
              const dirSign = radialForce >= 0 ? 1 : -1;
              const label =
                radialForce >= 0
                  ? `${p.circType === 'rope' ? 'T拉力' : '杆拉力'}=${radialForce.toFixed(1)}N`
                  : `杆支持力=${Math.abs(radialForce).toFixed(1)}N`;
              drawVectorArrow(
                ctx,
                bx,
                by,
                inX * dirSign * forceMagPx,
                inY * dirSign * forceMagPx,
                radialForce >= 0 ? pal.blue : pal.amber,
                label,
                pal,
                placed,
                bounds,
                false,
                fs,
              );
            }

            // Velocity tangent vector
            const tanX = Math.cos(theta);
            const tanY = -Math.sin(theta);
            drawVectorArrow(ctx, bx, by, tanX * Math.min(48, vNow * 4.5), tanY * Math.min(48, vNow * 4.5), pal.jade, `v=${vNow.toFixed(1)}`, pal, placed, bounds, true, fs);

            const statusStr =
              p.circType === 'rope'
                ? canPassTopRope
                  ? `轻绳过顶 OK (v顶=${Math.sqrt(vTopSq).toFixed(1)} ≥ √gR=${vCritRope.toFixed(1)})`
                  : `轻绳未达 √(5gR)! 最高点前绳松脱`
                : canPassTopRod
                  ? `轻杆过顶 OK (v顶=${Math.sqrt(vTopSq).toFixed(1)}m/s, F向=${fCentripetal.toFixed(1)}N)`
                  : `轻杆动能不足 2mgR，往复摆动`;

            drawNonOverlappingPill(
              ctx,
              statusStr,
              w * 0.5,
              18,
              slackWarning ? pal.crimson : pal.jade,
              pal,
              placed,
              bounds,
              fs,
            );
          }

          // =================================================================
          // 6. CHARGED PARTICLE ACCELERATION + DEFLECTION IN UNIFORM E-FIELD
          // =================================================================
          else if (simId === 'efield') {
            const U1 = p.efU1;
            const U2 = p.efU2;
            const L = p.efL; // cm
            const d = p.efD; // cm

            // Exact dimensionless deflection ratios (independent of q/m!)
            const yExitCm = (U2 * L * L) / (4 * U1 * d);
            const tanPhi = (U2 * L) / (2 * U1 * d);
            const hitPlate = yExitCm > d / 2;

            // Layout zones: [accZone] [deflectPlates] [driftZone -> screen]
            const midY = h * 0.54;
            const accX0 = 26;
            const accX1 = w * 0.24;
            const plateX0 = accX1 + 12;
            const plateW = w * 0.36;
            const plateX1 = plateX0 + plateW;
            const screenX = w - 24;

            const halfPlatePx = Math.min(h * 0.28, 52 + d * 4);
            const cmToPxY = halfPlatePx / (d / 2);

            // Acceleration zone plates
            ctx.strokeStyle = pal.blue;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(accX0, midY - halfPlatePx * 0.7);
            ctx.lineTo(accX0, midY + halfPlatePx * 0.7);
            ctx.moveTo(accX1, midY - halfPlatePx * 0.7);
            ctx.lineTo(accX1, midY - 8);
            ctx.moveTo(accX1, midY + 8);
            ctx.lineTo(accX1, midY + halfPlatePx * 0.7);
            ctx.stroke();

            // Deflection plates (top +, bottom -)
            ctx.fillStyle = pal.crimson;
            ctx.fillRect(plateX0, midY - halfPlatePx - 6, plateW, 6);
            ctx.fillStyle = pal.blue;
            ctx.fillRect(plateX0, midY + halfPlatePx, plateW, 6);

            // Uniform downward E-field lines inside plates
            ctx.save();
            ctx.strokeStyle = pal.muted;
            ctx.globalAlpha = 0.35;
            ctx.lineWidth = 1;
            for (let i = 1; i <= 5; i++) {
              const ex = plateX0 + (plateW * i) / 6;
              ctx.beginPath();
              ctx.moveTo(ex, midY - halfPlatePx + 4);
              ctx.lineTo(ex, midY + halfPlatePx - 4);
              ctx.stroke();
            }
            ctx.restore();

            // Center axis
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = pal.muted;
            ctx.beginPath();
            ctx.moveTo(accX0, midY);
            ctx.lineTo(screenX, midY);
            ctx.stroke();
            ctx.restore();

            // Fluorescent screen
            ctx.strokeStyle = pal.jade;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(screenX, midY - halfPlatePx * 1.4);
            ctx.lineTo(screenX, midY + halfPlatePx * 1.4);
            ctx.stroke();

            // Compute animation progress u in [0, 1]
            const cycle = 3.2;
            if (simTimeRef.current > cycle) simTimeRef.current = 0;
            const u = simTimeRef.current / cycle;

            // Draw full reference path
            const hitRatio = hitPlate ? Math.sqrt((d / 2) / yExitCm) : 1;
            const endPlateX = plateX0 + plateW * hitRatio;
            const endPlateY = midY + Math.min(d / 2, yExitCm) * cmToPxY;

            ctx.save();
            ctx.strokeStyle = pal.amber;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(accX0 + 4, midY);
            ctx.lineTo(plateX0, midY);
            for (let i = 1; i <= 32; i++) {
              const s = (hitRatio * i) / 32;
              const px = plateX0 + plateW * s;
              const py = midY + yExitCm * s * s * cmToPxY;
              ctx.lineTo(px, py);
            }
            if (!hitPlate) {
              const driftPx = screenX - plateX1;
              const slopePx = (2 * yExitCm * cmToPxY) / plateW;
              ctx.lineTo(screenX, endPlateY + slopePx * driftPx);
            }
            ctx.stroke();

            // Backward extension passing through exact midpoint (L/2, 0)!
            if (!hitPlate) {
              const plateMidX = plateX0 + plateW / 2;
              ctx.setLineDash([4, 3]);
              ctx.strokeStyle = pal.jade;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(plateMidX, midY);
              ctx.lineTo(plateX1, endPlateY);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = pal.jade;
              ctx.beginPath();
              ctx.arc(plateMidX, midY, 4, 0, Math.PI * 2);
              ctx.fill();
              if (!p.compact) {
                drawNonOverlappingPill(ctx, '板心 (L/2, 0)', plateMidX, midY - 16, pal.jade, pal, placed, bounds, fs);
              }
            }
            ctx.restore();

            // Animated particle along the 3 segments
            let partX = accX0 + 4;
            let partY = midY;
            if (u < 0.25) {
              const k = u / 0.25;
              partX = accX0 + 4 + (plateX0 - accX0 - 4) * k * k; // uniformly accelerated!
            } else if (u < 0.72) {
              const s = ((u - 0.25) / 0.47) * hitRatio;
              partX = plateX0 + plateW * s;
              partY = midY + yExitCm * s * s * cmToPxY;
            } else if (!hitPlate) {
              const k = (u - 0.72) / 0.28;
              const driftPx = screenX - plateX1;
              const slopePx = (2 * yExitCm * cmToPxY) / plateW;
              partX = plateX1 + driftPx * k;
              partY = endPlateY + slopePx * driftPx * k;
            } else {
              partX = endPlateX;
              partY = endPlateY;
            }

            ctx.fillStyle = hitPlate ? pal.crimson : pal.amber;
            ctx.beginPath();
            ctx.arc(partX, partY, 6.5, 0, Math.PI * 2);
            ctx.fill();

            if (!p.compact) {
              drawNonOverlappingPill(ctx, `加速区 U1=${U1}V`, (accX0 + accX1) / 2, midY + halfPlatePx + 14, pal.blue, pal, placed, bounds, fs);
              drawNonOverlappingPill(ctx, `偏转区 U2=${U2}V`, plateX0 + plateW / 2, midY - halfPlatePx - 20, pal.crimson, pal, placed, bounds, fs);
            }

            drawNonOverlappingPill(
              ctx,
              hitPlate
                ? `撞极板! y=${yExitCm.toFixed(2)}cm > d/2=${(d / 2).toFixed(1)}cm`
                : `y=${yExitCm.toFixed(2)}cm | tanφ=${tanPhi.toFixed(2)} (与q/m无关)`,
              w * 0.5,
              18,
              hitPlate ? pal.crimson : pal.jade,
              pal,
              placed,
              bounds,
              fs,
            );
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [simId]);

  const meta = PHYSICS_SIM_META.find((m) => m.id === simId) || PHYSICS_SIM_META[0];

  return (
    <div className={`sim-card ${compact ? 'sim-card-compact' : 'sim-card-full'}`}>
      <div className="sim-card-head">
        <div>
          <div className="sim-card-title">{compact ? meta.shortTitle : meta.title}</div>
          {!compact && <div className="sim-card-sub">{meta.subtitle}</div>}
        </div>
        <div className="sim-transport">
          <button
            type="button"
            className="mini-tool-btn"
            onClick={() => setPlaying((v) => !v)}
            title={playing ? '暂停' : '播放'}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            type="button"
            className={`mini-tool-btn ${slowMo ? 'active' : ''}`}
            onClick={() => setSlowMo((v) => !v)}
            title="0.5×慢放观察细节"
          >
            <Gauge size={14} />
            <span>0.5×</span>
          </button>
          <button type="button" className="mini-tool-btn" onClick={resetSim} title="重播">
            <RotateCcw size={14} />
          </button>
          {compact && onExpand && (
            <button type="button" className="mini-tool-btn active" onClick={onExpand} title="放大调参">
              <Maximize2 size={14} />
              <span>调参</span>
            </button>
          )}
        </div>
      </div>

      <div
        ref={wrapRef}
        className={`sim-canvas-box ${compact ? 'sim-canvas-compact' : 'sim-canvas-full'}`}
      >
        <canvas ref={canvasRef} />
      </div>

      {!compact && (
        <div className="sim-controls-grid">
          {simId === 'chase' && (
            <>
              <label className="slider-item">
                <span>A初速 vₐ = {chaseVa} m/s</span>
                <input type="range" min={8} max={24} step={1} value={chaseVa} onChange={(e) => { setChaseVa(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>A加速度 aₐ = {chaseAa} m/s²</span>
                <input type="range" min={-5} max={2} step={0.5} value={chaseAa} onChange={(e) => { setChaseAa(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>B匀速 vᵦ = {chaseVb} m/s</span>
                <input type="range" min={2} max={14} step={1} value={chaseVb} onChange={(e) => { setChaseVb(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>初始间距 x₀ = {chaseGap} m</span>
                <input type="range" min={8} max={45} step={1} value={chaseGap} onChange={(e) => { setChaseGap(+e.target.value); simTimeRef.current = 0; }} />
              </label>
            </>
          )}

          {simId === 'slope' && (
            <>
              <label className="slider-item">
                <span>斜面倾角 θ = {slopeDeg}°</span>
                <input type="range" min={8} max={58} step={1} value={slopeDeg} onChange={(e) => { setSlopeDeg(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>动摩擦因数 μ = {slopeMu.toFixed(2)}</span>
                <input type="range" min={0} max={1.0} step={0.05} value={slopeMu} onChange={(e) => { setSlopeMu(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>物块质量 m = {slopeMass} kg</span>
                <input type="range" min={1} max={5} step={0.5} value={slopeMass} onChange={(e) => setSlopeMass(+e.target.value)} />
              </label>
            </>
          )}

          {simId === 'vertical' && (
            <>
              <label className="slider-item">
                <span>上抛初速 v₀ = {vertV0} m/s</span>
                <input type="range" min={12} max={32} step={1} value={vertV0} onChange={(e) => { setVertV0(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>重力加速度 g = {vertG} m/s²</span>
                <input type="range" min={6} max={14} step={1} value={vertG} onChange={(e) => { setVertG(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <div className="segmented-inline">
                {(['both', 'free', 'throw'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`seg-btn ${vertMode === m ? 'active' : ''}`}
                    onClick={() => { setVertMode(m); simTimeRef.current = 0; }}
                  >
                    {m === 'both' ? '双轨对比' : m === 'free' ? '仅自由落体' : '仅竖直上抛'}
                  </button>
                ))}
              </div>
            </>
          )}

          {simId === 'projectile' && (
            <>
              <label className="slider-item">
                <span>水平初速 v₀ = {projV0} m/s</span>
                <input type="range" min={6} max={28} step={1} value={projV0} onChange={(e) => { setProjV0(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>抛出高度 h = {projH} m</span>
                <input type="range" min={12} max={45} step={1} value={projH} onChange={(e) => { setProjH(+e.target.value); simTimeRef.current = 0; }} />
              </label>
            </>
          )}

          {simId === 'circular' && (
            <>
              <div className="segmented-inline">
                <button
                  type="button"
                  className={`seg-btn ${circType === 'rope' ? 'active' : ''}`}
                  onClick={() => { setCircType('rope'); simTimeRef.current = 0; }}
                >
                  轻绳模型 (v顶 ≥ √gR)
                </button>
                <button
                  type="button"
                  className={`seg-btn ${circType === 'rod' ? 'active' : ''}`}
                  onClick={() => { setCircType('rod'); simTimeRef.current = 0; }}
                >
                  轻杆模型 (v顶 ≥ 0)
                </button>
              </div>
              <label className="slider-item">
                <span>最低点初速 v底 = {circV0.toFixed(1)} m/s</span>
                <input type="range" min={4.5} max={12.0} step={0.2} value={circV0} onChange={(e) => { setCircV0(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>轨道半径 R = {circR.toFixed(1)} m</span>
                <input type="range" min={0.6} max={2.0} step={0.1} value={circR} onChange={(e) => { setCircR(+e.target.value); simTimeRef.current = 0; }} />
              </label>
            </>
          )}

          {simId === 'efield' && (
            <>
              <label className="slider-item">
                <span>加速电压 U₁ = {efU1} V</span>
                <input type="range" min={100} max={500} step={20} value={efU1} onChange={(e) => { setEfU1(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>偏转电压 U₂ = {efU2} V</span>
                <input type="range" min={20} max={240} step={10} value={efU2} onChange={(e) => { setEfU2(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>极板长度 L = {efL} cm</span>
                <input type="range" min={6} max={18} step={1} value={efL} onChange={(e) => { setEfL(+e.target.value); simTimeRef.current = 0; }} />
              </label>
              <label className="slider-item">
                <span>极板间距 d = {efD} cm</span>
                <input type="range" min={3} max={10} step={0.5} value={efD} onChange={(e) => { setEfD(+e.target.value); simTimeRef.current = 0; }} />
              </label>
            </>
          )}
        </div>
      )}
    </div>
  );
};
