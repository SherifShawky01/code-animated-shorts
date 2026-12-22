// "Why does a tiny paper cut hurt so much?" — Pixel Science ep. 2. Opens on the slice, ends on the paper coming back (loops).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 34;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const SURF = 100, DERM = 138, FAT = 256, VES = 196;
const CX = 90, TIP = 168; // the cut: centre and how deep it goes
const T = { slice: 0.9, saw: [3.0, 7.2], pain: [7.2, 12.2], plug: [12.2, 17.4], net: [17.4, 21.4], clean: [21.4, 26.4], heal: [26.4, 31], back: 31.6 };
const NERVES = [26, 48, 70, 110, 132, 154];

// half-width of the open cut at depth y
const gapAt = (y: number, t: number) => {
  const open = r01(t, T.slice, T.slice + 0.25) * (1 - r01(t, T.heal[0] + 0.6, T.heal[1] - 0.8));
  const bottom = TIP - (TIP - SURF) * r01(t, T.heal[0] + 0.6, T.heal[1] - 0.8);
  return y > bottom ? 0 : open * 11 * Math.pow(Math.max(0, (TIP - y) / (TIP - SURF)), 0.8);
};

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  const pain = r01(t, T.pain[0], T.pain[0] + 0.5) * (1 - r01(t, T.plug[0] + 2, T.plug[1]));
  const hit = t > T.slice && t < T.slice + 1.6 ? 1 : 0;
  px(0, 0, PX_W, PX_H, hit && Math.floor(t * 12) % 2 ? "#5a1230" : "#152a4a");
  const st = rng(5);
  for (let i = 0; i < 36; i++) px(st() * PX_W, (st() * SURF + t * 3) % SURF, 1, 1, "#34598c");

  // layers
  px(0, DERM, PX_W, FAT - DERM, "#e58b8b");
  for (let k = 0; k < 9; k++) for (let x = 0; x < PX_W; x++) { const y = DERM + 10 + k * 13 + Math.sin(x * 0.12 + k) * 2.5; if ((x + k * 7) % 11 < 7) px(x, y, 1, 1, "#d06d72"); }
  px(0, FAT, PX_W, PX_H - FAT, "#c9a640");
  const fr = rng(11);
  for (let y = FAT + 6, row = 0; y < PX_H + 10; y += 13, row++) for (let x = (row % 2) * 7 - 4; x < PX_W + 10; x += 15) { c.fillStyle = "#f2d06b"; c.beginPath(); c.ellipse(x, y, 6 + fr() * 1.5, 6, 0, 0, Math.PI * 2); c.fill(); px(x - 3, y - 3, 2, 1, "#fff1b0"); }

  // vessel
  px(0, VES - 12, PX_W, 2, "#8c1d24"); px(0, VES + 10, PX_W, 2, "#8c1d24"); px(0, VES - 10, PX_W, 20, "#6b0f17");
  const rb = rng(21);
  for (let i = 0; i < 34; i++) { const x = ((rb() * PX_W + t * (24 + rb() * 10)) % (PX_W + 10)) - 5, y = VES + (rb() - 0.5) * 15; px(x - 2, y - 1, 5, 3, "#e8343c"); px(x - 1, y, 3, 1, "#b5121c"); }
  // tiny capillary loop feeding the cut
  for (let s = 0; s < 1; s += 0.01) { px(CX - 1 + Math.sin(s * 9) * 3, VES - 12 - s * (VES - 12 - TIP), 3, 1, "#a3202b"); }

  // epidermis bricks, pushed apart by the cut
  for (let row = 0; row < 7; row++) for (let x = (row % 2) * 5 - 6; x < PX_W + 6; x += 10) {
    const y = SURF + 1 + row * 5.4;
    px(x, y, 9, 5, row === 0 ? "#f6c49d" : "#f0ad84"); px(x, y + 4, 9, 1, "#c97e58"); px(x + 8, y, 1, 5, "#c97e58"); px(x + 4, y + 2, 2, 1, "#b8694a");
  }
  for (let x = 0; x < PX_W; x += 3) px(x, SURF - 1, 2, 1, (x / 3) % 2 ? "#ffe3cc" : "#f6c49d");
  // the open cut
  for (let y = SURF - 1; y < TIP; y++) { const g = gapAt(y, t); if (g > 0.4) { px(CX - g - 1, y, g * 2 + 2, 1, "#8c1d24"); px(CX - g, y, g * 2, 1, t > T.heal[0] ? "#8c1d24" : "#2a0a14"); } }

  // nerves with little faces
  NERVES.forEach((nx, i) => {
    const top = DERM - 8 + (i % 2) * 6;
    for (let s = 0; s <= 1; s += 0.006) px(nx + Math.sin(s * 7 + i) * 4 * (1 - s), FAT - s * (FAT - top), 2, 1, "#f6efe4");
    const on = pain * (0.5 + 0.5 * Math.sin(t * 18 + i * 1.9)) > 0.25;
    const jx = on ? Math.sin(t * 60 + i) : 0;
    disc(nx + 1 + jx, top, 5, on ? "#ff3b3b" : "#f6efe4");
    px(nx - 1 + jx, top - 2, 1, 2, "#1a1423"); px(nx + 3 + jx, top - 2, 1, 2, "#1a1423");
    if (on) { px(nx + jx, top + 1, 3, 3, "#1a1423"); } else px(nx + jx, top + 2, 3, 1, "#1a1423");
    if (pain > 0) for (let k = 0; k < 2; k++) { const s = (t * 1.5 + k / 2 + i * 0.13) % 1; px(nx - 2, top + s * (FAT - top), 6, 2, "#fff35c"); }
  });

  // blood wells up into the cut
  const bleed = r01(t, T.plug[0] - 4.5, T.plug[0] + 1.5) * (1 - r01(t, T.heal[0], T.heal[0] + 1));
  const level = TIP - bleed * (TIP - SURF - 6);
  if (bleed > 0) for (let y = Math.floor(level); y < TIP; y++) { const g = gapAt(y, t); if (g > 0.4) px(CX - g, y, g * 2, 1, (y + Math.floor(t * 6)) % 5 ? "#c81e2b" : "#e8343c"); }

  // platelets rush in and stick
  if (t > T.plug[0]) {
    const p = rng(44), fade = 1 - r01(t, T.heal[0], T.heal[0] + 1.2);
    for (let i = 0; i < 70; i++) {
      const at = T.plug[0] + p() * 3.6, k = Easing.out(Easing.cubic)(r01(t, at, at + 0.9));
      const ty = SURF + 4 + p() * (TIP - SURF - 10), g = Math.max(0, gapAt(ty, T.plug[1]) - 1), tx = CX + (p() - 0.5) * 2 * g, sx = p() * PX_W;
      if (k > 0 && fade > 0) { c.globalAlpha = fade; px(sx + (tx - sx) * k - 1, VES + (ty - VES) * k - 1, 3, 3, "#ffe066"); px(sx + (tx - sx) * k, VES + (ty - VES) * k, 1, 1, "#b8860b"); c.globalAlpha = 1; }
    }
  }
  // fibrin net
  if (t > T.net[0] && t < T.heal[0] + 1.2) {
    const n = rng(51), k = r01(t, T.net[0], T.net[0] + 2.6);
    c.globalAlpha = 1 - r01(t, T.heal[0], T.heal[0] + 1.2);
    for (let i = 0; i < 34 * k; i++) {
      const y0 = SURF + 2 + n() * 44, y1 = y0 + (n() - 0.5) * 22, g0 = gapAt(y0, T.net[0]), g1 = gapAt(y1, T.net[0]);
      for (let s = 0; s <= 1; s += 0.04) px(CX - g0 + (g0 + g1) * s, y0 + (y1 - y0) * s, 1, 1, "#fff6d8");
    }
    c.globalAlpha = 1;
  }
  // germs fall in; a white blood cell hunts them
  const germs = [[84, 112, 22.6], [97, 120, 23.4], [86, 132, 24.2], [95, 144, 25.0]];
  germs.forEach(([gx, gy, eat], i) => {
    const drop = r01(t, T.clean[0] + i * 0.12 - 0.2, T.clean[0] + i * 0.12 + 0.7);
    if (t > T.clean[0] - 0.2 && t < eat) { const x = gx + Math.sin(t * 8 + i) * 1.5, y = -10 + (gy + 10) * drop; disc(x, y, 3, "#57e04b"); px(x - 2, y - 1, 1, 1, "#0b3d0b"); px(x + 1, y - 1, 1, 1, "#0b3d0b"); for (let a = 0; a < 6; a++) px(x + Math.cos(a + t * 3) * 4, y + Math.sin(a + t * 3) * 4, 1, 1, "#9dff8f"); }
  });
  if (t > T.clean[0] + 0.3 && t < T.heal[0] + 0.8) {
    const pts: [number, number, number][] = [[T.clean[0] + 0.3, 20, 170], ...germs.map(([x, y, e]) => [e, x, y] as [number, number, number]), [T.heal[0] + 0.8, 190, 190]];
    const x = interpolate(t, pts.map((p) => p[0]), pts.map((p) => p[1]), clamp), y = interpolate(t, pts.map((p) => p[0]), pts.map((p) => p[2]), clamp);
    const chomp = Math.floor(t * 9) % 2;
    c.fillStyle = "#e6f0ff"; c.beginPath(); for (let a = 0; a <= 6.3; a += 0.2) { const r = 11 + Math.sin(a * 5 + t * 6) * 1.4; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill();
    disc(x - 1, y - 5, 3.4, "#8f7be0"); px(x - 6, y - 3, 3, 4, "#fff"); px(x + 3, y - 3, 3, 4, "#fff"); px(x - 5, y - 2, 2, 3, "#1a1423"); px(x + 4, y - 2, 2, 3, "#1a1423"); px(x - 4, y + 3, 9, chomp ? 5 : 2, "#7a1230");
  }
  // scab, then it flakes off
  if (t > T.net[1]) {
    const grow = r01(t, T.net[1] - 0.5, T.net[1] + 1.2), off = r01(t, T.heal[1] - 1.0, T.heal[1]);
    const s = rng(66);
    for (let x = -15; x <= 15; x++) { const h = grow * (3 + 3 * Math.cos(x / 10) + s()); px(CX + x + off * 60, SURF - h - 12 * Math.sin(off * Math.PI), 1, off < 1 ? h + 1 : 0, (x + 20) % 4 ? "#7a2a1c" : "#9c3d28"); }
  }
  // fresh cells sparkle as the cut closes
  if (t > T.heal[0] + 0.6 && t < T.heal[1] + 0.6) { const s = rng(80); for (let i = 0; i < 20; i++) { const a = s() * 6.28, d = s() * 26, on = Math.sin(t * 9 + i * 2) > 0.2; if (on) px(CX + Math.cos(a) * d, SURF + 30 + Math.sin(a) * d * 1.2, 2, 2, i % 2 ? "#fff" : "#b7ffd8"); } }

  // the paper: slices at the start, zooms as a saw, returns at the end
  const sheet = (x: number, y: number) => { // sheet edge-on, leaning; (x, y) = its cutting corner
    for (let k = 0; k < 120; k++) { px(x - 2 + k * 1.4, y - k, 6, 1, k % 12 === 0 ? "#b8c4d8" : "#f7f8fb"); px(x + 4 + k * 1.4, y - k, 2, 1, "#c7cfdd"); }
    px(x - 2, y, 4, 2, "#fff");
  };
  if (t < T.slice + 1.3) {
    const inn = Easing.in(Easing.quad)(r01(t, 0, T.slice)), out = Easing.out(Easing.quad)(r01(t, T.slice + 0.2, T.slice + 1.2));
    sheet(CX + 46 * (1 - inn) + 90 * out, SURF - 34 + (TIP - SURF + 34) * inn - 190 * out);
  }
  if (t > T.back) { const inn = r01(t, T.back, DURATION); sheet(CX + 46 + 60 * (1 - inn), SURF - 34 - 60 * (1 - inn)); }
  if (t > T.slice && t < T.slice + 0.18) { c.globalAlpha = 0.85; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }
  // flying drops on impact
  if (t > T.slice && t < T.slice + 1.1) { const d = rng(90), k = t - T.slice; for (let i = 0; i < 16; i++) { const a = -0.4 - d() * 2.3, v = 40 + d() * 60; px(CX + Math.cos(a) * v * k, SURF + Math.sin(a) * v * k + 90 * k * k, 2, 2, "#e8343c"); } }

  // magnifier: paper edge up close is a saw
  if (t > T.saw[0] && t < T.saw[1]) {
    const k = Math.min(r01(t, T.saw[0], T.saw[0] + 0.35), 1 - r01(t, T.saw[1] - 0.3, T.saw[1])), R = 52 * k, mx = 90, my = 176;
    if (R > 1) {
      disc(mx, my, R + 4, "#1a1423"); disc(mx, my, R + 2, "#ffd23f");
      c.save(); c.beginPath(); c.arc(mx, my, R, 0, Math.PI * 2); c.clip();
      px(mx - 60, my - 60, 120, 120, "#23395f"); px(mx - 60, my + 14, 120, 60, "#f0ad84"); px(mx - 60, my + 14, 120, 2, "#c97e58");
      const sl = Math.round(Math.sin(t * 9) * 12), fb = rng(99);
      for (let x = -80; x < 80; x++) { const tooth = [0, 4, 9, 13, 8, 5, 11, 6, 2, 7][(((x % 10) + 10) % 10)]; px(mx + x + sl, my - 60, 1, 60 + tooth, "#f7f8fb"); px(mx + x + sl, my + tooth - 2, 1, 2, "#c7cfdd"); }
      for (let i = 0; i < 40; i++) px(mx - 70 + fb() * 140 + sl, my - 56 + fb() * 50, 8, 1, "#d8dfea");
      for (let i = 0; i < 14; i++) { const p = (t * 2 + i / 14) % 1; px(mx - 45 + fb() * 90, my + 14 - Math.sin(p * 3.1) * 14, 2, 2, "#e8343c"); }
      c.restore();
    }
  }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; px?: [number, number]; color?: string }[] = [
  { from: 3.2, to: 7.1, text: "UP CLOSE, PAPER'S EDGE\nIS ROUGH LIKE A SAW", x: 540, y: 330, color: "#ffd23f" },
  { from: 7.4, to: 9.9, text: "FINGERTIPS ARE PACKED\nWITH PAIN NERVES", x: 540, y: 330, px: [71, 132], color: "#ff8a8a" },
  { from: 10.0, to: 12.2, text: "SHALLOW CUT, SO THEY\nSTAY EXPOSED", x: 540, y: 330, px: [90, 122], color: "#ff8a8a" },
  { from: 12.5, to: 17.2, text: "PLATELETS RUSH IN\nAND PLUG THE HOLE", x: 540, y: 330, px: [90, 140], color: "#ffe066" },
  { from: 17.6, to: 21.2, text: "FIBRIN THREADS WEAVE\nA NET: A CLOT!", x: 540, y: 330, px: [90, 118], color: "#fff6d8" },
  { from: 21.6, to: 26.2, text: "GERMS GET IN...\nWHITE CELL EATS THEM", x: 540, y: 330, color: "#9dff8f" },
  { from: 26.7, to: 30.9, text: "NEW SKIN FILLS IN.\nSCAB FALLS OFF", x: 540, y: 330, color: "#b7ffd8" },
];
const PAIN: [number, number][] = [[0, 0], [0.9, 0.02], [1.1, 0.75], [3, 0.6], [7.2, 0.6], [8, 1], [12.2, 0.95], [17, 0.6], [21, 0.4], [26, 0.2], [31, 0]];

export const PaperCut: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const p = interpolate(t, PAIN.map((v) => v[0]), PAIN.map((v) => v[1]), clamp);
  const hit = t > T.slice && t < T.slice + 0.6 ? (1 - (t - T.slice) / 0.6) : 0, throb = t > T.pain[0] && t < T.pain[1] ? 1 : 0;
  const zoom = 1 + 0.25 * hit + 0.14 * r01(t, T.pain[0], T.pain[0] + 1) + 0.1 * r01(t, T.plug[0], T.plug[0] + 1) - 0.24 * r01(t, T.heal[0], T.heal[0] + 1.5) + 0.02 * throb * Math.sin(t * 12);
  const sx = hit * Math.sin(t * 70) * 36 + throb * Math.sin(t * 50) * 5;
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  return (
    <AbsoluteFill style={{ background: "#152a4a", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: "540px 780px" }}><Canvas t={t} draw={draw} /></div>
      {/* game-style pain meter */}
      <div style={{ position: "absolute", left: 60, top: 80, fontFamily, fontSize: 36, color: "#fff", textShadow: "4px 4px 0 #000" }}>PAIN</div>
      <div style={{ position: "absolute", left: 240, top: 76, width: 780, height: 48, border: "6px solid #fff", background: "#16121c", boxSizing: "border-box", transform: `translateX(${p > 0.9 ? Math.sin(t * 60) * 6 : 0}px)` }}>
        <div style={{ height: "100%", width: `${Math.round(p * 26) / 26 * 100}%`, background: p > 0.7 ? "#ff3b3b" : p > 0.35 ? "#ffb300" : "#57e04b" }} />
      </div>
      {t < 3.0 && <div style={{ ...big, top: 240, fontSize: 62, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000" }}>{"WHY DOES THIS\nTINY CUT HURT\nSO MUCH?"}</div>}
      {t > T.slice && t < 2.6 && <div style={{ ...big, top: 1080, fontSize: 150, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [T.slice, T.slice + 0.15], [2.4, 1], clamp)})` }}>OUCH!</div>}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.back && <div style={{ ...big, top: 250, fontSize: 52, color: "#b7ffd8", textShadow: "6px 6px 0 #000" }}>{"GOOD AS NEW!"}{t > T.back + 0.9 ? "\n" : ""}{t > T.back + 0.9 && <span style={{ color: "#ff8a8a" }}>UNTIL NEXT TIME...</span>}</div>}
      {t > T.back + 0.3 && <div style={{ ...big, top: 1300, fontSize: 44 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "24px 36px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("paper_cut/music.wav")} volume={0.5} />
      {([[T.slice - 0.15, "slice"], [T.slice, "boom"], [T.saw[0], "whoosh"], [3.8, "scribble"], [4.6, "scribble"], [5.4, "scribble"], [T.pain[0], "alarm"], [T.plug[0], "whoosh"], [T.net[0], "whoosh"], [20.6, "ding"], [22.6, "pop"], [23.4, "pop"], [24.2, "pop"], [25.0, "pop"], [T.heal[1] - 1, "whoosh"], [T.back, "ding"], [T.back + 0.9, "cringe"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.5} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("paper_cut/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
