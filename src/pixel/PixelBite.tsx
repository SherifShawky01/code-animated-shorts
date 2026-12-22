// "Why mosquito bites itch" — pixel-art skin cross-section, drawn on a 180x320 canvas every frame.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";

const { fontFamily } = loadFont();
export const PX_W = 180, PX_H = 320, FPS = 30, DURATION = 31;
const S = 6; // screen pixels per art pixel
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const SURF = 100, DERM = 134, FAT = 252, VES = 196;

// timeline (seconds)
const T = { land: 3.2, pierce: [3.6, 7.0], saliva: [7.0, 11.5], drink: [8.5, 12.5], leave: [12.8, 14.6], mast: [14.8, 18.5], swell: [18.5, 23.5], itch: [23.0, 28.0], end: 28.0 };

export function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const bumpAt = (x: number, t: number) => 13 * r01(t, T.swell[0], T.swell[1]) * Math.exp(-((x - 90) ** 2) / 900);

function drawBite(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // air
  px(0, 0, PX_W, PX_H, "#0d1330");
  const dust = rng(5);
  for (let i = 0; i < 40; i++) { const x = dust() * PX_W, y = (dust() * SURF + t * (2 + dust() * 4)) % SURF; px(x, y, 1, 1, i % 3 ? "#28336b" : "#3b4a8f"); }

  // fat layer
  px(0, FAT, PX_W, PX_H - FAT, "#c9a640");
  const fr = rng(11);
  for (let y = FAT + 6, row = 0; y < PX_H + 10; y += 13, row++) for (let x = (row % 2) * 7 - 4; x < PX_W + 10; x += 15) {
    const w = 12 + fr() * 3;
    c.fillStyle = "#f2d06b"; c.beginPath(); c.ellipse(x, y, w / 2, 6, 0, 0, Math.PI * 2); c.fill();
    px(x - 3, y - 3, 2, 1, "#fff1b0");
  }
  // dermis with collagen waves
  const dermTop = (x: number) => DERM + bumpAt(x, t) * -0.6;
  for (let x = 0; x < PX_W; x++) px(x, dermTop(x), 1, FAT - dermTop(x), "#e58b8b");
  for (let k = 0; k < 9; k++) for (let x = 0; x < PX_W; x += 1) {
    const y = DERM + 10 + k * 13 + Math.sin(x * 0.12 + k * 1.3) * 2.5;
    if (Math.abs(y - VES) > 13 && (x + k * 7) % 11 < 7) px(x, y, 1, 1, "#d06d72");
  }
  // nerve fibres (white) from the fat up to the epidermis
  const nerves = [[34, 0.9], [146, 1.4]];
  const nervePt = (n: number, s: number) => { const [x0, ph] = nerves[n]; return [x0 + Math.sin(s * 6 + ph) * 6 + s * (n ? -18 : 18), FAT - s * (FAT - DERM - 6)]; };
  for (let n = 0; n < 2; n++) for (let s = 0; s <= 1; s += 0.004) { const [x, y] = nervePt(n, s); px(x, y, 2, 1, "#f6efe4"); }
  // blood vessel
  const widen = r01(t, T.swell[0], T.swell[0] + 2.5);
  const half = 8 + 4 * widen;
  px(0, VES - half - 2, PX_W, 2, "#8c1d24"); px(0, VES + half, PX_W, 2, "#8c1d24");
  px(0, VES - half, PX_W, half * 2, "#6b0f17");
  const rb = rng(21);
  for (let i = 0; i < 34; i++) {
    const x = ((rb() * PX_W + t * (24 + rb() * 10)) % (PX_W + 10)) - 5, y = VES + (rb() - 0.5) * (half * 1.4);
    px(x - 2, y - 1, 5, 3, "#e8343c"); px(x - 1, y, 3, 1, "#b5121c");
  }
  // fluid leaking from the widened vessel (bump)
  if (t > T.swell[0]) {
    const lk = rng(31), amt = r01(t, T.swell[0], T.swell[1]);
    for (let i = 0; i < 160 * amt; i++) {
      const a = lk() * Math.PI * 2, d = lk() * 45 * amt;
      const x = 90 + Math.cos(a) * d * 1.3, y = VES - half - 3 - Math.abs(Math.sin(a)) * d * 1.1 + Math.sin(t * 3 + i) * 1;
      if (y > DERM - 8) px(x, y, 1, 1, "#9fd6ff");
    }
  }
  // mast cells -> burst into histamine
  const mast = [[52, 160], [72, 232], [118, 166], [146, 228], [96, 244]];
  mast.forEach(([mx, my], i) => {
    const b = r01(t, T.mast[0] + i * 0.4, T.mast[0] + i * 0.4 + 1.2);
    if (b < 1) {
      const r = 6 + b * 3;
      c.fillStyle = "#7b3fb0"; c.beginPath(); c.arc(mx, my, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#a868e0"; c.beginPath(); c.arc(mx - 1, my - 1, r - 2, 0, Math.PI * 2); c.fill();
      px(mx - 1, my - 1, 3, 3, "#3c1f5c");
      const g = rng(40 + i);
      for (let k = 0; k < 7; k++) px(mx + (g() - 0.5) * r * 1.4, my + (g() - 0.5) * r * 1.4, 1, 1, "#ffe066");
    }
    if (b > 0.6) {
      const g = rng(60 + i), spread = (t - (T.mast[0] + i * 0.4 + 0.7)) * 14;
      for (let k = 0; k < 26; k++) {
        const a = g() * Math.PI * 2, d = Math.min(38, spread * (0.4 + g()));
        px(mx + Math.cos(a) * d, my + Math.sin(a) * d * 0.8, 1, 1, k % 2 ? "#ffe066" : "#fff3a6");
      }
    }
  });
  // epidermis bricks (shifted up by the bump)
  for (let row = 0; row < 6; row++) for (let x = (row % 2) * 5 - 6; x < PX_W + 6; x += 10) {
    const y = SURF + 2 + row * 5.4 - bumpAt(x + 4, t) * (1 - row * 0.1);
    px(x, y, 9, 5, row === 0 ? "#f6c49d" : "#f0ad84"); px(x, y + 4, 9, 1, "#c97e58"); px(x + 8, y, 1, 5, "#c97e58");
    px(x + 4, y + 2, 2, 1, "#b8694a");
  }
  // surface flakes
  for (let x = 0; x < PX_W; x += 3) px(x, SURF - bumpAt(x, t) - 1, 2, 1, (x / 3) % 2 ? "#ffe3cc" : "#f6c49d");

  // saliva particles around the proboscis tip
  const tipY = SURF + (VES - half - 2 - SURF) * Easing.inOut(Easing.cubic)(r01(t, T.pierce[0], T.pierce[1]));
  if (t > T.saliva[0]) {
    const sv = rng(77), amt = r01(t, T.saliva[0], T.saliva[1]);
    for (let i = 0; i < 90 * amt; i++) {
      const a = sv() * Math.PI * 2, d = 3 + sv() * 30 * amt + Math.sin(t * 2 + i) * 1.5;
      const y = tipY - 4 + Math.sin(a) * d * 0.8;
      if (y > DERM - 2) px(90 + Math.cos(a) * d, y, 1, 1, i % 4 ? "#56e39f" : "#b7ffd8");
    }
  }
  // itch signals racing up the nerves
  if (t > T.itch[0]) {
    for (let n = 0; n < 2; n++) for (let k = 0; k < 3; k++) {
      const s = ((t - T.itch[0]) * 0.9 + k / 3 + n * 0.17) % 1;
      const [x, y] = nervePt(n, s);
      px(x - 1, y - 2, 4, 4, "#fff35c"); px(x - 2, y - 1, 6, 2, "#ffd000");
    }
  }

  // mosquito
  const land = r01(t, 0.3, T.land), leave = r01(t, T.leave[0], T.leave[1]);
  let mx = interpolate(land, [0, 1], [200, 92]) - leave * 140, my = interpolate(land, [0, 1], [-20, SURF - 15]) - leave * 120;
  mx += Math.sin(t * 9) * 3 * (1 - land + leave); my += Math.cos(t * 7) * 3 * (1 - land + leave);
  const flying = land < 1 || leave > 0;
  const fill = r01(t, T.drink[0], T.drink[1]);
  // proboscis + blood moving up it
  const probe = leave > 0 ? Math.max(0, 1 - leave * 3) : 1;
  if (t > T.pierce[0] && probe > 0) {
    const y0 = my + 10, y1 = SURF + (tipY - SURF) * probe;
    px(89, y0, 2, y1 - y0, "#2a1b14");
    if (t > T.drink[0] && t < T.drink[1] + 0.3) for (let k = 0; k < 5; k++) { const yy = y1 - (((t * 60 + k * 9) % (y1 - y0))); px(89, yy, 2, 3, "#e8343c"); }
  }
  const flap = flying ? (Math.floor(t * 30) % 2) : Math.floor(t * 4) % 2 * 0;
  c.save(); c.translate(Math.round(mx), Math.round(my));
  // wings
  c.fillStyle = "rgba(200,225,255,0.55)";
  c.beginPath(); c.ellipse(4, flap ? -10 : -6, 12, 4, flap ? -0.6 : -0.2, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(10, flap ? -9 : -5, 10, 3, flap ? -0.9 : -0.4, 0, Math.PI * 2); c.fill();
  // legs
  c.fillStyle = "#1c1410";
  [[-6, 2], [0, 3], [6, 2]].forEach(([lx], i) => { for (let k = 0; k < 9; k++) { c.fillRect(lx + (i - 1) * k * 0.5, 2 + k, 1, 1); c.fillRect(lx + 4 + (i - 1) * k * 0.4, 2 + k, 1, 1); } });
  // abdomen (fills red), thorax, head, eye
  const ab = 1 + fill * 0.6;
  c.fillStyle = fill > 0.05 ? `rgb(${80 + 150 * fill},${40 - 20 * fill},${40 - 20 * fill})` : "#4a3a30";
  c.beginPath(); c.ellipse(14 + ab * 2, -1, 9 * ab, 3.5 * ab, 0.25, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2c2019";
  for (let k = 0; k < 4; k++) c.fillRect(9 + k * 4 * ab, -4 * ab, 1, 7 * ab);
  c.fillStyle = "#3b2d24"; c.beginPath(); c.ellipse(2, -1, 5, 4, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2a1f18"; c.beginPath(); c.arc(-4, 1, 3, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#ff3b3b"; c.fillRect(-6, 0, 2, 2);
  c.restore();
}

export const Canvas: React.FC<{ t: number; draw?: typeof drawBite }> = ({ t, draw = drawBite }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (c) { c.imageSmoothingEnabled = false; draw(c, t); } }, [t]);
  return <canvas ref={ref} width={PX_W} height={PX_H} style={{ width: PX_W * S, height: PX_H * S, imageRendering: "pixelated" }} />;
};

// typewriter label with a pixel leader line
export const Label: React.FC<{ t: number; from: number; to: number; text: string; x: number; y: number; px?: [number, number]; color?: string }> = ({ t, from, to, text, x, y, px, color = "#fff" }) => {
  if (t < from || t > to) return null;
  const n = Math.floor((t - from) * 28);
  const fade = interpolate(t, [to - 0.3, to], [1, 0], clamp);
  return (
    <>
      {px && <svg style={{ position: "absolute", inset: 0, opacity: fade }} width={1080} height={1920}>
        <line x1={x} y1={px[1] * S < y ? y - 28 : y - 8 + text.split("\n").length * 51} x2={px[0] * S} y2={px[1] * S} stroke={color} strokeWidth={6} strokeDasharray="12 8" shapeRendering="crispEdges" />
        <rect x={px[0] * S - 9} y={px[1] * S - 9} width={18} height={18} fill={color} />
      </svg>}
      <div style={{ position: "absolute", left: x - 400, top: y - 20, width: 800, textAlign: "center", fontFamily, fontSize: 34, lineHeight: 1.5, color,
        textShadow: "4px 4px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000", opacity: fade, whiteSpace: "pre-wrap" }}>
        {text.slice(0, n)}
      </div>
    </>
  );
};

const LABELS: { from: number; to: number; text: string; x: number; y: number; px?: [number, number]; color?: string }[] = [
  { from: 3.6, to: 7.0, text: "PROBOSCIS PIERCES\nTHE SKIN", x: 540, y: 330, px: [92, 118] },
  { from: 7.2, to: 11.4, text: "SALIVA GOES IN:\nSTOPS YOUR BLOOD\nFROM CLOTTING", x: 540, y: 215, px: [104, 176], color: "#7dffb8" },
  { from: 9.2, to: 12.6, text: "BLOOD GOES UP", x: 760, y: 1310, px: [90, 160], color: "#ff8a8a" },
  { from: 15.0, to: 18.6, text: "MAST CELLS SPOT\nTHE SALIVA AND\nRELEASE HISTAMINE", x: 540, y: 250, px: [118, 166], color: "#ffe066" },
  { from: 18.8, to: 23.0, text: "VESSELS WIDEN,\nFLUID LEAKS OUT", x: 540, y: 320, px: [90, 186], color: "#9fd6ff" },
  { from: 20.8, to: 23.0, text: "= THE BUMP", x: 540, y: 470, px: [90, 88] },
  { from: 23.2, to: 27.8, text: "HISTAMINE WAKES\nUP THE NERVES", x: 540, y: 300, px: [40, 190], color: "#fff35c" },
];

const STEPS: [number, string][] = [[0, "STEP 1  LANDING"], [3.6, "STEP 2  THE BITE"], [12.8, "STEP 3  THE ALARM"], [18.5, "STEP 4  THE BUMP"], [23.0, "STEP 5  THE ITCH"]];

export const PixelBite: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const step = [...STEPS].reverse().find(([s]) => t >= s)!;
  const zoom = 1 + 0.18 * r01(t, T.pierce[0], T.pierce[1]) * (1 - r01(t, T.leave[0], T.leave[1])) + 0.12 * r01(t, T.itch[0], T.itch[0] + 1.5);
  const shake = t > T.itch[0] + 1 && t < T.end ? Math.round(Math.sin(t * 50) * 2) * S : 0;
  const blips = [...LABELS.map((l) => l.from), ...STEPS.map(([s]) => s), T.itch[0] + 1, T.end];
  return (
    <AbsoluteFill style={{ background: "#0d1330", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, 0) scale(${zoom})`, transformOrigin: "540px 760px" }}>
        <Canvas t={t} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 60, fontFamily, fontSize: 30, color: "#9fb6ff", textShadow: "3px 3px 0 #000" }}>▶ {step[1]}</div>
      {t < 3.4 && (
        <div style={{ position: "absolute", top: 260, width: 1080, textAlign: "center", fontFamily, fontSize: 64, lineHeight: 1.45, color: "#fff",
          textShadow: "6px 6px 0 #e8343c, -3px -3px 0 #000", transform: `scale(${interpolate(t, [0, 0.4], [0.5, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})` }}>
          WHY DO{"\n"}MOSQUITO BITES{"\n"}ITCH?
        </div>
      )}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.itch[0] + 1 && t < T.end && (
        <div style={{ position: "absolute", top: 120, width: 1080, textAlign: "center", fontFamily, fontSize: 110, color: "#fff35c",
          textShadow: "8px 8px 0 #e8343c", transform: `scale(${1 + 0.06 * Math.sin(t * 20)}) rotate(${Math.sin(t * 13) * 3}deg)` }}>ITCH!</div>
      )}
      {t >= T.end && (
        <div style={{ position: "absolute", top: 300, left: 60, width: 960, padding: "50px 0", textAlign: "center", fontFamily, fontSize: 44, lineHeight: 1.6, color: "#fff",
          textShadow: "4px 4px 0 #000", whiteSpace: "pre-wrap", background: "#0d1330", border: "8px solid #fff35c", boxShadow: "12px 12px 0 #000" }}>
          {"DON'T SCRATCH:\nIT MAKES MORE\nHISTAMINE\n\n"}<span style={{ color: "#7dffb8" }}>FOLLOW FOR MORE</span>
        </div>
      )}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 3px, rgba(0,0,0,0) 3px 6px)", pointerEvents: "none" }} />
      <Audio src={staticFile("pixel_bite/music.wav")} volume={0.55} />
      {blips.map((b, i) => <Sequence key={i} from={Math.round(b * FPS)}><Audio src={staticFile("pixel_bite/blip.wav")} volume={0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};
