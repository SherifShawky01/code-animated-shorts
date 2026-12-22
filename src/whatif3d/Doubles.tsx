// More "every 5 seconds" 3D What Ifs on the same street: shrink, wind, flood, speed. Each opens on its climax, rewinds, then escalates.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Person, Pose, REST, Skin, V3, cl, mix, mix3, rnd, seg, walk } from "./Rig";
import { Box, Building, Cam, Caps, Car, City, Cup, H, HERO, PAL, STEP, Street, TL, W, fontFamily } from "./GravityDouble";

const RW = 2.1, RAD = Math.PI * 2;
const blink = (t: number) => ((t + 0.4) % 2.7 < 0.12 ? 0.1 : 1);
const sm = (t: number, at: number, d = 0.5) => seg(t, at, at + d);
// value that steps through the list, one entry per beat, easing at each change
const track = (v: number[], t: number, d = 0.6) => { const i = Math.min(7, Math.floor(t / STEP)); return i === 0 ? v[0] : mix(v[i - 1], v[i], sm(t, i * STEP, d)); };

const Lights: React.FC<{ warm?: number; s?: number; at?: V3; amb?: number }> = ({ warm = 0, s = 1, at = [0, 0, 0], amb = 1.15 }) => (
  <>
    <hemisphereLight args={["#ffffff", "#8a7c70", amb]} />
    <directionalLight key={s} position={[at[0] + 9 * s, at[1] + 13 * s, at[2] + 12 * s]} target-position={at} intensity={2.4} color={warm > 0.5 ? "#ffcfa0" : "#fff3dd"} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03 * s}
      shadow-camera-left={-12 * s} shadow-camera-right={12 * s} shadow-camera-top={14 * s} shadow-camera-bottom={-10 * s} shadow-camera-near={s} shadow-camera-far={50 * s} />
  </>
);
const Sky: React.FC<{ c: string; near?: number; far?: number }> = ({ c, near = 26, far = 80 }) => <><color attach="background" args={[c]} /><fog attach="fog" args={[c, near, far]} /></>;
const lerpC = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();
const Ball: React.FC<{ p: V3; s: V3 | number; c: string; r?: number }> = ({ p, s, c, r = 0.7 }) => <mesh position={p} scale={s} castShadow><icosahedronGeometry args={[1, 3]} /><meshStandardMaterial color={c} roughness={r} /></mesh>;

type Def = { title: [string, string, string]; label: string; value: (t: number, g: number) => string; rows: (g: number) => [string, string][]; vals: number[]; hotFrom: number; Scene: React.FC<{ t: number }>; sfx: [string, number, number][] };
const gAt = (v: number[], t: number) => (t < RW ? v[7] : t < RW + 0.45 ? v[0] * (v[7] / v[0]) ** (1 - (t - RW) / 0.45) : v[Math.min(7, Math.floor(t / STEP))]);

// ---------- 1. shrinking ----------
const SH = [1, 1 / 2, 1 / 4, 1 / 8, 1 / 16, 1 / 32, 1 / 64, 1 / 128];
const shrinkAt = (t: number) => { if (t < RW) return SH[7]; if (t < 5) return t < RW + 0.4 ? Math.exp(mix(Math.log(SH[7]), 0, seg(t, RW, RW + 0.4))) : 1; const i = Math.min(7, Math.floor(t / STEP)); return Math.exp(mix(Math.log(SH[i - 1]), Math.log(SH[i]), seg(t, i * STEP, i * STEP + 0.7))); };
const Ant: React.FC<{ t: number }> = ({ t }) => ( // about 1 cm long, built in metres
  <group scale={0.0042}>
    <Ball p={[0, 0.9, -1.1]} s={[0.62, 0.55, 0.85]} c="#7a2e1c" r={0.35} /><Ball p={[0, 0.85, 0.05]} s={[0.36, 0.36, 0.55]} c="#8c3720" r={0.35} /><Ball p={[0, 1.05, 0.95]} s={[0.5, 0.46, 0.5]} c="#7a2e1c" r={0.35} />
    {[-1, 1].map((s) => (
      <React.Fragment key={s}>
        <Ball p={[s * 0.36, 1.2, 1.2]} s={0.16} c="#120a08" r={0.1} />
        <mesh position={[s * 0.35, 1.75, 1.5]} rotation={[0.5, 0, -s * 0.4 + 0.15 * Math.sin(t * 8 + s)]}><cylinderGeometry args={[0.035, 0.045, 1.1, 8]} /><meshStandardMaterial color="#4a1a10" /></mesh>
        <mesh position={[s * 0.18, 0.8, 1.5]} rotation={[1.4, 0, s * 0.5]}><coneGeometry args={[0.1, 0.5, 8]} /><meshStandardMaterial color="#4a1a10" /></mesh>
        {[-0.5, 0.1, 0.6].map((z, i) => <mesh key={z} position={[s * 0.75, 0.55, z * 1.2 + 0.1 * Math.sin(t * 10 + i * 2 + s)]} rotation={[z * 0.5, 0, s * 0.85]} castShadow><cylinderGeometry args={[0.06, 0.09, 1.3, 8]} /><meshStandardMaterial color="#4a1a10" /></mesh>)}
      </React.Fragment>
    ))}
  </group>
);
const Shrink: React.FC<{ t: number }> = ({ t }) => {
  const s = shrinkAt(t), i = t < RW ? 7 : Math.min(7, Math.floor(t / STEP)), lt = t - i * STEP, big = t < RW || i === 7;
  const orbit = t < RW ? 0.55 + t * 0.06 : 0.35 + 0.09 * (t % STEP) + 0.35 * (i % 2);
  const zoom = i === 5 && t > RW ? mix(1, 1.5, 1) : 1, d = 3.9 * s * zoom, cy = (big ? 0.75 : 1.15) * s;
  const pose: Pose = { ...REST, hipY: 0.88 + 0.012 * Math.sin(t * 4), headPitch: t < RW || i >= 2 ? -0.3 + 0.1 * Math.sin(t * 2) : -0.1, headYaw: 0.5 * Math.sin(t * 1.7) * (big ? 0.2 : 1), lean: big ? -0.08 : 0,
    armL: { pitch: big ? 0.9 : 0.1 + 0.1 * Math.sin(t * 5), out: big ? 0.7 : 0.35, elbow: big ? 0.8 : 0.4 }, armR: { pitch: big ? 0.9 : 0.1 - 0.1 * Math.sin(t * 5), out: big ? 0.7 : 0.35, elbow: big ? 0.8 : 0.4 },
    eyes: big ? 1.25 : blink(t) * (i > 0 ? 1.15 : 1), brow: i > 0 || t < RW ? -1 : 0, mouth: t < RW || i >= 4 ? "open" : i > 1 ? "flat" : "smile" };
  const drops = i === 6 && t > RW, fall = i === 5 && t > RW ? cl(lt - 0.9, 0, 2) : 9, fy = fall < 9 ? Math.max(0, 0.5 - fall * 0.42) * (lt > 0.9 ? 1 : 1) : 0;
  return (
    <>
      <Cam pos={[Math.sin(orbit) * d, fy + cy + 0.12 * s, Math.cos(orbit) * d]} look={[t < 4.8 ? -0.35 * s : 0, fy + (big ? 1.15 : 1.2) * s, 0]} fov={42} near={0.004 * s + 0.0005} />
      <Sky c="#a9dcf5" />
      <Lights s={cl(SH[i] * 1.4, 0.02, 1)} />
      <City dmg={0} /><Street dmg={0} bow={0} />
      <Car p={[2.3, -0.12, -1.5]} c="#2f7de1" drop={0} flat={0} crush={0} /><Car p={[2.3, -0.12, -6.8]} c="#f2c230" drop={0} flat={0} crush={0} />
      {/* things that become huge: cup, sneaker, coin, pebbles, grass, ant */}
      <group position={[-0.24, 0.076, -0.28]}><Cup /></group>
      <group position={[0.34, 0, -0.5]} rotation={[0, -0.7, 0]} scale={1.15}><Ball p={[0, 0.06, 0]} s={[0.066, 0.05, 0.15]} c="#e5484d" /><Ball p={[0, 0.11, -0.07]} s={[0.055, 0.06, 0.07]} c="#e5484d" /><Ball p={[0, 0.025, 0]} s={[0.072, 0.026, 0.155]} c="#f4f4f4" /></group>
      <mesh position={[0.05, 0.0012, -0.045]} rotation={[0.0, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[0.012, 0.012, 0.002, 40]} /><meshStandardMaterial color="#e8b53a" metalness={0.6} roughness={0.3} /></mesh>
      {Array.from({ length: 90 }, (_, n) => { const a = rnd(n) * RAD, q = 0.02 + rnd(n + 7) ** 2 * 0.5, r = 0.0012 + rnd(n + 3) * 0.004; return <Ball key={n} p={[Math.cos(a) * q, r * 0.5, Math.sin(a) * q - 0.02]} s={[r, r * 0.7, r * 1.1]} c={n % 3 ? "#8f8c86" : "#b09a7c"} />; })}
      {Array.from({ length: 34 }, (_, n) => <mesh key={n} position={[-0.1 - rnd(n) * 0.5, 0.02, -0.05 - rnd(n + 4) * 0.5]} rotation={[0.2 * Math.sin(t * 2 + n), 0, 0.25 * (rnd(n + 9) - 0.5)]} castShadow><coneGeometry args={[0.003, 0.03 + rnd(n + 2) * 0.05, 6]} /><meshStandardMaterial color={n % 2 ? "#5aa84a" : "#3f8f3c"} /></mesh>)}
      {big && <group position={[-0.006 + 0.0004 * Math.sin(t * 3), 0, -0.0155]} rotation={[0, 0.25, 0]}><Ant t={t} /></group>}
      {drops && Array.from({ length: 22 }, (_, n) => { const ph = (lt * 1.1 + rnd(n)) % 1, x = (rnd(n + 1) - 0.5) * 0.14, z = (rnd(n + 2) - 0.7) * 0.14, y = 0.12 * (1 - ph / 0.75);
        return ph < 0.75 ? <mesh key={n} position={[x, y, z]}><icosahedronGeometry args={[0.0032, 3]} /><meshStandardMaterial color="#7cc4ff" roughness={0.05} transparent opacity={0.75} /></mesh>
          : <mesh key={n} position={[x, 0.0006, z]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + (ph - 0.75) * 10}><ringGeometry args={[0.0022, 0.003, 24]} /><meshBasicMaterial color="#bfe4ff" transparent opacity={(1 - ph) * 3} /></mesh>; })}
      <group position={[0, fy + 0.9 * s, 0]} scale={s} rotation={[0, orbit * 0.6, fall < 9 && fy > 0 ? lt * 5 : 0]}><group position={[0, -0.9, 0]}><Person p={fall < 9 && fy > 0 ? { ...pose, armL: { pitch: 2.4, out: 0.8, elbow: 0.3 }, armR: { pitch: 2.4, out: 0.8, elbow: 0.3 }, footL: [0.25, 0.1], footR: [0.2, -0.15] } : pose} k={HERO} /></group></group>
    </>
  );
};

// ---------- 2. wind (blows toward -z) ----------
const WHAT: Skin = { ...HERO, hat: "#e5484d" };
const Wind: React.FC<{ t: number }> = ({ t }) => {
  const i = t < RW ? 7 : Math.min(7, Math.floor(t / STEP)), lt = t - i * STEP, POLE = 1.2;
  const k = t < RW ? 1 : track([0, 0.04, 0.14, 0.34, 0.6, 0.85, 1, 1], t), bow = t < RW ? 1 : track([0, 0.02, 0.1, 0.3, 0.5, 0.75, 0.9, 1], t), speed = 4 + 70 * k;
  const flag = t < RW ? 1 : seg(t, 20.1, 20.9), gone = t < RW ? 0 : seg(t, 30.4, 31.6), hatOff = t > 5.9 || t < RW, carFly = t < RW ? 3 : t < 25 ? 0 : t - 25.3;
  const z = t < RW ? 1.2 : t < 20 ? mix(-1.4, 0.9, cl((t - 2.4) / 17)) : 0.9, w = walk((z / 1) * RAD * (t < 10 ? 0.9 : 1.2), 0.24, 0.1);
  const walkPose: Pose = { ...REST, hipY: 0.87 + w.bob - 0.12 * k, lean: 0.03 + 0.95 * Math.min(k, 0.55), headPitch: -0.3 * k, footL: w.l, footR: w.r, armL: { pitch: 0.2 + 1.3 * k, out: 0.2, elbow: 0.3 + 1.6 * k }, armR: { pitch: -0.2 + 0.6 * k, out: 0.35 + 0.4 * k, elbow: 0.4 }, eyes: blink(t) * (1 - 0.6 * cl(k * 2)), brow: k > 0.1 ? 1 : 0, mouth: k > 0.1 ? "grit" : "smile" };
  const fl = Math.sin(t * 17) * 0.07, flagPose: Pose = { ...REST, hipY: 0.9, lean: fl, headPitch: -0.6, armL: { pitch: 3.0, out: 0.1, elbow: 0.05 }, armR: { pitch: 3.0, out: 0.1, elbow: 0.05 }, footL: [0.06 + 0.1 * Math.sin(t * 19), 0.12 * Math.sin(t * 21)], footR: [0.06 - 0.1 * Math.sin(t * 19), -0.12 * Math.sin(t * 21)], eyes: 1.2, brow: -1, mouth: "open" };
  const sky = lerpC("#a9dcf5", "#8d8a7c", k), shake = 0.03 * k, j = (n: number) => Math.sin(t * 57 + n * 2) * shake;
  const cam: { p: V3; l: V3; f: number } = t < RW ? { p: [3.6, 1.5, 3.4], l: [0.3, 1.75, 0.2], f: 50 } : i === 0 ? { p: [2.1, 1.45, z + 3.4], l: [-0.35, 1.5, z], f: 44 } : i === 1 ? { p: [2.6, 1.3, z + 2.2], l: [0, 1.2, z - 0.2], f: 46 } : i === 2 ? { p: [2.4, 0.7, z + 2.8], l: [0, 1.0, z], f: 46 } : i === 3 ? { p: [4.6, 1.5, 5.4], l: [-1.2, 1.3, -1], f: 50 } : i === 4 ? { p: [3.7, 1.3, 3.0], l: [0.3, 1.15, 0.2], f: 46 } : i === 5 ? { p: [3.6, 1.0, 5.6], l: [0.7, 1.4, -2], f: 56 } : i === 6 ? { p: [3.4, 1.6, 3.6], l: [0.3, 1.4, -0.6], f: 50 } : { p: mix3([4.2, 3.2, 14], [3.6, 1.5, 3.4], seg(lt, 3.6, 4.9)), l: mix3([2.4, 4.2, -8], [0.3, 1.75, 0.2], seg(lt, 3.6, 4.9)), f: mix(54, 50, seg(lt, 3.6, 4.9)) };
  const body = (p: Pose, fly: number) => <group position={[0.75 - fly * 0.6, 1.35 + fl + fly * 2.2, POLE - 1.9 - fly * fly * 26]} rotation={[Math.PI / 2 - 0.1 + fly * 9, 0, fly * 5]}><Person p={p} k={{ ...HERO }} /></group>;
  const back = t < RW || (i === 7 && lt > 3.5);
  return (
    <>
      <Cam pos={[cam.p[0] + j(1), cam.p[1] + j(2), cam.p[2] + j(3)]} look={[cam.l[0] + j(4), cam.l[1] + j(5), cam.l[2]]} fov={cam.f} />
      <Sky c={sky} near={mix(26, 9, k)} far={mix(80, 46, k)} /><Lights amb={1.15 - 0.25 * k} />
      <City dmg={t < RW ? 0.5 : 0.5 * seg(t, 35, 38)} /><Street dmg={0} bow={0} trees={false} />
      {/* bending trees and the pole he holds */}
      {[[-1.9, 2.6], [-1.9, -4.5], [-2.0, 7]].map(([x, zz], n) => { const out = t < RW ? 1 : seg(t, 16.2 + n * 0.8, 17.6 + n * 0.8); return out >= 1 ? null : (
        <group key={n} position={[x, out * 2.4, zz - out * out * 30]} rotation={[-bow * 1.6 - out * 6, 0, out * 2]}>
          <mesh position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.1, 0.15, 1.8, 10]} /><meshStandardMaterial color="#6b4a32" /></mesh>
          <group position={[0, 2, 0]} rotation={[-bow * 0.8 + 0.1 * Math.sin(t * (6 + 12 * k)), 0, 0]}>{[[0, 0.4, 0, 0.75], [0.4, 0.1, -0.2, 0.5], [-0.4, 0.2, 0.1, 0.55]].map(([a, b, c, r], q) => <mesh key={q} position={[a, b, c]} castShadow><icosahedronGeometry args={[r, 2]} /><meshStandardMaterial color={q % 2 ? "#4f9a4d" : "#5fae57"} flatShading /></mesh>)}</group>
        </group>); })}
      {(t < RW || t > 14.9) && <mesh position={[0.75, 1.6, POLE]} rotation={[-0.12 * bow + 0.02 * k * Math.sin(t * 30), 0, 0]} castShadow><cylinderGeometry args={[0.05, 0.07, 3.4, 12]} /><meshStandardMaterial color="#2c3440" /></mesh>}
      <Car p={[2.3, -0.12 + Math.max(0, carFly > 0 ? 0.5 * carFly : 0), -1.2 - (carFly > 0 ? 4.5 * carFly * carFly : 0)]} c="#2f7de1" drop={0} flat={0} crush={0} />
      {t > 25 && t < 30 && [0, 1, 2].map((n) => { const u = (t * 0.7 + n * 0.37) % 1; return <group key={n} position={[3 + n * 1.3, 1.4 + n * 0.9 + Math.sin(t * 4 + n), 16 - u * 46]} rotation={[t * 5 + n, n, t * 3]}><Car p={[0, -0.6, 0]} c={["#f2c230", "#d94848", "#7bc96f"][n]} drop={0} flat={0} crush={0} /></group>; })}
      {/* streaks, leaves, debris */}
      {Array.from({ length: 70 }, (_, n) => { const u = (t * speed * (0.6 + rnd(n)) / 40 + rnd(n + 1)) % 1; return <mesh key={n} position={[-3 + rnd(n + 2) * 9, 0.2 + rnd(n + 3) * 4.5, 12 - u * 36]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.008, 0.008, 0.2 + 3 * k, 5]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.1 + 0.4 * k} /></mesh>; })}
      {Array.from({ length: 10 + Math.round(60 * k) }, (_, n) => { const u = (t * speed * (0.3 + rnd(n + 11)) / 34 + rnd(n + 12)) % 1; return <mesh key={n} position={[-3 + rnd(n + 13) * 9, 0.2 + rnd(n + 14) * 3.5 + 0.2 * Math.sin(t * 6 + n), 10 - u * 32]} rotation={[t * 9 + n, n, t * 7]}><boxGeometry args={[0.1 + 0.14 * k * rnd(n), 0.02, 0.07 + 0.1 * k]} /><meshStandardMaterial color={["#d8a13b", "#7fae4e", "#b5653c", "#8d8a86"][n % 4]} /></mesh>; })}
      {t > 5.9 && t < 8 && <group position={[0, 2.0 + 1.1 * (t - 5.9), z - 4 * (t - 5.9) ** 2]} rotation={[-(t - 5.9) * 6, 0, 0]}><mesh><sphereGeometry args={[0.2, 24, 14, 0, RAD, 0, Math.PI / 2]} /><meshStandardMaterial color="#e5484d" /></mesh></group>}
      {back ? body(flagPose, 0) : flag > 0 ? body(flagPose, gone) : <group position={[0, 0, z]}><Person p={walkPose} k={hatOff ? HERO : WHAT} /></group>}
    </>
  );
};

// ---------- 3. flood ----------
const DEPTH = [0.15, 0.3, 0.6, 1.2, 2.4, 4.8, 9.6, 19.2];
const depthAt = (t: number) => (t < RW ? 19.2 : t < RW + 0.45 ? mix(19.2, 0.15, seg(t, RW, RW + 0.45)) : track(DEPTH, t, 2.2));
const Sea: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const g = React.useMemo(() => new THREE.PlaneGeometry(90, 90, 110, 110), []);
  const p = g.attributes.position; // drawn lying flat: plane z is height
  for (let n = 0; n < p.count; n++) { const x = p.getX(n), q = p.getY(n); p.setZ(n, 0.05 * Math.sin(x * 1.3 + t * 2.4) + 0.04 * Math.sin(q * 1.9 - t * 2.9) + 0.02 * Math.sin((x + q) * 3.1 + t * 4)); }
  p.needsUpdate = true; g.computeVertexNormals();
  return <mesh geometry={g} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}><meshStandardMaterial color="#2f8fc4" roughness={0.12} metalness={0.1} transparent opacity={0.72} side={THREE.DoubleSide} /></mesh>;
};
const Fish: React.FC<{ t: number; n: number; y: number }> = ({ t, n, y }) => { const u = ((t * (0.08 + rnd(n) * 0.08) + rnd(n + 1)) % 1) * 16 - 8; return (
  <group position={[u, y + Math.sin(t * 2 + n) * 0.2, -3 + rnd(n + 3) * 7]} scale={0.6 + rnd(n + 4) * 0.6}><Ball p={[0, 0, 0]} s={[0.3, 0.16, 0.08]} c={["#ff8a1e", "#ffd23f", "#e5484d"][n % 3]} /><mesh position={[-0.36, 0, 0]} rotation={[0, 0.5 * Math.sin(t * 14 + n), -Math.PI / 2]}><coneGeometry args={[0.15, 0.2, 4]} /><meshStandardMaterial color="#ffb347" /></mesh><Ball p={[0.18, 0.04, 0.07]} s={0.03} c="#111" /></group>); };
const Flood: React.FC<{ t: number }> = ({ t }) => {
  const y = depthAt(t), i = t < RW ? 7 : Math.min(7, Math.floor(t / STEP)), lt = t - i * STEP, bob = 0.04 * Math.sin(t * 2.6), swim = cl((y - 0.95) / 0.3);
  const z = t < RW ? 1.5 : mix(-0.5, 1.5, cl((t - 2.5) / 14)), w = walk((z / 0.8) * RAD, 0.18, 0.1);
  const stand: Pose = { ...REST, hipY: 0.88 + w.bob, lean: 0.08 + 0.15 * cl(y), footL: w.l, footR: w.r, armL: { pitch: 0.2, out: 0.3 + cl(y) * 0.9, elbow: 0.5 }, armR: { pitch: 0.2, out: 0.3 + cl(y) * 0.9, elbow: 0.5 }, eyes: blink(t), brow: y > 0.25 ? -1 : 0, mouth: y > 0.25 ? "open" : "smile", headPitch: 0.15 };
  const paddle: Pose = { ...REST, hipY: 0.9, lean: 0.25 + 0.06 * Math.sin(t * 5), headPitch: -0.5, armL: { pitch: 1.3 + 0.7 * Math.sin(t * 5), out: 0.5, elbow: 0.5 }, armR: { pitch: 1.3 - 0.7 * Math.sin(t * 5), out: 0.5, elbow: 0.5 }, footL: [0.15, 0.28 * Math.sin(t * 7)], footR: [0.15, -0.28 * Math.sin(t * 7)], eyes: 1.15, brow: -1, mouth: "open" };
  const top = y - 1.42 + bob, py = mix(0, top, swim), under = (i === 6 && t > RW && lt > 1.2);
  const cam: { p: V3; l: V3; f: number } = t < RW ? { p: [3.0, 0.7, 5.6], l: [-0.25, 2.85, 2.2], f: 50 } : i === 0 ? { p: [2.0, 1.3, z + 3.9], l: [-0.3, 1.5, z], f: 44 } : i === 1 ? { p: [5.0, 1.5, 6.6], l: [1.1, 1.0, 0.6], f: 48 } : i === 2 ? { p: [5.2, 1.8, 6.8], l: [1.2, 1.1, 0.4], f: 50 } : i === 3 ? { p: [2.2, py + 1.7, z + 3.2], l: [0, py + 1.2, z], f: 44 } : i === 4 ? { p: [3.2, y + 0.9, z + 4.2], l: [0.2, y + 0.1, z - 0.5], f: 48 } : i === 5 ? { p: [4.2, y + 1.2, z + 6], l: [-0.1, y + 0.6, z - 2.4], f: 52 } : under ? { p: [3.2, 1.0, 6.2], l: [0.0, 2.2, 2.0], f: 50 } : i === 6 ? { p: [4.0, y + 1.4, z + 6], l: [-0.1, y + 0.5, z - 2.4], f: 52 } : { p: mix3([7, y + 4.5, z + 14], [3.0, 0.7, 5.6], seg(lt, 3.9, 4.5)), l: mix3([2, y - 1, z - 8], [-0.25, 2.35, 2.2], seg(lt, 3.9, 4.5)), f: mix(54, 50, seg(lt, 3.9, 4.5)) };
  const wet = cam.p[1] < y - 0.1, sky = wet ? "#1d6f9c" : lerpC("#a9dcf5", "#8fa3ad", cl(t / 20));
  const diver = t < RW || (wet && i >= 6);
  const car = (x: number, zz: number, c: string, at: number, n: number) => { const f = cl((y - at) / 0.35), dz = Math.max(0, t < RW ? 18 : t - 8) * 0.12 * f; return <group position={[x + 0.3 * f * Math.sin(t * 0.6 + n), f * Math.max(0, y - at) + f * bob, zz - dz * 0.3]} rotation={[0.06 * f * Math.sin(t * 2 + n), f * 0.4 * Math.sin(t * 0.3 + n), 0.07 * f * Math.sin(t * 1.7 + n)]}><Car p={[0, -0.12, 0]} c={c} drop={0} flat={0} crush={0} /></group>; };
  return (
    <>
      <Cam pos={cam.p} look={cam.l} fov={cam.f} />
      <Sky c={sky} near={wet ? 3 : 26} far={wet ? 24 : 80} /><Lights amb={wet ? 1.5 : 1.1} />
      <City dmg={0} /><Street dmg={0} bow={0} />
      {car(2.3, 1.2, "#2f7de1", 0.22, 1)}{car(2.3, -4.6, "#f2c230", 0.45, 2)}{car(6.2, -1.5, "#d94848", 0.5, 3)}
      <Sea y={y} t={t} />
      {wet && Array.from({ length: 16 }, (_, n) => <Fish key={n} t={t} n={n} y={0.6 + rnd(n + 8) * 3.4} />)}
      {wet && Array.from({ length: 40 }, (_, n) => <mesh key={n} position={[-3 + rnd(n) * 8, ((t * 0.7 + rnd(n + 1) * 5) % 5), -3 + rnd(n + 2) * 8]}><icosahedronGeometry args={[0.02 + rnd(n + 3) * 0.04, 2]} /><meshBasicMaterial color="#d8f1ff" transparent opacity={0.6} /></mesh>)}
      {!wet && i >= 1 && t > RW && Array.from({ length: 12 }, (_, n) => <Box key={n} p={[-1 + rnd(n) * 8, y + 0.02 + 0.04 * Math.sin(t * 2 + n), 8 - ((t * 0.5 + rnd(n + 1) * 16) % 16)]} s={[0.3, 0.12, 0.2]} rot={[0.1, n, 0.1 * Math.sin(t * 2 + n)]} c={PAL[n % 6]} />)}
      <group position={[0, diver ? 1.3 + 0.2 * Math.sin(t * 1.4) : py, z]} rotation={[diver ? 0.9 : 0, diver ? 0.5 : 0, 0]}><Person p={diver ? { ...paddle, eyes: 1.25 } : swim > 0.4 ? paddle : stand} k={HERO} /></group>
    </>
  );
};

// ---------- 4. running ----------
const SPD = [10, 20, 40, 80, 160, 320, 640, 1280];
const dist = (t: number) => { let d = 0; const q = t < RW ? t + 60 : t; for (let i = 0; i < 8; i++) d += Math.max(0, Math.min(q, (i + 1) * STEP) - i * STEP) * Math.min(SPD[i] / 3.6, 130); return t < RW ? d + t * 130 : d; };
const RunCity: React.FC<{ off: number }> = ({ off }) => {
  const L = 15.6, o = off % L;
  return (
    <group position={[0, 0, -o]}>
      {Array.from({ length: 15 }, (_, i) => <React.Fragment key={i}><Building n={i % 3} p={[-5.3, 0, -24 + i * 5.2]} w={4.6} h={9 + rnd((i % 3) + 20) * 7} d={4.9} c={PAL[i % 3]} dmg={0} /><Building n={(i % 3) + 40} p={[12.6, 0, -24 + i * 5.2]} w={4.6} h={10 + rnd((i % 3) + 30) * 8} d={4.9} c={PAL[(i % 3) + 3]} dmg={0} /></React.Fragment>)}
      {Array.from({ length: 10 }, (_, i) => <group key={i} position={[-2.7, 0, -24 + i * 7.8]}><mesh position={[0, 2, 0]} castShadow><cylinderGeometry args={[0.05, 0.08, 4, 10]} /><meshStandardMaterial color="#2c3440" /></mesh><Box p={[0.35, 4, 0]} s={[0.8, 0.07, 0.09]} c="#2c3440" /></group>)}
      {Array.from({ length: 5 }, (_, i) => <group key={i} position={[-1.9, 0, -20 + i * 15.6]}><mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, 1.6, 10]} /><meshStandardMaterial color="#6b4a32" /></mesh><mesh position={[0, 2, 0]} castShadow><icosahedronGeometry args={[0.85, 2]} /><meshStandardMaterial color="#57a552" flatShading /></mesh></group>)}
      {Array.from({ length: 52 }, (_, i) => <React.Fragment key={i}><Box p={[-1.1, -0.06, -24 + i * 1.56]} s={[4.6, 0.12, 1.53]} c={i % 2 ? "#c3c2bd" : "#b4b3ac"} /><Box p={[9.1, -0.06, -24 + i * 1.56]} s={[3.4, 0.12, 1.53]} c={i % 2 ? "#c3c2bd" : "#b4b3ac"} />{i % 2 === 0 && <Box p={[4.2, -0.11, -24 + i * 1.56]} s={[0.16, 0.02, 1]} c="#f2d16b" />}</React.Fragment>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.2, -0.12, 10]} receiveShadow><planeGeometry args={[6.4, 90]} /><meshStandardMaterial color="#4a4d57" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 10]}><planeGeometry args={[160, 160]} /><meshStandardMaterial color="#8d8f94" /></mesh>
    </group>
  );
};
const Cheetah: React.FC<{ t: number }> = ({ t }) => { const a = Math.sin(t * 22), C = "#e2a94b"; return (
  <group rotation={[0.08 * a, 0, 0]}>
    <Ball p={[0, 0.62, 0]} s={[0.17, 0.19, 0.55]} c={C} /><Ball p={[0, 0.78, 0.62]} s={[0.13, 0.14, 0.17]} c={C} /><Ball p={[0, 0.74, 0.77]} s={[0.06, 0.06, 0.06]} c="#f6e2b8" /><Ball p={[0, 0.77, 0.83]} s={0.025} c="#222" />
    {[-1, 1].map((s) => <React.Fragment key={s}><Ball p={[s * 0.09, 0.91, 0.57]} s={0.05} c={C} /><Ball p={[s * 0.07, 0.83, 0.75]} s={0.024} c="#111" />{[0.42, -0.42].map((z) => <mesh key={z} position={[s * 0.1, 0.32, z + (z > 0 ? 1 : -1) * 0.14 * a]} rotation={[(z > 0 ? -1 : 1) * 0.75 * a, 0, 0]} castShadow><cylinderGeometry args={[0.055, 0.04, 0.62, 10]} /><meshStandardMaterial color={C} /></mesh>)}</React.Fragment>)}
    <mesh position={[0, 0.78, -0.8]} rotation={[-1.2 + 0.2 * a, 0, 0]}><cylinderGeometry args={[0.03, 0.04, 0.7, 8]} /><meshStandardMaterial color={C} /></mesh>
    {Array.from({ length: 26 }, (_, n) => { const u = rnd(n) * RAD, z = -0.45 + rnd(n + 2) * 0.9, r = Math.sqrt(Math.max(0, 1 - (z / 0.55) ** 2)); return <Ball key={n} p={[Math.cos(u) * 0.172 * r, 0.62 + Math.sin(u) * 0.192 * r, z]} s={0.022} c="#3b2815" />; })}
  </group>); };
const Speed: React.FC<{ t: number }> = ({ t }) => {
  const i = t < RW ? 7 : Math.min(7, Math.floor(t / STEP)), lt = t - i * STEP, k = t < RW ? 1 : track([0, 0.12, 0.26, 0.42, 0.58, 0.74, 0.88, 1], t);
  const cad = t < RW ? 12 : 2.2 + 7 * k, ph = t * cad * 3.0, w = walk(ph, 0.34, 0.16 + 0.3 * k), sw = Math.sin(ph), blur = k > 0.7;
  const pose: Pose = { ...REST, hipY: 0.82 + 0.05 * Math.abs(Math.cos(ph)), lean: 0.12 + 0.55 * k, headPitch: -0.1 - 0.4 * k, twist: 0.12 * sw, footL: w.l, footR: w.r, armL: { pitch: -sw * (0.7 + 0.5 * k), out: 0.1, elbow: 1.5 }, armR: { pitch: sw * (0.7 + 0.5 * k), out: 0.1, elbow: 1.5 }, eyes: k > 0.5 ? 0.6 : blink(t), brow: k > 0.3 ? 1 : 0, mouth: k > 0.5 ? "grit" : k > 0.2 ? "flat" : "smile" };
  const j = (n: number) => Math.sin(t * 61 + n * 2) * 0.03 * k * k;
  const cam: { p: V3; l: V3; f: number } = t < RW ? { p: [2.6, 0.7, 2.7], l: [-0.3, 1.55, 0], f: 56 } : i === 0 ? { p: [2.6, 1.25, 3.5], l: [-0.35, 1.45, 0], f: 44 } : i === 5 ? { p: [5.8, 1.7, 4.6], l: [1.3, 1.0, 0], f: 50 } : i % 2 === 0 ? { p: [2.7 - 0.6 * (i > 4 ? 1 : 0), 1.2, 3.2 - 0.1 * lt], l: [0, 1.15, 0], f: 44 + 10 * k } : { p: [3.6, 0.9, 1.2 + 0.2 * lt], l: [0.1, 1.15, 0.1], f: 46 + 12 * k };
  const p7 = i === 7 && t > RW ? { p: mix3([3.2, 1.4, -3.4], [2.6, 0.7, 2.7], seg(lt, 3.6, 4.9)), l: mix3([0, 1.2, -0.2], [-0.3, 1.55, 0], seg(lt, 3.6, 4.9)), f: 56 } : cam;
  const boom = t < RW || i === 7, smoke = t < RW || i >= 6, sky = lerpC("#a9dcf5", "#ffb27a", seg(t, 28, 36) + (t < RW ? 1 : 0));
  return (
    <>
      <Cam pos={[p7.p[0] + j(1), p7.p[1] + j(2), p7.p[2] + j(3)]} look={[p7.l[0] + j(4), p7.l[1] + j(5), p7.l[2]]} fov={p7.f} />
      <Sky c={sky} /><Lights warm={boom ? 1 : 0} />
      <RunCity off={dist(t)} />
      <group><Person p={pose} k={HERO} />{blur && [1, 2].map((n) => <group key={n} rotation={[0, 0, 0]}><Person p={{ ...pose, footL: walk(ph + n * 1.1, 0.34, 0.4).l, footR: walk(ph + n * 1.1, 0.34, 0.4).r }} k={{ ...HERO }} /></group>).slice(0, 1)}</group>
      {i === 3 && t > RW && <group position={[0.9, 0, -0.5 + 0.9 * seg(lt, 0.2, 3) - 2.4 * seg(lt, 3.4, 4.8)]}><Cheetah t={t} /></group>}
      {i === 2 && t > RW && <group position={[0.85, 0, 0.5 - 1.8 * seg(lt, 2.4, 4.6)]}><Person p={{ ...pose, footL: w.r, footR: w.l, armL: pose.armR, armR: pose.armL, mouth: "grit", brow: 1 }} k={{ skin: "#7a4a2c", hair: "#17100c", top: "#e5484d", pants: "#24262d", shoe: "#ffffff" }} /></group>}
      {i === 5 && t > RW && <group position={[3.2, 0, -0.6 + 1.4 * Math.sin(lt * 0.9) - 3 * seg(lt, 4, 5)]}><Box p={[0, 0.3, 0]} s={[0.7, 0.26, 3.2]} c="#d9232e" r={0.3} /><Box p={[0, 0.52, -0.3]} s={[0.36, 0.3, 0.9]} c="#b31720" /><Box p={[0, 0.22, 1.75]} s={[1.7, 0.06, 0.4]} c="#222" /><Box p={[0, 0.85, -1.55]} s={[1.3, 0.28, 0.1]} c="#222" />{[-1, 1].map((x) => [-1.1, 1.15].map((z) => <mesh key={`${x}${z}`} position={[x * 0.72, 0.3, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.36, 22]} /><meshStandardMaterial color="#17181b" /></mesh>))}</group>}
      {Array.from({ length: 80 }, (_, n) => { const u = (t * (4 + 70 * k) * (0.6 + rnd(n)) / 40 + rnd(n + 1)) % 1; return <mesh key={n} position={[-3 + rnd(n + 2) * 8, 0.1 + rnd(n + 3) * 4, 12 - u * 34]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.008, 0.008, 0.2 + 4 * k, 5]} /><meshBasicMaterial color="#fff" transparent opacity={0.55 * k} /></mesh>; })}
      {smoke && Array.from({ length: 26 }, (_, n) => { const u = (t * 1.8 + rnd(n)) % 1; return <mesh key={n} position={[(rnd(n + 1) - 0.5) * 0.4, 0.1 + u * 0.5, -0.2 - u * 3]} scale={0.08 + u * 0.32}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={u < 0.15 ? "#ff8a1e" : "#8a8580"} emissive={u < 0.15 ? "#ff5a00" : "#000"} transparent opacity={0.7 * (1 - u)} depthWrite={false} /></mesh>; })}
      {boom && [0, 1, 2].map((n) => { const u = ((t < RW ? t : lt) * 1.1 + n / 3) % 1; return <mesh key={n} position={[0, 1, 0.9 - u * 4.5]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.3 + u * 3, 0.5 + u * 1.4, 40, 1, true]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.34 * (1 - u)} side={THREE.DoubleSide} depthWrite={false} /></mesh>; }).map((e, n) => <group key={n} rotation={[0, 0, 0]}>{e}</group>)}
    </>
  );
};

const cm = (g: number) => { const c = 170 * g; return c >= 100 ? `${(c / 100).toFixed(1)} m` : c >= 10 ? `${Math.round(c)} cm` : `${c.toFixed(1)} cm`; };
const metres = (g: number) => (g < 1 ? `${Math.round(g * 100)} cm` : `${g < 10 ? g.toFixed(1) : Math.round(g)} m`);
export const DEFS: Record<string, Def> = {
  shrink: { title: ["What if you", "SHRANK", "by half every 5 s?"], label: "YOUR HEIGHT", vals: SH, hotFrom: 4, value: (_, g) => cm(g), rows: (g) => [["weight", 70 * g ** 3 >= 1 ? `${(70 * g ** 3).toFixed(1)} kg` : 70000 * g ** 3 >= 1 ? `${Math.round(70000 * g ** 3)} g` : `${(70000 * g ** 3).toFixed(2)} g`], ["a coffee cup looks", `${(0.15 / g).toFixed(1)} m tall`]], Scene: Shrink, sfx: [["whoosh", 5, 0.5], ["whoosh", 10, 0.5], ["whoosh", 15, 0.5], ["pop", 27.1, 0.7], ["slice", 30.4, 0.3], ["roar", 35.2, 0.3]] },
  wind: { title: ["What if the wind", "DOUBLED", "every 5 seconds?"], label: "WIND SPEED", vals: SPD, hotFrom: 4, value: (_, g) => `${Math.round(g)} km/h`, rows: (g) => [["that is", `${Math.round(g / 3.6)} m every second`], ["push on you vs. 10 km/h", `${Math.round((g / 10) ** 2).toLocaleString("en-US")}x`]], Scene: Wind, sfx: [["whoosh", 5.9, 0.6], ["whoosh", 16.4, 0.6], ["whoosh", 20.2, 0.6], ["roar", 25.3, 0.4], ["whoosh", 30.4, 0.7], ["boom", 35.1, 0.8]] },
  flood: { title: ["What if the flood", "DOUBLED", "every 5 seconds?"], label: "WATER DEPTH", vals: DEPTH, hotFrom: 3, value: (_, g) => metres(g), rows: (g) => [["weight on 1 m² of street", `${Math.round(g * 1000).toLocaleString("en-US")} kg`], ["floors under water", `${Math.floor(g / 3)}`]], Scene: Flood, sfx: [["whoosh", 5.2, 0.4], ["whoosh", 10.2, 0.4], ["whoosh", 15.4, 0.5], ["pop", 17, 0.5], ["whoosh", 25.2, 0.5], ["whoosh", 31.2, 0.6]] },
  speed: { title: ["What if you ran", "TWICE", "as fast every 5 s?"], label: "YOUR SPEED", vals: SPD, hotFrom: 4, value: (_, g) => `${Math.round(g)} km/h`, rows: (g) => [["100 metres in", `${(360 / g).toFixed(g < 100 ? 1 : 2)} s`], ["a marathon in", 42.2 / g >= 1 ? `${(42.2 / g).toFixed(1)} h` : `${Math.round((42.2 / g) * 60)} min`]], Scene: Speed, sfx: [["whoosh", 5, 0.5], ["whoosh", 10, 0.5], ["whoosh", 15, 0.5], ["whoosh", 20, 0.6], ["roar", 25, 0.3], ["roar", 30, 0.4], ["boom", 35.1, 0.9]] },
};

export const Double3D: React.FC<{ id: string; tl: TL }> = ({ id, tl }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, d = DEFS[id], g = gAt(d.vals, t), i = Math.floor(t / STEP);
  const rw = t >= RW && t < RW + 0.5 ? 1 - (t - RW) / 0.5 : 0, hit = i > 0 && i < 8 ? Math.max(0, 1 - (t - i * STEP) / 0.18) : 0, p = i > 0 ? Math.max(0, 1 - (t - i * STEP) / 0.3) : 0;
  const hot = t < RW || i >= d.hotFrom, to = t > 4.3 ? 1 - seg(t, 4.3, 4.6) : 1;
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily, color: "#fff" }}>
      <AbsoluteFill style={{ filter: rw ? `hue-rotate(${rw * 60}deg) contrast(${1 + rw * 0.4}) blur(${rw * 6}px)` : undefined }}>
        <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, logarithmicDepthBuffer: id === "shrink" }}><d.Scene t={t} /></ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 68%, rgba(0,0,0,.4))" }} />
      {rw > 0 && <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(255,255,255,${rw * 0.25}) 0 4px, transparent 4px 22px)` }}><div style={{ position: "absolute", top: 930, width: "100%", textAlign: "center", fontWeight: 900, fontSize: 150, textShadow: "0 6px 20px #000" }}>◀◀</div></AbsoluteFill>}
      <AbsoluteFill style={{ background: "#fff", opacity: hit * 0.35 }} />
      <div style={{ position: "absolute", left: 36, top: mix(560, 170, seg(t, 4.5, 4.8)), background: "rgba(10,12,20,.5)", borderRadius: 26, padding: "16px 26px 22px", textShadow: "0 3px 10px rgba(0,0,0,.75)" }}>
        <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: 2 }}>{d.label}</div>
        <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1.05, color: hot ? "#ff4a3a" : "#fff", transform: `scale(${1 + p * 0.3})`, transformOrigin: "left center", whiteSpace: "nowrap" }}>{d.value(t, g)}</div>
        {d.rows(g).map(([a, b]) => <div key={a} style={{ fontSize: 31, fontWeight: 700, lineHeight: 1.45 }}><span style={{ opacity: 0.85 }}>{a} </span><span style={{ color: hot ? "#ff8a76" : "#ffd84a" }}>{b}</span></div>)}
        <div style={{ width: 300, height: 12, background: "rgba(0,0,0,.45)", borderRadius: 6, marginTop: 14, overflow: "hidden" }}><div style={{ width: `${t < RW ? 100 : ((t % STEP) / STEP) * 100}%`, height: "100%", background: hot ? "#ff4a3a" : "#ffd84a" }} /></div>
      </div>
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontWeight: 900, opacity: to, transform: `scale(${1 + 0.06 * Math.max(0, 1 - t / 0.25)})`, textShadow: "0 6px 0 rgba(0,0,0,.55), 0 8px 24px rgba(0,0,0,.6)" }}>
        <div style={{ fontSize: 84, lineHeight: 1.08 }}>{d.title[0]}</div>
        <div style={{ display: "inline-block", background: "#ffd21f", color: "#15120a", fontSize: 108, lineHeight: 1, padding: "10px 34px 16px", borderRadius: 14, transform: "rotate(-3deg)", margin: "12px 0 14px", textShadow: "none", boxShadow: "0 10px 0 rgba(0,0,0,.35)" }}>{d.title[1]}</div>
        <div style={{ fontSize: 74, lineHeight: 1.05 }}>{d.title[2]}</div>
      </div>
      <Caps t={t} tl={tl} />
      <Audio src={staticFile(`${id}/music.wav`)} volume={0.28} />
      {tl.scenes.map((s) => <Sequence key={s.n} from={Math.round(s.start * fps)}><Audio src={staticFile(`${id}/vo_${s.n}.mp3`)} /></Sequence>)}
      {([["boom", 0, 0.7], ["scratch", RW, 0.5], ...[1, 2, 3, 4, 5, 6, 7].map((n) => ["boom", n * STEP, 0.4]), ...d.sfx] as [string, number, number][]).map(([n, at, v], q) => <Sequence key={q} from={Math.round(at * fps)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
