// "The sting that keeps going after the bee is gone" — Pixel Science ep. 3. Opens on the dive, ends on the next bee (loops).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 34;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const SURF = 140, DERM = 176, FAT = 272, VES = 236;
const CX = 90, TIP = SURF + 30; // stinger: centre and how deep it goes
const T = { hit: 0.8, barbs: [3.0, 7.0], tug: 7.2, snap: 9.4, pump: [11.2, 15.6], burst: [15.6, 20.0], swell: [20.0, 24.2], alarm: [24.2, 28.2], scrape: 29.4, back: 31.0 };
const NERVES = [24, 46, 68, 112, 134, 156];
const CELLS: [number, number][] = [[74, 190], [104, 188], [60, 204], [90, 206], [120, 204], [74, 220], [106, 221], [44, 190], [136, 190], [90, 188]];

const bump = (x: number, t: number) => 12 * r01(t, T.swell[0], T.swell[1]) * Math.exp(-((x - CX) ** 2) / 800);

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); };
  const oval = (x: number, y: number, rx: number, ry: number, col: string, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); };

  // sky with hills and a flower
  const flashing = t > T.hit && t < T.hit + 0.8 && Math.floor(t * 12) % 2;
  px(0, 0, PX_W, SURF + 10, flashing ? "#5a1230" : "#1c4a6e");
  const st = rng(5);
  for (let i = 0; i < 34; i++) px(st() * PX_W, (st() * SURF + t * 2) % SURF, 1, 1, "#4a86b0");

  // layers
  px(0, DERM - 14, PX_W, FAT - DERM + 14, "#e58b8b");
  for (let k = 0; k < 7; k++) for (let x = 0; x < PX_W; x++) { const y = DERM + 8 + k * 13 + Math.sin(x * 0.12 + k) * 2.5; if ((x + k * 7) % 11 < 7) px(x, y, 1, 1, "#d06d72"); }
  px(0, FAT, PX_W, PX_H - FAT, "#c9a640");
  const fr = rng(11);
  for (let y = FAT + 6, row = 0; y < PX_H + 10; y += 13, row++) for (let x = (row % 2) * 7 - 4; x < PX_W + 10; x += 15) { oval(x, y, 6 + fr() * 1.5, 6, "#f2d06b"); px(x - 3, y - 3, 2, 1, "#fff1b0"); }

  // vessel, wider once it swells
  const half = 8 + 3 * r01(t, T.swell[0], T.swell[1]);
  px(0, VES - half - 2, PX_W, 2, "#8c1d24"); px(0, VES + half, PX_W, 2, "#8c1d24"); px(0, VES - half, PX_W, half * 2, "#6b0f17");
  const rb = rng(21);
  for (let i = 0; i < 34; i++) { const x = ((rb() * PX_W + t * (24 + rb() * 10)) % (PX_W + 10)) - 5, y = VES + (rb() - 0.5) * half * 1.4; px(x - 2, y - 1, 5, 3, "#e8343c"); px(x - 1, y, 3, 1, "#b5121c"); }
  // fluid leaking out
  if (t > T.swell[0]) { const lk = rng(31), amt = r01(t, T.swell[0], T.swell[1]); for (let i = 0; i < 150 * amt; i++) { const a = lk() * 6.28, d = lk() * 46 * amt, y = VES - half - 3 - Math.abs(Math.sin(a)) * d + Math.sin(t * 3 + i); if (y > DERM - 6) px(CX + Math.cos(a) * d * 1.4, y, 1, 1, "#9fd6ff"); } }

  // epidermis bricks, lifted by the swelling
  for (let x = 0; x < PX_W; x++) px(x, SURF - bump(x, t), 1, DERM - SURF + bump(x, t), "#c97e58"); // no sky between the bricks
  for (let row = 0; row < 7; row++) for (let x = (row % 2) * 5 - 6; x < PX_W + 6; x += 10) {
    const y = SURF + 1 + row * 5.4 - bump(x + 4, t) * (1 - row * 0.1);
    px(x, y, 9, 6, row === 0 ? "#f6c49d" : "#f0ad84"); px(x, y + 4, 9, 1, "#c97e58"); px(x + 8, y, 1, 5, "#c97e58"); px(x + 4, y + 2, 2, 1, "#b8694a");
  }
  for (let x = 0; x < PX_W; x++) px(x, SURF - 1 - bump(x, t), 1, 2, Math.floor(x / 3) % 2 ? "#ffe3cc" : "#f6c49d");
  if (t > T.swell[0]) { c.globalAlpha = 0.28 * r01(t, T.swell[0], T.swell[1]); oval(CX, SURF + 16, 44, 26, "#ff2a3c"); c.globalAlpha = 1; }

  // nerves with little faces
  const pain = Math.max(t > T.hit && t < T.hit + 1.6 ? 1 : 0, r01(t, T.burst[0], T.burst[0] + 0.5) * (1 - r01(t, T.scrape, T.scrape + 1.2)));
  NERVES.forEach((nx, i) => {
    const top = DERM + 4 + (i % 2) * 6;
    for (let s = 0; s <= 1; s += 0.008) px(nx + Math.sin(s * 7 + i) * 4 * (1 - s), FAT - s * (FAT - top), 2, 1, "#f6efe4");
    const on = pain * (0.5 + 0.5 * Math.sin(t * 18 + i * 1.9)) > 0.25, jx = on ? Math.sin(t * 60 + i) : 0;
    disc(nx + 1 + jx, top, 5, on ? "#ff3b3b" : "#f6efe4");
    px(nx - 1 + jx, top - 2, 1, 2, "#1a1423"); px(nx + 3 + jx, top - 2, 1, 2, "#1a1423");
    if (on) px(nx + jx, top + 1, 3, 3, "#1a1423"); else px(nx + jx, top + 2, 3, 1, "#1a1423");
    if (pain > 0) for (let k = 0; k < 2; k++) { const s = (t * 1.5 + k / 2 + i * 0.13) % 1; px(nx - 2, top + s * (FAT - top), 6, 2, "#fff35c"); }
  });

  // body cells that the venom pops
  if (t > T.pump[0]) CELLS.forEach(([x, y], i) => {
    const p = T.burst[0] + 0.5 + i * 0.36, a = r01(t, T.pump[0], T.pump[0] + 0.6);
    if (t < p) { c.globalAlpha = a; const w = t > p - 0.35 ? Math.sin(t * 70) : 0; disc(x + w, y, 7, "#8c3550"); disc(x + w, y, 6, "#ffb3c6"); disc(x + w + 1, y - 1, 2, "#b04a78"); px(x + w - 4, y + 2, 1, 1, "#1a1423"); c.globalAlpha = 1; }
    else if (t < p + 0.6) { const b = rng(200 + i), k = t - p; for (let n = 0; n < 12; n++) { const g = b() * 6.28, v = 16 + b() * 26; px(x + Math.cos(g) * v * k, y + Math.sin(g) * v * k, 2, 2, n % 2 ? "#ffb3c6" : "#ff5f86"); } }
  });

  // mast cells burst into histamine during the swelling
  [[40, 214], [142, 216], [66, 258], [116, 256]].forEach(([x, y], i) => {
    const b = r01(t, T.swell[0] + i * 0.4, T.swell[0] + i * 0.4 + 0.8);
    if (b < 1) { disc(x, y, 6 + b * 3, "#7b3fb0"); disc(x - 1, y - 1, 4 + b * 3, "#a868e0"); px(x - 1, y - 1, 3, 3, "#3c1f5c"); }
    if (b > 0.6) { const g = rng(60 + i), sp = (t - T.swell[0] - i * 0.4) * 13; for (let k = 0; k < 24; k++) { const a = g() * 6.28, d = Math.min(36, sp * (0.4 + g())); px(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 1, 1, k % 2 ? "#ffe066" : "#fff3a6"); } }
  });

  // venom spreading from the tip
  const venom = r01(t, T.pump[0] + 0.3, T.burst[1]);
  if (venom > 0) { const v = rng(77); for (let i = 0; i < 190 * venom; i++) { const a = v() * 6.28, d = 2 + v() * 52 * venom + Math.sin(t * 2 + i) * 1.5, y = TIP + 6 + Math.sin(a) * d * 0.75; if (y > SURF + 14 && y < VES - half - 2) px(CX + Math.cos(a) * d, y, 1 + (i % 5 === 0 ? 1 : 0), 1 + (i % 5 === 0 ? 1 : 0), i % 4 ? "#b6f04a" : "#e9ffb0"); } }

  // stinger and venom sac: left behind, then scraped away
  const out = Easing.in(Easing.quad)(r01(t, T.scrape, T.scrape + 0.8));
  const pumpK = t > T.snap ? Math.max(0, Math.sin(t * 7)) : 0;
  const lift = bump(CX, t);
  if (t > T.hit && out < 1) {
    c.save(); c.translate(CX + out * 110, SURF - lift - out * 60); c.rotate(out * 1.6);
    for (let y = 0; y < 30; y++) { const w = y < 24 ? 3 : y < 28 ? 2 : 1; px(-w / 2, y, w, 1, "#3a2415"); }
    for (let k = 0; k < 4; k++) { px(-4, 10 + k * 5, 3, 1, "#3a2415"); px(2, 10 + k * 5, 3, 1, "#3a2415"); }
    if (t > T.snap) {
      oval(0, -7, 8 + pumpK * 1.5, 8 - pumpK * 2, "#6f5a1e"); oval(0, -7, 7 + pumpK * 1.5, 7 - pumpK * 2, "#d8ef6e");
      px(-4, -10, 2, 2, "#fff"); px(-3, -7, 2, 2, "#1a1423"); px(2, -7, 2, 2, "#1a1423"); px(-2, -4, 5, pumpK > 0.4 ? 2 : 1, "#1a1423"); // grumpy little pump
      const dr = (t * 2.2) % 1; px(0, dr * 28, 1, 3, "#e9ffb0");
    }
    c.restore();
  }

  // the bee: dives in, gets stuck, tugs, tears free and floats away as a ghost
  const bee = (x: number, y: number, rot: number, o: { ghost?: boolean; face: "angry" | "worried" | "x"; stretch?: number; sting?: boolean; s?: number }) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale((o.s ?? 1) / (o.stretch ?? 1) ** 0.5, (o.s ?? 1) * (o.stretch ?? 1));
    if (o.ghost) c.globalAlpha = 0.6;
    const fl = Math.sin(t * 60) * 0.35;
    for (const s of [-1, 1]) { oval(s * 14, -40, 13, 6, "#d8f1ff", s * (-0.5 + fl)); oval(s * 12, -32, 9, 4, "#b5e0f7", s * (0.2 + fl)); }
    if (o.sting) for (let k = 0; k < 14; k++) px(-1, -1 + k, k < 10 ? 2 : 1, 1, "#3a2415");
    oval(0, -15, 12, 16, "#1a1423"); oval(0, -15, 11, 15, o.ghost ? "#ffffff" : "#ffc81f");
    c.save(); c.beginPath(); c.ellipse(0, -15, 11, 15, 0, 0, Math.PI * 2); c.clip(); for (let k = 0; k < 3; k++) px(-12, -24 + k * 9, 24, 4, o.ghost ? "#b9c4dc" : "#241a12"); c.restore();
    disc(0, -36, 10, "#1a1423"); disc(0, -36, 9, o.ghost ? "#eef3ff" : "#e0a01a");
    disc(0, -51, 10, "#1a1423"); disc(0, -51, 9, o.ghost ? "#ffffff" : "#ffd84d");
    px(-5, -66, 1, 6, "#1a1423"); px(4, -66, 1, 6, "#1a1423"); disc(-5, -67, 1.6, "#1a1423"); disc(5, -67, 1.6, "#1a1423");
    if (o.face === "x") { for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) { px(s * 4 + k, -53 + k, 1, 1, "#1a1423"); px(s * 4 + k, -53 - k, 1, 1, "#1a1423"); } px(-2, -47, 5, 1, "#1a1423"); }
    else {
      px(-6, -55, 4, 5, "#fff"); px(2, -55, 4, 5, "#fff"); px(-4, -53, 2, 3, "#1a1423"); px(3, -53, 2, 3, "#1a1423");
      if (o.face === "angry") { px(-7, -57, 3, 1, "#1a1423"); px(-5, -56, 3, 1, "#1a1423"); px(4, -57, 3, 1, "#1a1423"); px(2, -56, 3, 1, "#1a1423"); px(-3, -47, 6, 1, "#1a1423"); }
      else { px(-7, -56, 3, 1, "#1a1423"); px(-5, -57, 3, 1, "#1a1423"); px(4, -56, 3, 1, "#1a1423"); px(2, -57, 3, 1, "#1a1423"); px(-2, -48, 4, 3, "#1a1423"); }
    }
    if (o.ghost) { c.strokeStyle = "#ffe066"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -74, 9, 3, 0, 0, Math.PI * 2); c.stroke(); }
    c.restore();
  };
  const START: [number, number, number] = [152, 74, -0.75];
  if (t < T.snap) {
    const k = Easing.in(Easing.quad)(r01(t, 0, T.hit));
    const tug = t > T.tug ? Math.abs(Math.sin((t - T.tug) * 6.5)) * (0.4 + 0.6 * r01(t, T.tug, T.snap)) : 0;
    bee(START[0] + (CX - START[0]) * k + (t > T.tug ? Math.sin(t * 40) : t > T.hit ? Math.sin(t * 9) * 0.4 : 0), START[1] + (SURF - 1 - START[1]) * k - tug * 5, START[2] * (1 - k), { face: t < T.tug - 1 ? "angry" : "worried", stretch: 1 + tug * 0.16, sting: t < T.hit });
  } else if (t < T.snap + 2.4) {
    const k = t - T.snap;
    const up = k < 0.35 ? k * 120 : 42 + (k - 0.35) * 42;
    bee(CX + Math.sin(k * 4) * 12, SURF - 6 - up, k < 0.35 ? 0 : Math.sin(k * 5) * 0.25, { face: "x", ghost: k > 0.5 });
  }
  // torn bits on the snap
  if (t > T.snap && t < T.snap + 0.8) { const d = rng(90), k = t - T.snap; for (let i = 0; i < 14; i++) { const a = -0.3 - d() * 2.5, v = 30 + d() * 50; px(CX + Math.cos(a) * v * k, SURF + Math.sin(a) * v * k + 90 * k * k, 2, 2, i % 2 ? "#d8ef6e" : "#e0a01a"); } }
  if (t > T.hit && t < T.hit + 0.16) { c.globalAlpha = 0.85; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }

  // alarm smell: bananas drift up from the sac
  if (t > T.alarm[0] && t < T.scrape) for (let i = 0; i < 9; i++) {
    const s = ((t - T.alarm[0]) * 0.34 + i / 9) % 1, y = SURF - 24 - s * 50, x = CX + Math.sin(s * 5 + i * 2.1) * (10 + s * 60);
    if ((t - T.alarm[0]) * 0.34 + i / 9 < 1 && i > 3) continue;
    c.globalAlpha = Math.min(1, (1 - s) * 2); c.strokeStyle = "#1a1423"; c.lineWidth = 6; c.beginPath(); c.arc(x, y - 6, 8, 0.3, 2.6); c.stroke(); c.strokeStyle = "#ffe14d"; c.lineWidth = 4; c.beginPath(); c.arc(x, y - 6, 8, 0.35, 2.5); c.stroke(); px(x + 6, y - 5, 2, 2, "#7a4b1a"); c.globalAlpha = 1;
  }
  // a fingernail flicks the stinger out
  if (t > T.scrape - 0.7 && t < T.scrape + 1.0) {
    const x = interpolate(t, [T.scrape - 0.7, T.scrape, T.scrape + 1.0], [-60, CX - 12, 250], clamp), y = SURF - 26 - lift * 0.9;
    for (let k = 0; k < 120; k++) px(x - 16 - k, y - 4 - k * 0.5, 1, 26, k % 40 === 30 ? "#d99a70" : "#f2c08f");
    oval(x - 12, y + 8, 18, 14, "#f2c08f"); oval(x - 3, y + 10, 9, 10, "#ffe9e0"); px(x - 8, y + 2, 8, 1, "#fff");
  }
  // the next bees arrive; one ends exactly where frame 0 starts
  if (t > T.back) {
    const k = Easing.out(Easing.quad)(r01(t, T.back, DURATION - 0.4));
    bee(START[0] + 60 * (1 - k), START[1] - 40 * (1 - k), START[2], { face: "angry", sting: true });
    bee(22 - 40 * (1 - k), 96 + Math.sin(t * 5) * 3, 0.7, { face: "angry", sting: true, s: 0.7 });
  }

  // magnifier: the two saw blades
  if (t > T.barbs[0] && t < T.barbs[1]) {
    const k = Math.min(r01(t, T.barbs[0], T.barbs[0] + 0.35), 1 - r01(t, T.barbs[1] - 0.3, T.barbs[1])), R = 54 * k, mx = 90, my = 228;
    if (R > 1) {
      disc(mx, my, R + 4, "#1a1423"); disc(mx, my, R + 2, "#ffd23f");
      c.save(); c.beginPath(); c.arc(mx, my, R, 0, Math.PI * 2); c.clip();
      px(mx - 60, my - 60, 120, 120, "#e58b8b"); for (let i = 0; i < 60; i++) px(mx - 60 + ((i * 37) % 120), my - 60 + ((i * 53) % 120), 5, 1, "#d06d72");
      for (const s of [-1, 1]) {
        const off = Math.sin(t * 5 + (s > 0 ? Math.PI : 0)) * 7;
        for (let y = -70; y < 44; y++) { const w = Math.max(1, Math.min(13, (44 - y) * 0.5)); px(s > 0 ? mx + 1 : mx - 1 - w, my + y + off, w, 1, s > 0 ? "#5a3a20" : "#6d4828"); }
        for (let b = 0; b < 5; b++) for (let d = 0; d < 10; d++) px(s > 0 ? mx + 12 + d * 0.9 : mx - 13 - d * 0.9, my - 42 + b * 17 + off - d, 2, 4, "#3a2415"); // barbs point backwards
      }
      c.restore();
    }
  }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; px?: [number, number]; color?: string }[] = [
  { from: 3.2, to: 6.9, text: "TWO SAW BLADES WITH\nBARBS: IT'S STUCK!", x: 540, y: 250, color: "#ffd23f" },
  { from: 7.3, to: 9.3, text: "IT TRIES TO FLY OFF...", x: 540, y: 250, color: "#fff" },
  { from: 9.6, to: 11.0, text: "AND RIPS ITSELF APART", x: 540, y: 1330, color: "#fff" },
  { from: 11.4, to: 15.4, text: "THE VENOM SAC STAYS\nAND KEEPS PUMPING", x: 540, y: 330, px: [90, 130], color: "#d8ef6e" },
  { from: 15.8, to: 19.8, text: "VENOM POPS CELLS AND\nSETS OFF PAIN NERVES", x: 540, y: 330, px: [104, 182], color: "#ff8a8a" },
  { from: 20.2, to: 24.0, text: "HISTAMINE OPENS THE\nVESSELS: IT SWELLS", x: 540, y: 330, px: [118, 206], color: "#ffe066" },
  { from: 24.4, to: 28.0, text: "IT SMELLS LIKE BANANA:\nAN ALARM FOR MORE BEES", x: 540, y: 250, color: "#ffe14d" },
  { from: 28.4, to: 30.8, text: "SO GET IT OUT FAST!", x: 540, y: 250, color: "#b7ffd8" },
];

export const BeeSting: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const venom = interpolate(t, [T.hit, T.hit + 0.1, T.pump[0], T.scrape, T.scrape + 0.5, 33], [0, 0.12, 0.2, 1, 1, 0.6], clamp);
  const hit = t > T.hit && t < T.hit + 0.6 ? 1 - (t - T.hit) / 0.6 : 0, snap = t > T.snap && t < T.snap + 0.4 ? 1 - (t - T.snap) / 0.4 : 0;
  const zoom = 1 + 0.22 * hit + 0.12 * snap + 0.12 * r01(t, T.pump[0], T.pump[0] + 1) - 0.12 * r01(t, T.alarm[0], T.alarm[0] + 1);
  const sx = (hit * 36 + snap * 20) * Math.sin(t * 70) + (t > T.burst[0] && t < T.burst[1] ? Math.sin(t * 50) * 4 : 0);
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  const loop = t > T.back;
  return (
    <AbsoluteFill style={{ background: "#1c4a6e", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: "540px 900px" }}><Canvas t={t} draw={draw} /></div>
      <div style={{ position: "absolute", left: 60, top: 80, fontFamily, fontSize: 36, color: "#fff", textShadow: "4px 4px 0 #000" }}>VENOM</div>
      <div style={{ position: "absolute", left: 280, top: 76, width: 740, height: 48, border: "6px solid #fff", background: "#16121c", boxSizing: "border-box" }}>
        <div style={{ height: "100%", width: `${Math.round(venom * 26) / 26 * 100}%`, background: venom > 0.7 ? "#ff3b3b" : "#b6f04a" }} />
      </div>
      {t < 3.0 && <div style={{ ...big, top: 1130, fontSize: 56, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000" }}>{"IT KEEPS STINGING"}{"\n"}<span style={{ color: "#fff35c" }}>AFTER THE BEE</span>{"\n"}<span style={{ color: "#fff35c" }}>IS GONE</span></div>}
      {t > T.hit && t < 2.6 && <div style={{ ...big, top: 190, fontSize: 130, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [T.hit, T.hit + 0.15], [2.4, 1], clamp)})` }}>STUNG!</div>}
      {t > T.snap && t < T.snap + 1.1 && <div style={{ ...big, top: 1080, fontSize: 150, color: "#ff4d4d", textShadow: "10px 10px 0 #000", transform: `rotate(5deg) scale(${interpolate(t, [T.snap, T.snap + 0.12], [2, 1], clamp)})` }}>SNAP!</div>}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {loop && <div style={{ ...big, top: 1130, fontSize: 80, color: "#fff35c", textShadow: "6px 6px 0 #000" }}>{"UH OH..."}</div>}
      {t > T.back + 0.4 && <div style={{ ...big, top: 1330, fontSize: 44 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "24px 36px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("bee_sting/music.wav")} volume={0.5} />
      {([[0.1, "whoosh"], [T.hit, "slice"], [T.hit, "boom"], [T.barbs[0], "whoosh"], [4.2, "scribble"], [5.4, "scribble"], [7.6, "pop"], [8.1, "pop"], [8.6, "pop"], [T.snap, "scratch"], [T.snap, "boom"], [T.snap + 0.6, "cringe"], [T.pump[0], "pop"], [T.pump[0] + 0.9, "pop"], [T.pump[0] + 1.8, "pop"], [T.burst[0], "alarm"], ...CELLS.map((_, i) => [T.burst[0] + 0.5 + i * 0.36, "pop"]), [T.swell[0], "whoosh"], [T.alarm[0], "alarm"], [T.scrape - 0.1, "whoosh"], [T.scrape + 0.3, "ding"], [T.back, "scratch"], [T.back + 0.3, "cringe"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("bee_sting/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
