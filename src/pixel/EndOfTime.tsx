// "What if you travelled to the end of time?" — Pixel Science ep. 9. A kid in a time-travel bathtub; opens on the red button, ends back at it (loops).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 35;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const T = { press: 0.8, pangea: 2.8, dry: 6.8, giant: 10.8, eat: 13.0, dwarf: 15.4, stars: 18.6, drift: 22.6, dark: 26.4, low: 30.0, home: 32.4 };
const JUMPS = [T.press, T.dry, T.giant, T.dwarf, T.stars, T.drift, T.dark, T.home];

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); };
  const space = (stars = 1) => { px(0, 0, PX_W, PX_H, "#070718"); const s = rng(4); for (let i = 0; i < 130; i++) { const x = s() * PX_W, y = s() * PX_H, on = s() < stars; if (!on) continue; c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); px(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2, ["#fff", "#ffd9a0", "#a9c8ff"][i % 3]); } c.globalAlpha = 1; };
  // the kid in the bathtub: mood, spark = the button glows
  const tub = (x: number, y: number, k: number, mood: "happy" | "scared" | "cool" | "sad", ang = 0, press = 0) => {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k);
    const f = (a: number, b: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(a, b, w, h); }, O = "#1a1423";
    f(-19, -50, 38, 34, O); f(-17, -48, 34, 31, "#f0ad84"); f(-19, -52, 38, 11, "#3a2117"); f(-19, -44, 5, 10, "#3a2117"); f(14, -44, 5, 10, "#3a2117"); f(-11, -55, 8, 4, "#3a2117"); f(3, -55, 8, 4, "#3a2117");
    if (mood === "cool") { f(-14, -38, 12, 9, O); f(2, -38, 12, 9, O); f(-14, -38, 28, 3, O); f(-11, -36, 3, 2, "#9fd6ff"); f(5, -36, 3, 2, "#9fd6ff"); }
    else { f(-12, -38, 9, 10, "#fff"); f(3, -38, 9, 10, "#fff"); const dn = mood === "sad" ? 4 : 0; f(-9, -36 + dn, 4, 6 - dn * 0.4, O); f(6, -36 + dn, 4, 6 - dn * 0.4, O); }
    if (mood === "scared") { f(-6, -25, 12, 7, "#7a1230"); f(-6, -25, 12, 2, "#fff"); } else if (mood === "sad") { f(-6, -21, 12, 2, O); f(-8, -19, 2, 2, O); f(6, -19, 2, 2, O); } else { f(-6, -23, 12, 2, "#7a1230"); f(-8, -25, 2, 2, "#7a1230"); f(6, -25, 2, 2, "#7a1230"); }
    f(-12, -17, 24, 10, O); f(-11, -16, 22, 10, "#3fbf7f"); if (mood === "scared") { f(-26, -36, 7, 24, O); f(-25, -35, 5, 22, "#f0ad84"); f(19, -36, 7, 24, O); f(20, -35, 5, 22, "#f0ad84"); } else { f(14, -14 + press * 3, 16, 6, O); f(15, -13 + press * 3, 14, 4, "#f0ad84"); }
    f(-44, -10, 88, 9, O); f(-42, -8, 84, 5, "#ffffff"); f(-39, -2, 78, 26, O); f(-37, -3, 74, 25, "#e9f0fb"); f(-37, -3, 14, 25, "#ffffff"); f(-34, 14, 68, 8, "#c3d0e6"); f(-34, 22, 10, 8, O); f(24, 22, 10, 8, O); f(-32, 22, 6, 6, "#ffd23f"); f(26, 22, 6, 6, "#ffd23f");
    f(24, -18, 18, 9, O); f(26, -16, 14, 7, "#8b97a6"); f(29, -20 + press * 3, 8, 5, O); f(30, -19 + press * 3, 6, 4, "#e8343c");
    f(-40, -22, 5, 14, O); f(-46, -24, 12, 5, O); f(-39, -21, 3, 12, "#8b97a6"); f(-45, -23, 10, 3, "#8b97a6");
    const q = rng(Math.floor(t * 12)); for (let i = 0; i < 4; i++) f(-30 + q() * 60, 28 + q() * 8, 4, 4, i % 2 ? "#7dd6ff" : "#c86bff");
    c.restore();
  };
  const sunFace = (x: number, y: number, r: number, col: string, hi: string) => { for (let k = 3; k > 0; k--) { c.globalAlpha = 0.14; disc(x, y, r + k * 8 + Math.sin(t * 4 + k) * 2, col); } c.globalAlpha = 1; disc(x, y, r, col); disc(x - r * 0.15, y - r * 0.15, r * 0.75, hi); const u = r / 40, f = (a: number, b: number, w: number, h: number, cc: string) => px(x + a * u, y + b * u, w * u, h * u, cc); f(-18, -8, 10, 10, "#fff"); f(8, -8, 10, 10, "#fff"); f(-14, -4, 5, 6, "#5a1410"); f(11, -4, 5, 6, "#5a1410"); };

  if (t < T.press + 0.5 || t > T.home) {
    // the street: bathtub, kid, button
    const s = rng(23); for (let y = 0; y < 262; y += 3) px(0, y, PX_W, 3, `rgb(${[143 + y * 0.2, 214 + y * 0.06, 255].map((v) => Math.min(255, Math.round(v)))})`);
    sunFace(140, 84, 18, "#ffc23a", "#ffe36b"); for (let i = 0; i < 4; i++) { const x = ((s() * 220 + t * 5) % 240) - 30, y = 70 + s() * 70; disc(x, y, 8, "#fff"); disc(x + 10, y - 4, 10, "#fff"); disc(x + 20, y, 8, "#fff"); px(x - 6, y, 32, 8, "#fff"); }
    for (const [x, col] of [[6, "#e8c07a"], [86, "#9ac6a0"], [160, "#d98a8a"]] as const) { px(x - 25, 206, 52, 58, "#1a1423"); px(x - 24, 207, 50, 57, col); for (let r = 0; r < 26; r++) px(x + 1 - r * 1.25, 182 + r, r * 2.5, 1, "#a8423a"); px(x - 16, 220, 12, 12, "#bfe9ff"); px(x + 8, 220, 12, 12, "#bfe9ff"); }
    px(0, 262, PX_W, PX_H, "#6fb85e"); px(0, 262, PX_W, 3, "#8fd47a"); for (let i = 0; i < 40; i++) px(s() * PX_W, 268 + s() * 50, 4, 2, "#5aa14b");
    const loop = t > T.home, press = loop ? r01(t, DURATION - 0.4, DURATION) * 0.5 : r01(t, 0.1, T.press);
    tub(90, 250 + (loop ? -60 * (1 - Easing.out(Easing.bounce)(r01(t, T.home, T.home + 0.8))) : 0), 1.5, loop ? (t < T.home + 1.2 ? "happy" : "cool") : "cool", 0, press);
    if (!loop && t > T.press) { const k = (t - T.press) / 0.5; c.globalAlpha = k; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }
  } else if (t < T.pangea) {
    // the time tunnel
    px(0, 0, PX_W, PX_H, "#120a2e"); for (let i = 0; i < 16; i++) { const k = ((t * 1.3 + i / 16) % 1) ** 1.8, r = 4 + k * 190; c.strokeStyle = ["#7dd6ff", "#c86bff", "#4dff9e", "#ffd23f"][i % 4]; c.globalAlpha = k; c.lineWidth = 1 + k * 5; c.beginPath(); c.arc(90 + Math.sin(i + t * 2) * 8, 170 + Math.cos(i + t * 2) * 8, r, 0, 6.29); c.stroke(); } c.globalAlpha = 1;
    const q = rng(33); for (let i = 0; i < 12; i++) { const a = q() * 6.28, d = ((t * 1.1 + q()) % 1) * 170; c.save(); c.translate(90 + Math.cos(a) * d, 170 + Math.sin(a) * d); c.rotate(t * 3 + i); px(-6, -6, 12, 12, "#1a1423"); px(-5, -5, 10, 10, "#fff"); px(-1, -4, 2, 5, "#1a1423"); px(-1, 0, 4, 2, "#1a1423"); c.restore(); }
    tub(90, 180 + Math.sin(t * 9) * 5, 1.25, "scared", Math.sin(t * 5) * 0.35);
  } else if (t < T.dry) {
    // 250 million years: the continents slide into one
    space(); const k = Easing.inOut(Easing.quad)(r01(t, T.pangea + 0.2, T.pangea + 2.6)), X = 90, Y = 166, R = 62;
    disc(X, Y, R + 7, "rgba(110,190,255,0.35)"); disc(X, Y, R + 2, "#0b1230"); c.save(); c.beginPath(); c.arc(X, Y, R, 0, 6.29); c.clip(); px(X - R, Y - R, R * 2, R * 2, "#2c7fc9");
    for (const [a, b, w, h, dx, dy] of [[-54, -34, 34, 24, 30, 18], [-46, 2, 22, 34, 22, -8], [-4, -44, 34, 20, -6, 24], [2, -18, 26, 30, -4, 4], [30, 12, 24, 22, -22, -4], [36, -30, 26, 18, -26, 20], [-14, 44, 34, 14, 6, -20]] as const) { px(X + a + dx * k, Y + b + dy * k, w, h, "#4f9a48"); px(X + a + dx * k + 3, Y + b + dy * k + 2, w * 0.5, h * 0.4, "#79b85a"); } if (k > 0.9) for (let i = 0; i < 9; i++) { const x = X - 24 + i * 6, y = Y - 6 + Math.sin(i * 2) * 5; for (let r = 0; r < 7; r++) px(x - r * 0.7, y + r, r * 1.4, 1, r < 2 ? "#fff" : "#8d7a5a"); }
    c.restore(); tub(90, 282 + Math.sin(t * 4) * 3, 0.85, "happy", Math.sin(t * 2) * 0.08);
  } else if (t < T.giant) {
    // 1 billion years: the sea dries out
    const k = r01(t, T.dry + 0.5, T.dry + 2.6); for (let y = 0; y < 230; y += 3) px(0, y, PX_W, 3, `rgb(${[interpolate(k, [0, 1], [130, 255]), interpolate(k, [0, 1], [205, 150 + y * 0.3]), interpolate(k, [0, 1], [250, 70 + y * 0.2])].map((v) => Math.round(Math.min(255, v)))})`);
    sunFace(90, 102, 22 + k * 18, "#ff9d2e", "#ffd23f"); px(0, 226, PX_W, PX_H, "#c08a4c"); const q = rng(12); for (let i = 0; i < 34; i++) { const x = q() * PX_W, y = 232 + q() * 84; c.globalAlpha = k; px(x, y, 10, 1, "#7d5326"); px(x + 4, y, 1, 7, "#7d5326"); } c.globalAlpha = 1;
    const sea = 230 + k * 92; for (let x = 0; x < PX_W; x += 2) px(x, sea + Math.sin(x * 0.16 + t * 5) * 2, 2, PX_H, "#2c7fc9"); if (k > 0.05) for (let i = 0; i < 18; i++) { const s = (t * 0.7 + i / 18) % 1; c.globalAlpha = 0.6 * (1 - s); disc(i * 10 + Math.sin(t * 3 + i) * 4, Math.min(sea, 300) - s * 120, 4 + s * 7, "#f4f6ff"); } c.globalAlpha = 1;
    if (k > 0.8) { const fl = Math.abs(Math.sin(t * 9)) * 6; px(18, 300 - fl, 16, 7, "#1a1423"); px(19, 301 - fl, 14, 5, "#ff8a4a"); px(32, 298 - fl, 5, 10, "#ff8a4a"); px(21, 302 - fl, 2, 2, "#fff"); }
    tub(98, 258 + Math.min(1, k * 1.2) * 34 + Math.sin(t * 4) * 2 * (1 - k), 1.05, "scared", Math.sin(t * 3) * 0.06 * (1 - k));
  } else if (t < T.dwarf) {
    // 7 billion years: the red giant eats the inner planets
    space(); const k = Easing.inOut(Easing.quad)(r01(t, T.giant, T.dwarf - 0.4)), r = 34 + k * 132; sunFace(16, 250, r, "#e8343c", "#ff6a3a");
    const planet = (x: number, y: number, pr: number, col: string, at: number) => { const gone = r01(t, at, at + 0.25); if (gone >= 1) return; const ox = gone > 0 ? Math.sin(t * 60) * 2 : 0; disc(x + ox, y, (pr + 1.5) * (1 - gone), "#1a1423"); disc(x + ox, y, pr * (1 - gone), col); px(x - 3 + ox, y - 2, 2, 3, "#fff"); px(x + 2 + ox, y - 2, 2, 3, "#fff"); px(x - 1 + ox, y + 3, 3, 2, "#1a1423"); };
    planet(62, 196, 6, "#b5a596", T.giant + 1.3); planet(88, 166, 9, "#e8c07a", T.giant + 2.5); planet(122, 128, 10, "#4aa3ff", T.giant + 5.4);
    tub(138, 88 + Math.sin(t * 5) * 3, 0.62, "scared", -0.2);
  } else if (t < T.stars) {
    // then the Sun shrinks to a white dwarf
    space(); const k = Easing.out(Easing.quad)(r01(t, T.dwarf, T.dwarf + 1.2)); for (let i = 0; i < 5; i++) { c.strokeStyle = ["#ff6a3a", "#c86bff", "#4aa3ff", "#4dff9e", "#ffd23f"][i]; c.globalAlpha = 0.55 * (1 - i * 0.12); c.lineWidth = 6; c.beginPath(); c.ellipse(90, 170, 20 + k * (42 + i * 13), 16 + k * (34 + i * 12), 0.3, 0, 6.29); c.stroke(); } c.globalAlpha = 1;
    const r = 100 * (1 - k) + 11; for (let g = 3; g > 0; g--) { c.globalAlpha = 0.18; disc(90, 170, r + g * 6, "#fff"); } c.globalAlpha = 1; disc(90, 170, r, "#eaf4ff"); px(86, 166, 2, 3, "#1a1423"); px(92, 166, 2, 3, "#1a1423"); px(88, 172, 5, 2, "#1a1423"); if (t > T.dwarf + 1.4) { disc(128, 170, 12.5, "#1a1423"); disc(128, 170, 11, "#4aa3ff"); px(122, 164, 8, 6, "#4f9a48"); px(128, 173, 7, 5, "#4f9a48"); }
    tub(90, 284 + Math.sin(t * 4) * 3, 0.85, "cool", Math.sin(t * 2) * 0.08);
  } else if (t < T.drift) {
    // 100 trillion years: the stars switch off one by one
    space(1 - r01(t, T.stars + 0.3, T.drift - 0.5)); const q = rng(57); for (let i = 0; i < 15; i++) { const x = 14 + q() * 152, y = 62 + q() * 170, off = T.stars + 0.5 + i * 0.2; const on = t < off; if (on) { disc(x, y, 6, "#ffd23f"); disc(x, y, 4, "#fff6c4"); px(x - 3, y - 1, 2, 2, "#1a1423"); px(x + 1, y - 1, 2, 2, "#1a1423"); } else { disc(x, y, 5, "#2a2030"); px(x - 3, y, 2, 1, "#5a4a60"); px(x + 1, y, 2, 1, "#5a4a60"); if (t < off + 0.5) { const z = (t - off) * 24; px(x + 4, y - 6 - z, 4, 1, "#9fb6ff"); px(x + 6, y - 5 - z, 2, 1, "#9fb6ff"); px(x + 4, y - 4 - z, 4, 1, "#9fb6ff"); } } }
    tub(90, 280 + Math.sin(t * 4) * 3, 0.95, t > T.stars + 2 ? "sad" : "happy", Math.sin(t * 2) * 0.08);
  } else if (t < T.dark) {
    // 10 quintillion years: the galaxy comes apart
    px(0, 0, PX_W, PX_H, "#05050f"); const k = r01(t, T.drift, T.dark), q = rng(88); for (let i = 0; i < 260; i++) { const arm = i % 3, d = 6 + q() * 62, a = arm * 2.09 + d * 0.06 + t * 0.5 * (1 - k) + (q() - 0.5) * 0.5, fl = 1 + k * (1 + q() * 5); c.globalAlpha = 1 - k * 0.3; px(90 + Math.cos(a) * d * fl, 158 + Math.sin(a) * d * fl * 0.75, 3, 3, ["#c88ae8", "#7fa4f0", "#e8a070"][i % 3]); } c.globalAlpha = 1; disc(90, 158, 9, "#000"); c.strokeStyle = "#c8742e"; c.lineWidth = 2; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(90, 158, 13, 5, 0.2, 0, 6.29); c.stroke(); c.globalAlpha = 1;
    tub(90, 282 + Math.sin(t * 4) * 3, 0.85, "sad", Math.sin(t * 2) * 0.08);
  } else {
    // only darkness; a flashlight, then the low-battery light
    px(0, 0, PX_W, PX_H, "#020208"); const low = t > T.low, on = !low || Math.floor(t * 8) % 3 > 0, a = Math.sin(t * 1.2) * 0.7 - 1.57;
    if (on) { c.globalAlpha = 0.26; c.fillStyle = "#fff6c4"; c.beginPath(); c.moveTo(104, 206); c.lineTo(104 + Math.cos(a - 0.3) * 230, 206 + Math.sin(a - 0.3) * 230); c.lineTo(104 + Math.cos(a + 0.3) * 230, 206 + Math.sin(a + 0.3) * 230); c.fill(); c.globalAlpha = 1; }
    const seen = (x: number) => Math.abs(Math.atan2(96 - 206, x - 104) - a) < 0.32 && on; for (const x of [44, 146]) { c.globalAlpha = seen(x) ? 1 : 0.12; disc(x, 96, 17, "#000"); c.strokeStyle = "#ff9d2e"; c.lineWidth = 3; c.beginPath(); c.arc(x, 96, 17, 0, 6.29); c.stroke(); px(x - 7, 92, 4, 5, "#ff9d2e"); px(x + 4, 92, 4, 5, "#ff9d2e"); c.globalAlpha = 1; }
    tub(90, 250 + Math.sin(t * 3) * 2, 1.35, low ? "scared" : "sad", 0, 0); c.globalAlpha = on ? 0.25 : 0.6; px(0, 0, PX_W, PX_H, "#020208"); c.globalAlpha = 1;
    if (low && t > T.home - 0.5) { c.globalAlpha = r01(t, T.home - 0.5, T.home); px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }
  }
  // quick white blink on every jump
  for (const j of JUMPS) if (j !== T.press && t > j && t < j + 0.2) { c.globalAlpha = 1 - (t - j) / 0.2; px(0, 0, PX_W, PX_H, "#dff4ff"); c.globalAlpha = 1; }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; color?: string }[] = [
  { from: 3.0, to: 6.6, text: "ALL THE LAND HAS JOINED\nINTO ONE CONTINENT", x: 540, y: 150, color: "#7dffb8" },
  { from: 7.0, to: 10.6, text: "THE SUN GETS HOTTER.\nTHE OCEANS ARE GONE", x: 540, y: 150, color: "#ffd23f" },
  { from: 11.0, to: 15.2, text: "THE SUN SWELLS UP.\nIT MAY EAT EARTH TOO", x: 540, y: 150, color: "#ff8a8a" },
  { from: 15.6, to: 18.4, text: "THEN IT SHRINKS TO\nTHE SIZE OF EARTH", x: 540, y: 150, color: "#eaf4ff" },
  { from: 18.8, to: 22.4, text: "THE LAST STARS\nSWITCH OFF", x: 540, y: 150, color: "#9fb6ff" },
  { from: 22.8, to: 26.2, text: "GALAXIES FALL APART.\nDEAD STARS DRIFT AWAY", x: 540, y: 150, color: "#c8a8ff" },
  { from: 26.6, to: 29.8, text: "ONLY BLACK HOLES\nAND DARKNESS", x: 540, y: 150, color: "#ff9d2e" },
];
const YEARS: [number, string][] = [[T.pangea, "+250 MILLION"], [T.dry, "+1 BILLION"], [T.giant, "+7 BILLION"], [T.dwarf, "+8 BILLION"], [T.stars, "+100 TRILLION"], [T.drift, "+10 QUINTILLION"], [T.dark, "+EVEN MORE"]];

export const EndOfTime: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const pulse = (a: number, d: number) => (t > a && t < a + d ? 1 - (t - a) / d : 0);
  const jump = Math.max(...JUMPS.map((j) => pulse(j, 0.5))), tunnel = t > T.press + 0.5 && t < T.pangea ? 1 : 0, gulp = Math.max(pulse(T.giant + 1.3, 0.4), pulse(T.giant + 2.5, 0.4));
  const zoom = 1 + 0.12 * jump + 0.1 * gulp, sx = (jump * 16 + tunnel * 10 + gulp * 24) * Math.sin(t * 70);
  const year = [...YEARS].reverse().find(([s]) => t >= s)?.[1];
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  const word = (from: number, to: number, top: number, text: string, size = 150) => t > from && t < to && <div style={{ ...big, top, fontSize: size, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [from, from + 0.15], [2.4, 1], clamp)})` }}>{text}</div>;
  return (
    <AbsoluteFill style={{ background: "#070718", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: "540px 1000px" }}><Canvas t={t} draw={draw} /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 284, background: "#16121c", borderBottom: "8px solid #c86bff", boxSizing: "border-box" }} />
      {year && t < T.low && <div style={{ ...big, top: 54, fontSize: 48, color: "#7dffb8", textShadow: "4px 4px 0 #000" }}>{year}{year === "+EVEN MORE" ? "" : " YEARS"}</div>}
      {t < T.pangea && <div style={{ ...big, top: 70, fontSize: 60, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000" }}>{"SKIP TO THE"}{"\n"}<span style={{ color: "#fff35c" }}>END OF TIME?</span></div>}
      {word(T.press, 1.9, 560, "ZOOM!")}{word(T.giant + 1.3, T.giant + 2.2, 1560, "GULP!", 110)}{word(T.giant + 2.5, T.giant + 3.5, 1560, "GULP!", 130)}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.low && t < T.home && <div style={{ ...big, top: 70, fontSize: 60, color: Math.floor(t * 4) % 2 ? "#ff4d4d" : "#7a1230" }}>{"BATTERY 1%\nGO HOME?"}</div>}
      {t > T.home && t < T.home + 1.2 && <div style={{ ...big, top: 100, fontSize: 64, color: "#7dffb8", textShadow: "6px 6px 0 #000" }}>HOME!</div>}
      {t >= T.home + 1.2 && <div style={{ ...big, top: 70, fontSize: 56, color: "#fff35c", textShadow: "6px 6px 0 #000" }}>{"HMM... ONE\nMORE TIME?"}</div>}
      {t > T.low + 0.3 && <div style={{ ...big, top: 1780, fontSize: 40 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "18px 30px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("end_of_time/music.wav")} volume={0.5} />
      {([[T.press, "boom"], [T.press + 0.1, "whoosh"], [T.press + 1.0, "whoosh"], [T.pangea, "ding"], [T.pangea + 2.4, "boom"], [T.dry, "whoosh"], [T.dry + 1.6, "cringe"], [T.giant, "whoosh"], [T.giant + 0.2, "alarm"], [T.giant + 1.3, "pop"], [T.giant + 2.5, "pop"], [T.dwarf, "whoosh"], [T.dwarf + 1.2, "ding"], [T.stars, "whoosh"], ...[0.5, 1.1, 1.7, 2.3, 2.9].map((d) => [T.stars + d, "pop"]), [T.drift, "whoosh"], [T.dark, "whoosh"], [T.dark + 1.2, "cringe"], [T.low, "alarm"], [T.home, "boom"], [T.home + 0.1, "ding"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("end_of_time/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
