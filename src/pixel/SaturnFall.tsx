// "What if you jumped into Saturn?" — Pixel Science ep. 6. Opens on the ring crash, ends respawning above the rings (loops).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { Canvas, FPS, Label, PX_H, PX_W, rng } from "./PixelBite";

const { fontFamily } = loadFont();
export const DURATION = 34;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r01 = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const T = { crash: 0.8, start: 2.6, cloud: 6.4, wind: 10.4, zap: 14.4, warm: 18.0, crush: 22.0, snap: 23.6, gem: 25.8, over: 29.8, respawn: 32.0 };
// sky colours top/bottom per moment; the fall gets deeper and hotter
const SKY: [number, number[], number[]][] = [
  [0, [4, 5, 20], [10, 10, 34]], [5.6, [4, 5, 20], [60, 44, 40]], [7.0, [214, 178, 112], [240, 214, 150]], [10.2, [206, 160, 92], [232, 196, 124]], [11.0, [196, 140, 70], [226, 178, 100]],
  [14.2, [150, 96, 50], [180, 122, 64]], [14.8, [58, 40, 60], [86, 58, 70]], [17.6, [58, 40, 60], [96, 66, 72]], [18.6, [104, 128, 156], [150, 172, 190]], [21.6, [86, 104, 130], [120, 130, 140]],
  [22.6, [90, 40, 24], [140, 60, 26]], [25.6, [110, 40, 14], [170, 70, 20]], [26.4, [40, 14, 44], [90, 24, 60]], [29.8, [60, 14, 30], [140, 40, 30]], [31.6, [20, 4, 10], [60, 10, 10]], [32.0, [4, 5, 20], [10, 10, 34]], [34, [4, 5, 20], [10, 10, 34]],
];
const mix = (t: number, k: 1 | 2, f: number, o: 1 | 2) => [0, 1, 2].map((i) => { const a = interpolate(t, SKY.map((s) => s[0]), SKY.map((s) => s[k][i]), clamp), b = interpolate(t, SKY.map((s) => s[0]), SKY.map((s) => s[o][i]), clamp); return Math.round(a + (b - a) * f); });

export function draw(c: CanvasRenderingContext2D, t: number) {
  const px = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (x: number, y: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fill(); };
  for (let y = 0; y < PX_H; y += 4) px(0, y, PX_W, 4, `rgb(${mix(t, 1, y / PX_H, 2)})`);
  const inSpace = t < T.cloud || t > T.respawn;

  if (inSpace) {
    const s = rng(4); for (let i = 0; i < 90; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); px(s() * PX_W, s() * PX_H, 1, 1, "#fff"); } c.globalAlpha = 1;
    // Saturn below, rising towards you
    const k = t > T.respawn ? 0 : r01(t, T.start, T.cloud), cy = 420 - k * 150, R = 190 + k * 200;
    c.save(); c.beginPath(); c.arc(90, cy + k * 180, R, 0, Math.PI * 2); c.clip();
    for (let y = 0; y < PX_H; y += 2) px(0, y, PX_W, 2, ["#e9cf94", "#d9b878", "#f1deb0", "#cfa565", "#e3c586"][Math.floor((y + Math.sin(y * 0.2) * 3) / 12) % 5]);
    c.restore();
    for (let i = 0; i < 9; i++) { c.strokeStyle = ["#f5e6bd", "#b89b68", "#e0c894"][i % 3]; c.lineWidth = 3; c.globalAlpha = 0.85 * (1 - k); c.beginPath(); c.ellipse(90, cy - 160 + k * 180, R * 0.62 + i * 5, 14 + i * 3, -0.16, 0, Math.PI); c.stroke(); } c.globalAlpha = 1;
    // ring bits streaming past
    const q = rng(12);
    for (let i = 0; i < 46; i++) { const sp = 60 + q() * 160, w = 2 + q() * q() * 16, x = q() * 200 - 10, y = PX_H + 20 - ((t * sp + q() * 360) % 360); const a = t > T.start + 2.6 && t < T.respawn ? 1 - r01(t, T.start + 2.6, T.cloud - 0.4) : 1; if (a <= 0) continue; c.globalAlpha = a; px(x - 1, y - 1, w + 2, w * 0.8 + 2, "#2b3550"); px(x, y, w, w * 0.8, "#cfe6f5"); px(x, y, w * 0.5, w * 0.35, "#ffffff"); px(x + w * 0.5, y + w * 0.5, w * 0.4, w * 0.25, "#93b7d1"); }
    c.globalAlpha = 1;
    // one house-sized chunk with a tiny house for scale
    if (t > 3.6 && t < 6.2) { const y = 330 - (t - 3.6) * 150, x = 128; px(x - 23, y - 19, 48, 40, "#2b3550"); px(x - 22, y - 18, 46, 38, "#cfe6f5"); px(x - 22, y - 18, 24, 14, "#ffffff"); px(x + 4, y + 6, 16, 10, "#93b7d1"); px(x - 12, y - 30, 18, 12, "#e8c07a"); for (let r = 0; r < 9; r++) px(x - 3 - r * 1.2, y - 39 + r, r * 2.4, 1, "#a8423a"); px(x - 6, y - 25, 5, 7, "#5a3222"); }
  }
  // cloud layers rushing up
  if (!inSpace && t < T.gem) {
    const cl = rng(8), side = t > T.wind && t < T.zap ? 1 : 0, col = t < T.wind ? ["#fff3d2", "#f1dca8"] : t < T.zap ? ["#e8c07a", "#d09a52"] : t < T.warm ? ["#4a3550", "#3a2940"] : t < T.crush ? ["#dfe8f2", "#b9c8d8"] : ["#c8552a", "#8f3518"];
    for (let i = 0; i < 18; i++) { const sp = 70 + cl() * 120, w = 24 + cl() * 46, x = side ? ((cl() * 300 + t * 330) % 320) - 80 : cl() * 220 - 30, y = side ? 40 + cl() * 270 : PX_H + 40 - ((t * sp + cl() * 400) % 400); c.globalAlpha = 0.75; disc(x, y, w * 0.28, col[0]); disc(x + w * 0.3, y - w * 0.12, w * 0.34, col[0]); disc(x + w * 0.62, y, w * 0.26, col[1]); px(x - w * 0.2, y, w, w * 0.2, col[1]); }
    c.globalAlpha = 1;
    if (side) for (let i = 0; i < 40; i++) { const x = ((cl() * 260 + t * 500) % 260) - 50; px(x, 40 + cl() * 280, 22 + cl() * 20, 1, "#fff6dc"); }
  }
  // lightning storm
  const bolt = t > T.zap + 0.6 && t < T.warm - 0.3 ? Math.max(0, 1 - ((t * 1.25) % 1) * 4) : 0, hitz = t > T.zap + 1.6 && t < T.zap + 2.3;
  if (bolt > 0 || hitz) { c.globalAlpha = 0.35; px(0, 0, PX_W, PX_H, "#dfe0ff"); c.globalAlpha = 1; const z = rng(Math.floor(t * 12)); for (const bx of hitz ? [90, 92] : [30 + z() * 120]) { let x = bx - 30 + z() * 60, y = 40; while (y < (hitz ? 150 : 320)) { const nx = hitz ? x + (90 - x) * 0.2 + (z() - 0.5) * 16 : x + (z() - 0.5) * 24; for (let s = 0; s < 10; s++) px(x + ((nx - x) * s) / 10 - 1, y + s, 4, 2, "#fff9c4"); x = nx; y += 10; } } }
  // diamonds
  if (t > T.gem && t < T.respawn - 0.3) { const g = rng(40); for (let i = 0; i < 26; i++) { const sp = 60 + g() * 70, x = g() * PX_W, y = ((t * sp + g() * 360) % 360) - 20, r = 3 + g() * 5; c.globalAlpha = r01(t, T.gem, T.gem + 0.6); for (let k = 0; k < r; k++) { px(x - r + k, y - r * 0.4 - k * 0, 1, 1, "#fff"); px(x - (r - k), y + k * 1.1, (r - k) * 2, 2, k < r * 0.4 ? "#e6fbff" : "#8fe6ff"); } px(x - r * 0.6, y - r * 0.5, r * 1.2, r * 0.5, "#bff3ff"); px(x - r * 0.3, y, 2, 2, "#fff"); } c.globalAlpha = 1; }
  // dense glow at the bottom of the deep layers
  if (t > T.gem - 0.5 && t < T.respawn) { c.globalAlpha = 0.5; for (let y = 230; y < PX_H; y += 3) { c.globalAlpha = ((y - 230) / 90) * (0.35 + 0.1 * Math.sin(t * 5)); px(0, y + Math.sin(t * 3 + y) * 1, PX_W, 3, "#ff7a2a"); } c.globalAlpha = 1; }

  // the astronaut
  const crushK = t > T.crush && t < T.respawn ? r01(t, T.crush + 0.4, T.snap) : 0, dead = t > T.snap && t < T.respawn, ghost = t > T.snap + 0.6 && t < T.respawn;
  const drop = t > T.respawn ? r01(t, T.respawn, 34) * 46 - 60 : t < T.crash ? -14 + r01(t, 0, T.crash) * 10 : 0;
  const X = 90 + (t > T.wind && t < T.zap ? Math.sin(t * 6) * 22 : Math.sin(t * 2) * 4), Y = 168 + drop + Math.sin(t * 3) * 3;
  const rot = t > T.crash && t < T.start ? (t - T.crash) * 2 : t > T.wind && t < T.zap - 0.2 ? (t - T.wind) * 5 : t > T.crush ? 0 : Math.sin(t * 2.4) * 0.25;
  const body = (gh: boolean) => {
    const O = gh ? "#9fd6ff" : "#1a1423", W = gh ? "#e6f8ff" : hitz && Math.floor(t * 24) % 2 ? "#20202c" : "#f4f4fa", D = gh ? "#cfeeff" : "#c5c9da", fl = Math.sin(t * 16) * 3;
    const b = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = O; c.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); c.fillStyle = col; c.fillRect(x, y, w, h); };
    b(-28, -6 - fl, 12, 10, W); b(16, -6 + fl, 12, 10, W); b(-14, 20, 11, 20 + fl, W); b(3, 20, 11, 20 - fl, W); c.fillStyle = D; c.fillRect(-14, 34 + fl, 11, 6); c.fillRect(3, 34 - fl, 11, 6);
    b(-17, -10, 34, 32, W); c.fillStyle = D; c.fillRect(-17, 14, 34, 8); c.fillStyle = gh ? D : "#e8343c"; c.fillRect(-9, -2, 8, 8); c.fillStyle = gh ? D : "#3f8fd2"; c.fillRect(2, -2, 8, 8);
    b(-20, -46, 40, 34, W); c.fillStyle = gh ? "#bfe9ff" : "#ffcf9e"; c.fillRect(-15, -41, 30, 24); c.fillStyle = "rgba(160,220,255,0.35)"; c.fillRect(-15, -41, 30, 24); c.fillStyle = "#fff"; c.fillRect(-13, -39, 4, 7);
    const shock = (t > T.crash && t < T.start) || (t > T.wind && t < T.warm) || t > T.crush, E = "#1a1423";
    c.fillStyle = "#fff"; c.fillRect(-10, -35, 8, 8); c.fillRect(3, -35, 8, 8); c.fillStyle = E; if (hitz || dead) { for (let k = 0; k < 4; k++) { for (const e of [-10, 3]) { c.fillRect(e + k * 2, -35 + k * 2, 2, 2); c.fillRect(e + 6 - k * 2, -35 + k * 2, 2, 2); } } } else { c.fillRect(-7, -32, 4, 5); c.fillRect(6, -32, 4, 5); }
    if (shock) { c.fillStyle = "#7a1230"; c.fillRect(-5, -24, 11, 6); } else { c.fillStyle = "#7a1230"; c.fillRect(-5, -22, 11, 2); c.fillRect(-7, -24, 2, 2); c.fillRect(6, -24, 2, 2); }
    if (gh) { c.fillStyle = "#fff35c"; c.fillRect(-13, -56, 26, 3); c.fillRect(-16, -54, 4, 3); c.fillRect(12, -54, 4, 3); }
  };
  if (!dead) {
    c.save(); c.translate(X + (crushK > 0 ? Math.sin(t * 60) * 2 * crushK : 0), Y); c.rotate(rot); c.scale(1.25 * (1 + crushK * 0.15), 1.25 * (1 - crushK * 0.55)); body(false);
    if (crushK > 0.2) { c.fillStyle = "#1a1423"; for (let k = 0; k < 10 * crushK; k++) { c.fillRect(-10 + k * 2.2, -40 + (k % 2) * 5 + k, 2, 3); c.fillRect(12 - k * 2, -10 + (k % 2) * 4 + k * 2, 2, 3); } }
    c.restore();
    if (crushK > 0) for (let i = 0; i < 12; i++) { const a = i * 0.52, d = 96 - ((t * 60 + i * 13) % 46); px(90 + Math.cos(a) * d * 0.8 - 3, 168 + Math.sin(a) * d - 3, 6, 6, "#ffd23f"); }
  } else if (t < T.snap + 1.2) { const q = t - T.snap, d = rng(77); for (let i = 0; i < 34; i++) { const a = d() * 6.28, v = 30 + d() * 80; px(90 + Math.cos(a) * v * q, 168 + Math.sin(a) * v * q, 4, 4, i % 3 ? "#f4f4fa" : i % 2 ? "#e8343c" : "#c5c9da"); } }
  if (ghost) { c.save(); c.translate(90 + Math.sin(t * 2.6) * 22, 176 - r01(t, T.snap + 0.6, T.snap + 1.6) * 10 + Math.sin(t * 4) * 4); c.scale(1.2, 1.2); c.globalAlpha = 0.8 * r01(t, T.snap + 0.6, T.snap + 1.2); body(true); c.restore(); c.globalAlpha = 1; }

  // the chunk you hit
  if (t < T.crash || t > T.respawn + 0.6) { const y = t < T.crash ? 262 - r01(t, 0, T.crash) * 48 : 330 - r01(t, T.respawn + 0.6, 34) * 68; px(62, y - 2, 58, 40, "#2b3550"); px(64, y, 54, 36, "#cfe6f5"); px(64, y, 30, 14, "#fff"); px(96, y + 20, 18, 12, "#93b7d1"); }
  else if (t < T.crash + 1.4) { const q = t - T.crash, d = rng(90); for (let i = 0; i < 44; i++) { const a = d() * 6.28, v = 40 + d() * 110, w = 3 + d() * 7; px(90 + Math.cos(a) * v * q, 226 + Math.sin(a) * v * q - 40 * q, w, w, i % 2 ? "#cfe6f5" : "#ffffff"); } }
  if ((t > T.crash && t < T.crash + 0.14) || (t > T.snap && t < T.snap + 0.12) || (t > T.respawn && t < T.respawn + 0.16)) { c.globalAlpha = 0.85; px(0, 0, PX_W, PX_H, "#fff"); c.globalAlpha = 1; }
}

const LABELS: { from: number; to: number; text: string; x: number; y: number; color?: string }[] = [
  { from: 2.8, to: 6.2, text: "THE RINGS ARE ICE.\nSOME BITS: HOUSE SIZE", x: 540, y: 150, color: "#cfe6f5" },
  { from: 6.6, to: 10.2, text: "NO GROUND TO LAND ON.\nYOU JUST KEEP FALLING", x: 540, y: 150, color: "#fff3d2" },
  { from: 10.6, to: 14.2, text: "WINDS CAN HIT\n1,800 KM/H", x: 540, y: 150, color: "#ffd23f" },
  { from: 14.6, to: 17.8, text: "LIGHTNING MUCH STRONGER\nTHAN ON EARTH", x: 540, y: 150, color: "#fff9c4" },
  { from: 18.2, to: 21.8, text: "DEEPER... IT GETS NICE.\nROOM TEMPERATURE!", x: 540, y: 150, color: "#7dffb8" },
  { from: 22.2, to: 25.6, text: "BUT THE PRESSURE\nNEVER STOPS RISING", x: 540, y: 150, color: "#ff8a8a" },
  { from: 26.0, to: 29.6, text: "SCIENTISTS THINK IT MAY\nRAIN DIAMONDS HERE", x: 540, y: 150, color: "#8fe6ff" },
];

export const SaturnFall: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / FPS;
  const pulse = (a: number, d: number) => (t > a && t < a + d ? 1 - (t - a) / d : 0);
  const hit = pulse(T.crash, 0.6), snap = pulse(T.snap, 0.6), zap = pulse(T.zap + 1.6, 0.7), wind = t > T.wind && t < T.zap ? 1 : 0, crush = t > T.crush && t < T.snap ? r01(t, T.crush, T.snap) : 0;
  const zoom = 1 + 0.18 * hit + 0.2 * snap + 0.1 * zap + 0.12 * crush, sx = (hit * 38 + snap * 34 + zap * 24 + wind * 7 + crush * 10) * Math.sin(t * 70);
  const press = interpolate(t, [0, T.cloud, T.wind, T.zap, T.warm, T.crush, T.snap, T.gem, T.respawn - 0.01, T.respawn], [0, 0.02, 0.08, 0.16, 0.26, 0.4, 0.8, 0.95, 1, 0], clamp);
  const big: React.CSSProperties = { position: "absolute", width: 1080, textAlign: "center", fontFamily, color: "#fff", whiteSpace: "pre", lineHeight: 1.4 };
  const word = (from: number, to: number, top: number, text: string) => t > from && t < to && <div style={{ ...big, top, fontSize: 140, color: "#fff35c", textShadow: "10px 10px 0 #e8343c, -5px -5px 0 #000, 5px -5px 0 #000", transform: `rotate(-7deg) scale(${interpolate(t, [from, from + 0.15], [2.4, 1], clamp)})` }}>{text}</div>;
  return (
    <AbsoluteFill style={{ background: "#04051a", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, 0) scale(${zoom})`, transformOrigin: "540px 1000px" }}><Canvas t={t} draw={draw} /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 284, background: "#16121c", borderBottom: "8px solid #e9cf94", boxSizing: "border-box" }} />
      {t > T.start && t < T.respawn && <>
        <div style={{ position: "absolute", left: 60, top: 58, fontFamily, fontSize: 32, color: "#fff", textShadow: "4px 4px 0 #000" }}>PRESSURE</div>
        <div style={{ position: "absolute", left: 350, top: 52, width: 670, height: 48, border: "6px solid #fff", background: "#16121c", boxSizing: "border-box" }}>
          <div style={{ height: "100%", width: `${Math.round(press * 26) / 26 * 100}%`, background: press > 0.6 ? "#e8343c" : press > 0.35 ? "#ffd23f" : "#3fbf7f" }} />
        </div>
      </>}
      {t < T.start && <div style={{ ...big, top: 70, fontSize: 56, textShadow: "6px 6px 0 #e8343c, -4px -4px 0 #000, 4px -4px 0 #000" }}>{"IF YOU JUMPED"}{"\n"}<span style={{ color: "#fff35c" }}>INTO SATURN...</span></div>}
      {word(T.crash, 2.4, 1330, "CRASH!")}{word(T.wind + 0.2, 13.6, 1500, "WHOOSH!")}{word(T.zap + 1.6, 17.4, 1330, "ZAP!")}{word(T.snap, 25.4, 1380, "CRUNCH!")}
      {LABELS.map((l, i) => <Label key={i} t={t} {...l} />)}
      {t > T.over && t < T.respawn && <div style={{ ...big, top: 330, fontSize: 90, color: "#ff4d4d", textShadow: "8px 8px 0 #000" }}>{"GAME OVER"}<div style={{ fontSize: 46, color: "#fff", marginTop: 26, opacity: Math.floor(t * 3) % 2 }}>RESPAWN?</div></div>}
      {t > T.over && t < T.respawn && <div style={{ ...big, top: 150, fontSize: 34, color: "#ff8a8a" }}>{"NO ONE HAS EVER\nSEEN THE BOTTOM"}</div>}
      {t > T.respawn && <div style={{ ...big, top: 70, fontSize: 56, color: "#7dffb8", textShadow: "6px 6px 0 #000" }}>{"RESPAWNED!\nONE MORE TRY..."}</div>}
      {t > T.over + 0.6 && <div style={{ ...big, top: 1740, fontSize: 40 }}><span style={{ background: "#e8343c", border: "8px solid #fff", padding: "18px 30px", textShadow: "4px 4px 0 #000" }}>FOLLOW FOR MORE</span></div>}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0 3px, rgba(0,0,0,0) 3px 6px)" }} />
      <Audio src={staticFile("saturn_fall/music.wav")} volume={0.5} />
      {([[0.1, "whoosh"], [T.crash, "boom"], [T.start, "glitch"], [T.cloud, "whoosh"], [T.wind, "whoosh"], [T.wind + 1.2, "whoosh"], [T.wind + 2.4, "whoosh"], [T.zap + 0.8, "boom"], [T.zap + 1.6, "boom"], [T.zap + 1.6, "glitch"], [T.warm, "ding"], [T.crush, "alarm"], [T.snap, "boom"], [T.snap, "slice"], [T.gem, "ding"], [T.gem + 1.4, "ding"], [T.over, "cringe"], [T.respawn, "pop"], [T.respawn + 0.4, "whoosh"]] as [number, string][]).map(([a, n], k) => <Sequence key={k} from={Math.round(a * FPS)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      {LABELS.map((l, k) => <Sequence key={`b${k}`} from={Math.round(l.from * FPS)}><Audio src={staticFile("saturn_fall/blip.wav")} volume={0.4} /></Sequence>)}
    </AbsoluteFill>
  );
};
