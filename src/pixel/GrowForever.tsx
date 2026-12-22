// "What if you grew 1 cm every second?" — Pixel Science ep. 5. Opens on the giant's stomp, ends with the foot back in the air (loops).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 35;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const T = { stomp: 0.8, start: 2.6, door: 4.6, bones: [6.8, 12.0], snap: 10.2, heart: [12.2, 15.6], magic: 15.8, burj: 20.2, everest: 23.4, boil: 26.2, space: 29.0, iss: 31.6, foot: 33.2 };
const GY = 268; // ground line

// time, real height in metres, hero's size on screen (log interpolation in between)
const KEYS: [number, number, number][] = [
  [0, 1.7, 112], [2.8, 1.7, 112], [5.6, 2.3, 152], [6.6, 2.32, 152], [7.6, 16, 112], [11.8, 17.3, 160], [12.8, 34, 116], [15.6, 38, 160],
  [17.0, 40, 170], [18.6, 480, 110], [20.8, 870, 172], [21.8, 4800, 112], [24.0, 9300, 168], [24.8, 15500, 120], [27.0, 19600, 166],
  [27.9, 70000, 120], [29.8, 104000, 168], [30.6, 300000, 130], [31.6, 400000, 178], [35, 400000, 178],
];
const key = (t: number, k: 1 | 2) => Math.exp(interpolate(t, KEYS.map((x) => x[0]), KEYS.map((x) => Math.log(x[k])), clamp));
const heightAt = (t: number) => key(t, 1);
const nice = (m: number) => (m < 10 ? `${m.toFixed(1)} M` : m < 1000 ? `${Math.round(m)} M` : m < 10000 ? `${(m / 1000).toFixed(1)} KM` : `${Math.round(m / 1000)} KM`);
const clock = (m: number) => { const s = (m - 1.7) / 0.01; return s < 100 ? `${Math.round(s)} SEC` : s < 5400 ? `${Math.round(s / 60)} MIN` : s < 129600 ? `${Math.round(s / 3600)} HOURS` : s < 86400 * 365 ? `${Math.round(s / 86400)} DAYS` : `${Math.round(s / 86400 / 30.4)} MONTHS`; };
const SKY: [number, number[]][] = [[0, [143, 214, 255]], [4000, [95, 176, 245]], [12000, [44, 104, 200]], [25000, [18, 42, 110]], [60000, [8, 14, 50]], [100000, [4, 5, 20]]];
const skyAt = (alt: number) => { const c = [0, 1, 2].map((i) => Math.round(interpolate(alt, SKY.map((s) => s[0]), SKY.map((s) => s[1][i]), clamp))); return `rgb(${c})`; };

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); };
  const giant = t < T.start || t > T.foot;
  const h = giant ? 60 : heightAt(t), H = giant ? 620 : key(t, 2), ppm = H / h;

  // sky coloured by real altitude, then stars above ~45 km
  for (let y = 0; y < GY; y += 2) px(0, y, PX_W, 2, skyAt((GY - y) / ppm));
  const st = rng(5);
  for (let i = 0; i < 110; i++) { const x = st() * PX_W, y = st() * GY, a = r01((GY - y) / ppm, 45000, 90000); if (a > 0) { c.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 3 + i)); px(x, y, i % 9 ? 1 : 2, i % 9 ? 1 : 2, "#fff"); } }
  c.globalAlpha = 1;
  if (ppm < 0.004) { c.globalAlpha = 0.5; px(0, GY - 5, PX_W, 2, "#8fd6ff"); px(0, GY - 3, PX_W, 3, "#cdefff"); c.globalAlpha = 1; }

  // clouds and a plane at their real altitude
  const cl = rng(9);
  for (let i = 0; i < 22; i++) {
    const alt = (i < 11 ? 1800 : 5500) + cl() * 1600, w = Math.max(7, (i < 11 ? 900 : 2200) * ppm), y = GY - alt * ppm, x = ((cl() * 260 + t * (2 + cl() * 3)) % 260) - 40;
    if (ppm > 0.3 || y < 20 || w > 160 || y > GY - 1) continue;
    disc(x, y, w * 0.28, "#fff"); disc(x + w * 0.3, y - w * 0.1, w * 0.34, "#fff"); disc(x + w * 0.62, y, w * 0.26, "#e6f2ff"); px(x - w * 0.2, y, w, w * 0.2, "#e6f2ff");
  }
  if (h > 4000 && h < 24000) { const x = ((t * 34) % 230) - 25, y = GY - 11000 * ppm; px(x, y, 14, 3, "#fff"); px(x + 3, y - 4, 3, 10, "#cfd8e6"); px(x - 1, y - 4, 2, 4, "#e8343c"); for (let k = 1; k < 9; k++) px(x - k * 5, y + 1, 3, 1, "#fff"); }

  // the ground turns from street to map
  if (ppm > 0.6) { px(0, GY, PX_W, PX_H, "#55606e"); px(0, GY, PX_W, 4, "#8b97a6"); for (let x = -10; x < PX_W; x += 24) px(x, GY + 24, 12, 3, "#ffd23f"); }
  else {
    const land = ppm > 0.02, g = rng(21);
    px(0, GY, PX_W, PX_H, land ? "#4f9a48" : "#2c7fc9");
    for (let i = 0; i < 60; i++) { const x = g() * 200 - 10, y = GY + 2 + g() * 50, w = 6 + g() * 22; px(x, y, w, 3 + g() * 4, land ? (i % 3 ? "#3f8440" : i % 2 ? "#79b85a" : "#4aa3ff") : i % 4 ? "#4f9a48" : "#c9b36b"); }
    px(0, GY, PX_W, 2, land ? "#79b85a" : "#79c8ff");
  }

  // things to compare with, each drawn at its real height
  const at = (m: number, f: (s: number, y: number) => void) => { const s = m * ppm; if (s > 2.5 && s < 520) f(s, GY - s); };
  at(8849, (s) => ([[34, 1], [150, 0.78], [-12, 0.6]] as const).forEach(([x, k]) => { const hh = s * k; for (let r = 0; r < hh; r++) { const w = r * 0.62; px(x - w, GY - hh + r, w * 2, 1, "#6d6f86"); px(x, GY - hh + r, w, 1, "#54566d"); if (r < hh * 0.3) px(x - w, GY - hh + r, w * 2 - (r % 5), 1, "#f4f8ff"); } }));
  at(828, (s, y) => { const x = 38; for (let k = 0; k < 6; k++) { const w = Math.max(1, (6 - k) * s * 0.018), yy = GY - (s * (k + 1)) / 6.6; px(x - w, yy, w * 2, GY - yy, k % 2 ? "#a9c1d6" : "#c8dbea"); } px(x, y, 1, s, "#eef6ff"); for (let yy = y + s * 0.3; yy < GY; yy += 4) px(x - 1, yy, 3, 1, "#7f98ad"); });
  const b = rng(33);
  for (let i = 0; i < 16; i++) { const m = 90 + b() * 200, x = b() * 200 - 10, dk = b(); if (h > 60) at(m, (s, y) => { const w = Math.max(2, s * 0.24); px(x, y, w, s, dk > 0.5 ? "#7c8aa6" : "#94a3bf"); for (let yy = y + 3; yy < GY - 2; yy += 5) for (let xx = x + 1; xx < x + w - 2; xx += 4) px(xx, yy, 2, 2, "#ffe9a0"); }); }
  if (h > 10) ([[14, 30, "#b5654a"], [152, 24, "#8f7bb8"], [-14, 21, "#5f94a8"], [118, 34, "#c48b4f"]] as const).forEach(([x, m, col]) => at(m, (s, y) => { const w = s * 0.62; px(x - w / 2, y, w, s, "#1a1423"); px(x - w / 2 + 1, y + 1, w - 2, s, col); for (let yy = y + 6; yy < GY - 8; yy += Math.max(6, s * 0.13)) for (let xx = x - w / 2 + 4; xx < x + w / 2 - 5; xx += Math.max(6, w * 0.24)) px(xx, yy, Math.max(2, w * 0.12), Math.max(3, s * 0.06), "#ffe9a0"); }));
  if (giant || h > 5) {
    ([[26, "#e8c07a"], [150, "#d98a8a"], [196, "#9ac6a0"]] as const).forEach(([X, col]) => at(7, (s, y) => { const w = s * 1.1; px(X - w / 2, y + s * 0.4, w, s * 0.6, "#1a1423"); px(X - w / 2 + 1, y + s * 0.4 + 1, w - 2, s * 0.6, col); for (let r = 0; r < s * 0.42; r++) px(X - (r / (s * 0.42)) * w * 0.6, y + r, (r / (s * 0.42)) * w * 1.2, 1, "#a8423a"); px(X - s * 0.08, GY - s * 0.28, s * 0.18, s * 0.28, "#5a3222"); px(X + w * 0.2, y + s * 0.55, s * 0.16, s * 0.16, "#bfe9ff"); px(X - w * 0.4, y + s * 0.55, s * 0.16, s * 0.16, "#bfe9ff"); }));
    ([[66, 9], [120, 7]] as const).forEach(([x, m]) => at(m, (s, y) => { px(x - s * 0.05, GY - s * 0.45, Math.max(1, s * 0.1), s * 0.45, "#6b4326"); disc(x, y + s * 0.32, s * 0.32, "#2f7d3a"); disc(x - s * 0.1, y + s * 0.24, s * 0.18, "#4aa850"); }));
  }

  // the doorway scene: a normal frame you outgrow, with a ruler in metres
  if (!giant && h < 5) {
    const s = 2.05 * ppm, x = 90, w = 74, jolt = t > T.door && t < T.door + 0.5 ? Math.sin(t * 60) * 2 : 0;
    px(0, 0, PX_W, GY, "#f2d7a8"); for (let xx = 0; xx < PX_W; xx += 20) px(xx, 0, 2, GY, "#e8c88f"); px(0, GY - 10, PX_W, 10, "#8d5633");
    px(x - w / 2 - 8, GY - s - 10 + jolt, w + 16, s + 10, "#5a3222"); px(x - w / 2, GY - s + jolt, w, s, "#7fc8f5"); px(x - w / 2, GY - s * 0.35, w, s * 0.35, "#6fb85e");
    px(0, GY, PX_W, PX_H, "#b98253"); for (let y = GY + 6; y < PX_H; y += 12) px(0, y, PX_W, 1, "#9c6a40"); px(0, GY - 3, PX_W, 3, "#6b4326");
    for (let m = 1; m <= 2; m++) { px(148, GY - m * ppm, 12, 2, "#e8343c"); for (let k = 1; k < 10; k++) px(148, GY - m * ppm + (k * ppm) / 10, k === 5 ? 8 : 4, 1, "#5a3222"); }
    px(147, GY - 2 * ppm - 6, 1, 2 * ppm + 6, "#5a3222");
  }

  // hook shot: only the legs fit the screen
  if (giant) {
    const lift = t < T.start ? 120 * (1 - Easing.in(Easing.quad)(r01(t, 0.1, T.stomp))) : 120 * r01(t, T.foot, T.foot + 0.8), flat = t > T.stomp && t < T.start, cx = 112;
    const leg = (x: number, w: number, foot: number) => {
      px(x - w / 2 - 2, 0, w + 4, foot - 20, "#16204a"); px(x - w / 2, 0, w, foot - 20, "#2d4fa0"); px(x - w / 2, 0, 9, foot - 20, "#3d66c4"); px(x + w / 2 - 8, 0, 4, foot - 20, "#223d80");
      px(x - w / 2 - 3, foot - 28, w + 6, 9, "#16204a"); px(x - w / 2 - 1, foot - 27, w + 2, 7, "#7f9be0"); px(x - w / 2 - 8, foot - 20, w + 24, 20, "#1a1423"); px(x - w / 2 - 6, foot - 19, w + 20, 13, "#e8343c"); px(x - w / 2 - 6, foot - 6, w + 20, 5, "#fff"); px(x + w / 2 + 2, foot - 16, 10, 3, "#ff8a8a");
      for (let k = 0; k < 3; k++) px(x - 6 + k * 8, foot - 18, 4, 2, "#fff");
    };
    c.globalAlpha = 0.35; px(84 - lift * 0.1, GY, 70, 5, "#000"); c.globalAlpha = 1;
    if (flat) { px(cx - 22, GY - 3, 46, 3, "#ffd23f"); px(cx - 26, GY - 2, 6, 2, "#1a1423"); px(cx + 22, GY - 2, 6, 2, "#1a1423"); }
    else { px(cx - 15, GY - 10, 30, 8, "#1a1423"); px(cx - 14, GY - 9, 28, 6, "#ffd23f"); px(cx - 8, GY - 16, 16, 8, "#ffd23f"); px(cx - 6, GY - 14, 5, 4, "#bfe9ff"); px(cx + 1, GY - 14, 5, 4, "#bfe9ff"); disc(cx - 8, GY - 2, 3, "#1a1423"); disc(cx + 8, GY - 2, 3, "#1a1423"); }
    leg(46, 50, GY); leg(cx, 50, GY - lift);
    const run = rng(13);
    for (let i = 0; i < 9; i++) { const dir = i % 2 ? 1 : -1, x = 90 + dir * (20 + run() * 50 + (t % 3) * 22), y = GY + 14 + (i % 4) * 8, s = Math.floor(t * 10 + i) % 2; px(x, y, 4, 5, ["#e8343c", "#ffd23f", "#7dffb8", "#fff"][i % 4]); px(x, y - 4, 4, 4, "#f0ad84"); px(x - 2, y - 5 + s * 2, 2, 4, "#f0ad84"); px(x + 4, y - 5 + s * 2, 2, 4, "#f0ad84"); px(x + s, y + 5, 1, 3, "#1a1423"); px(x + 3 - s, y + 5, 1, 3, "#1a1423"); }
    if (flat) {
      const k = t - T.stomp, d2 = rng(70);
      if (k < 1.1) for (let i = 0; i < 26; i++) { const a = -d2() * 3.14, v = 40 + d2() * 90; px(cx + Math.cos(a) * v * k, GY + Math.sin(a) * v * k + 120 * k * k, 4, 3, i % 3 ? "#8b97a6" : "#ffd23f"); }
      for (let q = 0; q < 5; q++) for (let s = 0; s < 22; s++) px(cx + (q - 2) * s * 1.6 + Math.sin(s + q) * 2, GY + s * 2, 2, 2, "#1a1423");
      if (k < 0.14) { c.globalAlpha = 0.85; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }
    }
    return;
  }

  // the hero, drawn on a 100-unit tall grid
  const u = H / 100, bonk = (t > T.door && t < T.door + 0.4) || (t > T.iss && t < T.foot), weak = t > T.bones[0] + 2.2 && t < T.bones[1], dizzy = t > T.heart[0] + 0.8 && t < T.heart[1] + 0.2, glow = t > T.magic && t < T.magic + 1.8;
  const x0 = 90 + (weak ? Math.sin(t * 34) * 1.6 : 0) + (dizzy ? Math.sin(t * 5) * 5 : 0), knee = weak ? 4 * u * r01(t, T.bones[0] + 2.2, T.snap) : 0;
  const scared = weak || dizzy || bonk || t > T.boil - 1.2;
  const box = (x: number, y: number, w: number, hh: number, col: string) => px(x0 + x * u, GY - (y + hh) * u + (y >= 30 ? knee : 0), w * u + 0.5, hh * u + 0.5, col);
  const part = (x: number, y: number, w: number, hh: number, col: string, hi?: string) => { const e = 1.3 / u; box(x - e, y - e, w + 2 * e, hh + 2 * e, "#1a1423"); box(x, y, w, hh, col); if (hi) box(x, y, Math.max(1 / u, w * 0.22), hh, hi); };
  if (glow) { c.globalAlpha = 0.5; disc(90, GY - H * 0.5, H * 0.62 + Math.sin(t * 12) * 4, "#fff35c"); c.globalAlpha = 1; for (let i = 0; i < 14; i++) { const a = i * 0.45 + t * 2; px(90 + Math.cos(a) * 80, GY - H * 0.5 + Math.sin(a) * 95, 3, 3, "#fff"); } }
  const skin = dizzy ? "#dfe0ea" : t > T.boil - 0.6 && t < T.space - 1 ? "#ff9d7a" : "#f0ad84", wv = Math.sin(t * 9) * 3;
  part(-12, 4, 10, 32, "#2d4fa0", "#3d66c4"); part(2, 4, 10, 32, "#2d4fa0", "#3d66c4");
  part(-15, 0, 14, 6, "#e8343c"); part(1, 0, 14, 6, "#e8343c"); box(-15, 0, 14, 1.6, "#fff"); box(1, 0, 14, 1.6, "#fff");
  if (scared) { part(-23, 60, 7, 26 + wv, skin); part(16, 60, 7, 26 - wv, skin); } else { part(-22, 38 + wv * 0.3, 7, 26, skin); part(15, 38 - wv * 0.3, 7, 26, skin); }
  part(-15, 35, 30, 32, "#3fbf7f", "#6fe0a4"); box(-8, 46, 16, 10, "#fff"); box(-6, 49, 5, 2, "#1a1423"); box(1, 49, 5, 2, "#1a1423");
  part(-18, 69, 36, 29, skin); box(-20, 90, 40, 11, "#3a2117"); box(-20, 80, 5, 12, "#3a2117"); box(15, 80, 5, 12, "#3a2117"); box(-12, 99, 8, 4, "#3a2117"); box(2, 99, 9, 3, "#3a2117");
  box(-11, 79, 8, 9, "#fff"); box(3, 79, 8, 9, "#fff");
  const look = t > T.burj - 1 && t < T.boil ? -1 : 0;
  if (dizzy || bonk) { for (const ex of [-11, 3]) for (let k = 0; k < 4; k++) { box(ex + k * 2, 79 + k * 2.2, 2, 2.2, "#1a1423"); box(ex + 6 - k * 2, 79 + k * 2.2, 2, 2.2, "#1a1423"); } }
  else { box(-8 + look, 80, 4, 6, "#1a1423"); box(6 + look, 80, 4, 6, "#1a1423"); }
  if (scared) { box(-6, 71, 12, 6, "#7a1230"); box(-6, 75.5, 12, 1.5, "#fff"); } else { box(-6, 73, 12, 2, "#7a1230"); box(-8, 75, 2, 2, "#7a1230"); box(6, 75, 2, 2, "#7a1230"); }

  // bones: see-through legs, then the crack
  if (t > T.bones[0] + 2.0 && t < T.bones[1]) {
    for (const lx of [-9, 5]) { box(lx, 6, 4, 27, "#fff6d8"); box(lx - 1, 5, 6, 3, "#fff6d8"); box(lx - 1, 18, 6, 3, "#fff6d8"); box(lx - 1, 31, 6, 3, "#fff6d8"); }
    const k = r01(t, T.snap - 1.2, T.snap);
    for (const lx of [-9, 5]) for (let s = 0; s < 8 * k; s++) box(lx - 1 + s * 0.8, 11 + (s % 2) * 2.2 + s * 0.2, 1.4, 1.4, "#e8343c");
    if (t > T.snap) { const dd = rng(44), q = t - T.snap; for (let i = 0; i < 24; i++) { const a = -dd() * 3.14, v = 40 + dd() * 60; px(90 + (i % 2 ? 12 : -12) + Math.cos(a) * v * q, GY - 22 * u + Math.sin(a) * v * q + 90 * q * q, 3, 2, "#fff6d8"); } }
  }
  // heart: pumps, but the blood column stops short of the head
  if (t > T.heart[0] + 0.3 && t < T.heart[1] + 0.2) {
    const p = Math.abs(Math.sin(t * 8)) * 3, top = 5 + 2.5 * Math.sin(t * 6);
    box(-6 - p / 2, 55 - p / 2, 12 + p, 10 + p, "#1a1423"); box(-5 - p / 2, 56 - p / 2, 10 + p, 8 + p, "#e8343c"); box(-3, 60, 3, 3, "#ff9db5");
    box(5, 58, 23, 4, "#1a1423"); box(5, 59, 22, 2, "#ff3b3b"); box(26, 57, 9, 45, "#1a1423"); box(27, 58, 7, 43, "#fff"); box(27, 58, 7, 12 + top, "#ff3b3b"); for (let i = 0; i < 3; i++) box(28 + i * 2, 59 + ((t * 14 + i * 4) % 14), 1.6, 1.6, "#ffc0c0"); box(24, 99, 13, 2, "#1a1423");
  }
  if (t > T.door && t < T.door + 1.2) for (let i = 0; i < 5; i++) { const a = t * 4 + i * 1.26; px(90 + Math.cos(a) * 26, GY - H - 6 + Math.sin(a) * 5, 4, 4, "#fff35c"); }
  // spit bubbles away above 19 km
  if (t > T.boil - 0.8 && t < T.space - 1.0) { const bb = rng(61); for (let i = 0; i < 26; i++) { const s = (t * 0.9 + bb()) % 1, x = x0 + (bb() - 0.5) * 34 * u, y = GY - 76 * u - s * 60; c.globalAlpha = 1 - s; disc(x + Math.sin(t * 8 + i) * 2, y, 2 + s * 4, "#fff"); disc(x + Math.sin(t * 8 + i) * 2, y, 1 + s * 3, "#bfe9ff"); } c.globalAlpha = 1; }
  // a passing satellite and frost in space
  if (t > T.space - 1.2) { const s1 = ((t * 22) % 240) - 30, y = GY - H * 0.82; px(s1, y, 8, 6, "#cfd8e6"); px(s1 - 11, y + 1, 10, 4, "#3f6fd2"); px(s1 + 9, y + 1, 10, 4, "#3f6fd2"); }
  if (t > T.space - 0.4) { box(-16, 71, 3, 3, "#e6f8ff"); box(12, 84, 4, 3, "#e6f8ff"); }
  // the space station meets the forehead
  if (t > T.iss - 1.4) {
    const k = r01(t, T.iss - 1.4, T.iss), sx = t < T.iss ? 250 - k * 108 : 142 + (t - T.iss) * 14, sy = GY - H * 0.9 - (t > T.iss ? (t - T.iss) * 10 : 0);
    c.save(); c.translate(sx, sy); if (t > T.iss) c.rotate((t - T.iss) * 0.9);
    px(-26, -3, 52, 5, "#1a1423"); px(-25, -2, 50, 3, "#dfe6f0"); px(-6, -6, 14, 12, "#1a1423"); px(-5, -5, 12, 10, "#f4f8ff"); px(-2, -2, 3, 3, "#4aa3ff");
    for (const X of [-25, -17, 11, 19]) { px(X, -20, 7, 16, "#1a1423"); px(X + 1, -19, 5, 14, "#d99a2b"); px(X, 4, 7, 16, "#1a1423"); px(X + 1, 5, 5, 14, "#d99a2b"); }
    c.restore();
    if (t > T.iss) for (let i = 0; i < 6; i++) { const a = t * 5 + i * 1.05; px(90 + Math.cos(a) * 44, GY - H - 4 + Math.sin(a) * 8, 5, 5, "#fff35c"); }
    if (t > T.iss && t < T.iss + 0.12) { c.globalAlpha = 0.85; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }
  }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; color?: string }[] = [
  { from: 2.8, to: 4.5, text: "YOU GROW 1 CM\nEVERY SECOND", x: 540, y: 160, color: "#ffffff" },
  { from: 4.7, to: 6.7, text: "1 MINUTE: YOU ARE\nAS TALL AS NBA GIANTS", x: 540, y: 160, color: "#ffd23f" },
  { from: 7.0, to: 9.2, text: "10X TALLER IS\n1,000X HEAVIER", x: 540, y: 160, color: "#ffd23f" },
  { from: 9.3, to: 12.0, text: "BONES: 100X STRONGER\nONE BAD STEP AND...", x: 540, y: 160, color: "#ff8a8a" },
  { from: 12.4, to: 15.6, text: "YOUR HEART CAN'T PUSH\nBLOOD UP TO YOUR HEAD", x: 540, y: 160, color: "#ff8a8a" },
  { from: 15.9, to: 18.2, text: "SO LET'S GIVE YOU\nA MAGIC BODY", x: 540, y: 160, color: "#fff35c" },
  { from: 18.6, to: 21.5, text: "23 HOURS: TALLER THAN\nTHE BURJ KHALIFA", x: 540, y: 160, color: "#ffffff" },
  { from: 21.9, to: 24.5, text: "10 DAYS: TALLER THAN\nMOUNT EVEREST", x: 540, y: 160, color: "#ffffff" },
  { from: 24.9, to: 27.6, text: "22 DAYS: THE SPIT ON\nYOUR TONGUE BOILS", x: 540, y: 160, color: "#ff8a8a" },
  { from: 28.0, to: 30.3, text: "116 DAYS: YOUR HEAD\nIS IN SPACE", x: 540, y: 160, color: "#9fd6ff" },
  { from: 30.6, to: 33.1, text: "15 MONTHS: YOU HIT\nTHE SPACE STATION", x: 540, y: 160, color: "#fff35c" },
];

export const GrowForever: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS, h = heightAt(t), giant = t < T.start || t > T.foot;
  const pulse = (a: number, d: number) => (t > a && t < a + d ? 1 - (t - a) / d : 0);
  const hit = pulse(T.stomp, 0.6), snap = pulse(T.snap, 0.6), iss = pulse(T.iss, 0.5), door = pulse(T.door, 0.4);
  const zoom = 1 + 0.16 * hit + 0.14 * snap + 0.1 * iss + 0.05 * door, sx = (hit * 40 + snap * 30 + iss * 24 + door * 12) * Math.sin(t * 70);
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  const word = (from: number, to: number, top: number, text: string) => t > from && t < to && <div style={{ ...big, top, fontSize: 150, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [from, from + 0.15], [2.4, 1], clamp)})` }}>{text}</div>;
  return (
    <AbsoluteFill style={{ background: "#55606e", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: "540px 1500px" }}><Canvas t={t} draw={draw} /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 284, background: "#16121c", borderBottom: "8px solid #3fbf7f", boxSizing: "border-box" }} />
      {!giant && <>
        <div style={{ position: "absolute", left: 60, top: 62, fontFamily, fontSize: 40, color: "#9fd6ff", textShadow: "4px 4px 0 #000" }}>{clock(h)}</div>
        <div style={{ position: "absolute", right: 60, top: 56, fontFamily, fontSize: 52, color: "#7dffb8", textShadow: "4px 4px 0 #000" }}>{nice(h)}</div>
      </>}
      {t < T.start && <div style={{ ...big, top: 38, fontSize: 50, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000" }}>{"WHAT IF YOU"}{"\n"}<span style={{ color: "#fff35c" }}>NEVER STOPPED</span>{"\n"}<span style={{ color: "#fff35c" }}>GROWING?</span></div>}
      {word(T.stomp, 2.4, 900, "STOMP!")}{word(T.snap, 11.8, 480, "SNAP!")}{word(T.iss, 33.0, 1180, "BONK!")}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.foot && <div style={{ ...big, top: 70, fontSize: 60, color: "#fff35c", textShadow: "6px 6px 0 #000" }}>{"AND THEN YOU\nTAKE A STEP..."}</div>}
      {t > T.foot + 0.2 && <div style={{ ...big, top: 1740, fontSize: 40 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "18px 30px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("grow_forever/music.wav")} volume={0.5} />
      {([[0.1, "whoosh"], [T.stomp, "boom"], [T.start, "glitch"], [T.door, "pop"], [6.7, "whoosh"], [T.snap - 1, "scratch"], [T.snap, "boom"], [T.snap, "slice"], [12.2, "whoosh"], [13.2, "alarm"], [T.magic, "ding"], [17.6, "whoosh"], [T.burj, "ding"], [21.2, "whoosh"], [T.everest, "ding"], [24.2, "whoosh"], [25.4, "cringe"], [27.4, "whoosh"], [T.space, "ding"], [30.2, "whoosh"], [T.iss, "boom"], [T.foot, "whoosh"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("grow_forever/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
