// "What if every asteroid hit Earth at once?" — Pixel Science ep. 7. Opens on the first hit, ends with a new rock on its way (loops).
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 35;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const T = { hit: 0.8, start: 2.6, small: 6.2, dino: 10.2, dinoHit: 13.0, vesta: 14.4, vestaHit: 16.4, ceres: 18.8, ceresHit: 20.4, alive: 23.2, moon: 26.8, calm: 31.0, again: 32.6 };
const EX = 90, EY = 176, ER = 54;
const HP: [number, number][] = [[0, 1], [T.small, 0.98], [T.dinoHit, 0.95], [T.dinoHit + 0.3, 0.8], [T.vestaHit, 0.78], [T.vestaHit + 0.4, 0.4], [T.ceresHit, 0.38], [T.ceresHit + 0.4, 0.06], [T.alive, 0.02], [T.moon, 0.04], [T.calm, 0.2], [T.again, 1], [DURATION, 1]];

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); };
  const rock = (x: number, y: number, r: number, seed: number, col = "#8a7f78", face = false) => {
    disc(x, y, r + 1.5, "#1a1423"); disc(x, y, r, col); disc(x - r * 0.25, y - r * 0.25, r * 0.6, "rgba(255,255,255,0.14)");
    const q = rng(seed); for (let i = 0; i < 4 + r * 0.25; i++) { const a = q() * 6.28, d = q() * r * 0.75; disc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.08 + q() * 0.12), "rgba(40,26,34,0.45)"); }
    if (face) { px(x - r * 0.4, y - r * 0.15, r * 0.22, r * 0.3, "#fff"); px(x + r * 0.2, y - r * 0.15, r * 0.22, r * 0.3, "#fff"); px(x - r * 0.33, y - r * 0.05, r * 0.12, r * 0.18, "#1a1423"); px(x + r * 0.27, y - r * 0.05, r * 0.12, r * 0.18, "#1a1423"); px(x - r * 0.46, y - r * 0.28, r * 0.3, 2, "#1a1423"); px(x + r * 0.16, y - r * 0.28, r * 0.3, 2, "#1a1423"); px(x - r * 0.22, y + r * 0.3, r * 0.44, 2, "#1a1423"); }
  };
  const fire = (x: number, y: number, r: number, dx: number, dy: number) => { const q = rng(Math.floor(t * 14)); for (let k = 1; k < 9; k++) { const s = r * (1 - k * 0.09); disc(x + dx * k * r * 0.5 + (q() - 0.5) * 5, y + dy * k * r * 0.5 + (q() - 0.5) * 5, s, k < 3 ? "#fff35c" : k < 6 ? "#ff9d2e" : "#e8343c"); } };
  const flash = (at: number, d = 0.16) => { if (t > at && t < at + d) { c.globalAlpha = 0.88; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; } };
  const ground = t > T.small && t < T.vesta;

  if (ground) {
    // city or dino field, sky full of shooting stars
    const dino = t > T.dino, hot = r01(t, T.dinoHit, T.dinoHit + 0.4);
    for (let y = 0; y < 262; y += 3) px(0, y, PX_W, 3, dino ? `rgb(${[interpolate(y, [0, 262], [86, 246]), interpolate(y, [0, 262], [52, 168]), interpolate(y, [0, 262], [110, 96])].map(Math.round)})` : `rgb(${[interpolate(y, [0, 262], [10, 48]), interpolate(y, [0, 262], [14, 52]), interpolate(y, [0, 262], [48, 110])].map(Math.round)})`);
    const s = rng(6); if (!dino) for (let i = 0; i < 60; i++) px(s() * PX_W, s() * 230, 1, 1, "#fff");
    const m = rng(19);
    for (let i = 0; i < (dino ? 9 : 26); i++) { const p = (t * (0.5 + m() * 0.6) + m()) % 1, x = m() * 240 - 10 - p * 90, y = 40 + p * (dino ? 120 : 190), a = Math.sin(p * Math.PI); c.globalAlpha = a; for (let k = 0; k < 14; k++) px(x + k * 2, y - k * 3, 2, 3, k < 3 ? "#ffffff" : k < 8 ? "#ffe48a" : "#ff9d2e"); c.globalAlpha = 1; }
    if (!dino) {
      const b = rng(23); for (let i = 0; i < 13; i++) { const w = 12 + b() * 12, h = 26 + b() * 62, x = i * 15 - 8; px(x, 262 - h, w, h, i % 2 ? "#141a3c" : "#1c2450"); for (let yy = 262 - h + 4; yy < 258; yy += 6) for (let xx = x + 2; xx < x + w - 2; xx += 5) if (b() > 0.45) px(xx, yy, 2, 3, "#ffe48a"); }
      px(0, 262, PX_W, PX_H, "#0e1230");
      for (let i = 0; i < 5; i++) { const x = 22 + i * 34, j = Math.abs(Math.sin(t * 6 + i)) * 5, y = 292 - j; px(x - 1, y - 1, 10, 16, "#05060f"); px(x, y, 8, 14, ["#e8343c", "#3fbf7f", "#ffd23f", "#4aa3ff", "#ff8ad0"][i]); px(x, y - 8, 8, 8, "#f0ad84"); px(x, y - 9, 8, 3, "#3a2117"); px(x + 2, y - 5, 1, 2, "#1a1423"); px(x + 5, y - 5, 1, 2, "#1a1423"); px(x - 3, y - 7, 3, 9, "#f0ad84"); px(x + 8, y - 7, 3, 9, "#f0ad84"); }
    } else {
      px(0, 262, PX_W, PX_H, "#5c8a3a"); px(0, 262, PX_W, 4, "#7fb04c"); const v = rng(3); for (let i = 0; i < 40; i++) px(v() * PX_W, 268 + v() * 50, 5, 2, "#4c7530");
      for (let r = 0; r < 60; r++) px(140 - r * 0.8, 202 + r, r * 1.6, 1, r < 10 ? "#e8573c" : "#6a4b46");
      // the dino: it has seen this before
      const sc = t > T.dinoHit - 1.5, jx = sc ? Math.sin(t * 40) * 1.5 : 0, X = 52 + jx, Y = 208, gr = "#3f9d5c", dk = "#2d7a45", O = "#16241a";
      const b = (x: number, y: number, w: number, h: number, col = gr) => { px(X + x - 1, Y + y - 1, w + 2, h + 2, O); };
      const f = (x: number, y: number, w: number, h: number, col = gr) => px(X + x, Y + y, w, h, col);
      for (const p of [[-38, 34, 30, 9], [-22, 26, 46, 26], [10, -8, 18, 44], [8, -34, 46, 28], [-12, 48, 12, 14], [10, 48, 12, 14], [26, 22, 10, 5]] as const) b(p[0], p[1], p[2], p[3]);
      for (const p of [[-38, 34, 30, 9], [-22, 26, 46, 26], [10, -8, 18, 44], [8, -34, 46, 28], [-12, 48, 12, 14], [10, 48, 12, 14], [26, 22, 10, 5]] as const) f(p[0], p[1], p[2], p[3]);
      f(-18, 40, 36, 10, "#8fd48a"); f(14, -2, 8, 30, "#8fd48a"); f(-22, 26, 46, 4, dk); f(34, -28, 10, 11, "#fff"); f(sc ? 37 : 40, sc ? -27 : -25, 5, 6, O); if (sc) { f(34, -14, 20, 9, "#7a1230"); for (let k = 0; k < 4; k++) f(35 + k * 5, -14, 3, 3, "#fff"); } else { f(34, -12, 20, 2, O); f(50, -25, 2, 2, O); }
      const q = r01(t, T.dino + 0.8, T.dinoHit), e = Easing.in(Easing.quad)(q), ax = 196 - e * 62, ay = 20 + e * 222;
      if (t > T.dino + 0.8 && t < T.dinoHit) { fire(ax, ay, 9 + e * 10, 0.4, -0.95); rock(ax, ay, 9 + e * 10, 5); }
      if (hot > 0) { const k = t - T.dinoHit; for (let r = 0; r < 6; r++) { c.globalAlpha = 0.9 - r * 0.13; disc(134, 254, k * 190 - r * 14, ["#fff", "#fff35c", "#ff9d2e", "#ff6a2e", "#e8343c", "#7a1230"][r]); } c.globalAlpha = 1; }
      flash(T.dinoHit);
    }
    return;
  }

  // space: stars, then the globe
  px(0, 0, PX_W, PX_H, "#070a1f");
  const s = rng(4); for (let i = 0; i < 100; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); px(s() * PX_W, s() * PX_H, 1, 1, "#fff"); } c.globalAlpha = 1;
  const hook = t < T.start, intro = t >= T.start && t <= T.small;
  const steam = r01(t, T.vestaHit, T.vestaHit + 0.6) * (1 - r01(t, T.calm, T.again)), lava = r01(t, T.ceresHit, T.ceresHit + 0.6) * (1 - r01(t, T.alive + 2.4, T.again));
  const small = t > T.moon && t < T.calm ? Easing.inOut(Easing.quad)(r01(t, T.moon, T.moon + 0.6)) * (1 - r01(t, T.calm - 0.4, T.calm)) : 0;
  const R = ER * (1 - 0.1 * small), shk = (t > T.ceresHit && t < T.alive) ? Math.sin(t * 46) * 1.6 : 0, X = EX + shk, Y = EY + small * 62;

  disc(X, Y, R + 7, lava > 0.1 ? "rgba(255,120,40,0.35)" : steam > 0.1 ? "rgba(240,244,255,0.35)" : "rgba(110,190,255,0.35)"); disc(X, Y, R + 2, "#0b1230");
  c.save(); c.beginPath(); c.arc(X, Y, R, 0, Math.PI * 2); c.clip();
  px(X - R, Y - R, R * 2, R * 2, "#2c7fc9");
  const land = (ox: number) => { for (const [lx, ly, lw, lh] of [[-50, -30, 34, 18], [-44, -14, 24, 26], [-34, 12, 14, 22], [4, -36, 40, 16], [8, -20, 26, 22], [14, 2, 20, 24], [44, -26, 22, 14], [46, 18, 18, 12], [-10, 44, 40, 8]] as const) { px(X + lx + ox, Y + ly, lw, lh, "#4f9a48"); px(X + lx + ox + 3, Y + ly + 2, lw * 0.5, lh * 0.4, "#79b85a"); } };
  const spin = (t * 7) % 140; land(spin); land(spin - 140);
  if (steam > 0) { c.globalAlpha = 0.8 * steam; px(X - R, Y - R, R * 2, R * 2, "#c9b49a"); const q = rng(15); for (let i = 0; i < 36; i++) disc(X + (q() - 0.5) * R * 2 + Math.sin(t * 2 + i) * 4, Y + (q() - 0.5) * R * 2, 4 + q() * 7, i % 2 ? "#efe6da" : "#dccdb8"); c.globalAlpha = 1; }
  if (lava > 0) { c.globalAlpha = lava; px(X - R, Y - R, R * 2, R * 2, "#b5301c"); const q = rng(27); for (let i = 0; i < 46; i++) { const x = X + (q() - 0.5) * R * 2, y = Y + (q() - 0.5) * R * 2; px(x, y, 6 + q() * 12, 3, Math.floor(t * 4 + i) % 3 ? "#ff8a2e" : "#ffd23f"); if (i % 3 === 0) px(x - 4, y + 4, 10, 4, "#4a1512"); } c.globalAlpha = 1; }
  disc(X + R * 0.9, Y + R * 0.75, R * 0.9, "rgba(5,8,30,0.28)");
  c.restore();
  // Earth's face
  const ouch = (t > T.hit && t < T.start) || (t > T.vestaHit && t < T.vestaHit + 1.6) || (t > T.ceresHit && t < T.alive), scared = t < T.hit || (t > T.vesta && t < T.ceresHit) || intro || t > T.again, u = R / 54;
  const fx = (x: number, y: number, w: number, h: number, col: string) => px(X + x * u, Y + y * u, w * u, h * u, col);
  fx(-25, -19, 18, 20, "#0b1230"); fx(7, -19, 18, 20, "#0b1230"); fx(-23, -17, 14, 16, "#fff"); fx(9, -17, 14, 16, "#fff");
  if (ouch) for (const e of [-23, 9]) for (let k = 0; k < 5; k++) { fx(e + 2 + k * 2, -15 + k * 2.4, 3, 3, "#0b1230"); fx(e + 10 - k * 2, -15 + k * 2.4, 3, 3, "#0b1230"); }
  else { const lx = scared ? 2 * Math.sin(t * 8) : 0, ly = t < T.hit || scared ? -3 : 2; fx(-19 + lx, -12 + ly, 7, 9, "#0b1230"); fx(13 + lx, -12 + ly, 7, 9, "#0b1230"); }
  if (ouch || scared) { fx(-10, 10, 20, 13, "#0b1230"); fx(-8, 12, 16, 9, "#7a1230"); fx(-8, 12, 16, 3, "#fff"); } else { fx(-9, 14, 18, 3, "#0b1230"); fx(-12, 11, 3, 3, "#0b1230"); fx(9, 11, 3, 3, "#0b1230"); }
  // bandage when it survives
  if (t > T.alive && t < T.calm) { c.save(); c.translate(X - 6 * u, Y - 36 * u); c.rotate(-0.25); px(-22 * u, -5, 44 * u, 11, "#1a1423"); px(-21 * u, -4, 42 * u, 9, "#f0c9a0"); px(-7, -4, 14, 9, "#fff1dd"); c.restore(); }

  // hook: swarm, first hit
  if (hook || t > T.again) {
    const q = rng(50), z = hook ? t : t - T.again;
    for (let i = 0; i < 110; i++) { const a = -0.1 - q() * 2.94, d = (hook ? 84 : 150) + q() * 150 - z * (hook ? 8 : 28), r = 2 + q() * 6; rock(X + Math.cos(a) * d, Y + Math.sin(a) * d, r, i + 2); }
    if (hook && t < T.hit) { const e = Easing.in(Easing.quad)(r01(t, 0, T.hit)), x = 170 - e * 46, y = 62 + e * 70; fire(x, y, 15, 0.65, -0.7); rock(x, y, 15, 8, "#8a7f78", true); }
    if (hook && t > T.hit) { const k = t - T.hit, d = rng(91); disc(126, 136, Math.min(22, k * 120), "#ff9d2e"); disc(126, 136, Math.min(14, k * 80), "#fff35c"); for (let i = 0; i < 46; i++) { const a = -0.8 + (d() - 0.5) * 2.6, v = 40 + d() * 120; px(126 + Math.cos(a) * v * k, 136 + Math.sin(a) * v * k, 4, 4, ["#ff9d2e", "#fff35c", "#4f9a48", "#8a7f78"][i % 4]); } }
    flash(T.hit);
  }
  // counter scene: the whole swarm surrounds Earth
  if (intro) { const q = rng(60), k = r01(t, T.start, T.start + 2.6); for (let i = 0; i < 240; i++) { const a = q() * 6.28 + t * 0.15, d = 72 + q() * 110 + (1 - k) * 60, r = 1 + q() * q() * 6; rock(X + Math.cos(a) * d, Y + Math.sin(a) * d * 1.15, r, i + 3, i % 3 ? "#8a7f78" : "#a5917c"); } }
  // Vesta, then Ceres
  const incoming = (from: number, at: number, r: number, seed: number, col: string) => {
    if (t > from && t < at) { const e = Easing.in(Easing.cubic)(r01(t, from, at)), x = 190 - e * 62, y = 34 + e * 96; fire(x, y, r * 0.95, 0.55, -0.8); rock(x, y, r, seed, col, true); }
    if (t > at && t < at + 1.8) { const k = t - at, d = rng(seed + 40); for (let i = 0; i < 70; i++) { const a = -0.8 + (d() - 0.5) * 3.4, v = 30 + d() * 130; px(124 + Math.cos(a) * v * k, 136 + Math.sin(a) * v * k, 5, 5, ["#ff9d2e", "#fff35c", "#e8343c", col][i % 4]); } c.globalAlpha = Math.max(0, 0.8 - k); c.strokeStyle = "#fff35c"; c.lineWidth = 4; c.beginPath(); c.arc(124, 136, k * 150, 0, 6.29); c.stroke(); c.globalAlpha = 1; }
    flash(at);
  };
  incoming(T.vesta, T.vestaHit, 14, 7, "#b3a596"); incoming(T.ceres, T.ceresHit, 22, 11, "#77736f");
  if (steam > 0 && lava < 0.5 && t < T.calm) { const q = rng(71); for (let i = 0; i < 30; i++) { const a = q() * 6.28, k = (t * 0.6 + q()) % 1; c.globalAlpha = 0.7 * (1 - k) * steam; disc(X + Math.cos(a) * (R + k * 34), Y + Math.sin(a) * (R + k * 34) - k * 8, 3 + k * 7, "#f4f6ff"); } c.globalAlpha = 1; }
  // scale: the Moon against every asteroid squashed into one ball (about a third of its width)
  if (small > 0) {
    c.globalAlpha = small; const mr = 40, my = 108; disc(62, my, mr + 2, "#1a1423"); disc(62, my, mr, "#d8d8de"); const q = rng(81); for (let i = 0; i < 14; i++) { const a = q() * 6.28, d = q() * 34; disc(62 + Math.cos(a) * d, my + Math.sin(a) * d, 2 + q() * 5, "#b4b4be"); }
    const lol = Math.sin(t * 14) * 1.5; px(48, my - 10 + lol, 8, 3, "#1a1423"); px(68, my - 10 + lol, 8, 3, "#1a1423"); px(52, my + 6 + lol, 20, 9, "#1a1423"); px(54, my + 6 + lol, 16, 3, "#fff");
    const br = mr * 0.357; rock(138, my + 10, br, 9, "#8a7f78", true); c.globalAlpha = 1;
  }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; color?: string }[] = [
  { from: 2.8, to: 6.0, text: "WE KNOW MORE THAN\nA MILLION ASTEROIDS", x: 540, y: 150, color: "#ffffff" },
  { from: 6.4, to: 10.0, text: "THE SMALL ONES BURN UP.\nWHAT A PRETTY SKY!", x: 540, y: 150, color: "#ffe48a" },
  { from: 10.4, to: 14.2, text: "10 KM ROCK: BYE DINOS.\nTHOUSANDS ARE THAT BIG", x: 540, y: 150, color: "#ff9d2e" },
  { from: 14.6, to: 18.6, text: "VESTA, 525 KM WIDE:\nIT CAN BOIL THE OCEANS", x: 540, y: 150, color: "#9fd6ff" },
  { from: 19.0, to: 23.0, text: "CERES, 940 KM WIDE:\nTHE GROUND IS LAVA", x: 540, y: 150, color: "#ff8a8a" },
  { from: 23.4, to: 26.6, text: "BUT EARTH IS TOO BIG\nTO BLOW UP", x: 540, y: 150, color: "#7dffb8" },
  { from: 27.0, to: 30.8, text: "ALL OF THEM TOGETHER:\nONLY 3% OF THE MOON", x: 540, y: 150, color: "#ffffff" },
];

export const AsteroidRain: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const pulse = (a: number, d: number) => (t > a && t < a + d ? 1 - (t - a) / d : 0);
  const hit = pulse(T.hit, 0.6), dino = pulse(T.dinoHit, 0.7), ve = pulse(T.vestaHit, 0.8), ce = pulse(T.ceresHit, 1.0);
  const zoom = 1 + 0.16 * (t > T.small && t < T.vesta ? 0 : 1 - r01(t, T.moon - 0.4, T.moon) + r01(t, T.calm, T.calm + 0.4)) + 0.16 * hit + 0.16 * dino + 0.18 * ve + 0.22 * ce, sx = (hit * 36 + dino * 36 + ve * 40 + ce * 48) * Math.sin(t * 70);
  const hp = interpolate(t, HP.map((h) => h[0]), HP.map((h) => h[1]), clamp);
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  const word = (from: number, to: number, top: number, text: string) => t > from && t < to && <div style={{ ...big, top, fontSize: 150, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [from, from + 0.15], [2.4, 1], clamp)})` }}>{text}</div>;
  return (
    <AbsoluteFill style={{ background: "#070a1f", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: "540px 1000px" }}><Canvas t={t} draw={draw} /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 284, background: "#16121c", borderBottom: "8px solid #ff9d2e", boxSizing: "border-box" }} />
      {t > T.start && t < T.again && <>
        <div style={{ position: "absolute", left: 60, top: 58, fontFamily, fontSize: 32, color: "#fff", textShadow: "4px 4px 0 #000" }}>EARTH HP</div>
        <div style={{ position: "absolute", left: 350, top: 52, width: 670, height: 48, border: "6px solid #fff", background: "#16121c", boxSizing: "border-box" }}>
          <div style={{ height: "100%", width: `${Math.max(1, Math.round(hp * 40)) / 40 * 100}%`, background: hp > 0.6 ? "#3fbf7f" : hp > 0.3 ? "#ffd23f" : "#e8343c" }} />
        </div>
      </>}
      {t < T.start && <div style={{ ...big, top: 70, fontSize: 56, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000" }}>{"EVERY ASTEROID"}{"\n"}<span style={{ color: "#fff35c" }}>HITS EARTH AT ONCE</span></div>}
      {word(T.hit, 2.4, 1330, "BOOM!")}{word(T.vestaHit, 18.2, 1400, "HISS!")}{word(T.ceresHit, 22.6, 1400, "KABOOM!")}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.moon + 0.7 && t < T.calm - 0.4 && <><div style={{ position: "absolute", left: 372, top: 910, width: 0, fontFamily, fontSize: 32, color: "#d8d8de" }}><div style={{ width: 400, marginLeft: -200, textAlign: "center" }}>MOON</div></div><div style={{ position: "absolute", left: 828, top: 850, width: 0, fontFamily, fontSize: 32, color: "#ffe48a" }}><div style={{ width: 400, marginLeft: -200, textAlign: "center", lineHeight: 1.4 }}>ALL THE{"\n"} ROCKS</div></div></>}
      {t > T.calm && t < T.again && <div style={{ ...big, top: 140, fontSize: 40, color: "#7dffb8" }}>{"MILLIONS OF YEARS\nLATER..."}</div>}
      {t > T.again && <div style={{ ...big, top: 70, fontSize: 60, color: "#ff4d4d", textShadow: "6px 6px 0 #000" }}>{"OH NO.\nNOT AGAIN..."}</div>}
      {t > T.calm + 0.6 && <div style={{ ...big, top: 1740, fontSize: 40 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "18px 30px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("asteroid_rain/music.wav")} volume={0.5} />
      {([[0.1, "whoosh"], [T.hit, "boom"], [T.start, "glitch"], [T.small, "ding"], [T.small + 1.5, "whoosh"], [T.dino, "roar"], [T.dino + 1.2, "whoosh"], [T.dinoHit, "boom"], [T.vesta, "alarm"], [T.vesta + 1.2, "whoosh"], [T.vestaHit, "boom"], [T.vestaHit + 0.5, "whoosh"], [T.ceres, "alarm"], [T.ceresHit - 0.8, "whoosh"], [T.ceresHit, "boom"], [T.ceresHit + 0.3, "boom"], [T.alive, "ding"], [T.moon, "pop"], [T.moon + 0.8, "cringe"], [T.calm, "ding"], [T.again, "scratch"], [T.again + 0.6, "whoosh"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("asteroid_rain/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
