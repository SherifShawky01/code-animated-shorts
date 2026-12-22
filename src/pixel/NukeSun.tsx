// "What if we nuked the Sun?" — Pixel Science ep. 8. Opens on the rocket hitting the Sun, ends with one more rocket on its way (loops).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 35;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const T = { hit: 0.8, start: 2.6, trip: 6.6, melt: 10.2, boom: 15.4, bars: 18.4, count: 22.2, sneeze: 26.0, achoo: 27.4, earth: 29.6, again: 32.6 };

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); };
  const space = () => { px(0, 0, PX_W, PX_H, "#0a0a20"); const s = rng(4); for (let i = 0; i < 100; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); px(s() * PX_W, s() * PX_H, 1, 1, "#fff"); } c.globalAlpha = 1; };
  const flash = (at: number, d = 0.16) => { if (t > at && t < at + d) { c.globalAlpha = 0.88; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; } };
  // rocket-bomb with a face; nose points to (dx,dy); melt 0..1 droops it
  const rocket = (x: number, y: number, k: number, ang: number, melt = 0, mood: "happy" | "scared" = "happy", flame = true) => {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k * (1 - melt * 0.25));
    const f = (a: number, b: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
    if (flame) { const q = rng(Math.floor(t * 16) + Math.round(x)); f(-5, 20, 10, 8 + q() * 8, "#ff9d2e"); f(-3, 20, 6, 5 + q() * 5, "#fff35c"); }
    f(-10, -17, 20, 38, "#1a1423"); f(-7, -24, 14, 8, "#1a1423"); f(-4, -28, 8, 5, "#1a1423"); f(-15, 8, 30, 13, "#1a1423");
    f(-8, -15, 16, 34, "#d5dae6"); f(-8, -15, 5, 34, "#f4f7ff"); f(-5, -22, 10, 8, "#e8343c"); f(-2, -26, 4, 5, "#e8343c"); f(-13, 10, 5, 9, "#e8343c"); f(8, 10, 5, 9, "#e8343c"); f(-8, 8, 16, 4, "#ffd23f");
    f(-6, -10, 5, 6, "#fff"); f(1, -10, 5, 6, "#fff"); f(-4, -8, 3, 4, "#1a1423"); f(3, -8, 3, 4, "#1a1423"); if (mood === "scared") { f(-3, -1, 6, 5, "#7a1230"); } else { f(-4, 0, 8, 2, "#7a1230"); f(-5, -2, 2, 2, "#7a1230"); f(3, -2, 2, 2, "#7a1230"); }
    if (melt > 0.05) for (let i = 0; i < 6; i++) { const l = melt * (6 + ((i * 7) % 12)); f(-8 + i * 3, 18, 2, l, i % 2 ? "#d5dae6" : "#ff9d2e"); }
    c.restore();
  };
  const sun = (x: number, y: number, r: number, face: "calm" | "side" | "flat" | "pre" | "achoo" | "smile") => {
    for (let k = 4; k > 0; k--) { c.globalAlpha = 0.12; disc(x, y, r + k * 9 + Math.sin(t * 4 + k) * 2, "#ff9d2e"); } c.globalAlpha = 1;
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283 + t * 0.12, l = r + 4 + 6 * Math.abs(Math.sin(t * 3 + i * 1.7)); for (let s = r - 4; s < l; s += 3) px(x + Math.cos(a) * s - 2, y + Math.sin(a) * s - 2, 5, 5, s > r + 2 ? "#ff6a2e" : "#ffb02e"); }
    disc(x, y, r, "#ffb02e"); disc(x, y, r * 0.93, "#ffd23f"); disc(x - r * 0.15, y - r * 0.15, r * 0.7, "#ffe36b");
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.29); c.clip(); const q = rng(9); for (let i = 0; i < 26; i++) { const a = q() * 6.28 + t * 0.05, d = q() * r; px(x + Math.cos(a) * d, y + Math.sin(a) * d, 4 + q() * 10, 3, i % 3 ? "#ffc23a" : "#ff9d2e"); } c.restore();
    const u = r / 60, f = (a: number, b: number, w: number, h: number, col: string) => px(x + a * u, y + b * u, w * u, h * u, col), O = "#5a2410";
    if (face === "pre" || face === "achoo") { for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { f(s * 22 - 8 + (s < 0 ? k * 3 : 12 - k * 3), -18 + k * 2, 4, 3, O); f(s * 22 - 8 + (s < 0 ? k * 3 : 12 - k * 3), -2 - k * 2, 4, 3, O); } if (face === "pre") f(-7, 10, 14, 14, O); else { f(-18, 6, 36, 30, O); f(-14, 10, 28, 22, "#c8301c"); } }
    else {
      const lx = face === "side" ? 7 : 0, ly = face === "flat" ? 3 : 0;
      f(-34, -20, 22, 20, O); f(12, -20, 22, 20, O); f(-32, -18, 18, 16, "#fff"); f(14, -18, 18, 16, "#fff"); f(-26 + lx, -13 + ly, 8, 10, O); f(19 + lx, -13 + ly, 8, 10, O);
      if (face === "flat" || face === "side") { f(-34, -22, 22, 9, "#ffd23f"); f(12, -22, 22, 9, "#ffd23f"); f(-34, -13, 22, 2, O); f(12, -13, 22, 2, O); f(-10, 18, 22, 3, O); } else { f(-14, 16, 28, 3, O); f(-18, 12, 4, 4, O); f(14, 12, 4, 4, O); if (face === "smile") { f(-12, 18, 24, 7, "#c8301c"); } }
      f(-44, 6, 10, 5, "#ff8a4a"); f(34, 6, 10, 5, "#ff8a4a");
    }
  };
  const pop = (x: number, y: number, at: number, size: number) => { const k = t - at; if (k < 0 || k > 1.1) return; const d = rng(91); disc(x, y, Math.min(size, k * size * 6) * (1 - r01(k, 0.5, 1.1)), "#fff"); disc(x, y, Math.min(size * 0.7, k * size * 4) * (1 - r01(k, 0.5, 1.1)), "#fff35c"); for (let i = 0; i < 20; i++) { const a = d() * 6.28, v = size * (1.5 + d() * 3); px(x + Math.cos(a) * v * k, y + Math.sin(a) * v * k, 3, 3, i % 2 ? "#e8343c" : "#d5dae6"); } };

  if (t < T.start || t > T.again) {
    space();
    const loop = t > T.again, e = loop ? 0 : Easing.in(Easing.quad)(r01(t, 0, T.hit)), back = loop ? 1 - r01(t, T.again, DURATION) : 0;
    sun(66, 236, 96, t < T.hit || loop ? "calm" : t < 1.4 ? "side" : "flat");
    if (t < T.hit || loop) rocket(150 - e * 36 + back * 60, 82 + e * 74 - back * 60, 1.15, 3.14 + 0.45, 0, "happy");
    if (!loop) pop(114, 160, T.hit, 16);
    flash(T.hit, 0.12);
    return;
  }
  if (t < T.trip) {
    // Earth fires everything
    space(); disc(90, 470, 240, "rgba(110,190,255,0.35)"); disc(90, 470, 232, "#2c7fc9"); c.save(); c.beginPath(); c.arc(90, 470, 232, 0, 6.29); c.clip(); for (const [x, y, w, h] of [[-4, 256, 50, 30], [30, 280, 40, 40], [96, 250, 60, 26], [120, 274, 40, 50], [160, 262, 30, 30]] as const) { px(x, y, w, h, "#4f9a48"); px(x + 4, y + 3, w * 0.5, h * 0.4, "#79b85a"); } c.restore();
    const q = rng(30);
    for (let i = 0; i < 26; i++) { const d = q() * 2.6, k = (t - T.start - d) / 1.7, x = 10 + q() * 160, sc = 0.45 + q() * 0.35; if (k < 0 || k > 1.2) continue; const y = 262 - Easing.in(Easing.quad)(Math.min(1.2, k)) * 290; for (let s = 1; s < 10; s++) { c.globalAlpha = 0.5 * (1 - s / 10); disc(x + Math.sin(s + t * 6) * 2, y + 22 * sc + s * 8, 3 + s * 0.8, "#e6e9f2"); } c.globalAlpha = 1; rocket(x, y, sc, 0, 0, "happy"); }
    return;
  }
  if (t < T.melt) {
    // the long trip: speed lines, a tiny Sun ahead
    space(); const q = rng(44); for (let i = 0; i < 40; i++) { const x = ((q() * 260 - t * (200 + q() * 260)) % 260 + 260) % 260 - 40; px(x, 48 + q() * 270, 20 + q() * 30, 1, "#8fa4e0"); }
    const k = r01(t, T.trip, T.melt); sun(150, 92, 8 + k * 16, "calm");
    for (let i = 0; i < 5; i++) rocket(48 + (i % 3) * 34 + Math.sin(t * 3 + i) * 4, 150 + i * 30 + Math.sin(t * 4 + i * 2) * 3, 0.85, 1.35, 0, "happy");
    if (t > T.trip + 1.2) { const b = Math.floor(t * 2) % 2; px(22, 120 - b, 3, 3, "#fff"); }
    return;
  }
  if (t < T.boom - 1.0) {
    // close up: they start to melt, then get magic shields
    const m = r01(t, T.melt + 0.6, T.melt + 2.6), sh = r01(t, T.melt + 3.0, T.melt + 3.4);
    for (let y = 0; y < PX_H; y += 4) px(0, y, PX_W, 4, `rgb(${[interpolate(y, [0, PX_H], [60, 190]), interpolate(y, [0, PX_H], [14, 70]), interpolate(y, [0, PX_H], [24, 20])].map(Math.round)})`);
    sun(90, 372, 130, "calm"); const q = rng(51); for (let i = 0; i < 40; i++) { const k = (t * (0.4 + q() * 0.5) + q()) % 1; c.globalAlpha = 0.7 * (1 - k); px(q() * PX_W + Math.sin(t * 4 + i) * 3, 300 - k * 250, 3, 5, i % 2 ? "#ff9d2e" : "#ffd23f"); } c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const x = 40 + i * 50, y = 128 + (i % 2) * 34 + Math.sin(t * 5 + i) * 3 + (m > 0 && sh < 0.5 ? Math.sin(t * 40 + i) * 1 : 0); rocket(x, y, 1.15, 3.14 + Math.sin(t * 2 + i) * 0.08, 0, m > 0.1 && sh < 0.5 ? "scared" : "happy"); if (m > 0 && sh < 1) for (let d = 0; d < 7; d++) { const k = (t * 1.2 + d / 7 + i * 0.2) % 1; c.globalAlpha = m * (1 - sh); disc(x - 10 + d * 3.3, y + 26 + k * 34 * m, 2.4, d % 2 ? "#d5dae6" : "#e8343c"); } c.globalAlpha = 1; if (sh > 0) { c.globalAlpha = 0.35 * sh; disc(x, y, 36, "#7dd6ff"); c.globalAlpha = sh; c.strokeStyle = "#bfefff"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 36, 0, 6.29); c.stroke(); c.globalAlpha = 1; } }
    return;
  }
  if (t < T.bars) {
    // the big moment: thousands of rockets, one tiny pop
    space(); sun(90, 205, 78, t < T.boom + 0.5 ? "calm" : t < T.boom + 1.7 ? "side" : "flat");
    const q = rng(61); if (t < T.boom) { const k = r01(t, T.boom - 1.0, T.boom); for (let i = 0; i < 46; i++) { const e = Easing.in(Easing.quad)(k), x0 = 60 + q() * 130, y0 = 20 + q() * 70; rocket(x0 + (132 - x0) * e, y0 + (150 - y0) * e, 0.24, 3.14 + 0.6, 0, "happy"); } }
    pop(134, 152, T.boom, 9); flash(T.boom, 0.1);
    if (t > T.boom + 1.2) { const k = t - T.boom - 1.2; c.globalAlpha = Math.max(0, 1 - k * 0.6); for (let i = 0; i < 4; i++) disc(136 + i * 4, 146 - k * 12 - i * 5, 3 + i, "#c9c9d6"); c.globalAlpha = 1; }
    return;
  }
  if (t < T.count) {
    // bar chart: ours barely shows, the Sun's bar leaves the screen
    px(0, 0, PX_W, PX_H, "#141430"); for (let y = 60; y < 300; y += 24) px(0, y, PX_W, 1, "#23234a");
    const k = Easing.inOut(Easing.quad)(r01(t, T.bars + 0.6, T.bars + 2.6)), top = 282 - k * 300;
    px(24, 282, 132, 3, "#fff"); px(38, 280, 36, 2, "#e8343c"); rocket(56, 262, 0.62, 0, 0, k > 0.4 ? "scared" : "happy", false);
    px(106, top, 38, 282 - top, "#1a1423"); px(108, top + 2, 34, 280 - top, "#ff9d2e"); px(108, top + 2, 10, 280 - top, "#ffd23f"); for (let y = top; y < 280; y += 16) px(108, y, 34, 2, "#ff6a2e");
    if (k < 0.75) sun(125, top - 18, 15, "smile"); else { const b = Math.sin(t * 12) * 2; for (let r = 0; r < 9; r++) px(125 - r, 62 + r + b, r * 2, 1, "#fff35c"); }
    return;
  }
  if (t < T.sneeze) {
    space(); sun(90, 222, 66, "smile"); const q = rng(71), n = 60 * r01(t, T.count, T.count + 2.4);
    for (let i = 0; i < n; i++) { const a = q() * 6.28, d = 74 + q() * 90, k = (t * 1.4 + q()) % 1, x = 90 + Math.cos(a) * d, y = 222 + Math.sin(a) * d * 1.1; c.globalAlpha = 1 - k; disc(x, y, 3 + k * 8, "#ff9d2e"); disc(x, y, 2 + k * 4, "#fff35c"); } c.globalAlpha = 1;
    return;
  }
  if (t < T.earth) {
    // the sneeze: a flare shoots out
    space(); const pre = t < T.achoo, sh = pre ? r01(t, T.sneeze + 0.4, T.achoo) : 0, jx = Math.sin(t * 50) * 2 * sh;
    if (!pre) { const k = r01(t, T.achoo, T.achoo + 0.9), q = rng(Math.floor(t * 14)); for (let s = 0; s < 170 * k; s += 4) { const w = 10 + s * 0.26; disc(72 + s * 0.72 + (q() - 0.5) * 6, 206 - s * 0.92 + (q() - 0.5) * 6, w * 0.5, s % 12 ? "#ff6a2e" : "#ff9d2e"); } for (let s = 0; s < 160 * k; s += 5) disc(72 + s * 0.72, 206 - s * 0.92, 4 + s * 0.06, "#fff35c"); }
    sun(58 + jx, 222 - sh * 6, 72, pre ? "pre" : "achoo"); flash(T.achoo, 0.1);
    return;
  }
  // Earth at night: auroras everywhere, the lights go out
  for (let y = 0; y < 262; y += 3) px(0, y, PX_W, 3, `rgb(${[10 + y * 0.06, 14 + y * 0.1, 44 + y * 0.16].map(Math.round)})`);
  const s = rng(6); for (let i = 0; i < 70; i++) px(s() * PX_W, s() * 230, 1, 1, "#fff");
  const au = r01(t, T.earth, T.earth + 0.8); for (let x = 0; x < PX_W; x += 2) for (let b = 0; b < 3; b++) { const y = 80 + b * 34 + Math.sin(x * 0.06 + t * 2 + b * 2) * 14, h = 40 + Math.sin(x * 0.13 + t * 3) * 14; for (let yy = 0; yy < h; yy += 4) { c.globalAlpha = au * 0.5 * (1 - yy / h); px(x, y + yy, 2, 4, b === 1 ? "#c86bff" : "#4dff9e"); } } c.globalAlpha = 1;
  const b = rng(23), off = r01(t, T.earth + 1.0, T.earth + 2.0); for (let i = 0; i < 13; i++) { const w = 12 + b() * 12, h = 26 + b() * 62, x = i * 15 - 8, dark = i / 13 < off; px(x, 262 - h, w, h, i % 2 ? "#141a3c" : "#1c2450"); for (let yy = 262 - h + 4; yy < 258; yy += 6) for (let xx = x + 2; xx < x + w - 2; xx += 5) if (b() > 0.45) px(xx, yy, 2, 3, dark ? "#0c1028" : "#ffe48a"); }
  px(0, 262, PX_W, PX_H, "#0e1230");
  for (let i = 0; i < 4; i++) { const x = 28 + i * 40, y = 292; px(x - 1, y - 1, 10, 16, "#05060f"); px(x, y, 8, 14, ["#e8343c", "#3fbf7f", "#ffd23f", "#4aa3ff"][i]); px(x, y - 8, 8, 8, "#f0ad84"); px(x, y - 9, 8, 3, "#3a2117"); px(x + 2, y - 5, 1, 2, "#1a1423"); px(x + 5, y - 5, 1, 2, "#1a1423"); px(x + 9, y - 4, 5, 8, "#1a1423"); px(x + 10, y - 3, 3, 6, off > i / 5 ? "#33203a" : "#9fd6ff"); }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; color?: string }[] = [
  { from: 2.8, to: 6.3, text: "WE FIRE EVERY NUKE:\nABOUT 12,000", x: 540, y: 150, color: "#ffffff" },
  { from: 6.8, to: 9.9, text: "THE TRIP IS\n150 MILLION KM", x: 540, y: 150, color: "#9fd6ff" },
  { from: 10.4, to: 12.9, text: "CLOSE TO THE SUN,\nTHEY START TO MELT", x: 540, y: 150, color: "#ff9d2e" },
  { from: 13.1, to: 15.3, text: "OK, FREE MAGIC\nSHIELDS FOR ALL", x: 540, y: 150, color: "#7dffb8" },
  { from: 16.4, to: 18.2, text: "THE SUN DID NOT\nEVEN NOTICE", x: 540, y: 150, color: "#ffffff" },
  { from: 18.6, to: 22.0, text: "IT MAKES MORE ENERGY\nIN 1 MILLIONTH OF A SEC", x: 540, y: 150, color: "#ffd23f" },
  { from: 22.4, to: 25.8, text: "EACH SECOND = A BILLION\nOF OUR BIGGEST BOMBS", x: 540, y: 150, color: "#ffd23f" },
  { from: 26.2, to: 29.4, text: "JUST ONE BIG FLARE =\nMILLIONS OF THEM", x: 540, y: 150, color: "#ff8a8a" },
  { from: 29.8, to: 32.4, text: "AIMED AT US, IT COULD\nKILL OUR POWER GRID", x: 540, y: 150, color: "#ff8a8a" },
];

export const NukeSun: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const pulse = (a: number, d: number) => (t > a && t < a + d ? 1 - (t - a) / d : 0);
  const hit = pulse(T.hit, 0.5), boom = pulse(T.boom, 0.4), ach = pulse(T.achoo, 0.9), launch = t > T.start + 0.2 && t < T.trip ? 1 : 0;
  const zoom = 1 + 0.12 * hit + 0.06 * boom + 0.2 * ach, sx = (hit * 30 + boom * 10 + ach * 46 + launch * 4) * Math.sin(t * 70);
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  const word = (from: number, to: number, top: number, text: string, size = 150) => t > from && t < to && <div style={{ ...big, top, fontSize: size, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [from, from + 0.15], [2.4, 1], clamp)})` }}>{text}</div>;
  return (
    <AbsoluteFill style={{ background: "#0a0a20", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: "540px 1100px" }}><Canvas t={t} draw={draw} /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 284, background: "#16121c", borderBottom: "8px solid #ffd23f", boxSizing: "border-box" }} />
      {t > T.start && t < T.again && <>
        <div style={{ position: "absolute", left: 60, top: 58, fontFamily, fontSize: 32, color: "#fff", textShadow: "4px 4px 0 #000" }}>SUN DAMAGE</div>
        <div style={{ position: "absolute", left: 410, top: 52, width: 460, height: 48, border: "6px solid #fff", background: "#16121c", boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: 900, top: 56, fontFamily, fontSize: 40, color: "#7dffb8", textShadow: "4px 4px 0 #000" }}>0%</div>
      </>}
      {t < T.start && <div style={{ ...big, top: 70, fontSize: 60, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000" }}>{"WHAT IF WE"}{"\n"}<span style={{ color: "#fff35c" }}>NUKED THE SUN?</span></div>}
      {word(T.hit, 1.5, 560, "BOOM?")}{word(1.55, T.start, 560, "...", 200)}{word(T.boom, T.boom + 1.1, 380, "pop.", 90)}{word(T.achoo, T.earth, 1640, "ACHOO!")}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.bars + 0.4 && t < T.count && <><div style={{ position: "absolute", left: 136, top: 1730, width: 400, textAlign: "center", fontFamily, fontSize: 32, color: "#ff8a8a", whiteSpace: "pre", lineHeight: 1.4 }}>{"ALL OUR\nNUKES"}</div><div style={{ position: "absolute", left: 550, top: 1730, width: 400, textAlign: "center", fontFamily, fontSize: 32, color: "#ffd23f" }}>THE SUN</div></>}
      {t > T.again && <div style={{ ...big, top: 70, fontSize: 60, color: "#fff35c", textShadow: "6px 6px 0 #000" }}>{"WAIT, WE FOUND\nONE MORE..."}</div>}
      {t > T.again && <div style={{ ...big, top: 1740, fontSize: 40 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "18px 30px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("nuke_sun/music.wav")} volume={0.5} />
      {([[0.1, "whoosh"], [T.hit, "boom"], [1.55, "cringe"], [T.start, "alarm"], [T.start + 0.8, "whoosh"], [T.start + 1.8, "whoosh"], [T.trip, "whoosh"], [T.melt, "alarm"], [T.melt + 2.9, "ding"], [T.boom - 0.9, "whoosh"], [T.boom, "pop"], [T.boom + 1.0, "cringe"], [T.bars + 0.6, "whoosh"], [T.bars + 2.4, "ding"], [T.count, "boom"], [T.count + 1.2, "boom"], [T.count + 2.4, "boom"], [T.sneeze, "scratch"], [T.achoo, "boom"], [T.achoo, "roar"], [T.earth, "ding"], [T.earth + 1.1, "glitch"], [T.again, "pop"], [T.again + 0.6, "whoosh"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("nuke_sun/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
