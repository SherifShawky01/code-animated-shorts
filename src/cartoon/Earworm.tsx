// "Why a song gets stuck in your head" — Brain Stuff ep. 3. Opens on the brain DJ mid-set, ends with it coming back (loops).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Timeline } from "../timeline";
import { COPY, Captions, FollowAnim, H, HAMADA, Sc, TitleBar, W, at, blink, clamp, pop, ramp, shake } from "./BrainNight";
import { Living, flash, txt } from "./Doorway";
import { Body, Brain, Face, Head, INK, Look, Stroke, Sweat } from "./Parts";

const L = COPY.en;
const PARTY = ["#ff4d6d", "#ffd23f", "#3ccf6e", "#4aa3ff", "#b06bff"];
const CLUTCH = { l: 120, r: 120, lf: 88, rf: 88 };

// ---------- props ----------
export const Note: React.FC<{ c?: string }> = ({ c = "#ffd23f" }) => (
  <g stroke={INK} strokeWidth={7} strokeLinejoin="round"><path d="M 14 10 V -78 L 62 -66 V -42 L 30 -50 V 10 Z" fill={c} /><ellipse cx={0} cy={14} rx={30} ry={22} fill={c} transform="rotate(-18)" /></g>
);
export const Cans: React.FC = () => ( // headphones that fit the brain
  <g><path d="M -138 20 C -150 -190 150 -190 138 20" fill="none" stroke={INK} strokeWidth={40} /><path d="M -138 20 C -150 -190 150 -190 138 20" fill="none" stroke="#33334d" strokeWidth={24} />
    {[-1, 1].map((s) => <rect key={s} x={s * 140 - 32} y={-30} width={64} height={104} rx={26} fill="#ff4d6d" stroke={INK} strokeWidth={8} />)}</g>
);
const DJ: React.FC<{ t: number; f?: Face }> = ({ t, f }) => (
  <g>
    {[0, 1, 2].map((n) => { const p = (t * 1.6 + n / 3) % 1; return <circle key={n} r={170 + p * 260} fill="none" stroke={PARTY[n]} strokeWidth={16 * (1 - p)} opacity={1 - p} />; })}
    <g transform={`translate(0 ${-Math.abs(Math.sin(t * 8)) * 26}) rotate(${Math.sin(t * 8) * 7})`}><Brain f={f ?? { eyes: "squint", mouth: "grin", blush: 0.6 }} arms={[50 + Math.sin(t * 16) * 18, 120 + Math.sin(t * 8) * 40]} /><Cans /></g>
    <rect x={-215} y={100} width={430} height={120} rx={22} fill="#26263a" stroke={INK} strokeWidth={10} />
    {[-110, 110].map((x) => <g key={x} transform={`translate(${x} 150)`}><ellipse rx={84} ry={34} fill="#11111c" stroke={INK} strokeWidth={6} /><ellipse rx={30} ry={13} fill={x < 0 ? "#ff4d6d" : "#ffd23f"} /><path d={`M 0 0 L ${Math.cos(t * 9) * 78} ${Math.sin(t * 9) * 31}`} stroke="#fff" strokeWidth={5} opacity={0.7} /></g>)}
    {[0, 1, 2, 3, 4].map((n) => <rect key={n} x={-28 + n * 13} y={196 - 60 * Math.abs(Math.sin(t * 9 + n * 1.3))} width={9} height={60 * Math.abs(Math.sin(t * 9 + n * 1.3))} fill={PARTY[n]} />)}
  </g>
);
const Party: React.FC<{ t: number; y?: number }> = ({ t, y = 800 }) => (
  <g>{Array.from({ length: 14 }, (_, n) => { const a = t * 0.8 + (n * Math.PI) / 7, b = a + Math.PI / 14; return <path key={n} d={`M 540 ${y} L ${540 + 1900 * Math.cos(a)} ${y + 1900 * Math.sin(a)} L ${540 + 1900 * Math.cos(b)} ${y + 1900 * Math.sin(b)} Z`} fill={PARTY[n % 5]} opacity={0.3} />; })}</g>
);
const Notes: React.FC<{ t: number; y: number; n?: number; r?: number }> = ({ t, y, n = 6, r = 430 }) => (
  <g>{Array.from({ length: n }, (_, k) => { const a = t * 1.5 + (k * Math.PI * 2) / n; return <g key={k} transform={`translate(${540 + Math.cos(a) * r} ${y + Math.sin(a) * r * 0.55}) rotate(${Math.sin(t * 6 + k) * 18})`}><Note c={PARTY[k % 5]} /></g>; })}</g>
);
const Worm: React.FC<{ t: number; f: Face }> = ({ t, f }) => {
  const w = Array.from({ length: 12 }, (_, k) => [k * 26, Math.sin(t * 6 + k * 0.8) * 26 * Math.min(1, k / 4)]);
  const [hx, hy] = w[11];
  return (
    <g><Stroke d={`M ${w.map((p) => p.join(" ")).join(" L ")}`} color="#8bd450" w={70} />
      {w.slice(1, 10).map(([x, y], k) => k % 2 ? <path key={k} d={`M ${x} ${y - 32} q 10 32 0 64`} stroke="#63a832" strokeWidth={6} fill="none" /> : null)}
      <g transform={`translate(${hx + 20} ${hy - 10}) scale(0.72)`}><circle r={92} fill="#8bd450" stroke={INK} strokeWidth={10} /><g transform="scale(0.72) translate(0 -20)"><Cans /></g>
        <g transform="scale(0.8)"><Head look={{ skin: "#8bd450", hair: "none" } as Look} f={f} /></g></g>
    </g>
  );
};
const Mic: React.FC = () => (
  <g><rect x={-11} y={10} width={22} height={110} rx={10} fill="#26263a" stroke={INK} strokeWidth={7} /><circle r={40} cy={-14} fill="#a9b3c4" stroke={INK} strokeWidth={8} /><path d="M -36 -14 H 36 M -28 -36 H 28 M -28 8 H 28" stroke="#6b748a" strokeWidth={5} /></g>
);
const Boombox: React.FC<{ t: number; on: boolean }> = ({ t, on }) => (
  <g transform={on ? `rotate(${Math.sin(t * 16) * 2}) scale(${1 + 0.02 * Math.sin(t * 16)})` : ""}>
    <path d="M -180 -150 V -220 H 180 V -150" fill="none" stroke={INK} strokeWidth={30} /><rect x={-330} y={-160} width={660} height={340} rx={40} fill={on ? "#ff7a3d" : "#8a8494"} stroke={INK} strokeWidth={12} />
    {[-190, 190].map((x) => <g key={x} transform={`translate(${x} 20)`}><circle r={112} fill="#26263a" stroke={INK} strokeWidth={10} /><circle r={62 + (on ? Math.abs(Math.sin(t * 16)) * 22 : 0)} fill="#4a4a66" /><circle r={26} fill="#11111c" /></g>)}
    <rect x={-60} y={-120} width={120} height={70} rx={10} fill={on ? "#baf7c8" : "#3b3b46"} stroke={INK} strokeWidth={7} />
    {on ? <path d="M -20 -105 L 22 -85 L -20 -65 Z" fill="#2c7a43" /> : <g fill="#c9c9d2"><rect x={-22} y={-105} width={14} height={40} /><rect x={8} y={-105} width={14} height={40} /></g>}
  </g>
);

// ---------- scenes ----------
type Shot = { svg: React.ReactNode; cam?: { x: number; y: number; s: number }; shake?: number; over?: React.ReactNode; sfx: [number, string][] };
const FACES: Look[] = [HAMADA, { skin: "#c98b5e", hair: "#1c1414", shirt: "", hairStyle: "curly" }, { skin: "#e7b48a", hair: "#7a4a2a", shirt: "", hairStyle: "side" }, { skin: "#8d5a3a", hair: "#151010", shirt: "", hairStyle: "messy" }, { skin: "#f6d2b0", hair: "#d98a2b", shirt: "", hairStyle: "curly" }];

function scene(i: number, lt: number, t: number, sc: Sc, speaking: boolean): Shot {
  const talk = speaking ? 0.25 + 0.75 * Math.abs(Math.sin(t * 17)) : 0;
  switch (i) {
    case 0: {
      const h1 = at(sc, "hours"), st = at(sc, "stuck"), h2 = at(sc, "hours", 1);
      const beat = Math.abs(Math.sin(t * 8));
      return {
        cam: { x: 540, y: 960, s: 1.04 + 0.03 * beat + 0.1 * ramp(lt, st, st + 0.3) }, shake: (lt > h1 && lt < h1 + 0.3) || (lt > h2 && lt < h2 + 0.35) ? 12 : 3,
        sfx: [[0, "boom"], [h1, "scratch"], [st, "boom"], [h2, "alarm"]],
        svg: (
          <g>
            <Living /><rect x={-100} y={-200} width={1300} height={2300} fill="#1a1040" opacity={0.6} /><Party t={t} />
            <g transform={`translate(540 ${1250 + beat * 10}) rotate(${Math.sin(t * 8) * 3}) scale(1.75)`}><Body look={HAMADA} arms={CLUTCH} /><Head look={HAMADA} f={{ eyes: lt > st ? "squint" : "wide", mouth: "grimace", brow: -18 }} /><Sweat x={120} y={-80} k={(t * 0.9) % 1} /></g>
            <g transform="translate(540 800)"><DJ t={t} /></g><Notes t={t} y={860} r={450} />
          </g>
        ),
        over: <>
          <rect width={W} height={H} fill="#fff" opacity={flash(lt, h1) * 0.6} />
          <g transform={`translate(540 270) scale(${1 + 0.05 * beat}) rotate(-2)`}>{txt(0, 0, 104, "STUCK IN YOUR HEAD", "#fff")}{txt(0, 160, 170, lt > h2 ? "9 HOURS!!" : "HELP!", "#ffe11a")}</g>
        </>,
      };
    }
    case 1: {
      const ew = at(sc, "earworm"), nine = at(sc, "nine"), wk = at(sc, "week");
      const out = ramp(lt, 0.2, ew + 0.1);
      return {
        cam: { x: 540, y: 960, s: 1 + 0.05 * ramp(lt, 0, 5) }, sfx: [[0.2, "whoosh"], [ew, "pop"], [nine, "whoosh"], ...Array.from({ length: 9 }, (_, n) => [nine + n * 0.09, "pop"] as [number, string]), [wk, "ding"]],
        svg: lt < nine ? (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#ffb84d" /><Party t={t * 0.3} y={1000} />
            <clipPath id="earclip"><rect x={648} y={300} width={900} height={1300} /></clipPath>
            <g clipPath="url(#earclip)"><g transform={`translate(${420 + 250 * out} 1010)`}><Worm t={t} f={{ eyes: "open", mouth: lt > ew ? "grin" : "smile", look: [-0.7, 0], blink: blink(t, 1) }} /></g></g>
            <g transform="translate(400 1000) scale(2.15)"><Head look={HAMADA} f={{ eyes: "wide", mouth: "o", open: 0.3, brow: -12, look: [0.9, 0.2] }} /></g>
            {lt > ew && <g transform={`translate(540 560) scale(${pop(lt, ew, 0.3)}) rotate(-4)`}>{txt(0, 0, 190, "EARWORM", "#8bd450")}</g>}
          </g>
        ) : (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#4aa3ff" />
            {Array.from({ length: 10 }, (_, n) => {
              const p = pop(lt, nine + n * 0.09, 0.3), has = n !== 7, bob = has ? Math.sin(t * 9 + n) * 14 : 0;
              return <g key={n} transform={`translate(${140 + (n % 5) * 200} ${880 + Math.floor(n / 5) * 330 + bob}) scale(${0.66 * p})`}><Head look={FACES[(n * 3 + 1) % 5]} f={has ? { eyes: "squint", mouth: "grin", blush: 0.5 } : { eyes: "half", mouth: "flat", look: [0, 0] }} />{has && <g transform={`translate(70 -150) rotate(${Math.sin(t * 8 + n) * 14})`}><Note c={PARTY[n % 5]} /></g>}</g>;
            })}
            <g transform={`translate(540 560) scale(${pop(lt, nine + 0.5, 0.3)})`}>{txt(0, 0, 200, "9 IN 10", "#ffe11a")}</g>
            {lt > wk - 0.3 && <g transform={`translate(540 1430) scale(${pop(lt, wk - 0.3, 0.3)})`}>{txt(0, 0, 92, "EVERY WEEK", "#fff")}</g>}
          </g>
        ),
      };
    }
    case 2: {
      const stop = at(sc, "stops"), keep = at(sc, "keeps"), sings = at(sc, "sings"), on = lt < stop;
      const cards = ["DUM", "DUM", "DA", lt > sings ? "DOO!" : "__"];
      return {
        cam: { x: 540, y: 960, s: 1 + 0.05 * ramp(lt, 0, 6) }, shake: lt > stop && lt < stop + 0.25 ? 9 : 0, sfx: [[0.1, "whoosh"], [stop, "scratch"], [keep - 0.4, "pop"], [sings, "ding"]],
        svg: (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill={on ? "#7d5fd3" : "#453a70"} />{on && <Party t={t} y={760} />}
            <g transform={`translate(540 ${interpolate(ramp(lt, keep - 0.5, keep), [0, 1], [900, 640])}) scale(${1 - 0.35 * ramp(lt, keep - 0.5, keep)})`}><Boombox t={t} on={on} /></g>
            {!on && lt < keep && <g transform={`translate(540 1230) scale(${pop(lt, stop, 0.25)})`}>{txt(0, 0, 140, "SILENCE", "#c9c9d2")}</g>}
            {lt > keep - 0.4 && <g transform={`translate(540 ${1010 - Math.abs(Math.sin(t * 8)) * 24}) scale(${1.35 * pop(lt, keep - 0.4, 0.35)})`}><Brain f={{ eyes: "squint", mouth: "talk", open: 0.3 + 0.7 * Math.abs(Math.sin(t * 12)), blush: 0.6 }} arms={[130 + Math.sin(t * 8) * 25, 100]} /><g transform="translate(150 40) rotate(-35)"><Mic /></g></g>}
            {lt > keep && cards.map((c, n) => { const p = pop(lt, keep + n * 0.18, 0.25); return <g key={n} transform={`translate(${183 + n * 238} ${1350 + (n === 3 && lt > sings ? -Math.abs(Math.sin(t * 9)) * 20 : 0)}) scale(${p * (n === 3 ? 1 + 0.15 * pop(lt, sings, 0.25) : 1)})`}><rect x={-112} y={-70} width={224} height={130} rx={24} fill={n === 3 ? (lt > sings ? "#3ccf6e" : "#ffd23f") : "#fff"} stroke={INK} strokeWidth={9} /><text y={26} fontFamily={L.font} fontSize={80} textAnchor="middle" fill={INK}>{c}</text></g>; })}
          </g>
        ),
      };
    }
    case 3: {
      const catchy = at(sc, "catchy"), hit = at(sc, "hits"), jump = at(sc, "jumps"), lp = [at(sc, "loops"), at(sc, "loops", 1), at(sc, "loops", 2)];
      const keys: [number, number][] = [[0, -150], [hit + 0.35, -32], [jump, -32], [jump + 0.35, -150], [lp[0], -32], [lp[0] + 0.15, -150], [lp[1] - 0.12, -32], [lp[1], -150], [lp[2] - 0.1, -32], [lp[2], -150], [lp[2] + 0.45, -32], [lp[2] + 0.55, -150], [lp[2] + 1, -32]];
      const deg = interpolate(lt, keys.map((k) => k[0]), keys.map((k) => k[1]), clamp), a = (deg * Math.PI) / 180;
      const back = keys.some(([k, d], n) => n && d === -150 && lt > keys[n - 1][0] && lt < k) ? 1 : 0;
      const cx = 540, cy = 1010, R = 350, n = lp.filter((v) => lt >= v).length;
      const arc = (a0: number, a1: number, r: number) => `M ${cx + r * Math.cos((a0 * Math.PI) / 180)} ${cy + r * Math.sin((a0 * Math.PI) / 180)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${cx + r * Math.cos((a1 * Math.PI) / 180)} ${cy + r * Math.sin((a1 * Math.PI) / 180)}`;
      return {
        cam: { x: 540, y: 960, s: 1 + 0.04 * n }, shake: (lt > hit + 0.3 && lt < hit + 0.55) || lp.some((v) => lt > v && lt < v + 0.2) ? 6 + 3 * n : 0,
        sfx: [[catchy, "ding"], [hit + 0.35, "boom"], [jump, "whoosh"], [lp[0], "scratch"], [lp[1], "scratch"], [lp[2], "scratch"]],
        svg: (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#ff7a59" /><Party t={t * (0.3 + n)} y={cy} />
            <circle cx={cx} cy={cy} r={410} fill="#16121c" stroke={INK} strokeWidth={12} />
            {[330, 270, 210].map((r) => <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="#33304a" strokeWidth={5} />)}
            <path d={arc(-25, 205, R)} fill="none" stroke="#4b4760" strokeWidth={36} strokeDasharray="30 26" />
            <path d={arc(-155, -28, R)} fill="none" stroke="#ffd23f" strokeWidth={44} strokeLinecap="round" opacity={lt > catchy ? 1 : 0.35} />
            {lt > catchy && <g transform={`translate(540 440) scale(${pop(lt, catchy, 0.3)})`}>{txt(0, 0, 100, "CATCHY PART", "#ffd23f")}</g>}
            {lt > catchy + 0.4 && <g opacity={0.9}>{txt(540, 1300, 120, "? ? ?", "#8d88a8")}</g>}
            <circle cx={cx} cy={cy} r={150} fill="#ff4d6d" stroke={INK} strokeWidth={9} />
            <g transform={`translate(${cx} ${cy + 34}) scale(${n ? pop(lt, lp[n - 1], 0.2) : 1})`}>{n ? txt(0, 0, 100, `x${[1, 2, 99][n - 1]}`, "#fff") : <g transform="translate(-10 0) scale(1.1)"><Note c="#fff" /></g>}</g>
            <g transform={`translate(${cx + 372 * Math.cos(a)} ${cy + 372 * Math.sin(a) - (back ? 110 : 0)}) rotate(${deg + 90}) scale(0.6)`}><g transform="translate(0 -110)"><Brain f={{ eyes: n > 1 ? "wide" : back ? "wide" : "open", mouth: back || n > 1 ? "grimace" : "grin", look: [0.9, 0], brow: n > 1 ? -14 : 4 }} arms={[60 + Math.sin(t * 20) * 40, 60 - Math.sin(t * 20) * 40]} /></g></g>
            {[0, 1].map((k) => lt >= lp[k] && <g key={k} transform={`translate(${[230, 850][k]} 1440) rotate(${[-8, 8][k]}) scale(${pop(lt, lp[k], 0.2)})`}>{txt(0, 0, 110, "LOOP!", "#fff")}</g>)}
          </g>
        ),
      };
    }
    case 4: {
      const play = at(sc, "play"), end = at(sc, "end"), fin = at(sc, "finish"), p = interpolate(lt, [play, end + 0.3], [0, 1], clamp), done = lt > fin;
      return {
        cam: { x: 540, y: 960, s: 1 + 0.05 * ramp(lt, 0, 5) }, shake: done && lt < fin + 0.3 ? 8 : 0, sfx: [[at(sc, "trick"), "ding"], [play, "pop"], [end + 0.3, "ding"], [fin, "clap"]],
        svg: (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#2fb8a6" />{done && <Party t={t} y={900} />}
            <g transform={`translate(540 ${1050 + 40 * (1 - pop(lt, 0.1))})`}>
              <rect x={-420} y={150} width={840} height={230} rx={40} fill="#fff" stroke={INK} strokeWidth={12} />
              <text y={225} fontFamily={L.font} fontSize={62} textAnchor="middle" fill={INK}>{done ? "SONG FINISHED" : "THE WHOLE SONG"}</text>
              <rect x={-360} y={268} width={720} height={44} rx={22} fill="#dfe3ee" stroke={INK} strokeWidth={8} /><rect x={-356} y={272} width={712 * p} height={36} rx={18} fill={p >= 1 ? "#3ccf6e" : "#ff4d6d"} /><circle cx={-356 + 712 * p} cy={290} r={34} fill="#ffd23f" stroke={INK} strokeWidth={8} />
            </g>
            <g transform={`translate(540 ${900 - (done ? Math.abs(Math.sin(t * 7)) * 50 : Math.sin(t * 5) * 10)}) scale(1.5)`}><Brain f={done ? { eyes: "squint", mouth: "grin", blush: 1 } : { eyes: lt > end ? "wide" : "open", mouth: "talk", open: 0.3 + 0.5 * Math.abs(Math.sin(t * 10)), look: [0, 0.7], brow: -6, blink: blink(t) }} arms={done ? [150, 150] : [100 + Math.sin(t * 8) * 30, 100 - Math.sin(t * 8) * 30]} /></g>
            {done && Array.from({ length: 44 }, (_, n) => <rect key={n} x={(n * 137) % W} y={((n * 211 + t * 620) % 1700) - 60} width={24} height={36} fill={PARTY[n % 5]} transform={`rotate(${t * 200 + n * 30} ${(n * 137) % W} ${((n * 211 + t * 620) % 1700) - 60})`} />)}
            {done && <g transform={`translate(540 530) scale(${pop(lt, fin, 0.3)}) rotate(-4)`}>{txt(0, 0, 190, "THE END!", "#ffe11a")}</g>}
          </g>
        ),
      };
    }
    case 5: {
      const gum = at(sc, "gum"), ser = at(sc, "seriously"), chew = at(sc, "chewing"), busy = at(sc, "busy"), sing = at(sc, "sing");
      const b = interpolate(lt, [gum, ser, ser + 0.06], [0, 1, 0], clamp), inside = lt > chew - 0.25;
      const m = Math.sin(t * 13);
      return {
        cam: { x: 540, y: 960, s: 1 + 0.05 * ramp(lt, 0, 6) }, shake: lt > ser && lt < ser + 0.25 ? 10 : 0, sfx: [[gum, "whoosh"], [ser, "boom"], [chew - 0.25, "whoosh"], [busy, "cringe"], [sing, "scratch"]],
        svg: !inside ? (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#ffd23f" /><Party t={t * 0.3} y={1000} />
            <g transform={`translate(540 ${930 + Math.sin(t * 5) * 8}) scale(2.3)`}><Body look={HAMADA} arms={{ l: 10, r: 10 }} /><Head look={HAMADA} f={{ eyes: lt > ser && lt < ser + 0.5 ? "wide" : "open", mouth: b > 0.05 ? "o" : m > 0 ? "flat" : "smug", open: 0.1, look: [0, b > 0.3 ? 0.9 : 0], brow: -4, blink: blink(t) }} />
              {b > 0.02 && <g transform={`translate(0 ${66 + b * 30}) scale(${b})`}><circle r={86} fill="#ff8ac0" stroke={INK} strokeWidth={7} opacity={0.95} /><ellipse cx={-30} cy={-32} rx={18} ry={12} fill="#fff" opacity={0.8} transform="rotate(-30 -30 -32)" /></g>}
              {lt > ser && lt < ser + 0.9 && <path d="M -56 34 Q -20 10 0 40 Q 30 8 58 44 Q 70 92 20 88 Q -14 104 -46 84 Q -72 66 -56 34 Z" fill="#ff8ac0" stroke={INK} strokeWidth={6} />}</g>
            {lt > gum && <g transform={`translate(540 520) scale(${pop(lt, gum, 0.3)}) rotate(-4)`}>{txt(0, 0, 170, lt > ser ? "POP!" : "CHEW GUM?", lt > ser ? "#ff4d6d" : "#fff")}</g>}
          </g>
        ) : (
          <g>
            <rect x={-100} y={-100} width={1300} height={2200} fill="#4b3a78" />{Array.from({ length: 8 }, (_, n) => <rect key={n} x={n * 160 - 60} y={-100} width={70} height={2200} fill="#55438a" />)}
            <g transform={`translate(540 ${1000 + Math.sin(t * 5) * 8}) scale(1.9)`}><Brain f={{ eyes: lt > busy ? "wide" : "half", mouth: "flat", brow: lt > busy ? -14 : 0, look: [Math.sin(t * 4) * 0.6, 0], blink: blink(t) }} arms={[60 + m * 20, 60 - m * 20]} />
              <g transform={`translate(0 52) scale(${1 + 0.1 * m} ${1 - 0.1 * m})`}><ellipse rx={58} ry={34} fill="#ff8ac0" stroke={INK} strokeWidth={7} /><path d="M -34 -4 Q 0 14 34 -4" stroke="#d4578f" strokeWidth={7} fill="none" strokeLinecap="round" /></g>
              <g transform="translate(0 0)"><Cans /></g></g>
            {lt > busy && <g transform={`translate(${880 + Math.sin(t * 5) * 8} 720) scale(${1.4 * pop(lt, busy, 0.25)})`}><Note c="#fff" /><path d="M -56 -100 L 76 50 M 76 -100 L -56 50" stroke="#ff4d4d" strokeWidth={14} strokeLinecap="round" /></g>}
            <g transform={`translate(540 460) scale(${pop(lt, chew, 0.3)})`}>{txt(0, 0, 130, lt > sing ? "CAN'T SING!" : lt > busy ? "TOO BUSY!" : "CHEWING...", "#ff8ac0")}</g>
          </g>
        ),
      };
    }
    default: {
      const sil = at(sc, "silence"), wait = at(sc, "wait"), hear = at(sc, "hear"), oh = at(sc, "oh"), back = lt > oh, beat = Math.abs(Math.sin(t * 8));
      return {
        cam: back ? { x: 540, y: 960, s: 1.06 + 0.03 * beat } : { x: 540, y: 960, s: 1 + 0.1 * ramp(lt, wait, oh) }, shake: back && lt < oh + 0.5 ? 14 : back ? 3 : 0,
        sfx: [[sil, "ding"], [wait, "scratch"], [hear, "pop"], [oh, "boom"], [oh + 0.2, "cringe"]],
        svg: back ? (
          <g>
            <Living /><rect x={-100} y={-200} width={1300} height={2300} fill="#1a1040" opacity={0.6} /><Party t={t} />
            <g transform={`translate(540 ${1250 + beat * 10}) rotate(${Math.sin(t * 8) * 3}) scale(1.75)`}><Body look={HAMADA} arms={CLUTCH} /><Head look={HAMADA} f={{ eyes: "wide", mouth: "grimace", brow: -18 }} /><Sweat x={120} y={-80} k={(t * 0.9) % 1} /></g>
            <g transform={`translate(540 ${1500 - 700 * pop(lt, oh, 0.35)})`}><DJ t={t} /></g><Notes t={t} y={860} r={450} />
          </g>
        ) : (
          <g>
            <Living /><rect x={-100} y={-200} width={1300} height={2300} fill="#bfe9ff" opacity={0.35} />
            <g transform={`translate(540 ${1060 + Math.sin(t * 2) * 10}) scale(1.45)`}><Body look={HAMADA} arms={lt > wait ? { l: 20, r: 20 } : { l: 70, r: 70, lf: 70, rf: 70 }} /><Head look={HAMADA} f={lt > wait ? { eyes: "wide", mouth: lt > hear ? "o" : "flat", open: 0.2, brow: -12, look: [lt > hear ? -0.9 : 0, -0.3] } : { eyes: "closed", mouth: "smile", blush: 0.6 }} /></g>
            {lt > sil && lt < wait && <g transform={`translate(540 560) scale(${pop(lt, sil, 0.3)})`}>{txt(0, 0, 130, "SILENCE...", "#fff")}</g>}
            {lt > hear && <g transform={`translate(${180 + (lt - hear) * 160} ${900 + Math.sin(t * 6) * 26}) rotate(${Math.sin(t * 8) * 14}) scale(1.5)`}><Note c="#ff4d6d" /></g>}
          </g>
        ),
        over: back ? <><rect width={W} height={H} fill="#fff" opacity={flash(lt, oh)} /></> : undefined,
      };
    }
  }
}

export const Earworm: React.FC<{ tl: Timeline; story: string }> = ({ tl, story }) => {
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
