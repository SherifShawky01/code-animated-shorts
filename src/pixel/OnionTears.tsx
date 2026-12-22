// "Why do onions make you cry?" — Pixel Science ep. 4. Opens on the chop, ends with the knife back in the air (loops).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 34;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const T = { chop: 0.8, cells: [3.0, 7.4], mix: 5.2, gas: [7.0, 15.0], hit: 11.2, nerve: [15.2, 19.2], flood: [19.2, 27.4], wash: [23.4, 27.4], chill: [27.6, 30.8], back: 31.0 };
const EX = 90, EY = 98, ERX = 62, ERY = 34; // the eye
const OX = 90, OY = 258, OR = 44; // the onion

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); };
  const oval = (x: number, y: number, rx: number, ry: number, col: string) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  const cold = r01(t, T.chill[0], T.chill[0] + 0.6) * (1 - r01(t, T.back - 0.3, T.back));
  const sting = r01(t, T.hit, T.hit + 1) * (1 - r01(t, T.wash[0], T.wash[1]));
  const chopped = t > T.chop && t < T.chill[0];

  // skin of the face on top, kitchen board below
  px(0, 0, PX_W, 168, "#f0ad84");
  const sk = rng(3);
  for (let i = 0; i < 90; i++) px(sk() * PX_W, sk() * 168, 2, 1, "#e49a6f");
  px(0, 168, PX_W, PX_H - 168, "#2f6f78");
  for (let x = 0; x < PX_W; x += 18) for (let y = 170; y < 300; y += 18) px(x + 1, y + 1, 16, 16, (x / 18 + y / 18) % 2 < 1 ? "#37808a" : "#34798a");
  px(0, 164, PX_W, 4, "#c97e58");
  px(0, 298, PX_W, 22, "#a86b43"); px(0, 298, PX_W, 3, "#c98a5c"); for (let x = 6; x < PX_W; x += 22) px(x, 308, 12, 1, "#8d5633");

  // eyebrow
  const sad = sting * 6 + (t > T.flood[0] && t < T.chill[0] ? 4 : 0);
  for (let x = -46; x <= 46; x++) px(EX + x, EY - 50 + (x * x) / 200 + (x < 0 ? -x : x) * 0.02 * sad - (x > 0 ? 0 : 0), 2, 7, "#5a3222");
  // eye: white, veins, iris, reflection
  const blinkK = t > T.flood[0] && t < T.chill[0] ? Math.max(0, Math.sin(t * 2.6)) ** 6 : Math.max(0, Math.sin(t * 1.1 + 2)) ** 30;
  const open = (1 - blinkK * 0.95) * (1 - 0.32 * sting) * (t < T.chop + 1.5 && t > T.chop ? 1.12 : 1);
  oval(EX, EY, ERX + 4, ERY * open + 5, "#8a4a32");
  c.save(); c.beginPath(); c.ellipse(EX, EY, ERX, Math.max(1, ERY * open), 0, 0, Math.PI * 2); c.clip();
  px(0, 40, PX_W, 130, "#fdfaf4");
  if (sting > 0) { c.globalAlpha = 0.4 * sting; px(0, 40, PX_W, 130, "#ff8a8a"); c.globalAlpha = 1; }
  const vr = rng(17);
  for (let k = 0; k < 14; k++) { const a = vr() * 6.28, len = 14 + vr() * 14; if (vr() < 0.15 + sting) for (let s = 0; s < len; s++) px(EX + Math.cos(a) * (ERX - s * 1.5) + Math.sin(s * 0.8 + k) * 1.5, EY + Math.sin(a) * (ERY - s * 0.4), 1, 1, "#e8343c"); }
  const lx = t < T.chop ? 0 : t < T.cells[0] ? Math.sin(t * 3) * 3 : sting > 0.3 ? Math.sin(t * 30) * 1.5 : Math.sin(t * 0.8) * 4, ly = t < T.hit ? 8 : 2;
  disc(EX + lx, EY + ly, 25, "#1d3f66"); disc(EX + lx, EY + ly, 23, "#3f8fd2"); for (let a = 0; a < 30; a++) px(EX + lx + Math.cos(a * 0.21) * 17, EY + ly + Math.sin(a * 0.21) * 17, 2, 2, "#7fc0f2");
  disc(EX + lx, EY + ly, 11 - 3 * sting, "#10131f"); px(EX + lx - 9, EY + ly - 10, 6, 6, "#fff"); px(EX + lx + 6, EY + ly + 5, 3, 3, "#cfe8ff");
  // wet film
  c.globalAlpha = 0.5; for (let x = -ERX; x < ERX; x += 2) px(EX + x, EY + ERY * open * Math.sqrt(Math.max(0, 1 - (x / ERX) ** 2)) - 3 + Math.sin(x * 0.3 + t * 4), 2, 3, "#9fd6ff"); c.globalAlpha = 1;
  // gas turns to acid on the wet surface
  if (sting > 0.02) { const ac = rng(51); for (let i = 0; i < 70 * sting; i++) { const x = EX + (ac() - 0.5) * 2 * ERX, y = EY + (ac() - 0.3) * ERY + Math.sin(t * 6 + i) * 1.5; px(x, y, 2, 2, Math.floor(t * 8 + i) % 3 ? "#b6f04a" : "#f4ffcf"); } }
  // tear film rising
  const fill = r01(t, T.flood[0] + 0.4, T.flood[0] + 2.4) * (1 - r01(t, T.wash[1] - 0.6, T.wash[1] + 0.4));
  if (fill > 0) { c.globalAlpha = 0.62; const top = EY + ERY - fill * ERY * 1.5; for (let x = 0; x < PX_W; x++) px(x, top + Math.sin(x * 0.2 + t * 5) * 2, 1, 90, "#5fb8ff"); c.globalAlpha = 1; }
  c.restore();
  // lashes
  for (let k = -5; k <= 5; k++) for (let s = 0; s < 9; s++) px(EX + k * 11 + k * s * 0.35, EY - (ERY * open + 4) * Math.sqrt(Math.max(0.1, 1 - (k / 6) ** 2)) - s, 2, 1, "#3a1f14");

  // nerves run from the eye to the top edge with signals
  if (t > T.nerve[0] - 0.5) {
    const k = r01(t, T.nerve[0] - 0.5, T.nerve[0]) * (1 - r01(t, T.wash[1] - 1, T.wash[1]));
    c.globalAlpha = k;
    [[60, 0], [90, 1], [120, 2]].forEach(([nx, i]) => { for (let s = 0; s < 66; s++) px(nx + Math.sin(s * 0.16 + i) * 5 - (90 - nx) * s * 0.003, 66 - s, 2, 1, "#fff6d8"); for (let m = 0; m < 3; m++) { const s = ((t * 1.8 + m / 3 + i * 0.2) % 1) * 66; px(nx + Math.sin(s * 0.16 + i) * 5 - (90 - nx) * s * 0.003 - 2, 66 - s, 6, 3, "#ff3b3b"); } });
    c.globalAlpha = 1;
  }
  // tear gland: wakes up and pumps
  const gl = r01(t, T.nerve[0] + 2.4, T.nerve[0] + 3.2) * (1 - r01(t, T.wash[1], T.wash[1] + 0.5));
  if (gl > 0) {
    const p = t > T.flood[0] ? Math.abs(Math.sin(t * 7)) : 0, gx = 146, gy = 74;
    c.globalAlpha = gl; oval(gx, gy, 18 + p * 2, 14 - p * 2, "#1a1423"); oval(gx, gy, 17 + p * 2, 13 - p * 2, "#ff9db5"); px(gx - 8, gy - 4, 4, 4, "#fff"); px(gx + 3, gy - 4, 4, 4, "#fff"); px(gx - 6, gy - 3, 2, 3, "#1a1423"); px(gx + 5, gy - 3, 2, 3, "#1a1423"); px(gx - 3, gy + 4, 6, p > 0.5 ? 4 : 1, "#7a1230"); c.globalAlpha = 1;
    if (t > T.flood[0]) for (let i = 0; i < 8; i++) { const s = (t * 2 + i / 8) % 1; px(gx - 8 - s * 26, gy + 10 + s * 16, 3, 3, "#5fb8ff"); }
  }
  // tears pour down the cheek
  if (t > T.flood[0] + 1 && t < T.chill[0]) {
    const f = r01(t, T.flood[0] + 1, T.flood[0] + 2) * (1 - r01(t, T.wash[1], T.chill[0] + 0.2));
    for (const sx of [48, 92, 134]) for (let i = 0; i < 4; i++) { const s = (t * 1.1 + i / 4 + sx * 0.013) % 1, y = EY + 30 + s * 60, r = 4 + f; if (s < f) { disc(sx + Math.sin(s * 6 + i) * 2, y, r, "#2f7fd0"); disc(sx + Math.sin(s * 6 + i) * 2, y, r - 1, "#6fc3ff"); px(sx - 2, y - 2, 2, 2, "#e6f6ff"); } }
    // drops fall past the board carrying the gas away
    for (let i = 0; i < 10; i++) { const s = (t * 0.9 + i * 0.37) % 1; if (f > 0.4) px(30 + ((i * 53) % 120), 170 + s * 128, 2, 5, "#6fc3ff"); }
  }

  // onion: whole with a face, then two halves with rings
  const ring = (x: number, side: number) => { // side -1 left half, 1 right half
    c.save(); c.beginPath(); c.rect(side < 0 ? x - OR - 8 : x, OY - OR - 20, OR + 8, OR * 2 + 40); c.clip();
    oval(x, OY, OR, OR - 2, "#7a2a5e"); for (let r = OR - 3, k = 0; r > 4; r -= 6, k++) { oval(x, OY, r, r - 2, k % 2 ? "#f6e6f2" : "#e3b6d6"); } px(x - 1, OY - 10, 2, 20, "#c58bb5");
    c.restore();
  };
  const apart = chopped ? Easing.out(Easing.back(1.6))(r01(t, T.chop, T.chop + 0.4)) * 13 : 0;
  if (chopped) { ring(OX - apart, -1); ring(OX + apart, 1); }
  else {
    const sh = cold ? Math.sin(t * 40) * 1.2 : 0, x = OX + sh;
    for (let k = 0; k < 16; k++) px(x - 2 + Math.sin(k * 0.5) * 2, OY - OR - 14 + k, 5, 1, "#8fbf5a");
    oval(x, OY, OR + 1, OR - 1, "#1a1423"); oval(x, OY, OR, OR - 2, cold ? "#9d6fb0" : "#b0447f"); for (let k = -2; k <= 2; k++) for (let y = -38; y < 38; y++) px(x + k * 16 * Math.sqrt(Math.max(0, 1 - (y / 42) ** 2)), OY + y, 1, 1, cold ? "#7d519a" : "#8a2c60");
    px(x - 16, OY - 8, 9, 10, "#fff"); px(x + 8, OY - 8, 9, 10, "#fff"); px(x - 12, OY - 5, 4, 6, "#1a1423"); px(x + 10, OY - 5, 4, 6, "#1a1423");
    if (cold) { px(x - 10, OY + 12, 20, 6, "#fff"); for (let k = 0; k < 5; k++) px(x - 10 + k * 4, OY + 12, 1, 6, "#1a1423"); }
    else { px(x - 8, OY + 12, 16, 2, "#1a1423"); px(x - 10, OY + 10, 2, 2, "#1a1423"); px(x + 8, OY + 10, 2, 2, "#1a1423"); }
  }
  if (cold) { c.globalAlpha = cold * 0.5; px(38, 206, 104, 94, "#bfe9ff"); c.globalAlpha = cold; for (const [a, b, w, h] of [[38, 206, 104, 2], [38, 298, 104, 2], [38, 206, 2, 94], [140, 206, 2, 94]]) px(a, b, w, h, "#e6f8ff"); const sn = rng(8); for (let i = 0; i < 24; i++) px(sn() * PX_W, 170 + ((sn() * 128 + t * 30) % 128), 2, 2, "#fff"); c.globalAlpha = 1; }

  // cells up close: the blade tears them, two chemicals spill and mix
  if (t > T.cells[0] && t < T.cells[1] + 0.2) {
    const k = Math.min(r01(t, T.cells[0], T.cells[0] + 0.35), 1 - r01(t, T.cells[1] - 0.2, T.cells[1] + 0.2)), R = 50 * k, mx = 90, my = 226;
    if (R > 1) {
      disc(mx, my, R + 4, "#1a1423"); disc(mx, my, R + 2, "#ffd23f");
      c.save(); c.beginPath(); c.arc(mx, my, R, 0, Math.PI * 2); c.clip();
      px(mx - 60, my - 60, 120, 120, "#e3b6d6");
      for (let row = 0; row < 6; row++) for (let col = -3; col < 4; col++) { const x = mx + col * 24 + (row % 2) * 12 - 10, y = my - 54 + row * 18; if (Math.abs(x + 10 - mx) > 9 || t < T.cells[0] + 0.9) { px(x, y, 22, 16, "#b98bb0"); px(x + 1, y + 1, 20, 14, "#fbeef8"); px(x + 4, y + 5, 4, 4, "#ff5f5f"); px(x + 13, y + 6, 5, 4, "#ffd23f"); } }
      const bl = Math.min(1, r01(t, T.cells[0] + 0.6, T.cells[0] + 1.1));
      if (bl < 1 || t < T.cells[0] + 1.8) for (let y = 0; y < 120 * bl; y++) px(mx - 2, my - 62 + y, 5, 1, y % 9 ? "#dfe6f0" : "#b8c4d8");
      if (t > T.cells[0] + 1.2) {
        const m = rng(31), g = r01(t, T.cells[0] + 1.2, T.mix + 0.6);
        for (let i = 0; i < 46; i++) { const a = m() * 6.28, d = 34 * (1 - g * 0.75) * m() + 3, x = mx + Math.cos(a + t * 2) * d, y = my + Math.sin(a + t * 2) * d; px(x, y, 3, 3, t > T.mix ? (i % 2 ? "#b6f04a" : "#8fdc2a") : i % 2 ? "#ff5f5f" : "#ffd23f"); }
      }
      c.restore();
    }
  }
  // the gas rises with grumpy faces
  if (t > T.gas[0] && t < T.gas[1]) for (let i = 0; i < 9; i++) {
    const s = (t - T.gas[0] - i * 0.36) / 4.2; if (s < 0 || s > 1) continue;
    const x = 90 + Math.sin(i * 2.4 + t * 1.4) * (16 + s * 30), y = 236 - s * 130, r = 8 + Math.sin(i) * 2 + s * 3;
    c.globalAlpha = Math.min(1, (1 - s) * 4); disc(x, y, r + 1, "#2c5a12"); disc(x, y, r, "#a5e03a"); disc(x - 6, y + 3, r * 0.6, "#a5e03a"); disc(x + 7, y + 2, r * 0.6, "#8fcf2a");
    px(x - 4, y - 2, 2, 3, "#1a1423"); px(x + 3, y - 2, 2, 3, "#1a1423"); px(x - 5, y - 4, 4, 1, "#1a1423"); px(x + 2, y - 4, 4, 1, "#1a1423"); px(x - 2, y + 3, 5, 1, "#1a1423"); c.globalAlpha = 1;
  }

  // the knife: drops at the start, lifts away, comes back at the end
  const knife = (y: number) => { px(34, y - 28, 100, 28, "#1a1423"); px(36, y - 26, 96, 25, "#dfe6f0"); px(36, y - 5, 96, 4, "#ffffff"); px(36, y - 26, 96, 3, "#b8c4d8"); px(132, y - 30, 48, 14, "#1a1423"); px(133, y - 29, 47, 12, "#5a3222"); px(144, y - 25, 3, 3, "#c9a640"); px(162, y - 25, 3, 3, "#c9a640"); };
  if (t < T.chop + 1.4) { const d = Easing.in(Easing.quad)(r01(t, 0, T.chop)), u = Easing.out(Easing.quad)(r01(t, T.chop + 0.3, T.chop + 1.4)); if (u < 1) { c.globalAlpha = 1 - u * 0.9; knife(200 + 96 * d - u * 60); c.globalAlpha = 1; } }
  if (t > T.back) { const k = Easing.out(Easing.quad)(r01(t, T.back, DURATION - 0.5)); c.globalAlpha = k; knife(180 + 20 * k); c.globalAlpha = 1; }
  if (t > T.chop && t < T.chop + 0.16) { c.globalAlpha = 0.85; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }
  if (t > T.chop && t < T.chop + 1) { const d = rng(90), k = t - T.chop; for (let i = 0; i < 22; i++) { const a = -0.3 - d() * 2.5, v = 50 + d() * 70; px(OX + Math.cos(a) * v * k, OY - 20 + Math.sin(a) * v * k + 110 * k * k, 3, 2, i % 2 ? "#f6e6f2" : "#c9f07a"); } }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; color?: string }[] = [
  { from: 3.2, to: 5.1, text: "THE BLADE RIPS OPEN\nTINY ONION CELLS", x: 540, y: 150, color: "#ffffff" },
  { from: 5.2, to: 7.2, text: "TWO CHEMICALS SPILL\nAND MIX", x: 540, y: 150, color: "#ffd23f" },
  { from: 7.4, to: 11.0, text: "THEY MAKE A GAS...\nAND IT FLOATS UP", x: 540, y: 150, color: "#b6f04a" },
  { from: 11.3, to: 15.0, text: "IT HITS YOUR WET EYE\nAND TURNS INTO ACID", x: 540, y: 150, color: "#b6f04a" },
  { from: 15.3, to: 19.0, text: "EYE NERVES TO BRAIN:\nWASH IT OUT!", x: 540, y: 150, color: "#ff8a8a" },
  { from: 19.4, to: 23.2, text: "THE TEAR GLAND OPENS\nTHE FLOODGATES", x: 540, y: 150, color: "#9fd6ff" },
  { from: 23.5, to: 27.3, text: "TEARS FLUSH THE\nACID AWAY", x: 540, y: 150, color: "#9fd6ff" },
  { from: 27.8, to: 30.8, text: "TIP: CHILL THE ONION.\nLESS GAS ESCAPES", x: 540, y: 150, color: "#e6f8ff" },
];

export const OnionTears: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const tears = interpolate(t, [0, T.hit, T.nerve[0], T.flood[0], T.flood[0] + 3, T.wash[1], T.chill[0] + 1, 33], [0, 0.04, 0.2, 0.4, 1, 1, 0.1, 0.02], clamp);
  const hit = t > T.chop && t < T.chop + 0.6 ? 1 - (t - T.chop) / 0.6 : 0, gas = t > T.hit && t < T.hit + 0.5 ? 1 - (t - T.hit) / 0.5 : 0;
  const zoom = 1 + 0.2 * hit + 0.08 * gas + 0.1 * r01(t, T.hit, T.hit + 1.2) - 0.1 * r01(t, T.chill[0], T.chill[0] + 0.6);
  const sx = (hit * 36 + gas * 16) * Math.sin(t * 70) + (t > T.nerve[0] && t < T.nerve[1] ? Math.sin(t * 50) * 4 : 0);
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  return (
    <AbsoluteFill style={{ background: "#2f6f78", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: t > T.hit ? "540px 700px" : "540px 1300px" }}><Canvas t={t} draw={draw} /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 284, background: "#16121c", borderBottom: "8px solid #5a3222", boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 60, top: 56, fontFamily, fontSize: 36, color: "#fff", textShadow: "4px 4px 0 #000" }}>TEARS</div>
      <div style={{ position: "absolute", left: 280, top: 52, width: 740, height: 48, border: "6px solid #fff", background: "#16121c", boxSizing: "border-box" }}>
        <div style={{ height: "100%", width: `${Math.round(tears * 26) / 26 * 100}%`, background: "#4aa3ff" }} />
      </div>
      {t < 3.0 && <div style={{ ...big, top: 118, fontSize: 56, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000, -4px 4px 0 #000" }}>{"WHY DOES THIS"}{"\n"}<span style={{ color: "#fff35c" }}>MAKE YOU CRY?</span></div>}
      {t > T.chop && t < 2.6 && <div style={{ ...big, top: 1080, fontSize: 170, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [T.chop, T.chop + 0.15], [2.4, 1], clamp)})` }}>CHOP!</div>}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.back && <div style={{ ...big, top: 145, fontSize: 56, color: "#fff35c", textShadow: "6px 6px 0 #000" }}>{"ONE MORE ONION..."}</div>}
      {t > T.back + 0.4 && <div style={{ ...big, top: 1780, fontSize: 40 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "18px 30px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("onion_tears/music.wav")} volume={0.5} />
      {([[0.1, "whoosh"], [T.chop, "slice"], [T.chop, "boom"], [T.cells[0], "whoosh"], [T.cells[0] + 0.8, "slice"], [T.mix, "pop"], [T.gas[0], "whoosh"], [T.hit, "boom"], [T.hit + 0.3, "cringe"], [T.nerve[0], "alarm"], [T.nerve[0] + 1.6, "alarm"], [T.flood[0], "ding"], [T.flood[0] + 1, "whoosh"], [T.wash[0], "whoosh"], [T.wash[1] - 0.3, "ding"], [T.chill[0], "glitch"], [T.back, "scratch"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("onion_tears/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
