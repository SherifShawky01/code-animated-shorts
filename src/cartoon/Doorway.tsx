// "Why you forget why you walked in" — Brain Stuff ep. 2. Opens mid-action on the hook.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Timeline } from "../timeline";
import { COPY, Captions, FollowAnim, H, HAMADA, Sc, TitleBar, W, at, blink, clamp, pop, ramp, shake } from "./BrainNight";
import { Arms, Body, Brain, Bubble, Face, Head, INK, Stroke } from "./Parts";

const L = COPY.en;
const font = L.font;

// ---------- props ----------
export const Charger: React.FC = () => (
  <g>
    <Stroke d="M 0 40 C 0 90 70 70 70 110 C 70 150 -20 130 -40 100" color="#f4f4f7" w={12} />
    <rect x={-26} y={-78} width={14} height={40} rx={4} fill="#a9b3c4" stroke={INK} strokeWidth={6} />
    <rect x={12} y={-78} width={14} height={40} rx={4} fill="#a9b3c4" stroke={INK} strokeWidth={6} />
    <rect x={-50} y={-44} width={100} height={90} rx={22} fill="#f4f4f7" stroke={INK} strokeWidth={8} />
    <path d="M 6 -26 L -16 6 L -1 6 L -8 30 L 18 -6 L 2 -6 Z" fill="#ffd23f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
const Phone: React.FC = () => (
  <g><rect x={-38} y={-70} width={76} height={140} rx={16} fill="#26263a" stroke={INK} strokeWidth={8} /><rect x={-27} y={-54} width={54} height={104} rx={6} fill="#6fd0ff" /><circle cy={58} r={6} fill="#fff" /></g>
);
// the charger crumbles into pixels: k = 0 whole, 1 gone
const Shatter: React.FC<{ k: number }> = ({ k }) => k <= 0 ? <Charger /> : (
  <g opacity={1 - k}>
    {Array.from({ length: 64 }, (_, i) => {
      const gx = (i % 8) - 3.5, gy = Math.floor(i / 8) - 3.5, j = Math.sin(i * 12.9) * 0.5 + 0.8;
      return <rect key={i} x={gx * 20 + gx * 70 * k * j - 9} y={gy * 20 + gy * 50 * k * j + 160 * k * k - 9} width={18} height={18} fill={i % 5 === 0 ? "#ffd23f" : i % 3 ? "#f4f4f7" : "#a9b3c4"} stroke={INK} strokeWidth={2} />;
    })}
  </g>
);

const Legs: React.FC<{ ph: number; amt: number; pants: string }> = ({ ph, amt, pants }) => (
  <g>
    {[0, Math.PI].map((o, i) => {
      const hx = i ? 44 : -44, a = Math.sin(ph + o) * 0.6 * amt, b = a - Math.max(0, Math.cos(ph + o)) * 0.9 * amt;
      const kx = hx + Math.sin(a) * 105, ky = 420 + Math.cos(a) * 105, fx = kx + Math.sin(b) * 100, fy = ky + Math.cos(b) * 100;
      return <g key={i}><Stroke d={`M ${hx} 420 L ${kx} ${ky} L ${fx} ${fy}`} color={pants} w={52} /><ellipse cx={fx + 14} cy={fy + 14} rx={48} ry={24} fill="#2a2230" stroke={INK} strokeWidth={8} /></g>;
    })}
  </g>
);
export const Hero: React.FC<{ x: number; y?: number; s?: number; f: Face; arms: Arms; ph?: number; walk?: number; tilt?: number }> = ({ x, y = 900, s = 0.85, f, arms, ph = 0, walk = 0, tilt = 0 }) => (
  <g transform={`translate(${x} ${y - Math.abs(Math.cos(ph)) * 22 * walk}) rotate(${tilt} 0 600) scale(${s})`}>
    <Legs ph={ph} amt={walk} pants={HAMADA.pants!} /><Body look={HAMADA} arms={arms} /><Head look={HAMADA} f={f} />
  </g>
);
const swing = (ph: number): Arms => ({ l: -Math.sin(ph) * 32, r: -Math.sin(ph) * 32, lf: -35, rf: 35 });

// ---------- sets (1080 wide tiles, floor line at y 1380) ----------
export const Living: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <g transform={`translate(${x} 0)`}>
    <rect y={-200} width={W} height={1600} fill="#f2b66d" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${i * 190 + 40} -200 V 1380`} stroke="#eaa656" strokeWidth={60} />)}
    <rect x={130} y={520} width={300} height={230} rx={10} fill="#fff" stroke={INK} strokeWidth={9} /><path d="M 140 740 L 230 620 L 300 690 L 350 640 L 420 740 Z" fill="#57c785" /><circle cx={350} cy={580} r={28} fill="#ffd23f" />
    <path d="M 90 1060 Q 90 1000 160 1000 L 620 1000 Q 690 1000 690 1060 L 690 1330 L 90 1330 Z" fill="#7d5fd3" stroke={INK} strokeWidth={9} />
    <rect x={60} y={1130} width={120} height={220} rx={40} fill="#9277e0" stroke={INK} strokeWidth={9} /><rect x={600} y={1130} width={120} height={220} rx={40} fill="#9277e0" stroke={INK} strokeWidth={9} />
    <rect x={-10} y={1380} width={W + 20} height={700} fill="#a86b43" /><path d={`M 0 1380 H ${W}`} stroke={INK} strokeWidth={9} />
    {[1480, 1600, 1740].map((y) => <path key={y} d={`M 0 ${y} H ${W}`} stroke="#8d5633" strokeWidth={7} />)}
  </g>
);
const Kitchen: React.FC<{ x?: number; fridge?: boolean }> = ({ x = 0, fridge = true }) => (
  <g transform={`translate(${x} 0)`}>
    <rect y={-200} width={W} height={1600} fill="#8fd8c8" />
    {Array.from({ length: 10 }, (_, i) => Array.from({ length: 4 }, (_, r) => <rect key={`${i}${r}`} x={i * 110} y={960 + r * 105} width={102} height={97} rx={8} fill={(i + r) % 2 ? "#c8f0e6" : "#b5e8dc"} />))}
    <circle cx={300} cy={560} r={84} fill="#fff" stroke={INK} strokeWidth={10} /><path d="M 300 560 V 505 M 300 560 H 340" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    {fridge && <g>
      <rect x={720} y={620} width={300} height={770} rx={34} fill="#e9eef6" stroke={INK} strokeWidth={10} />
      <path d="M 720 900 H 1020" stroke={INK} strokeWidth={9} /><rect x={752} y={720} width={22} height={120} rx={10} fill="#8c96a8" stroke={INK} strokeWidth={6} /><rect x={752} y={950} width={22} height={170} rx={10} fill="#8c96a8" stroke={INK} strokeWidth={6} />
      <rect x={860} y={690} width={90} height={90} fill="#ffe14d" stroke={INK} strokeWidth={6} transform="rotate(6 900 730)" />
    </g>}
    <rect x={-10} y={1380} width={W + 20} height={700} fill="#e8e2d4" /><path d={`M 0 1380 H ${W}`} stroke={INK} strokeWidth={9} />
    {Array.from({ length: 9 }, (_, i) => Array.from({ length: 5 }, (_, r) => (i + r) % 2 ? <rect key={`${i}${r}`} x={i * 120} y={1385 + r * 120} width={120} height={120} fill="#b9c3c9" /> : null))}
  </g>
);
const DoorFrame: React.FC<{ x: number; inside?: string }> = ({ x, inside }) => (
  <g transform={`translate(${x} 0)`}>
    {inside && <rect x={-150} y={560} width={300} height={820} fill={inside} />}
    <path d="M -165 1385 V 545 H 165 V 1385" fill="none" stroke={INK} strokeWidth={50} /><path d="M -165 1385 V 545 H 165 V 1385" fill="none" stroke="#7a4b33" strokeWidth={34} />
  </g>
);

// ---------- scenes ----------
type Shot = { svg: React.ReactNode; cam?: { x: number; y: number; s: number }; shake?: number; over?: React.ReactNode; sfx: [number, string][] };
export const flash = (lt: number, a: number) => (lt >= a ? Math.max(0, 1 - (lt - a) / 0.25) : 0);
export const txt = (x: number, y: number, size: number, s: string, fill: string, extra: React.SVGProps<SVGTextElement> = {}) => (
  <text x={x} y={y} fontFamily={font} fontSize={size} textAnchor="middle" fill={fill} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round" {...extra}>{s}</text>
);

function scene(i: number, lt: number, t: number, sc: Sc, speaking: boolean): Shot {
  const talk = speaking ? 0.25 + 0.75 * Math.abs(Math.sin(t * 17)) : 0;
  switch (i) {
    case 0: {
      const boom = at(sc, "boom"), del = at(sc, "deleted");
      const run = lt < boom, ph = Math.min(lt, boom) * 13 + 8;
      const x = interpolate(lt, [-0.6, boom], [190, 400], clamp);
      const k = ramp(lt, del, del + 0.8), br = pop(lt, boom, 0.3);
      return {
        cam: run ? { x: 540, y: 960, s: 1.02 } : { x: 520, y: 900, s: 1.14 - 0.05 * ramp(lt, boom, boom + 0.5) },
        shake: lt > boom && lt < boom + 0.45 ? 16 : lt > del && lt < del + 0.5 ? 9 : 0,
        sfx: [[boom, "scratch"], [boom, "boom"], [del, "glitch"]],
        svg: (
          <g>
            <Kitchen /><DoorFrame x={150} inside="#f2b66d" />
            {run && [0, 1, 2, 3].map((n) => <path key={n} d={`M ${x - 180 - ((t * 900 + n * 90) % 160)} ${900 + n * 120} h -110`} stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.8} />)}
            <Hero x={x} ph={ph} walk={run ? 1 : 0.5} tilt={run ? 7 : -4} arms={run ? swing(ph) : { l: 70, r: 70, lf: 60, rf: 60 }}
              f={run ? { eyes: "open", mouth: "grin", brow: 8, look: [1, -0.2] } : { eyes: "wide", mouth: "o", open: 0.8, brow: -16, look: [lt > del ? 0 : 0.6, -0.6], sweat: lt * 0.9 }} />
            <g transform={`translate(800 690) scale(${run ? 1 + 0.04 * Math.sin(t * 10) : 1})`}>
              <Bubble w={360} h={330} tail={[-230, 150]}><g transform={`translate(0 0) rotate(${Math.sin(t * 8) * 6 * (run ? 1 : 0)}) scale(1.35)`}><Shatter k={k} /></g>
                {lt > del + 0.35 && <g transform={`rotate(-12) scale(${pop(lt, del + 0.35, 0.25)})`}><rect x={-165} y={-52} width={330} height={104} rx={12} fill="none" stroke="#e8414c" strokeWidth={12} /><text y={26} fontFamily={font} fontSize={74} textAnchor="middle" fill="#e8414c">DELETED</text></g>}
              </Bubble>
            </g>
            {br > 0 && <g transform={`translate(${x} ${800 - 110 * br}) scale(${0.62 * br})`}>
              <Brain f={{ eyes: "squint", mouth: "grimace", brow: -10 }} arms={[150, 150]} />
              {[0, 1, 2].map((n) => { const p = (t * 1.4 + n / 3) % 1; return <circle key={n} cx={-90 + n * 90} cy={-140 - p * 110} r={22 + p * 26} fill="#fff" opacity={0.8 * (1 - p)} />; })}
            </g>}
          </g>
        ),
        over: <>
          <rect width={W} height={H} fill="#fff" opacity={flash(lt, boom)} />
          <g transform={`translate(540 300) scale(${1 + 0.03 * Math.sin(t * 9) + 0.1 * flash(lt, boom)}) rotate(-2)`}>{txt(0, 0, 112, "YOUR BRAIN JUST", "#fff")}{txt(0, 140, 148, "DELETED THIS", "#ff4d4d")}</g>
        </>,
      };
    }
    case 1: { // looking out from inside the fridge
      const ans = at(sc, "answers"), no = at(sc, "not");
      const eye = Math.sin(t * 2.6);
      return {
        cam: { x: 540, y: 960, s: 1 + 0.07 * ramp(lt, 0, 4) + (lt > no ? 0.05 : 0) }, shake: lt > no && lt < no + 0.3 ? 6 : 0,
        sfx: [[0, "whoosh"], [ans, "pop"], [no, "cringe"]],
        svg: (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#7cc7b8" />
            <g transform={`translate(540 ${900 + Math.sin(t * 2) * 8}) scale(2.2)`}><Body look={HAMADA} arms={{ l: 8, r: 8 }} /><Head look={HAMADA} f={{ eyes: lt > no ? "half" : "open", mouth: lt > no ? "flat" : "o", open: 0.15, look: [eye, 0.2], brow: lt > no ? 4 : -6, blink: blink(t) }} /></g>
            <path d="M -100 -100 H 1180 V 2100 H -100 Z M 110 290 V 1800 H 970 V 290 Z" fillRule="evenodd" fill="#dfeefc" stroke={INK} strokeWidth={12} />
            <rect x={110} y={290} width={860} height={1510} fill="#bfe4ff" opacity={0.16 + 0.04 * Math.sin(t * 30)} />
            {/* milk carton answers with a head shake */}
            <g transform={`translate(230 1230) rotate(${lt > no ? Math.sin(t * 22) * 7 : 0})`}>
              <path d="M -90 -120 L -50 -190 H 50 L 90 -120 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><rect x={-90} y={-120} width={180} height={270} fill="#fff" stroke={INK} strokeWidth={9} /><rect x={-90} y={60} width={180} height={50} fill="#4aa3ff" />
              <circle cx={-34} cy={-40} r={10} fill={INK} /><circle cx={34} cy={-40} r={10} fill={INK} /><path d={lt > no ? "M -22 8 Q 0 -10 22 8" : "M -22 0 H 22"} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
            </g>
            <g transform="translate(830 1290)"><ellipse rx={84} ry={70} fill="#ff5f4d" stroke={INK} strokeWidth={9} /><path d="M -30 -66 L 0 -44 L 30 -66" stroke="#3c9a4c" strokeWidth={14} fill="none" strokeLinecap="round" /></g>
            <g transform="translate(690 1320)"><path d="M -60 40 L 70 40 L 70 -10 L -60 -50 Z" fill="#ffd23f" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><circle cx={10} cy={14} r={10} fill="#e0a800" /></g>
            <rect x={90} y={1370} width={900} height={28} rx={8} fill="#f4fbff" stroke={INK} strokeWidth={8} />
            {lt > ans && lt < no && <g transform={`translate(800 560) scale(${pop(lt, ans)})`}>{txt(0, 0, 200, "?", "#ffd23f")}</g>}
            {lt > no && <g transform={`translate(540 500) scale(${pop(lt, no, 0.25)}) rotate(-8)`}>{txt(0, 0, 150, "NOPE", "#ff4d4d")}</g>}
          </g>
        ),
      };
    }
    case 2: {
      const relax = at(sc, "relax"), door = at(sc, "doorway"), eff = at(sc, "effect");
      const board = ramp(lt, 0.2, 0.7);
      return {
        cam: { x: 540, y: 960, s: 1 + 0.06 * ramp(lt, 0, 5) }, sfx: [[0.2, "whoosh"], [at(sc, "scientists"), "pop"], [door, "scribble"], [eff, "ding"]],
        svg: (
          <g>
            <Living />
            <g transform={`translate(0 ${-900 * (1 - board)})`}>
              <rect x={110} y={330} width={860} height={560} rx={20} fill="#2f6b52" stroke={INK} strokeWidth={12} /><rect x={126} y={346} width={828} height={528} rx={12} fill="none" stroke="#a86b43" strokeWidth={22} />
              {lt > door && <text x={540} y={550} fontFamily={font} fontSize={104} fill="#fff" textAnchor="middle">{"THE DOORWAY".slice(0, Math.ceil((lt - door) * 30))}</text>}
              {lt > eff && <text x={540} y={720} fontFamily={font} fontSize={150} fill="#ffd23f" textAnchor="middle" transform={`translate(540 680) scale(${pop(lt, eff)}) translate(-540 -680)`}>EFFECT</text>}
              {lt < door && <g opacity={0.8} stroke="#fff" strokeWidth={8} fill="none"><path d="M 440 820 V 480 H 640 V 820" /><circle cx={612} cy={660} r={10} /><path d="M 250 660 H 400 M 370 630 L 400 660 L 370 690" /></g>}
            </g>
            <g transform={`translate(300 ${1120 + Math.sin(t * 5) * 10}) scale(${1.05 * pop(lt, 0.1)})`}>
              <Brain f={{ eyes: "open", mouth: "talk", open: talk, brow: 6, look: [0.6, -0.2], blink: blink(t, 1) }} arms={[25, lt > door ? 140 : 60]} />
              <g fill="none" stroke={INK} strokeWidth={8}><circle cx={-36} cy={2} r={40} /><circle cx={36} cy={2} r={40} /></g>
              {lt > door - 0.3 && <path d="M 178 -10 L 250 -150" stroke="#7a4b33" strokeWidth={16} strokeLinecap="round" />}
            </g>
            <Hero x={800} y={1010} s={0.72} f={{ eyes: lt > relax ? "open" : "wide", mouth: lt > relax + 0.6 ? "smile" : "frown", brow: lt > relax ? 0 : -14, look: [-0.8, -0.4], blink: blink(t, 0.4), sweat: lt > relax + 0.6 ? 0 : lt * 0.9 }} arms={{ l: 10, r: 10 }} />
          </g>
        ),
      };
    }
    case 3: {
      const door = at(sc, "door"), cut = at(sc, "cut"), ns = at(sc, "new");
      const x = interpolate(lt, [-0.2, door, cut, 6.4], [330, 900, 1160, 1640], clamp), ph = t * 8;
      const cx = interpolate(lt, [-0.2, cut - 0.05, cut, 6.4], [500, 860, 1500, 1640], clamp);
      const second = lt >= cut;
      return {
        cam: { x: cx, y: 960, s: 1.04 }, shake: lt > cut && lt < cut + 0.25 ? 10 : 0, sfx: [[at(sc, "movie"), "pop"], [door, "whoosh"], [cut, "clap"], [cut + 0.05, "boom"], [ns, "pop"]],
        svg: <g><Living /><Kitchen x={W} /><DoorFrame x={1080} inside={second ? "#f2b66d" : "#8fd8c8"} /><Hero x={x} ph={ph} walk={1} arms={swing(ph)} f={{ eyes: "open", mouth: second ? "flat" : "smile", look: [1, 0], brow: second ? -8 : 0, blink: blink(t) }} />
          {!second && <g transform={`translate(${x + 190} 640) scale(0.85)`}><Bubble w={250} h={230} tail={[-150, 120]}><g transform="scale(0.95)"><Charger /></g></Bubble></g>}</g>,
        over: <>
          <rect width={W} height={H} fill="#fff" opacity={flash(lt, cut)} />
          {[0, W - 76].map((sx) => <g key={sx}><rect x={sx} width={76} height={H} fill="#16121c" />{Array.from({ length: 18 }, (_, n) => <rect key={n} x={sx + 18} y={((n * 120 - t * 220) % 2160 + 2160) % 2160 - 120} width={40} height={64} rx={10} fill="#f4efe2" />)}</g>)}
          <g transform={`translate(540 440) scale(${second ? pop(lt, cut, 0.3) : pop(lt, 1.3, 0.3)})`}><rect x={-210} y={-75} width={420} height={130} rx={22} fill={second ? "#e8414c" : "#16121c"} stroke="#fff" strokeWidth={8} /><text y={24} fontFamily={font} fontSize={88} textAnchor="middle" fill="#fff">{second ? "SCENE 2" : "SCENE 1"}</text></g>
          {lt > cut - 0.35 && lt < cut + 0.8 && <g transform="translate(540 800)">
            <rect x={-190} y={0} width={380} height={240} rx={16} fill="#26263a" stroke={INK} strokeWidth={10} />{txt(0, 160, 110, "CUT!", "#fff")}
            <g transform={`rotate(${lt < cut ? -26 : 0} -190 0)`}><rect x={-190} y={-64} width={380} height={60} fill="#fff" stroke={INK} strokeWidth={10} />{[0, 1, 2, 3].map((n) => <path key={n} d={`M ${-170 + n * 96} -8 l 30 -52 h 34 l -30 52 Z`} fill={INK} />)}</g>
          </g>}
        </>,
      };
    }
    case 4: {
      const filed = at(sc, "filed"), away = at(sc, "away"), busy = at(sc, "busy"), thing = at(sc, "thing"), goes = at(sc, "goes");
      const fly = ramp(lt, filed - 0.2, away), shut = ramp(lt, away, away + 0.25), go = ramp(lt, goes, goes + 0.6);
      const icons = ["📧", "🔔", "💬", "⏰", "🧾", "📅", "🎵", "🛒"];
      return {
        cam: { x: 540, y: 980, s: 1 + 0.06 * ramp(lt, 0, 5) }, shake: lt > busy && lt < busy + 0.6 ? 6 : 0,
        sfx: [[filed - 0.2, "whoosh"], [away, "clap"], [busy, "alarm"], [goes, "whoosh"], [goes + 0.55, "clap"]],
        svg: (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#4b3a78" />{Array.from({ length: 8 }, (_, n) => <rect key={n} x={n * 160 - 60} y={-100} width={70} height={1560} fill="#55438a" />)}
            <rect x={-100} y={1380} width={1300} height={800} fill="#2d2350" />
            {[0, 1, 2].map((n) => { const out = n === 1 ? 90 * Math.min(1, ramp(lt, 0, 0.5)) * (1 - shut) + 90 * ramp(lt, thing, thing + 0.3) * (1 - ramp(lt, goes + 0.5, goes + 0.7)) : 0; return (
              <g key={n} transform={`translate(${70 - out * 0} ${860 + n * 175})`}><rect width={320} height={165} rx={12} fill="#7f8aa3" stroke={INK} strokeWidth={10} />
                <g transform={`translate(${out} ${out * 0.25})`}><rect x={14} y={14} width={292} height={137} rx={10} fill="#9aa6c2" stroke={INK} strokeWidth={8} /><rect x={110} y={66} width={100} height={26} rx={10} fill="#5b647a" stroke={INK} strokeWidth={6} />{n === 1 && <text x={160} y={52} fontFamily={font} fontSize={40} textAnchor="middle" fill={INK}>SCENE 1</text>}</g></g>); })}
            {lt > 0 && lt < away + 0.1 && <g transform={`translate(${interpolate(fly, [0, 1], [780, 260])} ${interpolate(fly, [0, 1], [760, 1080]) - Math.sin(fly * Math.PI) * 190}) rotate(${-fly * 25}) scale(${1 - 0.45 * fly})`}>
              <path d="M -130 -90 H -40 L -15 -60 H 130 V 100 H -130 Z" fill="#ffd27a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />{txt(0, 45, 62, "SCENE 1", "#fff")}</g>}
            <g transform={`translate(730 ${1060 + Math.sin(t * 4) * 8}) scale(1.15)`}><Brain f={{ eyes: lt > busy ? "wide" : "half", mouth: lt > busy ? "grimace" : "smug", brow: lt > busy ? -14 : 8, look: [lt > busy ? Math.sin(t * 9) : -0.8, 0.1], blink: blink(t, 1) }} arms={lt > busy ? [150 + Math.sin(t * 20) * 20, 150 - Math.sin(t * 20) * 20] : [80, 40]} /></g>
            {icons.map((e, n) => { const d = busy - 0.5 + n * 0.12, p = pop(lt, d, 0.3); return p > 0 ? (
              <g key={e} transform={`translate(${[560, 900, 480, 980, 620, 860, 740, 520][n]} ${[700, 660, 880, 860, 540, 500, 420, 1200][n] + Math.sin(t * 6 + n) * 10}) scale(${p}) rotate(${Math.sin(t * 8 + n) * 8})`}><circle r={74} fill="#fff" stroke={INK} strokeWidth={8} /><text y={32} fontSize={84} textAnchor="middle">{e}</text></g>) : null; })}
            {lt > thing && go < 1 && <g transform={`translate(${interpolate(go, [0, 1], [540, 250])} ${interpolate(go, [0, 1], [760, 1100]) - Math.sin(go * Math.PI) * 120}) scale(${1.5 * pop(lt, thing) * (1 - 0.65 * go)}) rotate(${go * 200})`}><circle r={120} fill="#ffe14d" opacity={0.4} /><Charger /></g>}
            {lt > goes + 0.6 && <g transform={`translate(250 780) scale(${pop(lt, goes + 0.6, 0.25)}) rotate(-8)`}>{txt(0, 0, 120, "GONE", "#ff4d4d")}</g>}
          </g>
        ),
      };
    }
    case 5: {
      const loud = at(sc, "loud"), c = [at(sc, "charger"), at(sc, "charger", 1), at(sc, "charger", 2)], ph = t * 9;
      const off = (t * 260) % (2 * W);
      const n = c.filter((v) => lt >= v).length;
      return {
        cam: { x: 540, y: 960, s: 1 + 0.03 * n }, shake: c.some((v) => lt > v && lt < v + 0.2) ? 5 + 3 * n : 0,
        sfx: [[at(sc, "try"), "ding"], [loud, "pop"], [c[0], "pop"], [c[1], "pop"], [c[2], "boom"]],
        svg: (
          <g>
            <g transform={`translate(${-off} 0)`}><Living /><Kitchen x={W} fridge={false} /><Living x={2 * W} /><DoorFrame x={W} /><DoorFrame x={2 * W} /></g>
            <Hero x={400} y={930} ph={ph} walk={1} arms={swing(ph)} f={{ eyes: n === 3 ? "squint" : "open", mouth: "talk", open: n ? talk : 0.1, brow: 12, look: [1, 0], blink: blink(t) }} />
            <g transform={`translate(820 ${980 + Math.sin(t * 7) * 18}) scale(0.72)`}><Brain f={{ eyes: "open", mouth: "grin", look: [-0.7, 0], blush: 0.5, blink: blink(t, 2) }} arms={[150, 150 + Math.sin(t * 14) * 15]} />
              <g transform={`translate(0 -240) scale(${1 + 0.12 * n + 0.05 * Math.sin(t * 8)})`}><circle r={125} fill="#ffe14d" opacity={0.35 + 0.15 * n} /><Charger /></g></g>
            {c.map((v, k) => lt >= v && <g key={k} transform={`translate(540 ${455 + k * 125}) rotate(${[-4, 3, -2][k]}) scale(${pop(lt, v, 0.25)})`}>{txt(0, 0, [92, 112, 140][k], k === 2 ? "CHARGER!" : "CHARGER", ["#fff", "#ffe14d", "#ff9d3c"][k])}</g>)}
          </g>
        ),
      };
    }
    default: {
      const wait = at(sc, "wait"), phone = at(sc, "phone");
      const w = lt >= wait;
      return {
        cam: w ? { x: 560, y: 930, s: 1.18 } : { x: 540, y: 960, s: 1.02 }, shake: lt > wait && lt < wait + 0.3 ? 8 : 0, sfx: [[0, "ding"], [wait, "scratch"], [phone, "cringe"]],
        svg: (
          <g>
            <Living />
            {!w && Array.from({ length: 40 }, (_, n) => <rect key={n} x={(n * 137) % W} y={((n * 211 + t * 620) % 1500) - 60} width={22} height={34} fill={["#ff4d6d", "#ffd23f", "#3ccf6e", "#4aa3ff"][n % 4]} transform={`rotate(${t * 200 + n * 30} ${(n * 137) % W} ${((n * 211 + t * 620) % 1500) - 60})`} />)}
            <Hero x={540} y={880} s={0.92} arms={w ? { l: 60, r: 130, lf: 70, rf: 30 } : { l: 150, r: 150, lf: 10, rf: 10 }} f={w ? { eyes: "wide", mouth: lt > phone ? "grimace" : "o", open: 0.5, brow: -16, look: [Math.sin(t * 6), 0], sweat: lt * 0.9 } : { eyes: "squint", mouth: "grin" }} />
            {(() => { const s = 0.92, a = (w ? { l: 60, lf: 70, r: 130, rf: 30 } : { l: 150, lf: 10, r: 150, rf: 10 }); const hand = (side: number, up: number, fo: number) => { const A = (up * side * Math.PI) / 180, B = A + (fo * side * Math.PI) / 180; return [540 + s * (96 * side + Math.sin(A) * 105 + Math.sin(B) * 95), 880 + s * (190 + Math.cos(A) * 105 + Math.cos(B) * 95)]; };
              const l = hand(-1, a.l, a.lf), r = hand(1, a.r, a.rf);
              return <g><g transform={`translate(${l[0]} ${l[1] - 50}) scale(0.9)`}><Charger /></g><g transform={`translate(${r[0]} ${r[1] - 50}) rotate(8)`}><Phone /></g>
                {lt > phone - 0.1 && <g transform={`translate(${r[0] + 10} ${r[1] - 210 + Math.sin(t * 12) * 14})`}><path d="M 0 60 L -55 -10 H -22 V -80 H 22 V -10 H 55 Z" fill="#ff4d4d" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>}</g>; })()}
          </g>
        ),
      };
    }
  }
}

export const Doorway: React.FC<{ tl: Timeline; story: string }> = ({ tl, story }) => {
  const frame = useCurrentFrame(), fps = tl.fps, t = frame / fps;
  let i = 0;
  tl.scenes.forEach((sc, k) => { if (k > 0 && t >= sc.start - 0.15) i = k; });
  const sc = tl.scenes[i], lt = t - sc.start;
  const speaking = lt >= 0 && lt <= sc.voice;
  const shot = scene(i, lt, t, sc, speaking), cam = shot.cam ?? { x: 540, y: 960, s: 1 };
  const last = tl.scenes[tl.scenes.length - 1], follow = last.start + at(last, "follow"), titleFrom = Math.round((tl.scenes[1].start - 0.15) * fps);
  const sfx = tl.scenes.flatMap((s, k) => scene(k, 0, s.start, s, false).sfx.map(([d, n]) => [s.start + d, n] as [number, string]));
  return (
    <AbsoluteFill style={{ background: "#16121c" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${W / 2} ${H / 2}) scale(${cam.s}) translate(${-cam.x} ${-cam.y}) ${shot.shake ? shake(t, shot.shake) : ""}`}>{shot.svg}</g>
        {shot.over}
      </svg>
      {i > 0 && <TitleBar text={tl.title} f={frame - titleFrom} L={L} />}
      <Captions tl={tl} t={t} L={L} />
      <Sequence from={Math.round(follow * fps)}><FollowAnim L={L} /></Sequence>
      {tl.scenes.map((s) => <Sequence key={s.n} from={Math.round(s.start * fps)}><Audio src={staticFile(`${story}/vo_${s.n}.mp3`)} /></Sequence>)}
      {sfx.map(([a, n], k) => <Sequence key={k} from={Math.max(0, Math.round(a * fps))}><Audio src={staticFile(`sfx/${n}.wav`)} volume={0.45} /></Sequence>)}
      <Audio src={staticFile(`${story}/music.wav`)} volume={speaking ? 0.16 : 0.32} />
    </AbsoluteFill>
  );
};
