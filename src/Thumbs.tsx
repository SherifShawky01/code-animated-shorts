// 9:16 covers for the code-animated series (rendered as stills).
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont } from "@remotion/google-fonts/PressStart2P";
import { COPY, H, HAMADA, W } from "./cartoon/BrainNight";
import { Charger } from "./cartoon/Doorway";
import { Cans, Note } from "./cartoon/Earworm";
import { draw as drawOnion } from "./pixel/OnionTears";
import { draw as drawGrow } from "./pixel/GrowForever";
import { draw as drawSaturn } from "./pixel/SaturnFall";
import { draw as drawAsteroid } from "./pixel/AsteroidRain";
import { draw as drawNuke } from "./pixel/NukeSun";
import { draw as drawEnd } from "./pixel/EndOfTime";
import { draw as drawBee } from "./pixel/BeeSting";
import { Body, Brain, Bubble, Head, INK, Sweat } from "./cartoon/Parts";
import { Canvas } from "./pixel/PixelBite";
import { draw as drawCut } from "./pixel/PaperCut";

const pixelFont = loadFont().fontFamily, font = COPY.en.font;
const Rays: React.FC<{ a: string; b: string; y: number }> = ({ a, b, y }) => (
  <g><rect width={W} height={H} fill={a} />{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M 540 ${y} L ${540 + 2000 * Math.cos((i * Math.PI) / 8)} ${y + 2000 * Math.sin((i * Math.PI) / 8)} L ${540 + 2000 * Math.cos(((i + 0.5) * Math.PI) / 8)} ${y + 2000 * Math.sin(((i + 0.5) * Math.PI) / 8)} Z`} fill={b} />)}</g>
);
const T: React.FC<{ y: number; s: number; c: string; r?: number; children: string }> = ({ y, s, c, r = 0, children }) => (
  <text x={540} y={y} transform={`rotate(${r} 540 ${y})`} fontFamily={font} fontSize={s} textAnchor="middle" fill={c} stroke={INK} strokeWidth={s * 0.17} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);
const Px: React.FC<{ top: number; s: number; c: string; children: string }> = ({ top, s, c, children }) => (
  <div style={{ position: "absolute", top, width: W, textAlign: "center", fontFamily: pixelFont, fontSize: s, lineHeight: 1.3, color: c, whiteSpace: "pre",
    textShadow: "10px 10px 0 #000, -6px -6px 0 #000, 6px -6px 0 #000, -6px 6px 0 #000" }}>{children}</div>
);
const Zoom: React.FC<{ s: number; x: number; y: number; children: React.ReactNode }> = ({ s, x, y, children }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translate(540px, 1000px) scale(${s}) translate(${-x}px, ${-y}px)`, transformOrigin: "0 0" }}>{children}</div>
);

export const Thumb: React.FC<{ id: "brain_night" | "doorway" | "pixel_bite" | "paper_cut" | "earworm" | "bee_sting" | "onion_tears" | "grow_forever" | "saturn_fall" | "asteroid_rain" | "nuke_sun" | "end_of_time" }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    {id === "brain_night" && <svg width={W} height={H}>
      <Rays a="#2a2f7a" b="#3a419c" y={1000} />
      <T y={350} s={160} c="#fff">3 AM BRAIN:</T>
      <g transform="translate(700 730) rotate(8) scale(1.75)"><Brain f={{ eyes: "half", mouth: "grin", brow: 18, look: [-0.8, 0.8] }} arms={[130, 60]} /></g>
      <g transform="translate(400 1270) scale(2.25)"><Head look={HAMADA} f={{ eyes: "wide", mouth: "grimace", brow: -18, blush: 1, look: [0.5, -0.8] }} /><Sweat x={110} y={-70} k={0.4} /></g>
      <path d="M -20 1480 Q 540 1400 1100 1480 V 1940 H -20 Z" fill="#e8735a" stroke={INK} strokeWidth={12} /><path d="M -20 1480 Q 540 1400 1100 1480 V 1560 Q 540 1480 -20 1560 Z" fill="#f7f1e3" stroke={INK} strokeWidth={10} />
      <T y={1770} s={122} c="#ffe11a" r={-3}>REMEMBER THIS?</T>
    </svg>}
    {id === "doorway" && <svg width={W} height={H}>
      <Rays a="#e8414c" b="#f4606a" y={1100} />
      <T y={350} s={170} c="#fff">WHY DID I</T><T y={530} s={166} c="#ffe11a">COME HERE?</T>
      <g transform="translate(540 1230) scale(2.2)"><Body look={HAMADA} arms={{ l: 60, r: 60, lf: 80, rf: 80 }} /><Head look={HAMADA} f={{ eyes: "wide", mouth: "o", open: 1, brow: -20, look: [0, -0.6] }} /><Sweat x={112} y={-60} k={0.5} /></g>
      <g transform="translate(790 800) scale(1.05)"><Bubble w={360} h={330} tail={[-150, 210]}><g opacity={0.22} transform="scale(1.5)"><Charger /></g><text y={95} fontFamily={font} fontSize={270} textAnchor="middle" fill="#e8414c" stroke={INK} strokeWidth={10}>?</text></Bubble></g>
      <g transform="translate(290 870) rotate(-14) scale(1.05)"><Brain f={{ eyes: "squint", mouth: "grimace" }} arms={[150, 150]} /></g>
    </svg>}
    {id === "pixel_bite" && <><Zoom s={2.1} x={590} y={605}><Canvas t={11.8} /></Zoom><Px top={250} s={112} c="#fff">{"WHY IT"}</Px><Px top={410} s={150} c="#fff35c">{"ITCHES"}</Px><Px top={1560} s={62} c="#fff">{"THE GROSS TRUTH"}</Px></>}
    {id === "paper_cut" && <><Zoom s={1.75} x={540} y={800}><Canvas t={9.2} draw={drawCut} /></Zoom><Px top={250} s={84} c="#fff">{"TINY CUT"}</Px><Px top={380} s={104} c="#ff4d4d">{"HUGE PAIN"}</Px><Px top={1580} s={120} c="#fff35c">{"WHY?!"}</Px></>}
    {id === "earworm" && <svg width={W} height={H}>
      <Rays a="#6b2fb3" b="#8a45d6" y={1000} />
      <T y={330} s={150} c="#fff">STUCK IN YOUR</T><T y={510} s={190} c="#ffe11a">HEAD?!</T>
      <g transform="translate(540 810) rotate(-6) scale(1.5)"><Brain f={{ eyes: "squint", mouth: "grin", blush: 0.8 }} arms={[150, 110]} /><Cans /></g>
      {([[150, 760, "#ff4d6d", -14], [930, 720, "#3ccf6e", 12], [120, 1060, "#4aa3ff", 10], [950, 1050, "#ffd23f", -10]] as const).map(([x, y, c, r]) => <g key={c} transform={`translate(${x} ${y}) rotate(${r}) scale(1.6)`}><Note c={c} /></g>)}
      <g transform="translate(540 1340) scale(1.85)"><Body look={HAMADA} arms={{ l: 120, r: 120, lf: 88, rf: 88 }} /><Head look={HAMADA} f={{ eyes: "wide", mouth: "grimace", brow: -18 }} /><Sweat x={118} y={-80} k={0.4} /></g>
    </svg>}
    {id === "bee_sting" && <><Zoom s={1.5} x={540} y={930}><Canvas t={13.1} draw={drawBee} /></Zoom><Px top={230} s={64} c="#fff">{"THE BEE IS GONE"}</Px><Px top={370} s={96} c="#ff4d4d">{"IT'S STILL"}</Px><Px top={1560} s={124} c="#fff35c">{"PUMPING"}</Px></>}
    {id === "onion_tears" && <><Zoom s={1.2} x={540} y={830}><Canvas t={22} draw={drawOnion} /></Zoom><Px top={1150} s={76} c="#fff">{"THE REAL"}</Px><Px top={1270} s={84} c="#fff35c">{"REASON YOU"}</Px><Px top={1580} s={190} c="#ff4d4d">{"CRY"}</Px></>}
    {id === "grow_forever" && <><Zoom s={1.25} x={540} y={1130}><Canvas t={21} draw={drawGrow} /></Zoom><Px top={230} s={92} c="#fff">{"1 CM TALLER"}</Px><Px top={370} s={78} c="#fff35c">{"EVERY SECOND"}</Px><Px top={1620} s={76} c="#ff4d4d">{"HOW LONG DO"}</Px><Px top={1720} s={76} c="#ff4d4d">{"YOU SURVIVE?"}</Px></>}
    {id === "saturn_fall" && <><Zoom s={1.15} x={540} y={1000}><Canvas t={16.2} draw={drawSaturn} /></Zoom><Px top={230} s={84} c="#fff">{"WHAT KILLS"}</Px><Px top={350} s={84} c="#fff35c">{"YOU FIRST?"}</Px><Px top={1600} s={120} c="#ff4d4d">{"SATURN"}</Px></>}
    {id === "asteroid_rain" && <><Zoom s={1.2} x={540} y={1000}><Canvas t={0.62} draw={drawAsteroid} /></Zoom><Px top={1390} s={70} c="#fff">{"EVERY ASTEROID"}</Px><Px top={1510} s={130} c="#ff4d4d">{"AT ONCE"}</Px></>}
    {id === "nuke_sun" && <><Zoom s={1.1} x={540} y={1040}><Canvas t={0.45} draw={drawNuke} /></Zoom><Px top={230} s={74} c="#fff">{"NUKE THE SUN?"}</Px><Px top={1700} s={110} c="#ff4d4d">{"BAD IDEA"}</Px></>}
    {id === "end_of_time" && <><Zoom s={1.15} x={540} y={1000}><Canvas t={13.4} draw={drawEnd} /></Zoom><Px top={1560} s={110} c="#fff">{"THE END"}</Px><Px top={1710} s={110} c="#fff35c">{"OF TIME"}</Px></>}
  </AbsoluteFill>
);
