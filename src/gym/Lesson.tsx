// Educational gym videos: three mistakes and their fixes, wrong vs right, one 4 s beat per narration line.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Person, Pose, REST, Skin, V3, cl, mix, seg } from "../whatif3d/Rig";
import { Cam, Caps, TL, fontFamily } from "../whatif3d/GravityDouble";
import { Gym } from "./GymChat";

const W = 1080, H = 1920, STEP = 4;
export type Kind = "squat" | "pushup" | "curl" | "lunge" | "press" | "lateral" | "rdl" | "plank" | "row" | "frontraise";
type Info = { title: [string, string, string]; muscle: string; labels: [string, string][]; yaw: number[]; cam: [V3, V3] };
export const LESSONS: Record<Kind, Info> = {
  squat: { title: ["3 mistakes that", "RUIN", "your SQUAT"], muscle: "QUADS + GLUTES", labels: [["KNEES CAVE IN", "KNEES OUT"], ["HEELS COME UP", "FEET FLAT"], ["HALF SQUATS", "FULL DEPTH"]], yaw: [0.15, 0.1, 0.1, 1.1, 1.1, 0.9, 0.9, 0.5], cam: [[0, 1.3, 4.8], [0, 1.22, 0]] },
  pushup: { title: ["3 mistakes that", "RUIN", "your PUSH-UP"], muscle: "CHEST + TRICEPS", labels: [["ELBOWS FLARE", "ELBOWS BACK"], ["HIPS SAG", "STRAIGHT LINE"], ["HALF REPS", "FULL REPS"]], yaw: [0.9, 0.35, 0.35, 1.2, 1.2, 1.05, 1.05, 0.9], cam: [[0.05, 1.35, 4.9], [0.0, 0.62, 0]] },
  curl: { title: ["3 mistakes that", "RUIN", "your CURLS"], muscle: "BICEPS", labels: [["BODY SWINGS", "BODY STILL"], ["ELBOWS DRIFT", "ELBOWS PINNED"], ["DROPPING IT", "SLOW DOWN"]], yaw: [0.9, 1.0, 0.8, 1.15, 1.0, 0.7, 0.7, 0.4], cam: [[0, 1.5, 4.4], [0, 1.22, 0]] },
  lunge: { title: ["3 mistakes that", "RUIN", "your LUNGE"], muscle: "QUADS + GLUTES", labels: [["KNEE CAVES IN", "KNEE OVER TOES"], ["LEANING OVER", "CHEST TALL"], ["STEPS TOO SHORT", "DROP IT DOWN"]], yaw: [0.2, 0.2, 0.2, 1.15, 1.15, 1.0, 1.0, 0.6], cam: [[0, 1.2, 5.0], [0, 0.95, 0]] },
  press: { title: ["3 mistakes that", "RUIN", "your PRESS"], muscle: "SHOULDERS", labels: [["ARCHING YOUR BACK", "RIBS DOWN, BRACED"], ["PRESSING OUT FRONT", "DRIVE STRAIGHT UP"], ["STOPPING HALFWAY", "LOCK OUT ON TOP"]], yaw: [1.35, 1.35, 0.8, 1.4, 0.8, 1.25, 0.6, 0.35], cam: [[0, 1.55, 5.2], [0, 1.15, 0]] },
  lateral: { title: ["3 mistakes that", "RUIN", "your LATERAL RAISE"], muscle: "SIDE DELTS", labels: [["SWINGING YOUR BODY", "KEEP IT STILL"], ["RAISING TOO HIGH", "STOP AT SHOULDERS"], ["ELBOWS COLLAPSE", "SOFT, FIXED BEND"]], yaw: [0.4, 0.6, 0.2, 0.1, 0.1, 0.5, 0.45, 0.2], cam: [[0, 1.4, 5.4], [0, 1.12, 0]] },
  rdl: { title: ["3 mistakes that", "RUIN", "your RDL"], muscle: "HAMSTRINGS + GLUTES", labels: [["ROUNDING YOUR BACK", "FLAT BACK"], ["SQUATTING IT DOWN", "PUSH HIPS BACK"], ["LEANING BACK ON TOP", "STAND TALL"]], yaw: [0.25, 1.3, 0.85, 1.3, 0.85, 1.3, 0.85, 0.4], cam: [[0, 1.25, 5.2], [0, 1.05, 0]] },
  plank: { title: ["3 mistakes that", "RUIN", "your PLANK"], muscle: "CORE + ABS", labels: [["HIPS SAG DOWN", "STRAIGHT LINE"], ["HIPS PIKE UP", "DROP THE HIPS"], ["HEAD DROPS OR CRANES", "LONG NECK"]], yaw: [0.9, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.9], cam: [[0.05, 1.35, 5.1], [0.0, 0.52, 0]] },
  row: { title: ["3 mistakes that", "RUIN", "your ROW"], muscle: "BACK + LATS", labels: [["ROUNDING YOUR BACK", "FLAT BACK, CHEST UP"], ["SWINGING THE WEIGHT", "ROW WITH CONTROL"], ["SHORT, HALF REPS", "PULL TO YOUR WAIST"]], yaw: [0.5, 1.2, 0.9, 1.2, 0.9, 1.2, 0.9, 0.5], cam: [[0, 1.2, 5.2], [0, 0.95, 0]] },
  frontraise: { title: ["3 mistakes that", "RUIN", "your FRONT RAISE"], muscle: "FRONT DELTS", labels: [["SWINGING YOUR BODY", "KEEP IT STRICT"], ["HEAVING TOO HIGH", "STOP AT SHOULDERS"], ["BENDING YOUR ELBOWS", "ARMS STAY LONG"]], yaw: [0.5, 1.2, 0.9, 1.2, 0.9, 1.2, 0.9, 0.5], cam: [[0, 1.45, 5.3], [0, 1.15, 0]] },
};
const SK: Skin = { skin: "#d79b6c", hair: "#22160f", top: "#2f6df0", pants: "#20242e", shoe: "#ffd23f", buff: 0.8, tank: true };

const Plate: React.FC<{ x: number; r: number; w?: number; c: string }> = ({ x, r, w = 0.05, c }) => (
  <mesh position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[r, r, w, 30]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>
);
const Rod: React.FC<{ l: number; r: number }> = ({ l, r }) => (
  <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[r, r, l, 14]} /><meshStandardMaterial color="#cfd5de" metalness={0.6} roughness={0.3} /></mesh>
);
const Barbell: React.FC = () => <group position={[0, 0.53, -0.1]}><Rod l={1.5} r={0.016} />{[-1, 1].map((s) => <React.Fragment key={s}><Plate x={s * 0.62} r={0.21} c="#e5484d" /><Plate x={s * 0.68} r={0.16} c="#f4a51c" /></React.Fragment>)}</group>;
const Dumbbell: React.FC = () => <group><Rod l={0.22} r={0.02} />{[-1, 1].map((s) => <Plate key={s} x={s * 0.12} r={0.085} w={0.09} c="#e5484d" />)}</group>;

type Move = { pose: Pose; pos: V3; rx: number; mark: V3 };
// bad: 0 = good form, 1..3 = which mistake; lt = time inside the beat
const squat = (lt: number, bad: number): Move => {
  let s = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2 + Math.PI * 0.35);
  if (bad === 3) s *= 0.36;
  const back = 0.24 * s, shake = bad ? 0.006 * Math.sin(lt * 40) : 0;
  const pose: Pose = { ...REST, hipY: 0.9 - 0.42 * s, lean: 0.62 * s + (bad === 2 ? 0.16 * s : 0), headPitch: -0.45 * s, footL: [bad === 2 ? 0.055 * s : 0, back], footR: [bad === 2 ? 0.055 * s : 0, back],
    kneeIn: bad === 1 ? 0.12 * s + shake : -0.05 * s, heel: bad === 2 ? 0.5 * s : 0, handL: [-0.4, 0.53, -0.05], handR: [0.4, 0.53, -0.05], poleL: [-0.3, -1, -0.4], poleR: [0.3, -1, -0.4],
    eyes: 1 - 0.4 * s, brow: bad ? 1 : 0.5, mouth: s > 0.4 ? "grit" : "flat" };
  return { pose, pos: [0, 0, -back], rx: 0, mark: bad === 1 ? [0, 0.48, 0.3] : bad === 2 ? [0, 0.16, 0.1] : [0, 0.75, 0] };
};
const pushup = (lt: number, bad: number): Move => {
  let d = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2 + Math.PI * 0.3);
  if (bad === 3) d *= 0.32;
  const hipY = 0.94, up = 0.17, l = bad === 2 ? -0.42 - 0.1 * d : 0, h = 0.6 - 0.36 * d;
  const sy = hipY + 0.47 * Math.cos(l), sz = 0.47 * Math.sin(l), height = (th: number) => up + sy * Math.cos(th) - sz * Math.sin(th);
  let a = 0.6, b = 2; // body angle that puts the shoulders at height h
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (height(m) > h) a = m; else b = m; }
  const th = a, c = Math.cos(th), s = Math.sin(th), Y = 0.05 - up, Z = 1.33;
  const y = Y * c + Z * s - hipY, z = -Y * s + Z * c, hy = y * Math.cos(l) + z * Math.sin(l), hz = -y * Math.sin(l) + z * Math.cos(l), hx = bad === 1 ? 0.46 : 0.31;
  const pole = (q: number): V3 => (bad === 1 ? [q, 0.25, 0] : [q * 0.55, -1, 0]);
  return { pose: { ...REST, hipY, lean: l, headPitch: -0.55, handL: [-hx, hy, hz], handR: [hx, hy, hz], poleL: pole(-1), poleR: pole(1), eyes: 1 - 0.3 * d, brow: bad ? 1 : 0.5, mouth: d > 0.4 ? "grit" : "flat" },
    pos: [0, up, -0.92], rx: th, mark: bad === 1 ? [0.42, 0.3, 0.4] : bad === 2 ? [0, 0.3, -0.05] : [0, 0.55, 0.45] };
};
const curl = (lt: number, bad: number): Move => {
  const u = (lt % 2) / 2, v = (lt % 4) / 4;
  const e = bad === 3 ? (u < 0.6 ? seg(u, 0, 0.55) : 1 - cl((u - 0.6) / 0.1) ** 2 + 0.08 * Math.exp(-(u - 0.7) * 20) * Math.max(0, Math.sin((u - 0.7) * 60)) * (u > 0.7 ? 1 : 0)) : bad ? 0.5 - 0.5 * Math.cos(u * Math.PI * 2) : v < 0.35 ? seg(v, 0, 0.33) : 1 - seg(v, 0.38, 0.98);
  const pitch = bad === 2 ? 0.05 + 0.85 * e : 0.05, A = { pitch, out: 0.12, elbow: 0.15 + 2.15 * e };
  return { pose: { ...REST, hipY: 0.885 - (bad === 1 ? 0.03 * Math.sin(u * Math.PI * 2) : 0), lean: bad === 1 ? 0.22 - 0.55 * e : 0, headPitch: bad === 1 ? -0.2 * e : 0.05, armL: A, armR: A, eyes: 1 - 0.3 * e, brow: bad ? 1 : 0.4, mouth: e > 0.45 ? "grit" : "flat" },
    pos: [0, 0, 0], rx: 0, mark: bad === 1 ? [0, 1.05, -0.1] : bad === 2 ? [0.15, 1.1, 0.2] : [0.15, 1.0, 0.25] };
};
const lunge = (lt: number, bad: number): Move => {
  let s = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2 + Math.PI * 0.35); // 0 standing -> 1 deep
  if (bad === 3) s *= 0.4; // steps too short / shallow
  const shake = bad ? 0.006 * Math.sin(lt * 40) : 0, stance = 0.5;
  const A = { pitch: 0.15, out: 0.08, elbow: 0.6 }; // arms relaxed at the sides
  const pose: Pose = { ...REST, hipY: 0.92 - 0.4 * s, lean: (bad === 2 ? 0.6 : 0.12) * s,
    headPitch: (bad === 2 ? -0.45 : -0.12) * s, footR: [0, stance], footL: [0, -stance], heel: 0,
    kneeIn: bad === 1 ? 0.13 * s + shake : -0.02 * s, armL: A, armR: A,
    eyes: 1 - 0.3 * s, brow: bad ? 1 : 0.5, mouth: s > 0.4 ? "grit" : "flat" };
  return { pose, pos: [0, 0, 0], rx: 0, mark: bad === 1 ? [0.11, 0.4, 0.33] : bad === 2 ? [0, 0.95, 0.12] : [0, 0.42, 0.3] };
};
const press = (lt: number, bad: number): Move => {
  let e = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2); // 0 racked at the shoulders -> 1 locked overhead
  if (bad === 3) e *= 0.5; // half reps, never locks out
  const fwd = bad === 2 ? 0.26 * e : 0, arch = bad === 1 ? 0.42 * e : 0, shake = bad ? 0.005 * Math.sin(lt * 40) : 0;
  const hy = 0.52 + 0.5 * e, hx = 0.42 - 0.16 * e + shake, hz = 0.14 - 0.14 * e + fwd;
  const pose: Pose = { ...REST, hipY: 0.9, lean: -arch, headPitch: bad === 1 ? -0.3 * e : bad === 2 ? 0.12 * e : 0.03,
    handL: [-hx, hy, hz], handR: [hx, hy, hz], poleL: [-1, -0.6, 0.3], poleR: [1, -0.6, 0.3],
    eyes: 1 - 0.3 * e, brow: bad ? 1 : 0.45, mouth: e > 0.5 ? "grit" : "flat" };
  return { pose, pos: [0, 0, 0], rx: 0, mark: bad === 1 ? [0, 1.0, -0.28] : bad === 2 ? [0, hy, 0.34] : [0, 1.05, 0] };
};
const lateral = (lt: number, bad: number): Move => {
  let e = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2); // 0 arms down at the sides -> 1 raised to shoulder height
  const shake = bad ? 0.006 * Math.sin(lt * 40) : 0;
  const top = bad === 2 ? 2.02 : 1.5; // mistake 2 overshoots past shoulder height
  const out = 0.12 + (top - 0.12) * e + shake; // shoulder abduction
  const elbow = bad === 3 ? 0.3 + 1.1 * e : 0.24; // mistake 3: elbows collapse and fold in
  const A = { pitch: 0.12, out, elbow }; // slight forward (scapular plane)
  const lean = bad === 1 ? -0.17 * e : 0, bob = bad === 1 ? 0.03 * Math.sin((lt / 2) * Math.PI * 2) : 0; // mistake 1: heave the body
  const pose: Pose = { ...REST, hipY: 0.9 + bob, lean, headPitch: bad === 1 ? -0.12 * e : 0.03,
    armL: A, armR: A, footL: [0, 0], footR: [0, 0],
    eyes: 1 - 0.3 * e, brow: bad ? 1 : 0.4, mouth: e > 0.5 ? "grit" : "flat" };
  return { pose, pos: [0, 0, 0], rx: 0, mark: bad === 1 ? [0, 1.05, 0.26] : bad === 2 ? [0.68, 1.56, 0] : [0.5, 1.2, 0.08] };
};
const rdl = (lt: number, bad: number): Move => {
  const e = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2); // 0 standing tall -> 1 hinged at the bottom
  const shake = bad ? 0.006 * Math.sin(lt * 40) : 0;
  // good form: big hip hinge, soft knees; mistake 2 squats it (deep knee bend, little hinge)
  const lean = (bad === 2 ? 0.5 : 1.12) * e + (bad === 1 ? 0.2 * e : 0) - (bad === 3 ? 0.34 * (1 - e) : 0) + shake;
  const drop = (bad === 2 ? 0.4 : 0.12) * e; // hip height drop (knee bend)
  const back = 0.34 * e * (bad === 2 ? 0.25 : 1); // hips travel back on the hinge, barely when squatting
  const headPitch = (bad === 1 ? -0.72 : -0.16) * e - (bad === 3 ? 0.14 * (1 - e) : 0);
  const A = { pitch: lean, out: 0.12, elbow: 0.12 }; // arms hang straight with the dumbbells, tracking the torso tilt
  const pose: Pose = { ...REST, hipY: 0.9 - drop, lean, headPitch, footL: [0, 0], footR: [0, 0], kneeIn: -0.03 * e, heel: 0,
    armL: A, armR: A, eyes: 1 - 0.3 * e, brow: bad ? 1 : 0.4, mouth: e > 0.45 ? "grit" : "flat" };
  return { pose, pos: [0, 0, -back], rx: 0, mark: bad === 1 ? [0, 1.02, -0.26] : bad === 2 ? [0, 0.5, 0.24] : [0, 1.08, -0.2] };
};

const plank = (lt: number, bad: number): Move => {
  // Forearm plank, built on the push-up rig: a prone body pivoted at the hips, hands/forearms planted.
  // Static hold, so instead of a rep we add a slow breathing bob (good) and a tremor when the form is wrong.
  const breath = 0.5 + 0.5 * Math.cos((lt / 2) * Math.PI * 2), shake = bad ? 0.006 * Math.sin(lt * 34) : 0;
  const hipY = 0.94, up = 0.17;
  // l bends the torso at the hips: bad 1 sags the hips below the line (negative), bad 2 pikes them up (positive). good/3 stay flat.
  const l = (bad === 1 ? -0.6 : bad === 2 ? 0.66 : 0) + shake + 0.02 * breath;
  const h = bad === 1 ? 0.3 : 0.42; // shoulder height off the floor; sag drops the whole front end, good/others sit flat and higher
  const sy = hipY + 0.47 * Math.cos(l), sz = 0.47 * Math.sin(l), height = (th: number) => up + sy * Math.cos(th) - sz * Math.sin(th);
  let a = 0.6, b = 2; // body angle that puts the shoulders at height h
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (height(m) > h) a = m; else b = m; }
  const th = a, c = Math.cos(th), s = Math.sin(th), Y = 0.05 - up, Z = 1.33;
  const y = Y * c + Z * s - hipY, z = -Y * s + Z * c, hy = y * Math.cos(l) + z * Math.sin(l), hz = -y * Math.sin(l) + z * Math.cos(l), hx = 0.3;
  // bad 3: head drops toward the floor / cranes down. good & others: long neck, eyes just past the hands.
  const headPitch = (bad === 3 ? -0.95 : -0.5) + 0.03 * breath;
  return { pose: { ...REST, hipY, lean: l, headPitch, handL: [-hx, hy, hz], handR: [hx, hy, hz], poleL: [-0.55, -1, 0], poleR: [0.55, -1, 0],
    eyes: bad ? 0.85 : 1, brow: bad ? 1 : 0.4, mouth: bad ? "grit" : "flat" },
    pos: [0, up, -0.92], rx: th, mark: bad === 1 ? [0, 0.12, -0.05] : bad === 2 ? [0, 0.6, -0.1] : [0.42, 0.3, 0.4] };
};

const row = (lt: number, bad: number): Move => {
  // Bent-over dumbbell row: a held hip hinge; the torso stays still while the arms pull the dumbbells up to the waist.
  let e = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2); // 0 arms hang extended -> 1 pulled to the waist
  if (bad === 3) e *= 0.42; // short, half reps: never reaches the waist
  const swing = bad === 2 ? Math.sin((lt / 2) * Math.PI * 2) : 0; // mistake 2: heave the torso with momentum
  const shake = bad ? 0.006 * Math.sin(lt * 40) : 0;
  const round = bad === 1 ? 0.14 : 0; // mistake 1: slump / round the back
  const lean = 0.98 + round + 0.16 * swing + shake; // held hinge, ~55deg
  const hipY = 0.86 + 0.03 * swing;
  const back = 0.3; // hips pushed back on the hinge
  const headPitch = bad === 1 ? -0.85 : -0.22; // rounded back drops the head; good form = neutral, long neck
  // arm hangs vertical when pitch tracks the torso lean; pulling drives the shoulder back and folds the elbow
  const A = { pitch: lean - 0.95 * e, out: 0.14 + 0.18 * e, elbow: 0.28 + 1.5 * e };
  const pose: Pose = { ...REST, hipY, lean, headPitch, footL: [0, 0], footR: [0, 0], kneeIn: -0.03, heel: 0,
    armL: A, armR: A, eyes: 1 - 0.3 * e, brow: bad ? 1 : 0.4, mouth: e > 0.5 ? "grit" : "flat" };
  return { pose, pos: [0, 0, -back], rx: 0, mark: bad === 1 ? [0, 1.0, -0.18] : bad === 2 ? [0, 0.52, 0.14] : [0.28, 0.42, 0.34] };
};

const frontraise = (lt: number, bad: number): Move => {
  // Standing dumbbell front raise: arms sweep forward (sagittal plane) up to shoulder height, then lower.
  let e = 0.5 - 0.5 * Math.cos((lt / 2) * Math.PI * 2); // 0 arms down at the sides -> 1 raised in front to shoulder height
  const shake = bad ? 0.006 * Math.sin(lt * 40) : 0;
  const top = bad === 2 ? 2.15 : 1.5; // mistake 2: heaves the weights well above shoulder height
  const pitch = 0.1 + (top - 0.1) * e + shake; // forward shoulder flexion
  const elbow = bad === 3 ? 0.24 + 1.05 * e : 0.24; // mistake 3: elbows bend to cheat the weight up; good form stays long
  const A = { pitch, out: 0.14, elbow };
  const lean = bad === 1 ? -0.2 * e : 0, bob = bad === 1 ? 0.035 * Math.sin((lt / 2) * Math.PI * 2) : 0; // mistake 1: heave the body back for momentum
  const pose: Pose = { ...REST, hipY: 0.9 + bob, lean, headPitch: bad === 1 ? -0.12 * e : 0.03,
    armL: A, armR: A, footL: [0, 0], footR: [0, 0],
    eyes: 1 - 0.3 * e, brow: bad ? 1 : 0.4, mouth: e > 0.5 ? "grit" : "flat" };
  return { pose, pos: [0, 0, 0], rx: 0, mark: bad === 1 ? [0, 0.95, 0.24] : bad === 2 ? [0, 1.62, 0.34] : [0.22, 1.12, 0.36] };
};

export const Lesson: React.FC<{ kind: Kind; tl: TL }> = ({ kind, tl }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, info = LESSONS[kind];
  const b = Math.min(7, Math.floor(t / STEP)), lt = t - b * STEP, n = Math.ceil(b / 2), bad = b === 0 ? 1 : b % 2 && b < 7 ? n : 0;
  const m = (kind === "squat" ? squat : kind === "pushup" ? pushup : kind === "curl" ? curl : kind === "lunge" ? lunge : kind === "press" ? press : kind === "lateral" ? lateral : kind === "rdl" ? rdl : kind === "plank" ? plank : kind === "row" ? row : frontraise)(lt, bad);
  const yaw = mix(info.yaw[Math.max(0, b - 1)], info.yaw[b], b === 0 ? 1 : seg(lt, 0, 0.5)), pulse = 0.5 + 0.5 * Math.sin(t * 7), on = bad ? 0 : seg(lt, 0.1, 0.5);
  const hot = (base: string) => "#" + new THREE.Color(base).lerp(new THREE.Color("#ff4a1c"), on * (0.55 + 0.45 * pulse)).getHexString();
  const k: Skin = { ...SK, ...(kind === "squat" || kind === "lunge" || kind === "rdl" ? { thigh: hot(SK.pants) } : kind === "plank" ? { top: hot(SK.top), chest: hot(SK.top) } : kind === "row" ? { top: hot(SK.top), chest: hot(SK.top), arm: hot(SK.skin) } : kind === "pushup" || kind === "press" ? { chest: hot(SK.top), arm: hot(SK.skin) } : { arm: hot(SK.skin) }) };
  const col = bad ? "#e5313b" : "#19b45a", z = 1 - 0.05 * seg(lt, 0, 4), hit = b > 0 ? Math.max(0, 1 - lt / 0.2) : 0, sh = bad && b > 0 && lt < 0.3 ? Math.sin(t * 90) * 10 : 0;
  const [cp, cl0] = info.cam, pop = seg(lt, 0, 0.18);
  return (
    <AbsoluteFill style={{ background: "#14161d", fontFamily, color: "#fff" }}>
      <AbsoluteFill style={{ transform: `translateX(${sh}px)` }}>
        <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }}>
          <Cam pos={[cp[0], cp[1], cp[2] * z]} look={cl0} fov={40} />
          <color attach="background" args={["#20242f"]} />
          <hemisphereLight args={["#ffffff", "#6a7088", 1.8]} />
          <directionalLight position={[2.5, 4.5, 4]} intensity={3} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-2} />
          <pointLight position={[-2.5, 2, -1]} intensity={10} color={bad ? "#ff3b3b" : "#36e07a"} /><pointLight position={[2.5, 2, -1]} intensity={10} color={bad ? "#ff3b3b" : "#36e07a"} />
          <Gym />
          <group rotation={[0, yaw, 0]}>
            <group position={m.pos}><group rotation={[m.rx, 0, 0]}>
              <Person p={m.pose} k={k} torso={kind === "squat" ? <Barbell /> : undefined} itemL={kind === "curl" || kind === "press" || kind === "lateral" || kind === "rdl" || kind === "row" || kind === "frontraise" ? <Dumbbell /> : undefined} itemR={kind === "curl" || kind === "press" || kind === "lateral" || kind === "rdl" || kind === "row" || kind === "frontraise" ? <Dumbbell /> : undefined} />
            </group></group>
            {bad > 0 && b > 0 && <group position={m.mark} rotation={[0, -yaw, 0]} scale={1 + 0.12 * pulse}><mesh renderOrder={9}><torusGeometry args={[0.3, 0.022, 10, 48]} /><meshBasicMaterial color="#ff2d38" depthTest={false} transparent /></mesh></group>}
          </group>
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 66%, rgba(0,0,0,.5))" }} />
      {b === 0 ? (
        <div style={{ position: "absolute", top: 150, width: W, textAlign: "center", fontWeight: 900, textShadow: "0 6px 0 rgba(0,0,0,.5)", transform: `scale(${1 + 0.06 * Math.max(0, 1 - t / 0.25)})` }}>
          <div style={{ fontSize: 80, lineHeight: 1.1 }}>{info.title[0]}</div>
          <div style={{ display: "inline-block", background: "#ffd21f", color: "#14110a", fontSize: 128, lineHeight: 1, padding: "8px 40px 16px", borderRadius: 16, transform: "rotate(-3deg)", margin: "14px 0", textShadow: "none", boxShadow: "0 10px 0 rgba(0,0,0,.35)" }}>{info.title[1]}</div>
          <div style={{ fontSize: 96, lineHeight: 1.05 }}>{info.title[2]}</div>
        </div>
      ) : b < 7 ? (
        <div style={{ position: "absolute", top: 170, width: W, textAlign: "center", fontWeight: 900, transform: `scale(${0.7 + 0.3 * pop})`, opacity: pop }}>
          <div style={{ display: "inline-block", background: col, fontSize: 60, padding: "10px 34px 14px", borderRadius: 18 }}>{bad ? `✗ MISTAKE ${n}` : "✓ DO THIS"}</div>
          <div style={{ fontSize: 88, lineHeight: 1.1, marginTop: 18, textShadow: "0 6px 0 rgba(0,0,0,.5)" }}>{info.labels[n - 1][bad ? 0 : 1]}</div>
          {!bad && <div style={{ fontSize: 40, marginTop: 10, color: "#ffb27a", textShadow: "0 3px 10px #000" }}>WORKING: {info.muscle}</div>}
        </div>
      ) : (
        <div style={{ position: "absolute", top: 190, width: W, textAlign: "center", fontWeight: 900, textShadow: "0 6px 0 rgba(0,0,0,.5)" }}>
          {info.labels.map(([, g], i) => <div key={i} style={{ fontSize: 72, lineHeight: 1.3, opacity: seg(lt, i * 0.3, i * 0.3 + 0.2) }}><span style={{ color: "#3fe083" }}>✓</span> {g}</div>)}
        </div>
      )}
      <Caps t={t} tl={tl} />
      <AbsoluteFill style={{ background: bad ? "#ff2d38" : "#36e07a", opacity: hit * 0.3 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, height: 14, width: `${(t / (8 * STEP)) * 100}%`, background: "#ffd21f" }} />
      <Audio src={staticFile("doorway/music.wav")} volume={0.12} loop />
      {tl.scenes.map((s) => <Sequence key={s.n} from={Math.round(s.start * fps)}><Audio src={staticFile(`${kind}/vo_${s.n}.mp3`)} /></Sequence>)}
      {[1, 3, 5].map((i) => <Sequence key={i} from={i * STEP * fps}><Audio src={staticFile("sfx/boom.wav")} volume={0.45} /></Sequence>)}
      {[2, 4, 6].map((i) => <Sequence key={i} from={i * STEP * fps}><Audio src={staticFile("sfx/ding.wav")} volume={0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};
