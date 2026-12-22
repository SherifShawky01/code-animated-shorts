// "ليه مخك بيفتكر المواقف المحرجة بالليل؟" — flat 2D cartoon, everything drawn and animated in code.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Lalezar";
import { loadFont as loadLilita } from "@remotion/google-fonts/LilitaOne";
import { Timeline } from "../timeline";
import { Body, Brain, Bubble, Check, Face, Head, Heart, INK, Look, Squiggles, Star, hands } from "./Parts";

const { fontFamily } = loadFont();
const { fontFamily: enFont } = loadLilita();
export const W = 1080, H = 1920;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.4, 0, 0.2, 1);
export const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
export const pop = (t: number, a: number, d = 0.35) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
export const blink = (t: number, off = 0) => { const p = (t + off) % 3.4; return p < 0.14 ? Math.abs(Math.cos((p / 0.14) * Math.PI)) : 1; };
export const shake = (t: number, amt: number) => `translate(${Math.sin(t * 91) * amt} ${Math.cos(t * 77) * amt})`;

export const HAMADA: Look = { skin: "#f2c08f", hair: "#2a1d1a", shirt: "#3fa2e0", pants: "#33405e" };
const FRIEND: Look = { skin: "#c98b5e", hair: "#1c1414", shirt: "#e85d5d", glasses: true, hairStyle: "curly", pants: "#4a3a52" };
const OTHER: Look = { skin: "#e7b48a", hair: "#7a4a2a", shirt: "#57c785", hairStyle: "side", pants: "#5a4636" };

export type Sc = Timeline["scenes"][number];
export const at = (sc: Sc, key: string, nth = 0) => {
  const hits = sc.words.filter((w) => w.w.toLowerCase().includes(key));
  return (hits[nth] ?? hits[0] ?? sc.words[0]).s - sc.start;
};

// ---------- sets ----------
const Bedroom: React.FC<{ t: number; blanketTop: number; clock?: string; moonFace?: boolean; children?: React.ReactNode; front?: React.ReactNode }> =
  ({ t, blanketTop, clock, moonFace, children, front }) => (
    <g>
      <rect x={-200} width={1600} height={1500} fill="#2c3b6e" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 130 - 90} width={52} height={1500} fill="#33437a" />)}
      {/* window */}
      <rect x={110} y={240} width={420} height={490} rx={14} fill="#f0dfc0" stroke={INK} strokeWidth={8} />
      <rect x={135} y={265} width={370} height={440} fill="#10193d" />
      {[[180, 320], [260, 290], [470, 470], [210, 560], [350, 600], [460, 660], [300, 400], [180, 450]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4 + 2 * Math.sin(t * 3 + i * 1.7)} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2.5 + i)} />
      ))}
      <circle cx={415} cy={360} r={95} fill="#ffe8a3" opacity={0.13 + 0.04 * Math.sin(t * 2)} />
      <circle cx={415} cy={360} r={50} fill="#ffe8a3" stroke={INK} strokeWidth={6} />
      {moonFace && <g stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round">
        <path d="M 392 356 q 8 7 16 0" /><path d="M 422 356 q 8 7 16 0" /><path d="M 402 378 q 13 10 26 0" />
      </g>}
      <rect x={312} y={265} width={16} height={440} fill="#f0dfc0" />
      <rect x={135} y={477} width={370} height={16} fill="#f0dfc0" />
      <path d="M 90 220 Q 150 470 105 760 L 60 760 L 60 220 Z" fill="#b6445c" stroke={INK} strokeWidth={7} />
      <path d="M 550 220 Q 490 470 535 760 L 580 760 L 580 220 Z" fill="#b6445c" stroke={INK} strokeWidth={7} />
      {/* floor, nightstand, clock */}
      <rect x={-200} y={1500} width={1600} height={420} fill="#2a2140" />
      <ellipse cx={540} cy={1800} rx={430} ry={70} fill="#3a2d57" />
      {/* bed */}
      <path d="M 120 1320 L 120 900 Q 120 820 200 820 L 880 820 Q 960 820 960 900 L 960 1320 Z" fill="#8a5a3c" stroke={INK} strokeWidth={8} />
      <path d="M 180 1280 L 180 920 Q 180 880 220 880 L 860 880 Q 900 880 900 920 L 900 1280 Z" fill="#9d6a48" />
      <ellipse cx={540} cy={1110} rx={250} ry={78} fill="#f7f1e3" stroke={INK} strokeWidth={8} />
      {children}
      <path d={`M 80 ${blanketTop + 30} Q 540 ${blanketTop - 30} 1000 ${blanketTop + 30} L 1010 1700 L 70 1700 Z`} fill="#e8735a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M 80 ${blanketTop + 30} Q 540 ${blanketTop - 30} 1000 ${blanketTop + 30} L 1002 ${blanketTop + 80} Q 540 ${blanketTop + 20} 78 ${blanketTop + 80} Z`} fill="#f7f1e3" stroke={INK} strokeWidth={7} />
      <path d={`M 120 ${blanketTop + 260} Q 540 ${blanketTop + 210} 960 ${blanketTop + 260}`} stroke="#f39a83" strokeWidth={22} fill="none" />
      <path d={`M 110 ${blanketTop + 380} Q 540 ${blanketTop + 330} 970 ${blanketTop + 380}`} stroke="#f39a83" strokeWidth={22} fill="none" />
      <rect x={90} y={1690} width={50} height={90} fill="#6b4430" stroke={INK} strokeWidth={7} />
      <rect x={940} y={1690} width={50} height={90} fill="#6b4430" stroke={INK} strokeWidth={7} />
      {/* nightstand stands in front of the bed so the clock is never hidden */}
      <rect x={870} y={1180} width={180} height={330} rx={12} fill="#7a4b33" stroke={INK} strokeWidth={8} />
      <line x1={880} y1={1330} x2={1040} y2={1330} stroke={INK} strokeWidth={6} />
      <circle cx={960} cy={1290} r={9} fill={INK} />
      <rect x={885} y={1095} width={150} height={88} rx={14} fill="#1d1b22" stroke={INK} strokeWidth={7} />
      <text x={960} y={1162} fontFamily={fontFamily} fontSize={62} fill={clock ? "#ff4d3d" : "#5a2a2a"} textAnchor="middle"
        opacity={clock ? 1 : 0.6}>{clock ?? "11:30"}</text>
      {front}
    </g>
  );

const Street: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ff" /><stop offset="1" stopColor="#e6f6ff" /></linearGradient></defs>
    <rect x={-800} width={2700} height={1500} fill="url(#sky)" />
    <circle cx={880} cy={330} r={80} fill="#ffd84d" stroke={INK} strokeWidth={7} />
    {[[-700, 520, "#c9b6e4"], [-380, 420, "#f4b183"], [-80, 560, "#9fd8b8"], [240, 380, "#f7d08a"], [560, 500, "#f4b183"], [880, 440, "#c9b6e4"], [1200, 560, "#9fd8b8"]].map(([x, top, c], i) => (
      <g key={i}>
        <rect x={x as number} y={top as number} width={300} height={1300 - (top as number)} fill={c as string} stroke={INK} strokeWidth={8} />
        {Array.from({ length: 6 }, (_, r) => [0, 1].map((k) => (
          <rect key={`${r}${k}`} x={(x as number) + 50 + k * 120} y={(top as number) + 60 + r * 130} width={80} height={80} rx={6} fill="#fff8e6" stroke={INK} strokeWidth={6} />
        )))}
      </g>
    ))}
    <rect x={-800} y={1270} width={2700} height={260} fill="#cfc6b8" stroke={INK} strokeWidth={8} />
    <rect x={-800} y={1530} width={2700} height={400} fill="#6b6b78" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-760 + i * 240 - ((t * 0) % 240)} y={1700} width={130} height={18} fill="#f4f1e6" />)}
  </g>
);

const Person: React.FC<{ x: number; y: number; s?: number; look: Look; f: Face; arms: { l: number; r: number; lf?: number; rf?: number } }> = ({ x, y, s = 1, look, f, arms }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Body look={look} arms={arms} legs />
    <Head look={look} f={f} />
  </g>
);

const Lion: React.FC = () => (
  <g>
    <polygon points={Array.from({ length: 28 }, (_, i) => { const r = i % 2 ? 92 : 118, a = (i * Math.PI) / 14; return `${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ")}
      fill="#e8962e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle r={72} fill="#f5c26b" stroke={INK} strokeWidth={7} />
    <path d="M -42 -22 L -14 -10" stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M 42 -22 L 14 -10" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <circle cx={-26} cy={0} r={9} fill={INK} /><circle cx={26} cy={0} r={9} fill={INK} />
    <path d="M -14 18 L 14 18 L 0 32 Z" fill={INK} />
    <path d="M -32 44 Q 0 76 32 44 Z" fill="#6d1b27" stroke={INK} strokeWidth={6} />
    <path d="M -22 44 L -16 58 L -10 46 M 22 44 L 16 58 L 10 46" fill="#fff" stroke={INK} strokeWidth={3} />
  </g>
);

const Bulb: React.FC<{ glow: number }> = ({ glow }) => (
  <g>
    <circle r={110} fill="#fff3a6" opacity={0.35 * glow} />
    <path d="M -50 10 C -80 -40 -50 -100 0 -100 C 50 -100 80 -40 50 10 C 38 26 34 40 34 52 L -34 52 C -34 40 -38 26 -50 10 Z" fill="#ffe14d" stroke={INK} strokeWidth={8} />
    <rect x={-32} y={52} width={64} height={38} rx={8} fill="#a9b3c4" stroke={INK} strokeWidth={7} />
    <path d="M -18 -10 Q 0 -40 18 -10" stroke="#e0a800" strokeWidth={7} fill="none" />
  </g>
);

// ---------- characters in bed ----------
const SittingHamada: React.FC<{ f: Face; arms?: { l: number; r: number; lf?: number; rf?: number }; t: number; tilt?: number }> = ({ f, arms = { l: 12, r: 12 }, t, tilt = 0 }) => (
  <g transform={`translate(540 ${930 + Math.sin(t * 2.2) * 4}) rotate(${tilt})`}>
    <Body look={HAMADA} arms={arms} />
    <Head look={HAMADA} f={f} />
  </g>
);
const LyingHamada: React.FC<{ f: Face; t: number }> = ({ f, t }) => (
  <g transform={`translate(500 ${1040 + Math.sin(t * 1.6) * 3}) rotate(-14) scale(0.95)`}><Head look={HAMADA} f={f} /></g>
);

// ---------- language: text on screen + the spoken word that triggers each beat ----------
export const COPY = {
  ar: { font: fontFamily, dir: "rtl", tag: "من ٥ سنين", follow: "تابعنا 🔔", capSize: 108,
    k: { wake: "مخك", cringe: "محرج", bub: "موقف", reveal: "وطلع", behind: "وراك", enter: "صدفة", night: "بالليل", review: "يراجع", prob: "مشكلة",
      bad: "الوحشة", past: "زمان", danger: "الخطر", idea: "الحل", write: "اكتب", three: "تلات", calm: "هيهدى", sleep: "تنام", follow: "تابعنا" } },
  en: { font: enFont, dir: "ltr", tag: "5 YEARS AGO", follow: "FOLLOW 🔔", capSize: 96,
    k: { wake: "brain", cringe: "embarrassing", bub: "moment", reveal: "waving", behind: "behind", enter: "accident", night: "night", review: "reviewing", prob: "problems",
      bad: "bad", past: "ago", danger: "danger", idea: "fix", write: "write", three: "three", calm: "calms", sleep: "sleep", follow: "follow" } },
};
export type Lang = keyof typeof COPY;
export type Copy = (typeof COPY)[Lang];

// ---------- scenes ----------
type Shot = { svg: React.ReactNode; cam: { x: number; y: number; s: number }; shake?: number; tint?: string; sfx?: [number, string][] };

function scene(i: number, lt: number, t: number, sc: Sc, speaking: boolean, L: Copy): Shot {
  const k = L.k;
  const talk = speaking ? 0.25 + 0.75 * Math.abs(Math.sin(t * 17)) : 0;
  switch (i) {
    case 0: {
      const wake = at(sc, k.wake), cringe = at(sc, k.cringe), bub = at(sc, k.bub);
      const awake = lt >= wake;
      const f: Face = awake
        ? { eyes: "wide", mouth: lt >= cringe ? "grimace" : "flat", look: [0.6, -0.5], blush: ramp(lt, cringe, cringe + 0.5), sweat: lt >= cringe ? (lt * 0.8) : 0, brow: lt >= cringe ? -14 : -6 }
        : { eyes: "closed", mouth: "smile", blink: 1 };
      const bp = pop(lt, wake - 0.1), bb = pop(lt, bub);
      return {
        cam: { x: 540, y: 980, s: 1 + 0.08 * ramp(lt, 0, 6) + 0.07 * ramp(lt, cringe, cringe + 0.2) },
        shake: lt > cringe && lt < cringe + 0.4 ? 6 : 0,
        sfx: [[wake - 0.1, "pop"], [bub, "pop"], [cringe, "cringe"]],
        svg: (
          <Bedroom t={t} blanketTop={1110}>
            <LyingHamada f={f} t={t} />
            {lt >= cringe && <g transform="translate(640 830)"><Squiggles t={t} /></g>}
            <g transform={`translate(820 ${640 + Math.sin(t * 3) * 10}) scale(${0.8 * bp})`}>
              <Brain f={{ eyes: "half", mouth: "grin", brow: 14, look: [-0.6, 0.3], blink: blink(t, 1) }} arms={[150, 40]} />
            </g>
            <g transform={`translate(330 560) scale(${bb})`}>
              <Bubble w={400} h={260} tail={[230, 120]}>
                <text x={-60} y={50} fontSize={140} textAnchor="middle">👋</text>
                <text x={90} y={50} fontSize={120} textAnchor="middle">😳</text>
              </Bubble>
            </g>
          </Bedroom>
        ),
      };
    }
    case 1: {
      const reveal = at(sc, k.reveal), cringe = at(sc, k.behind);
      const pan = ramp(lt, reveal, reveal + 0.7);
      const cr = lt >= cringe;
      const wave = Math.sin(t * 14) * 25;
      return {
        cam: cr ? { x: 330, y: 760, s: 1.55 } : { x: 560 - 380 * pan, y: 1000, s: 1.0 + 0.04 * ramp(lt, 0, reveal) },
        shake: cr && lt < cringe + 0.5 ? 9 : 0,
        tint: "#ffcf8a",
        sfx: [[0, "whoosh"], [reveal, "whoosh"], [cringe, "cringe"]],
        svg: (
          <g>
            <Street t={t} />
            <Person x={-250} y={840} s={0.92} look={OTHER} f={{ mouth: "smile", look: [1, 0], blink: blink(t, 2) }} arms={{ l: 10, r: 150, rf: wave }} />
            <Person x={330} y={840} look={HAMADA}
              f={cr ? { eyes: "wide", mouth: "grimace", blush: 1, brow: -16, look: [0, 0], sweat: lt * 0.9 } : { eyes: "open", mouth: "smile", look: [1, -0.2], blink: blink(t) }}
              arms={{ l: 10, r: 150, rf: cr ? 0 : wave }} />
            <Person x={830} y={840} s={0.95} look={FRIEND} f={{ mouth: "smile", look: [-1, 0], blink: blink(t, 0.7) }} arms={{ l: 150, r: 10, lf: Math.sin(t * 14 + 1) * 25 }} />
            {cr && <g transform="translate(440 640)"><Squiggles t={t} /></g>}
            <g transform="translate(330 470) rotate(-5)" opacity={cr ? 0 : 1}>
              <rect x={-190} y={-55} width={380} height={95} rx={18} fill="#ffd23f" stroke={INK} strokeWidth={7} />
              <text x={0} y={22} fontFamily={L.font} fontSize={60} textAnchor="middle" fill={INK}>{L.tag}</text>
            </g>
          </g>
        ),
      };
    }
    case 2: {
      const enter = at(sc, k.enter), night = at(sc, k.night), review = at(sc, k.review), prob = at(sc, k.prob);
      const bp = pop(lt, enter - 0.2);
      const clockCam = lt >= night && lt < night + 1.5;
      const mag = ramp(lt, prob - 0.5, prob + 0.1);
      return {
        cam: clockCam ? { x: 950, y: 1130, s: 1.7 } : { x: 540, y: 980, s: 1.02 + 0.05 * ramp(lt, 0, 8) },
        sfx: [[enter - 0.2, "pop"], [night, "whoosh"], [review, "pop"], [prob, "ding"]],
        svg: (
          <Bedroom t={t} blanketTop={1225} clock={Math.floor(t * 2) % 2 ? "3:00" : "3 00"}>
            <SittingHamada t={t} f={{ eyes: "wide", mouth: "frown", brow: -12, look: [0.7, -0.4], sweat: lt * 0.7, blink: blink(t) }} />
            <g transform={`translate(820 ${560 + Math.sin(t * 3) * 10}) scale(${0.8 * bp})`}>
              <Brain f={{ eyes: lt >= prob ? "squint" : "open", mouth: lt >= prob ? "grin" : "talk", open: talk, brow: 10, look: [-0.8, 0.4], blink: blink(t, 1.3) }} arms={[60, 60]} />
              {lt >= review && (
                <g transform={`translate(150 110) rotate(12) scale(${pop(lt, review)})`}>
                  <rect x={-60} y={-80} width={120} height={160} rx={10} fill="#f7f1e3" stroke={INK} strokeWidth={7} />
                  <rect x={-25} y={-92} width={50} height={22} rx={6} fill="#a9b3c4" stroke={INK} strokeWidth={5} />
                  {[-40, -5, 30].map((y, k) => <g key={k}><line x1={-35} y1={y} x2={35} y2={y} stroke={INK} strokeWidth={6} />{lt > review + 0.4 * (k + 1) && <path d={`M -45 ${y - 8} l 8 8 l 12 -16`} stroke="#e8414c" strokeWidth={6} fill="none" />}</g>)}
                </g>
              )}
            </g>
            {mag > 0 && (
              <g transform={`translate(${interpolate(mag, [0, 1], [760, 590])} ${interpolate(mag, [0, 1], [720, 900])})`}>
                <circle r={95} fill="#bfe8ff" opacity={0.35} stroke={INK} strokeWidth={14} />
                <line x1={68} y1={68} x2={150} y2={150} stroke="#7a4b33" strokeWidth={30} strokeLinecap="round" />
              </g>
            )}
            {lt >= prob && <text x={350} y={760} fontFamily={fontFamily} fontSize={200} fill="#ff4d3d" stroke={INK} strokeWidth={8}
              transform={`translate(350 700) scale(${pop(lt, prob)}) translate(-350 -700)`}>!</text>}
          </Bedroom>
        ),
      };
    }
    case 3: {
      const bad = at(sc, k.bad), past = at(sc, k.past), danger = at(sc, k.danger);
      const siren = lt >= bad;
      const flash = siren ? 0.5 + 0.5 * Math.sin(t * 14) : 0;
      const hide = ramp(lt, bad - 0.4, bad + 0.6);
      return {
        cam: { x: 540, y: 960, s: 1.03 + 0.05 * ramp(lt, 0, 8) + (lt >= danger ? 0.08 : 0) },
        shake: lt >= danger && lt < danger + 0.7 ? 10 : siren ? 2 : 0,
        tint: siren ? `rgba(255,40,40,${0.18 * flash})` : undefined,
        sfx: [[bad, "alarm"], [past, "pop"], [danger, "roar"]],
        svg: (
          <Bedroom t={t} blanketTop={1225 - 255 * hide} clock="3:04">
            <SittingHamada t={t} f={{ eyes: "wide", mouth: "o", open: 0.3, brow: -18, look: [Math.sin(t * 3), 0], blink: blink(t, 0.3), sweat: lt * 0.9 }} />
            <g transform={`translate(830 ${600 + Math.sin(t * 3) * 10}) scale(0.8)`}>
              <Brain f={{ eyes: "wide", mouth: "talk", open: talk, brow: -8, look: [-0.5, 0], blink: blink(t, 2) }} arms={siren ? [140, 140] : [40, 40]} />
              {siren && (
                <g transform="translate(0 -150)">
                  <circle r={110} fill="#ff3b3b" opacity={0.25 * flash} />
                  <path d="M -45 20 Q -45 -50 0 -50 Q 45 -50 45 20 Z" fill={flash > 0.5 ? "#ff3b3b" : "#a51d1d"} stroke={INK} strokeWidth={7} />
                  <rect x={-60} y={18} width={120} height={26} rx={8} fill="#4b4b57" stroke={INK} strokeWidth={6} />
                </g>
              )}
            </g>
            {siren && [[200, 900, 0], [900, 820, 0.15], [160, 1240, 0.3]].map(([x, y, d], k) => (
              <g key={k} transform={`translate(${x} ${y}) scale(${pop(lt, bad + d) * (1 + 0.08 * flash)})`}>
                <path d="M 0 -60 L 60 50 L -60 50 Z" fill="#ffd23f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <text y={38} fontFamily={fontFamily} fontSize={80} textAnchor="middle" fill={INK}>!</text>
              </g>
            ))}
            <g transform={`translate(400 520) scale(${pop(lt, past)})`}>
              <Bubble w={460} h={380} tail={[330, 140]}>
                <g transform={`scale(${lt >= danger ? 1.12 + 0.05 * Math.sin(t * 40) : 1}) translate(0 10)`}><Lion /></g>
              </Bubble>
            </g>
          </Bedroom>
        ),
      };
    }
    case 4: {
      const idea = at(sc, k.idea), write = at(sc, k.write), three = at(sc, k.three);
      const icons = [three, three + 0.45, three + 0.9];
      const writing = lt >= write && lt < three;
      const arms = lt >= write ? { l: 40, r: 48, lf: 60, rf: 70 + (writing ? 12 * Math.sin(t * 20) : 0) } : { l: 150, r: 12, lf: -30 };
      const hp = hands(arms);
      const prog = ramp(lt, write, three - 0.2);
      return {
        cam: { x: 540, y: 950, s: 1.02 + 0.05 * ramp(lt, 0, 9) },
        sfx: [[idea, "ding"], [write, "scribble"], [write + 0.6, "scribble"], [write + 1.2, "scribble"], [icons[0], "pop"], [icons[1], "pop"], [icons[2], "ding"]],
        svg: (
          <Bedroom t={t} blanketTop={1225} clock="3:10"
            front={lt >= write ? (
              <g transform="translate(540 930)">
                <g transform="translate(0 300) rotate(-6)">
                  <rect x={-150} y={-90} width={300} height={190} rx={12} fill="#fffdf4" stroke={INK} strokeWidth={8} />
                  {[-40, 0, 40].map((y) => <line key={y} x1={-120} y1={y} x2={120} y2={y} stroke="#9ec9f0" strokeWidth={4} />)}
                  <path d="M -110 -45 q 15 -15 30 0 t 30 0 t 30 0 t 30 0 t 30 0 M -110 -5 q 15 -15 30 0 t 30 0 t 30 0 t 30 0 M -110 35 q 15 -15 30 0 t 30 0 t 30 0 t 30 0 t 30 0"
                    stroke={INK} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
                </g>
                <g transform={`translate(${hp.r.hx} ${hp.r.hy}) rotate(30)`}>
                  <rect x={-12} y={-90} width={24} height={110} fill="#ffd23f" stroke={INK} strokeWidth={6} />
                  <path d="M -12 20 L 0 46 L 12 20 Z" fill="#f2c08f" stroke={INK} strokeWidth={5} />
                </g>
              </g>
            ) : undefined}>
            <SittingHamada t={t} arms={arms} f={{ eyes: "open", mouth: lt >= three ? "smile" : lt >= write ? "flat" : "o", open: 0.4, look: lt >= write && lt < three ? [0, 1] : [0.3, -0.6], blink: blink(t, 0.5) }} />
            <g transform={`translate(540 640) scale(${pop(lt, idea) * (lt > write ? 1 - ramp(lt, write, write + 0.3) : 1)})`}><Bulb glow={0.6 + 0.4 * Math.sin(t * 6)} /></g>
            <g transform={`translate(850 ${600 + Math.sin(t * 2) * 8}) scale(0.7)`}>
              <Brain f={{ eyes: lt >= three ? "closed" : "half", mouth: "smile", blush: 0.5, look: [-0.5, 0.3], blink: blink(t, 2) }} arms={[30, 30]} />
            </g>
            {[<Heart key="h" s={1.3} />, <Star key="s" s={1.2} />, <text key="u" y={40} fontSize={110} textAnchor="middle">☀️</text>].map((icon, k) => (
              <g key={k} transform={`translate(${200 + k * 340} ${430 + (k % 2) * 60}) scale(${pop(lt, icons[k])})`}>
                <circle r={95} fill="#fff" stroke={INK} strokeWidth={8} />
                {icon}
                <g transform="translate(68 -62)"><Check /></g>
              </g>
            ))}
          </Bedroom>
        ),
      };
    }
    default: {
      const calm = at(sc, k.calm), sleep = at(sc, k.sleep);
      const zz = lt >= sleep;
      return {
        cam: { x: 540, y: 1000, s: 1.0 + 0.1 * ramp(lt, 0, 7) },
        tint: `rgba(8,10,40,${0.42 * ramp(lt, calm, calm + 0.8)})`,
        sfx: [[calm, "whoosh"]],
        svg: (
          <Bedroom t={t} blanketTop={1110} moonFace>
            <LyingHamada t={t} f={{ eyes: "closed", mouth: "smile", blush: 0.4 }} />
            <g transform={`translate(760 ${1015 + Math.sin(t * 1.6) * 4}) scale(0.42) rotate(10)`}>
              <Brain f={{ eyes: "closed", mouth: "smile", blush: 0.6 }} arms={[10, 10]} />
              <path d="M -110 -110 Q 0 -230 120 -120 L 160 -40 Q 0 -150 -110 -110 Z" fill="#5a6fd6" stroke={INK} strokeWidth={10} />
              <circle cx={170} cy={-30} r={30} fill="#fff" stroke={INK} strokeWidth={8} />
            </g>
            {zz && [0, 1, 2].map((k) => {
              const p = ((lt - sleep) * 0.45 + k / 3) % 1;
              return <text key={k} x={620 + p * 160} y={880 - p * 300} fontFamily={fontFamily} fontSize={70 + p * 60} fill="#fff" stroke={INK} strokeWidth={5}
                opacity={Math.sin(p * Math.PI)}>Z</text>;
            })}
          </Bedroom>
        ),
      };
    }
  }
}

// ---------- overlays ----------
export const Captions: React.FC<{ tl: Timeline; t: number; L: Copy }> = ({ tl, t, L }) => {
  const chunks: Timeline["scenes"][number]["words"][] = [];
  tl.scenes.forEach((sc) => { for (let k = 0; k < sc.words.length; k += 3) chunks.push(sc.words.slice(k, k + 3)); });
  const idx = chunks.findIndex((c, k) => t >= c[0].s && (k === chunks.length - 1 ? t <= c[c.length - 1].e + 0.6 : t < chunks[k + 1][0].s));
  if (idx < 0) return null;
  const c = chunks[idx];
  const p = interpolate(t - c[0].s, [0, 0.15], [0.75, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  return (
    <div dir={L.dir} style={{ position: "absolute", top: 1560, width: W, display: "flex", flexWrap: "wrap", justifyContent: "center", transform: `scale(${p})`, padding: "0 60px", boxSizing: "border-box" }}>
      {c.map((w, k) => (
        <span key={k} style={{
          fontFamily: L.font, fontSize: L.capSize, lineHeight: 1.25, margin: "0 12px", color: t >= w.s && t <= w.e + 0.12 ? "#ffd23f" : "#fff",
          WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke fill",
        }}>{w.w}</span>
      ))}
    </div>
  );
};

export const TitleBar: React.FC<{ text: string; f: number; L: Copy }> = ({ text, f, L }) => {
  const p = interpolate(f, [4, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <div dir={L.dir} style={{ position: "absolute", top: 70, width: W, display: "flex", justifyContent: "center", transform: `scale(${p})` }}>
      <div style={{
        fontFamily: L.font, fontSize: 66, lineHeight: 1.3, color: INK, background: "#ffd23f", border: `8px solid ${INK}`, borderRadius: 34,
        padding: "10px 40px 18px", maxWidth: 900, textAlign: "center", boxShadow: `0 10px 0 ${INK}`,
      }}>{text}</div>
    </div>
  );
};

const Follow: React.FC<{ f: number; L: Copy }> = ({ f, L }) => {
  const p = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.4)) });
  return (
    <div style={{ position: "absolute", top: 1240, width: W, display: "flex", justifyContent: "center", transform: `scale(${p}) rotate(-3deg)` }}>
      <div dir={L.dir} style={{
        fontFamily: L.font, fontSize: 96, color: "#fff", background: "#e8414c", border: `9px solid ${INK}`, borderRadius: 40, padding: "6px 60px 16px",
        boxShadow: `0 12px 0 ${INK}`,
      }}>{L.follow}</div>
    </div>
  );
};

export const BrainNight: React.FC<{ tl: Timeline; story: string; lang?: Lang }> = ({ tl, story, lang = "ar" }) => {
  const L = COPY[lang];
  const frame = useCurrentFrame();
  const fps = tl.fps, t = frame / fps;
  let i = 0;
  tl.scenes.forEach((sc, k) => { if (k > 0 && t >= sc.start - 0.15) i = k; });
  const sc = tl.scenes[i];
  const start = i === 0 ? 0 : sc.start - 0.15;
  const lt = t - sc.start;
  const speaking = t >= sc.start && t <= sc.start + sc.voice;
  const shot = scene(i, lt, t, sc, speaking, L);
  const intro = interpolate(t - start, [0, 0.22], [1.14, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const s = shot.cam.s * (i === 0 ? 1 : intro);
  const cam = `translate(${W / 2} ${H / 2}) scale(${s}) translate(${-shot.cam.x} ${-shot.cam.y}) ${shot.shake ? shake(t, shot.shake) : ""}`;
  const follow = tl.scenes[5].start + at(tl.scenes[5], L.k.follow);
  // sound effects for every scene, placed at absolute times
  const sfx: [number, string][] = [];
  tl.scenes.forEach((s2, k) => {
    const st = scene(k, 0, s2.start, s2, false, L).sfx ?? [];
    st.forEach(([d, name]) => sfx.push([s2.start + d, name]));
  });
  return (
    <AbsoluteFill style={{ background: "#2c3b6e" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={cam}>{shot.svg}</g>
        {shot.tint && <rect width={W} height={H} fill={shot.tint} opacity={shot.tint.startsWith("#") ? 0.22 : 1} style={{ mixBlendMode: shot.tint.startsWith("#") ? "multiply" : "normal" }} />}
        {i === 1 && <rect x={18} y={18} width={W - 36} height={H - 36} rx={40} fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="40 22" opacity={0.85} />}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 75% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,20,0.45) 100%)" }} />
      <TitleBar text={tl.title} f={frame} L={L} />
      <Captions tl={tl} t={t} L={L} />
      <Sequence from={Math.round(follow * fps)}><FollowAnim L={L} /></Sequence>
      {tl.scenes.map((s2, k) => <Sequence key={`v${k}`} from={Math.round(s2.start * fps)}><Audio src={staticFile(`${story}/vo_${s2.n}.mp3`)} /></Sequence>)}
      {sfx.map(([at2, name], k) => <Sequence key={`s${k}`} from={Math.max(0, Math.round(at2 * fps))}><Audio src={staticFile(`sfx/${name}.wav`)} volume={0.55} /></Sequence>)}
      <Audio src={staticFile(`${story}/music.wav`)} volume={speaking ? 0.22 : 0.4} />
    </AbsoluteFill>
  );
};

export const FollowAnim: React.FC<{ L: Copy }> = ({ L }) => <Follow f={useCurrentFrame()} L={L} />;
