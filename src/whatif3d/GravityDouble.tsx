// "What if gravity doubled every 5 seconds?": 3D What If, all code-drawn.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import * as THREE from "three";
import { Arm, Person, Pose, REST, Skin, V3, cl, mix, mix3, rnd, seg, useTex, walk } from "./Rig";

export const { fontFamily } = loadFont("normal", { weights: ["700", "900"], subsets: ["latin"] });
export const W = 1080, H = 1920, STEP = 5;
export type TL = { title: string; fps: number; total: number; frames: number; scenes: { n: number; start: number; words: { w: string; s: number; e: number }[] }[] };
const GS = [1, 2, 4, 8, 16, 32, 64, 128];
export const HERO: Skin = { skin: "#eab78c", hair: "#3a2418", top: "#ff8a1e", pants: "#30405f", shoe: "#e5484d" };
const REWIND = 2.1; // the climax plays until here, then time rewinds to 1 g
const END = 3.7; // where the hero ends up along the sidewalk

export const Cam: React.FC<{ pos: V3; look: V3; fov?: number; near?: number }> = ({ pos, look, fov = 40, near = 0.05 }) => {
  const cam = useThree().camera as THREE.PerspectiveCamera;
  cam.fov = fov; cam.aspect = W / H; cam.near = near; cam.far = 300;
  cam.position.set(...pos); cam.lookAt(new THREE.Vector3(...look));
  cam.updateProjectionMatrix();
  return null;
};
export const Box: React.FC<{ p: V3; s: V3; c: string; rot?: V3; r?: number }> = ({ p, s, c, rot, r = 0.8 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={r} /></mesh>
);

// ---------- the street ----------
export const Building: React.FC<{ p: V3; w: number; h: number; d: number; c: string; n: number; dmg: number }> = ({ p, w, h, d, c, n, dmg }) => {
  const tex = useTex(256, 512, (g) => {
    g.fillStyle = c; g.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 5; x++) {
      g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(12 + x * 49, 14 + y * 50, 36, 34);
      g.fillStyle = rnd(n * 50 + y * 7 + x) > 0.7 ? "#ffe2a0" : "#6f97b8"; g.fillRect(14 + x * 49, 16 + y * 50, 32, 30);
      g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.moveTo(14 + x * 49, 46 + y * 50); g.lineTo(30 + x * 49, 16 + y * 50); g.lineTo(38 + x * 49, 16 + y * 50); g.lineTo(22 + x * 49, 46 + y * 50); g.fill();
    }
  });
  const sink = dmg * (0.12 + 0.2 * rnd(n + 3)), tilt = dmg * (rnd(n + 9) - 0.5) * 0.22;
  return (
    <group position={[p[0], p[1] - sink * h, p[2]]} rotation={[tilt * 0.5, 0, tilt]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
      <Box p={[0, h + 0.12, 0]} s={[w + 0.25, 0.28, d + 0.25]} c="#4b4a55" />
      <Box p={[w * 0.2, h + 0.6, d * 0.15]} s={[w * 0.25, 0.8, d * 0.2]} c="#6a6872" />
    </group>
  );
};
export const PAL = ["#c9745a", "#d8b48a", "#8aa4b8", "#b99ac0", "#a9b58f", "#d1906a"];
export const City: React.FC<{ dmg: number }> = ({ dmg }) => (
  <>
    {Array.from({ length: 9 }, (_, i) => (
      <React.Fragment key={i}>
        <Building n={i} p={[-5.3 - rnd(i) * 0.5, 0, -24 + i * 5.2]} w={4.6} h={8 + rnd(i + 20) * 8} d={4.9} c={PAL[i % 6]} dmg={dmg} />
        <Building n={i + 40} p={[12.6 + rnd(i + 5), 0, -24 + i * 5.2]} w={4.6} h={9 + rnd(i + 30) * 9} d={4.9} c={PAL[(i + 3) % 6]} dmg={dmg} />
      </React.Fragment>
    ))}
    {Array.from({ length: 5 }, (_, i) => <Building key={i} n={i + 80} p={[-6 + i * 5.2, 0, -32]} w={5} h={13 + rnd(i + 60) * 9} d={4} c={PAL[(i + 1) % 6]} dmg={dmg} />)}
  </>
);
export const Street: React.FC<{ dmg: number; bow: number; trees?: boolean }> = ({ dmg, bow, trees = true }) => {
  const road = useTex(512, 1024, (g) => {
    g.fillStyle = "#4a4d57"; g.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 5000; i++) { g.fillStyle = rnd(i) > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; g.fillRect(rnd(i + 0.3) * 512, rnd(i + 0.7) * 1024, 3, 3); }
    g.fillStyle = "#f2d16b"; for (let y = 0; y < 1024; y += 128) g.fillRect(250, y + 20, 12, 70);
  });
  road.wrapS = road.wrapT = THREE.RepeatWrapping; road.repeat.set(1, 6);
  const cracks = useTex(1024, 1024, (g) => {
    g.lineJoin = "round"; g.lineCap = "round";
    for (let b = 0; b < 16; b++) {
      let a = (b / 16) * Math.PI * 2 + rnd(b) * 0.3, x = 512, y = 512;
      const n = 8 + Math.floor(rnd(b + 4) * 5);
      for (let k = 0; k < n; k++) {
        a += (rnd(b * 31 + k) - 0.5) * 0.9;
        const nx = x + Math.cos(a) * 42, ny = y + Math.sin(a) * 42;
        g.strokeStyle = "rgba(18,16,22,.95)"; g.lineWidth = 13 * (1 - k / n) + 2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        if (rnd(b * 17 + k) > 0.6) { g.lineWidth = 4; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(a + 1) * 60, ny + Math.sin(a + 1) * 60); g.stroke(); }
        x = nx; y = ny;
      }
    }
  });
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.2, -0.12, 0]} receiveShadow><planeGeometry args={[6.4, 80]} /><meshStandardMaterial map={road} roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 0]} receiveShadow><planeGeometry args={[160, 160]} /><meshStandardMaterial color="#8d8f94" /></mesh>
      {Array.from({ length: 30 }, (_, i) => (
        <group key={i}>
          <Box p={[-1.1, -0.06, -24 + i * 1.5]} s={[4, 0.12, 1.47]} c={i % 2 ? "#c3c2bd" : "#bbbab4"} />
          <Box p={[9.1, -0.06, -24 + i * 1.5]} s={[3.4, 0.12, 1.47]} c={i % 2 ? "#c3c2bd" : "#bbbab4"} />
        </group>
      ))}
      {/* cracks around the spot where the hero ends up */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, END + 0.75]} scale={0.3 + 0.7 * dmg}><planeGeometry args={[7, 7]} /><meshStandardMaterial map={cracks} transparent opacity={cl(dmg * 1.6)} depthWrite={false} /></mesh>
      {/* lamp posts and trees bow down */}
      {[-6, -2, 9].map((z, i) => (
        <group key={z} position={[0.75, 0, z]} rotation={[0, 0, -bow * (0.7 + 0.2 * rnd(i))]}>
          <mesh position={[0, 2, 0]} castShadow><cylinderGeometry args={[0.05, 0.08, 4, 10]} /><meshStandardMaterial color="#2c3440" /></mesh>
          <group position={[0, 4, 0]} rotation={[0, 0, -bow * 0.9]}><Box p={[0.35, 0, 0]} s={[0.8, 0.07, 0.09]} c="#2c3440" /><Box p={[0.7, -0.07, 0]} s={[0.36, 0.1, 0.2]} c="#ffeab0" /></group>
        </group>
      ))}
      {trees && [-3, 6.4].map((z) => (
        <group key={z} position={[-1.9, 0, z]}>
          <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 1.6, 10]} /><meshStandardMaterial color="#6b4a32" /></mesh>
          <group position={[0, 1.5 - bow * 0.5, 0]} scale={[1 + bow * 0.35, 1 - bow * 0.6, 1 + bow * 0.35]}>
            {[[0, 0.5, 0, 0.75], [0.4, 0.2, 0.2, 0.5], [-0.4, 0.3, -0.15, 0.55], [0, 0.25, 0.45, 0.5]].map(([x, y, zz, r], i) => (
              <mesh key={i} position={[x, y, zz]} castShadow><icosahedronGeometry args={[r, 2]} /><meshStandardMaterial color={i % 2 ? "#4f9a4d" : "#5fae57"} roughness={1} flatShading /></mesh>
            ))}
          </group>
        </group>
      ))}
    </>
  );
};
// drop: 0 normal, 1 belly on the ground; flat: tires popped
export const Car: React.FC<{ p: V3; c: string; drop: number; flat: number; crush: number }> = ({ p, c, drop, flat, crush }) => (
  <group position={p}>
    <group position={[0, -0.24 * drop, 0]} scale={[1 + crush * 0.06, 1 - crush * 0.45, 1]}>
      <Box p={[0, 0.52, 0]} s={[1.6, 0.46, 3.7]} c={c} r={0.35} />
      <Box p={[0, 0.94, -0.15]} s={[1.36, 0.44, 1.9]} c={c} r={0.35} />
      <Box p={[0, 0.94, -0.15]} s={[1.39, 0.3, 1.7]} c="#22303d" r={0.15} /><Box p={[0, 0.94, -0.15]} s={[1.2, 0.3, 1.93]} c="#22303d" r={0.15} />
      {[-1, 1].map((s) => <React.Fragment key={s}><Box p={[s * 0.55, 0.56, 1.86]} s={[0.32, 0.16, 0.04]} c="#fff3c4" r={0.2} /><Box p={[s * 0.55, 0.56, -1.86]} s={[0.32, 0.14, 0.04]} c="#e23b3b" r={0.3} /></React.Fragment>)}
      <Box p={[0, 0.34, 1.86]} s={[1.3, 0.12, 0.06]} c="#8b9097" />
    </group>
    {[-1, 1].map((x) => [-1.15, 1.15].map((z) => (
      <group key={`${x}${z}`} position={[x * 0.72, 0.31 - 0.11 * flat, z]} scale={[1 + flat * 0.35, 1 - 0.38 * flat, 1 + flat * 0.2]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.31, 0.31, 0.24, 22]} /><meshStandardMaterial color="#1b1c20" roughness={0.9} /></mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, 0.26, 14]} /><meshStandardMaterial color="#c9ced6" metalness={0.4} roughness={0.35} /></mesh>
      </group>
    )))}
  </group>
);
export const Cup: React.FC = () => (
  <group>
    <mesh castShadow><cylinderGeometry args={[0.055, 0.042, 0.15, 16]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 0.0, 0]}><cylinderGeometry args={[0.0545, 0.048, 0.07, 16]} /><meshStandardMaterial color="#c08552" /></mesh>
    <mesh position={[0, 0.085, 0]}><cylinderGeometry args={[0.058, 0.058, 0.025, 16]} /><meshStandardMaterial color="#3b2a20" /></mesh>
  </group>
);
// burst of chips from a point; heavier gravity = shorter hops
export const Chips: React.FC<{ at: V3; t: number; n: number; g: number; c: string; speed: number; size: number }> = ({ at, t, n, g, c, speed, size }) => t < 0 || t > 1.6 ? null : (
  <>{Array.from({ length: n }, (_, i) => {
    const a = rnd(i + 1) * 6.28, v = speed * (0.4 + rnd(i + 2) * 0.8), up = speed * (0.6 + rnd(i + 3));
    const y = Math.max(0.02, at[1] + up * t - 0.5 * g * t * t), k = y > 0.021 ? t : Math.min(t, (2 * up) / g);
    return <mesh key={i} position={[at[0] + Math.cos(a) * v * k, y, at[2] + Math.sin(a) * v * k]} rotation={[t * 9 * rnd(i), i, 0]} castShadow><boxGeometry args={[size, size, size]} /><meshStandardMaterial color={c} /></mesh>;
  })}</>
);
export const Dust: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => t < 0 || t > 1.4 ? null : (
  <>{Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * 6.28, k = 1 - Math.exp(-t * 4);
    return <mesh key={i} position={[at[0] + Math.cos(a) * k * s, 0.1 + rnd(i) * 0.15 * s, at[2] + Math.sin(a) * k * s]} scale={(0.1 + k * 0.22) * s * (0.6 + rnd(i + 5) * 0.6)}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#d9d2c4" transparent opacity={0.6 * (1 - t / 1.4)} depthWrite={false} /></mesh>;
  })}</>
);

// ---------- what happens at time t ----------
const armMix = (a: Arm, b: Arm, k: number): Arm => ({ pitch: mix(a.pitch, b.pitch, k), out: mix(a.out, b.out, k), elbow: mix(a.elbow, b.elbow, k) });
const poseMix = (a: Pose, b: Pose, k: number): Pose => ({
  ...(k < 0.5 ? a : b), hipY: mix(a.hipY, b.hipY, k), lean: mix(a.lean, b.lean, k), headPitch: mix(a.headPitch, b.headPitch, k), headYaw: mix(a.headYaw ?? 0, b.headYaw ?? 0, k),
  armL: armMix(a.armL, b.armL, k), armR: armMix(a.armR, b.armR, k),
  footL: [mix(a.footL[0], b.footL[0], k), mix(a.footL[1], b.footL[1], k)], footR: [mix(a.footR[0], b.footR[0], k), mix(a.footR[1], b.footR[1], k)],
});
const CUPARM: Arm = { pitch: 0.45, out: 0.12, elbow: 1.2 }, DOWN: Arm = { pitch: 0.05, out: 0.1, elbow: 0.12 };
const KNEEL: Pose = { ...REST, hipY: 0.47, lean: 0.75, headPitch: 0.35, armL: { pitch: 1.0, out: 0.25, elbow: 0.25 }, armR: { pitch: 1.0, out: 0.25, elbow: 0.25 },
  footL: [0, -0.4], footR: [0, -0.36], eyes: 0.5, brow: 1, mouth: "grit" };
const PRONE: Pose = { ...REST, hipY: 0.92, lean: 0, headPitch: -0.15, headYaw: 1.15, armL: { pitch: 2.5, out: 0.75, elbow: 0.5 }, armR: { pitch: 0.1, out: 0.55, elbow: 0.25 },
  footL: [0.03, -0.02], footR: [0.02, 0.03], eyes: 0.14, brow: 0.8, mouth: "flat" };

type Hero = { z: number; pose: Pose; prone: number; flat: number; cup: boolean };
const hero = (t: number): Hero => {
  const blink = (t + 0.4) % 2.7 < 0.12 ? 0.1 : 1;
  if (t < REWIND) return { z: END, pose: { ...PRONE, mouth: "grit" }, prone: 1, flat: 1, cup: false };
  if (t < 10) { // 1 g stroll, then 2 g
    const a = seg(t, REWIND, 2.6), z = t < 5 ? (cl((t - 2.5) / 2.5)) * 2 : 2 + seg(t, 5, 8.6) * 0.95;
    const w = walk((z / 1.2) * Math.PI * 2, 0.3, 0.13), heavy = seg(t, 5, 5.7), amp = a * (1 - 0.5 * heavy), swing = Math.sin((z / 1.2) * Math.PI * 2);
    const drop = seg(t, 6.0, 6.2);
    return { z, prone: 0, flat: 0, cup: t < 6.15, pose: { ...REST, hipY: 0.885 + w.bob - heavy * 0.06, lean: 0.04 + heavy * 0.16, headPitch: heavy * 0.12, headYaw: heavy * 0.3 * (1 - seg(t, 7.5, 8)),
      footL: w.l, footR: w.r, armL: { pitch: -swing * 0.5 * amp, out: 0.12, elbow: 0.3 }, armR: armMix(CUPARM, { pitch: 0.1, out: 0.14, elbow: 0.15 }, drop),
      eyes: blink * (t > 6.1 && t < 7.6 ? 1.25 : 1), brow: t > 6.1 && t < 7.6 ? -1 : heavy * 0.5, mouth: t < 5 ? "smile" : t > 6.1 && t < 7.6 ? "open" : "flat", look: t > 6.1 && t < 7.6 ? [0.5, -0.8] : [0, 0] } };
  }
  if (t < 15) { // 4 g: a few trembling steps
    const p = (t - 10) / 1.15, i = Math.floor(p), z = 2.95 + cl((i + seg(p - i, 0.15, 0.8)) / 4) * 0.75, j = 0.008 * Math.sin(t * 43);
    const w = walk((z / 0.75) * Math.PI * 2, 0.18, 0.07);
    return { z, prone: 0, flat: 0, cup: false, pose: { ...REST, hipY: 0.72 + w.bob + j, lean: 0.5 + j * 2, headPitch: -0.1 + 0.08 * Math.sin(t * 5), footL: w.l, footR: w.r,
      armL: { ...DOWN, pitch: 0.5 + j * 5 }, armR: { ...DOWN, pitch: 0.5 - j * 5 }, eyes: 0.6 * blink, brow: 1, mouth: "grit" } };
  }
  if (t < 20) { // 8 g: knees, then down
    const lt = t - 15, k1 = seg(lt, 0.1, 0.6), k2 = seg(lt, 3.0, 3.35);
    const from: Pose = { ...REST, hipY: 0.72, lean: 0.5, armL: DOWN, armR: DOWN, eyes: 0.6, brow: 1, mouth: "grit" };
    const kn = poseMix(from, KNEEL, k1), j = 0.012 * Math.sin(t * 47);
    if (k2 <= 0) return { z: END, prone: 0, flat: 0, cup: false, pose: { ...kn, lean: kn.lean + j, headPitch: 0.35 + 0.25 * seg(lt, 1.6, 2.9), eyes: 0.6 - 0.4 * seg(lt, 1.6, 2.9) } };
    return { z: END, prone: k2, flat: 0, cup: false, pose: poseMix(KNEEL, PRONE, k2) };
  }
  return { z: END, prone: 1, flat: seg(t, 30, 36), cup: false, pose: { ...PRONE, mouth: t > 25 ? "grit" : "flat" } };
};

const Man: React.FC<{ h: Hero }> = ({ h }) => (
  // prone turns the whole body forward around the feet; flat squeezes it into the ground
  <group position={[0, mix(0, 0.16 - 0.05 * h.flat, h.prone), h.z - 0.1 * h.prone]} scale={[1 + 0.12 * h.flat, 1 - 0.3 * h.flat, 1]}>
    <group rotation={[(h.prone * Math.PI) / 2, 0, 0]}><Person p={h.pose} k={HERO} itemR={h.cup ? <Cup /> : undefined} /></group>
  </group>
);

type Shot = { pos: V3; look: V3; fov?: number; shake: number };
const shot = (t: number): Shot => {
  const i = Math.min(7, Math.floor(t / STEP)), lt = t - i * STEP, k = lt / STEP, z = hero(t).z;
  if (t < REWIND) return { pos: mix3([2.4, 1.2, 7.8], [2.1, 1.0, 7.4], t / REWIND), look: [0, 0.55, 4.5], fov: 46, shake: 0.03 };
  switch (i) {
    case 0: return { pos: mix3([1.6, 1.35, z + 4.0], [2.0, 1.3, z + 3.4], k), look: [0, 1.12, z], fov: 40, shake: 0 };
    case 1: return lt < 2.6 ? { pos: [2.5, 1.15, z + 2.7], look: [0, 1.05, z + 0.15], fov: 46, shake: 0.004 } : { pos: mix3([1.7, 1.5, z + 3.4], [1.5, 1.45, z + 3.0], (lt - 2.6) / 2.4), look: [0, 1.28, z], shake: 0.004 };
    case 2: return { pos: mix3([2.6, 0.5, z + 2.5], [2.2, 0.5, z + 2.3], k), look: [0, 1.12, z], fov: 42, shake: 0.008 };
    case 3: return lt < 2.9 ? { pos: mix3([1.7, 1.15, END + 3.2], [1.3, 0.95, END + 2.7], lt / 2.9), look: [0, 0.85, END + 0.15], fov: 40, shake: 0.012 } : { pos: [2.6, 0.8, END + 2.6], look: [0, 0.35, END + 0.7], fov: 44, shake: lt < 3.8 ? 0.03 : 0.012 };
    case 4: return { pos: mix3([5.4, 0.95, 6.6], [4.9, 0.6, 5.6], k), look: [2.2, 0.5, 2.0], fov: 44, shake: lt > 0.6 && lt < 1.3 ? 0.05 : lt > 2.2 && lt < 2.9 ? 0.04 : 0.012 };
    case 5: return { pos: mix3([4.4, 1.5, 14.5], [4.2, 3.0, 12.5], k), look: [2.6, 4.6, -6], fov: 58, shake: 0.03 };
    case 6: return { pos: mix3([2.0, 0.55, END + 3.1], [1.6, 0.4, END + 2.8], k), look: [0, 0.3, END + 1.15], fov: 48, shake: 0.016 };
    default: { // straight down, then settle into the opening shot so the video loops
      const b = seg(lt, 3.6, 4.9), a = k * 1.1;
      return { pos: mix3([0.01 + Math.sin(a) * 0.4, 4.6 - 1.2 * k, END + 0.8 + Math.cos(a) * 0.4], [2.4, 1.2, 7.8], b), look: mix3([0, 0, END + 0.8], [0, 0.55, 4.5], b), fov: 46, shake: 0.03 };
    }
  }
};
const damage = (t: number) => (t < REWIND ? 1 : 0.12 * seg(t, 18.1, 18.4) + 0.2 * seg(t, 20.5, 21) + 0.33 * seg(t, 25.2, 29) + 0.15 * seg(t, 30, 33) + 0.2 * seg(t, 35, 37));

const Scene: React.FC<{ t: number }> = ({ t }) => {
  const h = hero(t), s = shot(t), dmg = damage(t), bow = t < REWIND ? 1 : 0.15 * seg(t, 15, 17) + 0.35 * seg(t, 20.2, 21) + 0.5 * seg(t, 25.2, 28);
  const city = t < REWIND ? 1 : seg(t, 25.2, 30) * 0.65 + seg(t, 33, 38) * 0.35;
  const red = t < REWIND ? 1 : seg(t, 33, 37), blue = t < REWIND ? 0 : seg(t, 30, 31.5) * (1 - seg(t, 35, 36));
  const sky = new THREE.Color("#a9dcf5").lerp(new THREE.Color("#e9b27a"), seg(t, 15, 27)).lerp(new THREE.Color("#3f7396"), blue).lerp(new THREE.Color("#8e3a2c"), red);
  const j = (n: number) => Math.sin(t * 61 + n * 2.1) * Math.cos(t * 37 + n) * s.shake;
  const cupT = t - 6.15, cy = Math.max(0.05, 1.1 - 0.5 * 19.6 * cupT * cupT), cupZ = hero(6.14).z + 0.42, hit = t - 6.48;
  const crush = t < REWIND ? 1 : seg(t, 25.2, 26) * 0.6 + seg(t, 35, 36) * 0.4;
  const drop = t < REWIND ? 1 : 0.35 * seg(t, 15, 16) + 0.65 * seg(t, 20.5, 20.75), flat = t < REWIND ? 1 : seg(t, 22.2, 22.4);
  return (
    <>
      <Cam pos={[s.pos[0] + j(1), s.pos[1] + j(2), s.pos[2] + j(3)]} look={[s.look[0] + j(4), s.look[1] + j(5), s.look[2]]} fov={s.fov} />
      <color attach="background" args={[sky]} /><fog attach="fog" args={[sky, mix(26, 5, blue), mix(75, 26, blue)]} />
      <hemisphereLight args={["#ffffff", "#8a7c70", 1.15 - 0.4 * red]} />
      <directionalLight position={[9, 13, 12]} intensity={2.5 - 0.6 * red} color={red > 0.5 ? "#ffb48a" : "#fff3dd"} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}
        shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={14} shadow-camera-bottom={-10} shadow-camera-near={1} shadow-camera-far={50} />
      <City dmg={city} /><Street dmg={dmg} bow={bow} />
      <Car p={[2.3, -0.12, 1.2]} c="#2f7de1" drop={drop} flat={flat} crush={crush} />
      <Car p={[2.3, -0.12, -4.6]} c="#f2c230" drop={drop} flat={flat} crush={crush} />
      <Car p={[6.4, -0.12, -1.5]} c="#d94848" drop={drop} flat={flat} crush={crush} />
      <Man h={h} />
      {cupT >= 0 && t < 10 && <>
        {hit < 0 && <group position={[0.3, cy, cupZ]}><Cup /></group>}
        {hit >= 0 && <mesh position={[0.3, 0.012, cupZ]} rotation={[-Math.PI / 2, 0, 0]} scale={0.08 + 0.17 * (1 - Math.exp(-hit * 9))}><circleGeometry args={[1, 28]} /><meshStandardMaterial color="#5a3520" roughness={0.2} /></mesh>}
        <Chips at={[0.3, 0.05, cupZ]} t={hit} n={22} g={19.6} c="#5a3520" speed={1.8} size={0.035} />
      </>}
      <Dust at={[0, 0, END + 0.8]} t={t - 18.3} s={1.1} />
      {[[1.5, 0, 2.4], [1.5, 0, 0]].map((p, i) => <React.Fragment key={i}><Dust at={p as V3} t={t - 20.65} s={0.7} /><Chips at={[p[0] + 1.6, 0.1, p[2]]} t={t - 22.2} n={12} g={60} c="#1b1c20" speed={3.4} size={0.06} /></React.Fragment>)}
      <Chips at={[0, 0.05, END + 0.8]} t={t - 35.1} n={26} g={160} c="#a9a7a0" speed={4.5} size={0.09} />
      <Dust at={[0, 0, END + 0.8]} t={t - 35.1} s={1.8} />
      {/* falling bricks in the 32 g wide shot */}
      {t > 25 && t < 30 && Array.from({ length: 46 }, (_, i) => {
        const lt = t - 25.5 - rnd(i) * 3.6, y = 10 + rnd(i + 2) * 5 - 160 * lt * lt;
        return lt < 0 || y < -1 ? null : <Box key={i} p={[i % 2 ? -2.4 + rnd(i + 5) : 9.6 - rnd(i + 5), y, -10 + rnd(i + 7) * 18]} s={[0.35, 0.25, 0.4]} c={PAL[i % 6]} />;
      })}
    </>
  );
};

// ---------- 2D layer ----------
const gAt = (t: number) => (t < REWIND ? 128 : t < REWIND + 0.45 ? 2 ** (7 * (1 - (t - REWIND) / 0.45)) : GS[Math.min(7, Math.floor(t / STEP))]);
const Hud: React.FC<{ t: number }> = ({ t }) => {
  const g = gAt(t), i = Math.floor(t / STEP), p = t > STEP ? Math.max(0, 1 - (t - i * STEP) / 0.3) : 0, hot = g >= 8;
  const row = (k: string, v: string) => <div style={{ fontSize: 31, fontWeight: 700, color: "#fff", lineHeight: 1.45 }}><span style={{ opacity: 0.8 }}>{k} </span><span style={{ color: hot ? "#ff6a55" : "#ffd84a" }}>{v}</span></div>;
  return (
    <div style={{ position: "absolute", left: 36, top: mix(560, 170, seg(t, 4.5, 4.8)), fontFamily, background: "rgba(10,12,20,.5)", borderRadius: 26, padding: "16px 26px 22px", textShadow: "0 3px 10px rgba(0,0,0,.75)" }}>
      <div style={{ fontSize: 32, fontWeight: 900, color: "#fff", letterSpacing: 2 }}>GRAVITY</div>
      <div style={{ fontSize: 124, fontWeight: 900, lineHeight: 1, color: hot ? "#ff4a3a" : "#fff", transform: `scale(${1 + p * 0.35})`, transformOrigin: "left center", WebkitTextStroke: "3px rgba(0,0,0,.55)", paintOrder: "stroke" }}>{g < 1.5 ? 1 : Math.round(g)} G</div>
      {row("70 kg feels like", `${Math.round(70 * g).toLocaleString("en-US")} kg`)}
      {row("1 m drop hits at", `${Math.round(Math.sqrt(2 * 9.81 * g) * 3.6)} km/h`)}
      <div style={{ width: 300, height: 12, background: "rgba(0,0,0,.45)", borderRadius: 6, marginTop: 14, overflow: "hidden" }}>
        <div style={{ width: `${t < REWIND ? 100 : ((t % STEP) / STEP) * 100}%`, height: "100%", background: hot ? "#ff4a3a" : "#ffd84a" }} />
      </div>
    </div>
  );
};
const Title3D: React.FC<{ t: number }> = ({ t }) => {
  const o = t > 4.3 ? 1 - seg(t, 4.3, 4.6) : 1, b = 1 + 0.06 * Math.max(0, 1 - t / 0.25);
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily, fontWeight: 900, color: "#fff", opacity: o, transform: `scale(${b})`, textShadow: "0 6px 0 rgba(0,0,0,.55), 0 8px 24px rgba(0,0,0,.6)" }}>
      <div style={{ fontSize: 84, lineHeight: 1.08 }}>What if gravity</div>
      <div style={{ display: "inline-block", background: "#ffd21f", color: "#15120a", fontSize: 108, lineHeight: 1, padding: "10px 34px 16px", borderRadius: 14, transform: "rotate(-3deg)", margin: "12px 0 14px", textShadow: "none", boxShadow: "0 10px 0 rgba(0,0,0,.35)" }}>DOUBLED</div>
      <div style={{ fontSize: 74, lineHeight: 1.05 }}>every 5 seconds?</div>
    </div>
  );
};
export const Caps: React.FC<{ t: number; tl: TL }> = ({ t, tl }) => {
  const sc = [...tl.scenes].reverse().find((s) => t >= s.start - 0.05);
  if (!sc || sc.words.length === 0) return null;
  const cur = Math.max(0, sc.words.findIndex((w, n) => t < (sc.words[n + 1]?.s ?? 1e9))), c0 = Math.floor(cur / 3) * 3;
  if (t > sc.words[sc.words.length - 1].e + 0.5) return null;
  return (
    <div style={{ position: "absolute", bottom: 400, left: 60, right: 60, textAlign: "center", fontFamily, fontWeight: 900, fontSize: 74, lineHeight: 1.12, color: "#fff", WebkitTextStroke: "10px rgba(0,0,0,.85)", paintOrder: "stroke" }}>
      {sc.words.slice(c0, c0 + 3).map((w, n) => <span key={n} style={{ color: c0 + n === cur ? "#ffd84a" : "#fff", display: "inline-block", margin: "0 11px", transform: `scale(${c0 + n === cur ? 1.06 : 1})` }}>{w.w}</span>)}
    </div>
  );
};
const Gauge: React.FC<{ t: number }> = ({ t }) => {
  const o = seg(t, 30.4, 30.9) * (1 - seg(t, 34.6, 35)), d = Math.round(640 * seg(t, 30.5, 33));
  return <div style={{ position: "absolute", right: 50, top: 210, opacity: o, fontFamily, fontWeight: 900, color: "#bfe9ff", textAlign: "right", textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>
    <div style={{ fontSize: 30 }}>AIR PRESSURE LIKE</div><div style={{ fontSize: 88, lineHeight: 1 }}>{d} m</div><div style={{ fontSize: 30 }}>UNDER THE SEA</div></div>;
};

export const GravityDouble: React.FC<{ tl: TL; story: string }> = ({ tl, story }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const black = 0.92 * seg(t, 16.6, 17.9) * (1 - seg(t, 18.0, 18.25)), rw = t >= REWIND && t < REWIND + 0.5 ? 1 - (t - REWIND) / 0.5 : 0;
  const step = Math.floor(t / STEP), hit = step > 0 && step < 8 ? Math.max(0, 1 - (t - step * STEP) / 0.18) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: rw ? `hue-rotate(${rw * 60}deg) contrast(${1 + rw * 0.4}) blur(${rw * 6}px)` : undefined }}>
        <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true }}><Scene t={t} /></ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,${black * 0.75}) 5%, rgba(0,0,0,${black}) 45%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 68%, rgba(0,0,0,.4))" }} />
      {rw > 0 && <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(255,255,255,${rw * 0.25}) 0 4px, transparent 4px 22px)`, transform: `translateY(${(f * 37) % 22}px)` }}>
        <div style={{ position: "absolute", top: 930, width: "100%", textAlign: "center", fontFamily, fontWeight: 900, fontSize: 150, color: "#fff", textShadow: "0 6px 20px #000" }}>◀◀</div></AbsoluteFill>}
      <AbsoluteFill style={{ background: "#fff", opacity: hit * 0.4 }} />
      <Hud t={t} /><Gauge t={t} /><Title3D t={t} /><Caps t={t} tl={tl} />
      <Audio src={staticFile(`${story}/music.wav`)} volume={0.28} />
      {tl.scenes.map((s) => <Sequence key={s.n} from={Math.round(s.start * fps)}><Audio src={staticFile(`${story}/vo_${s.n}.mp3`)} /></Sequence>)}
      {([["boom", 0, 0.8], ["scratch", REWIND, 0.5], ...[1, 2, 3, 4, 5, 6, 7].map((n) => ["boom", n * STEP, 0.55]), ["pop", 6.48, 0.8], ["boom", 18.3, 0.7], ["boom", 20.62, 0.8], ["pop", 22.2, 1], ["pop", 22.3, 0.9], ["roar", 25.6, 0.4], ["whoosh", 30.3, 0.5], ["boom", 35.1, 0.8]] as [string, number, number][])
        .map(([n, at, v], i) => <Sequence key={i} from={Math.round(at * fps)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
