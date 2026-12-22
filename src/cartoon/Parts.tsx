// Flat 2D cartoon parts drawn in SVG: thick outlines, flat colours, expressive faces.
import React from "react";

export const INK = "#1a1423";
const OUT = 8;

export type Face = {
  eyes?: "open" | "wide" | "closed" | "half" | "squint";
  brow?: number;      // degrees: + angry, - worried
  browY?: number;
  mouth?: "smile" | "o" | "flat" | "grimace" | "frown" | "talk" | "smug" | "grin";
  open?: number;      // 0..1 for talk / o
  blush?: number;
  look?: [number, number];
  sweat?: number;
  blink?: number;     // 1 open, 0 closed
};

// Stroke with an outline: draw the path twice, wide dark then the colour on top.
export const Stroke: React.FC<{ d: string; color: string; w: number }> = ({ d, color, w }) => (
  <>
    <path d={d} stroke={INK} strokeWidth={w + OUT * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </>
);

const Eye: React.FC<{ x: number; f: Face }> = ({ x, f }) => {
  const kind = f.eyes ?? "open";
  const bl = f.blink ?? 1;
  const [lx, ly] = f.look ?? [0, 0];
  if (kind === "closed" || bl < 0.15) return <path d={`M ${x - 26} -2 Q ${x} 14 ${x + 26} -2`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
  if (kind === "squint") {
    const s = x < 0 ? 1 : -1;
    return <path d={`M ${x - 22 * s} -16 L ${x + 18 * s} 0 L ${x - 22 * s} 16`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  }
  const rx = kind === "wide" ? 34 : 29, ry = (kind === "wide" ? 42 : kind === "half" ? 20 : 35) * bl;
  const pr = kind === "wide" ? 9 : 13;
  return (
    <g>
      <ellipse cx={x} cy={0} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={6} />
      <circle cx={x + lx * 11} cy={ly * 12 + (kind === "half" ? 4 : 0)} r={Math.min(pr, ry * 0.8)} fill={INK} />
      <circle cx={x + lx * 11 + 4} cy={ly * 12 - 5} r={3.5} fill="#fff" />
      {kind === "half" && <path d={`M ${x - rx - 2} -6 L ${x + rx + 2} -6`} stroke={INK} strokeWidth={7} strokeLinecap="round" />}
    </g>
  );
};

const Mouth: React.FC<{ f: Face; y: number }> = ({ f, y }) => {
  const m = f.mouth ?? "smile", o = f.open ?? 0.5;
  switch (m) {
    case "o": return <ellipse cx={0} cy={y} rx={12 + 6 * o} ry={14 + 14 * o} fill="#6d1b27" stroke={INK} strokeWidth={6} />;
    case "talk": return <ellipse cx={0} cy={y} rx={22} ry={5 + 16 * o} fill="#6d1b27" stroke={INK} strokeWidth={6} />;
    case "flat": return <path d={`M -24 ${y} L 24 ${y}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
    case "frown": return <path d={`M -28 ${y + 10} Q 0 ${y - 14} 28 ${y + 10}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
    case "smug": return <path d={`M -28 ${y + 2} Q 8 ${y + 20} 34 ${y - 10}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
    case "grimace":
      return (
        <g>
          <rect x={-44} y={y - 15} width={88} height={30} rx={12} fill="#fff" stroke={INK} strokeWidth={6} />
          {[-22, 0, 22].map((k) => <line key={k} x1={k} y1={y - 14} x2={k} y2={y + 14} stroke={INK} strokeWidth={4} />)}
          <line x1={-42} y1={y} x2={42} y2={y} stroke={INK} strokeWidth={4} />
        </g>
      );
    case "grin":
      return <path d={`M -46 ${y - 8} Q 0 ${y + 46} 46 ${y - 8} Z`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
    default:
      return <path d={`M -38 ${y - 6} Q 0 ${y + 40} 38 ${y - 6} Q 0 ${y + 8} -38 ${y - 6} Z`} fill="#6d1b27" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  }
};

const Brows: React.FC<{ f: Face; dx: number; y: number }> = ({ f, dx, y }) => {
  const a = f.brow ?? 0, by = y + (f.browY ?? 0);
  return (
    <g>
      <line x1={-dx - 24} y1={by} x2={-dx + 24} y2={by} stroke={INK} strokeWidth={13} strokeLinecap="round" transform={`rotate(${a} ${-dx} ${by})`} />
      <line x1={dx - 24} y1={by} x2={dx + 24} y2={by} stroke={INK} strokeWidth={13} strokeLinecap="round" transform={`rotate(${-a} ${dx} ${by})`} />
    </g>
  );
};

export const Sweat: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <path transform={`translate(${x} ${y + k * 40}) scale(${0.6 + 0.4 * k})`} d="M 0 -30 C 18 -5 22 10 0 22 C -22 10 -18 -5 0 -30 Z" fill="#7fd3ff" stroke={INK} strokeWidth={5} opacity={k > 0.97 ? 0 : 1} />
);

export type Look = { skin: string; hair: string; shirt: string; pants?: string; glasses?: boolean; hairStyle?: "messy" | "side" | "curly" };

export const Head: React.FC<{ look: Look; f: Face }> = ({ look, f }) => (
  <g>
    <circle cx={-114} cy={14} r={24} fill={look.skin} stroke={INK} strokeWidth={OUT} />
    <circle cx={114} cy={14} r={24} fill={look.skin} stroke={INK} strokeWidth={OUT} />
    <circle cx={0} cy={0} r={115} fill={look.skin} stroke={INK} strokeWidth={OUT} />
    {look.hairStyle === "side" ? (
      <path d="M -112 -10 C -125 -95 -40 -150 30 -138 C 100 -128 128 -70 112 -10 C 70 -70 0 -90 -112 -10 Z" fill={look.hair} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
    ) : look.hairStyle === "curly" ? (
      <g fill={look.hair} stroke={INK} strokeWidth={OUT}>
        {[[-80, -70], [-40, -105], [5, -118], [50, -105], [88, -70], [-100, -25], [102, -25]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={38} />)}
      </g>
    ) : (
      <path d="M -110 -20 C -132 -110 -62 -152 -20 -130 C 2 -168 62 -160 72 -126 C 122 -132 136 -60 110 -20 C 92 -62 52 -72 22 -60 C -10 -82 -62 -72 -110 -20 Z" fill={look.hair} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
    )}
    <ellipse cx={-74} cy={42} rx={24} ry={13} fill="#ff7b8a" opacity={0.15 + 0.75 * (f.blush ?? 0)} />
    <ellipse cx={74} cy={42} rx={24} ry={13} fill="#ff7b8a" opacity={0.15 + 0.75 * (f.blush ?? 0)} />
    <g transform="translate(0 -8)"><Eye x={-44} f={f} /><Eye x={44} f={f} /></g>
    {look.glasses && (
      <g fill="none" stroke={INK} strokeWidth={7}>
        <rect x={-84} y={-44} width={78} height={66} rx={16} /><rect x={6} y={-44} width={78} height={66} rx={16} /><line x1={-6} y1={-14} x2={6} y2={-14} />
      </g>
    )}
    <Brows f={f} dx={44} y={-62} />
    <Mouth f={f} y={60} />
    {(f.sweat ?? 0) > 0 && <Sweat x={104} y={-60} k={(f.sweat ?? 0) % 1} />}
  </g>
);

// Upper body + head. Arm angles in degrees from hanging down (+ = raised outward); wave adds a forearm swing.
export type Arms = { l: number; r: number; lf?: number; rf?: number };
const arm = (side: number, up: number, fore: number) => {
  const a = ((up * side) * Math.PI) / 180, sx = 96 * side, sy = 190;
  const ex = sx + Math.sin(a) * 105, ey = sy + Math.cos(a) * 105;
  const b = a + (fore * side * Math.PI) / 180;
  const hx = ex + Math.sin(b) * 95, hy = ey + Math.cos(b) * 95;
  return { sx, sy, ex, ey, hx, hy };
};

export const Body: React.FC<{ look: Look; arms: Arms; legs?: boolean; children?: React.ReactNode }> = ({ look, arms, legs, children }) => {
  const L = arm(-1, arms.l, arms.lf ?? 0), R = arm(1, arms.r, arms.rf ?? 0);
  return (
    <g>
      {legs && (
        <g>
          <Stroke d="M -48 420 L -58 620" color={look.pants ?? "#3b3f58"} w={52} />
          <Stroke d="M 48 420 L 58 620" color={look.pants ?? "#3b3f58"} w={52} />
          <ellipse cx={-70} cy={640} rx={48} ry={24} fill="#2a2230" stroke={INK} strokeWidth={OUT} />
          <ellipse cx={70} cy={640} rx={48} ry={24} fill="#2a2230" stroke={INK} strokeWidth={OUT} />
        </g>
      )}
      <path d="M -112 168 Q -120 150 -80 138 L 80 138 Q 120 150 112 168 L 128 440 Q 0 470 -128 440 Z" fill={look.shirt} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
      <path d="M -40 138 Q 0 178 40 138" fill="none" stroke={INK} strokeWidth={6} />
      {[L, R].map((A, i) => (
        <g key={i}>
          <Stroke d={`M ${A.sx} ${A.sy} L ${A.ex} ${A.ey}`} color={look.shirt} w={50} />
          <Stroke d={`M ${A.ex} ${A.ey} L ${A.hx} ${A.hy}`} color={look.skin} w={36} />
          <circle cx={A.hx} cy={A.hy} r={27} fill={look.skin} stroke={INK} strokeWidth={OUT} />
        </g>
      ))}
      {children}
    </g>
  );
};

export const hands = (arms: Arms) => ({ l: arm(-1, arms.l, arms.lf ?? 0), r: arm(1, arms.r, arms.rf ?? 0) });

// The brain: merged lobes (outline drawn under the fill), folds, face, tiny arms.
const LOBES: [number, number, number][] = [[-72, -18, 70], [0, -52, 76], [72, -18, 70], [-52, 42, 64], [52, 42, 64], [0, 34, 70]];
export const Brain: React.FC<{ f: Face; arms?: [number, number]; color?: string; children?: React.ReactNode }> = ({ f, arms = [20, 20], color = "#f59ac0" }) => (
  <g>
    {[-1, 1].map((s) => {
      const a = ((arms[s < 0 ? 0 : 1] * s) * Math.PI) / 180;
      return <Stroke key={s} d={`M ${120 * s} 30 L ${120 * s + Math.sin(a) * 70 + 20 * s} ${30 + Math.cos(a) * 70}`} color={color} w={20} />;
    })}
    {LOBES.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + OUT} fill={INK} />)}
    {LOBES.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r} fill={color} />)}
    <g stroke="#c2577f" strokeWidth={7} fill="none" strokeLinecap="round">
      <path d="M 0 -122 Q -12 -90 0 -70" />
      <path d="M -118 -30 Q -95 -62 -66 -48" /><path d="M 118 -30 Q 95 -62 66 -48" />
      <path d="M -40 -95 Q -20 -80 -38 -60" /><path d="M 40 -95 Q 20 -80 38 -60" />
      <path d="M -100 60 Q -80 40 -60 68" /><path d="M 100 60 Q 80 40 60 68" />
    </g>
    <g transform="translate(0 8) scale(0.78)">
      <g transform="translate(0 -8)"><Eye x={-44} f={f} /><Eye x={44} f={f} /></g>
      <Brows f={f} dx={44} y={-58} />
      <Mouth f={f} y={56} />
      <ellipse cx={-80} cy={34} rx={20} ry={11} fill="#ff5c8a" opacity={0.25 + 0.6 * (f.blush ?? 0)} />
      <ellipse cx={80} cy={34} rx={20} ry={11} fill="#ff5c8a" opacity={0.25 + 0.6 * (f.blush ?? 0)} />
    </g>
  </g>
);

export const Bubble: React.FC<{ w: number; h: number; tail: [number, number]; children?: React.ReactNode }> = ({ w, h, tail, children }) => (
  <g>
    <circle cx={tail[0]} cy={tail[1]} r={14} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={tail[0] * 0.65} cy={tail[1] * 0.65 + h * 0.18} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(w, h) / 2.2} fill="#fff" stroke={INK} strokeWidth={8} />
    {children}
  </g>
);

export const Squiggles: React.FC<{ t: number; color?: string }> = ({ t, color = "#ff4d3d" }) => (
  <g stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {[0, 1, 2].map((i) => {
      const j = Math.sin(t * 40 + i * 2) * 4;
      return <path key={i} transform={`translate(${i * 34 + j} ${i * 18})`} d="M 0 0 l 12 -18 l 12 18 l 12 -18 l 12 18 l 12 -18" />;
    })}
  </g>
);

export const Heart: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <path transform={`scale(${s})`} d="M 0 30 C -60 -10 -40 -60 0 -30 C 40 -60 60 -10 0 30 Z" fill="#ff4d6d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
);
export const Star: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = "#ffd23f" }) => {
  const pts = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 20 : 46, a = (i * Math.PI) / 5 - Math.PI / 2; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ");
  return <polygon transform={`scale(${s})`} points={pts} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
};
export const Check: React.FC = () => (
  <g><circle r={26} fill="#3ccf6e" stroke={INK} strokeWidth={5} /><path d="M -12 0 L -3 10 L 14 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
