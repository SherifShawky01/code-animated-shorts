// Code-built 3D person: legs use two-bone IK (feet stay planted), arms are FK, face has eyes / brows / mouth.
import React, { useMemo } from "react";
import * as THREE from "three";

export type V3 = [number, number, number];
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const seg = (t: number, a: number, b: number) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export type Arm = { pitch: number; out: number; elbow: number }; // shoulder forward, shoulder sideways, elbow bend (rad)
export type Pose = {
  hipY: number; lean: number; twist?: number; roll?: number; headPitch: number; headYaw?: number; headRoll?: number;
  armL: Arm; armR: Arm; footL: [number, number]; footR: [number, number]; // foot [height, forward] from the ground under the hips
  kneeIn?: number; heel?: number; handL?: V3; handR?: V3; poleL?: V3; poleR?: V3; // hands as points in the torso frame (overrides arm angles)
  eyes: number; brow: number; mouth: "smile" | "flat" | "grit" | "open" | "laugh"; look?: [number, number];
};
export type Skin = { skin: string; hair: string; top: string; pants: string; shoe: string; buff?: number; hat?: string; tank?: boolean; beard?: boolean; thigh?: string; chest?: string; arm?: string }; // thigh / chest / arm: highlight colours

const CYL = new THREE.CylinderGeometry(1, 0.86, 1, 20), SPH = new THREE.SphereGeometry(1, 28, 20);
const UP = new THREE.Vector3(0, 1, 0);
const Mat: React.FC<{ c: string; r?: number }> = ({ c, r = 0.75 }) => <meshStandardMaterial color={c} roughness={r} />;
const Ball: React.FC<{ p: V3; s: V3 | number; c: string; r?: number; rot?: V3 }> = ({ p, s, c, r, rot }) => (
  <mesh geometry={SPH} position={p} scale={typeof s === "number" ? [s, s, s] : s} rotation={rot} castShadow receiveShadow><Mat c={c} r={r} /></mesh>
);
const Bone: React.FC<{ a: V3; b: V3; r: number; r2?: number; c: string }> = ({ a, b, r, r2 = r, c }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length() || 1e-4;
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().multiplyScalar(-1 / L));
  const m = A.add(B).multiplyScalar(0.5);
  return (
    <>
      <mesh geometry={CYL} position={m} quaternion={q} scale={[r, L, r]} castShadow receiveShadow><Mat c={c} /></mesh>
      <Ball p={a} s={r} c={c} /><Ball p={b} s={r2} c={c} />
    </>
  );
};
// knee position for a leg from (hy, 0) to (fy, fz)
const knee = (hy: number, fy: number, fz: number, l = 0.44): [number, number] => {
  const dy = fy - hy, d = Math.min(Math.hypot(dy, fz), 2 * l - 0.001), h = Math.sqrt(l * l - (d * d) / 4), a = Math.atan2(fz, -dy);
  return [hy - Math.cos(a) * (d / 2) + Math.sin(a) * h, Math.sin(a) * (d / 2) + Math.cos(a) * h];
};
const reach = (hy: number, fy: number, fz: number, l = 0.44): [number, number] => {
  const dy = fy - hy, d = Math.hypot(dy, fz), k = Math.min(1, (2 * l - 0.001) / d);
  return [hy + dy * k, fz * k];
};

const Leg: React.FC<{ s: number; hipY: number; foot: [number, number]; k: Skin; kneeIn?: number; heel?: number }> = ({ s, hipY, foot, k, kneeIn = 0, heel = 0 }) => {
  const hy = hipY, x = 0.11 * s, [fy, fz] = reach(hy, foot[0] + 0.07, foot[1]), [ky, kz] = knee(hy, fy, fz), w = 1 + (k.buff ?? 0) * 0.25;
  return (
    <>
      <Bone a={[x, hy, 0]} b={[x - s * kneeIn, ky, kz]} r={0.098 * w} r2={0.078 * w} c={k.thigh ?? k.pants} />
      <Bone a={[x - s * kneeIn, ky, kz]} b={[x, fy, fz]} r={0.076 * w} r2={0.056} c={k.pants} />
      <group position={[x, fy, fz]} rotation={[heel, 0, 0]}>
        <Ball p={[0, -0.025, 0.06]} s={[0.066, 0.05, 0.135]} c={k.shoe} r={0.5} />
        <Ball p={[0, -0.052, 0.06]} s={[0.07, 0.022, 0.14]} c="#f4f4f4" r={0.6} />
      </group>
    </>
  );
};
const ArmM: React.FC<{ s: number; a: Arm; k: Skin; item?: React.ReactNode }> = ({ s, a, k, item }) => {
  const b = k.buff ?? 0, R = 0.062 + b * 0.034, sleeve = k.tank ? k.skin : k.top;
  return (
    <group position={[s * (0.2 + b * 0.075), 0.47, 0]} rotation={[-a.pitch, 0, s * a.out]}>
      <Ball p={[0, 0, 0]} s={0.084 + b * 0.045} c={sleeve} />
      <Bone a={[0, 0, 0]} b={[0, -0.28, 0]} r={R} r2={R * 0.85} c={k.arm ?? sleeve} />
      {b > 0 && <Ball p={[0, -0.14, 0.03 * b]} s={[0.085, 0.11, 0.085]} c={k.arm ?? sleeve} />}
      <group position={[0, -0.28, 0]} rotation={[-a.elbow, 0, 0]}>
        <Bone a={[0, 0, 0]} b={[0, -0.25, 0]} r={0.054 + b * 0.018} r2={0.044} c={k.tank ? k.skin : k.top} />
        <Ball p={[0, -0.3, 0]} s={[0.05, 0.066, 0.056]} c={k.skin} />
        <Ball p={[-s * 0.042, -0.29, 0.03]} s={[0.02, 0.036, 0.022]} c={k.skin} />
        {item && <group position={[0, -0.31, 0.06]} rotation={[a.elbow + a.pitch, 0, 0]}>{item}</group>}
      </group>
    </group>
  );
};

const ArmTo: React.FC<{ s: number; hand: V3; pole: V3; k: Skin; item?: React.ReactNode }> = ({ s, hand, pole, k, item }) => {
  const b = k.buff ?? 0, R = 0.062 + b * 0.034, c = k.arm ?? (k.tank ? k.skin : k.top), L1 = 0.28, L2 = 0.3;
  const S = new THREE.Vector3(s * (0.2 + b * 0.075), 0.47, 0), v = new THREE.Vector3(...hand).sub(S);
  const d = Math.min(v.length(), L1 + L2 - 0.002), n = v.normalize(), a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const q = new THREE.Vector3(...pole), side = q.sub(n.clone().multiplyScalar(q.dot(n))).normalize();
  const E = S.clone().addScaledVector(n, a).addScaledVector(side, h), H = S.clone().addScaledVector(n, d), t = (x: THREE.Vector3): V3 => [x.x, x.y, x.z];
  return (
    <>
      <Ball p={t(S)} s={0.084 + b * 0.045} c={k.tank ? k.skin : k.top} />
      <Bone a={t(S)} b={t(E)} r={R} r2={R * 0.85} c={c} />
      {b > 0 && <Ball p={t(S.clone().lerp(E, 0.5))} s={0.087} c={c} />}
      <Bone a={t(E)} b={t(H)} r={0.054 + b * 0.018} r2={0.044} c={k.tank ? k.skin : k.top} />
      <Ball p={t(H)} s={0.06} c={k.skin} />
      {item && <group position={H}>{item}</group>}
    </>
  );
};

const Face: React.FC<{ p: Pose; k: Skin }> = ({ p, k }) => {
  const [lx, ly] = p.look ?? [0, 0], laugh = p.mouth === "laugh";
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <group position={[s * 0.062, 0.035, 0.133]} rotation={[0, s * 0.3, 0]}>
            <mesh geometry={SPH} scale={[0.042, 0.052 * Math.max(0.1, p.eyes), 0.026]}><Mat c="#ffffff" r={0.25} /></mesh>
            {p.eyes > 0.3 && <>
              <mesh geometry={SPH} position={[lx * 0.018, ly * 0.02, 0.018]} scale={[0.022, 0.026, 0.012]}><Mat c="#2b1a10" r={0.2} /></mesh>
              <mesh geometry={SPH} position={[0.008 + lx * 0.018, 0.012 + ly * 0.02, 0.029]} scale={0.0065}><meshBasicMaterial color="#fff" /></mesh>
            </>}
            {laugh && <mesh position={[0, -0.005, 0.026]}><torusGeometry args={[0.03, 0.008, 8, 16, Math.PI]} /><Mat c="#2b1a10" /></mesh>}
          </group>
          <mesh position={[s * 0.064, 0.108 - p.brow * 0.02, 0.146]} rotation={[0, s * 0.3, s * p.brow * 0.45]}><boxGeometry args={[0.072, 0.017, 0.018]} /><Mat c={k.hair} /></mesh>
          <Ball p={[s * 0.168, 0.01, 0]} s={[0.026, 0.044, 0.034]} c={k.skin} />
        </group>
      ))}
      <Ball p={[0, -0.012, 0.172]} s={[0.025, 0.03, 0.03]} c={k.skin} />
      {p.mouth === "smile" && <mesh position={[0, -0.052, 0.148]} rotation={[-0.15, 0, Math.PI]}><torusGeometry args={[0.04, 0.0085, 8, 20, Math.PI]} /><Mat c="#6b1f1f" /></mesh>}
      {p.mouth === "flat" && <mesh position={[0, -0.084, 0.149]}><boxGeometry args={[0.07, 0.012, 0.015]} /><Mat c="#6b1f1f" /></mesh>}
      {p.mouth === "grit" && <group position={[0, -0.08, 0.136]}>
        <mesh><boxGeometry args={[0.092, 0.038, 0.018]} /><Mat c="#6b1f1f" /></mesh>
        {[-2, -1, 0, 1, 2].map((n) => <mesh key={n} position={[n * 0.0172, 0, 0.007]}><boxGeometry args={[0.0155, 0.029, 0.016]} /><Mat c="#fff" /></mesh>)}
      </group>}
      {(p.mouth === "open" || laugh) && <group position={[0, -0.088, 0.143]}>
        <mesh geometry={SPH} scale={[laugh ? 0.06 : 0.04, laugh ? 0.05 : 0.048, 0.022]}><Mat c="#4a1216" /></mesh>
        <mesh geometry={SPH} position={[0, -0.02, 0.01]} scale={[0.034, 0.02, 0.016]}><Mat c="#e2616b" /></mesh>
        {laugh && <mesh position={[0, 0.026, 0.014]}><boxGeometry args={[0.085, 0.018, 0.012]} /><Mat c="#fff" /></mesh>}
      </group>}
    </group>
  );
};

export const Person: React.FC<{ p: Pose; k: Skin; itemR?: React.ReactNode; itemL?: React.ReactNode; torso?: React.ReactNode }> = ({ p, k, itemR, itemL, torso }) => {
  const b = k.buff ?? 0;
  return (
    <group>
      <Leg s={-1} hipY={p.hipY} foot={p.footL} k={k} kneeIn={p.kneeIn} heel={p.heel} /><Leg s={1} hipY={p.hipY} foot={p.footR} k={k} kneeIn={p.kneeIn} heel={p.heel} />
      <group position={[0, p.hipY, 0]} rotation={[p.lean, p.twist ?? 0, p.roll ?? 0]}>
        <Ball p={[0, 0.02, 0]} s={[0.185, 0.13, 0.135]} c={k.pants} />
        <Ball p={[0, 0.17, 0]} s={[0.178 + b * 0.01, 0.2, 0.135]} c={k.top} />
        <Ball p={[0, 0.36, 0.005]} s={[0.222 + b * 0.07, 0.185, 0.145 + b * 0.04]} c={k.chest ?? k.top} />
        {b > 0 && [-1, 1].map((s) => <Ball key={s} p={[s * 0.115, 0.385, 0.094]} s={[0.135, 0.09, 0.06]} c={k.chest ?? k.top} />)}
        {!k.tank && <>
          <mesh position={[0, 0.505, -0.02]} rotation={[Math.PI / 2 - 0.35, 0, 0]} castShadow><torusGeometry args={[0.1, 0.045, 12, 28]} /><Mat c={k.top} /></mesh>
          <mesh position={[0, 0.13, 0.125]} rotation={[0.05, 0, 0]}><boxGeometry args={[0.2, 0.085, 0.03]} /><Mat c={k.top} r={0.95} /></mesh>
        </>}
        <Bone a={[0, 0.5, 0]} b={[0, 0.58, 0.005]} r={0.062 + b * 0.02} c={k.skin} />
        {p.handL ? <ArmTo s={-1} hand={p.handL} pole={p.poleL ?? [-1, -1, -1]} k={k} item={itemL} /> : <ArmM s={-1} a={p.armL} k={k} item={itemL} />}
        {p.handR ? <ArmTo s={1} hand={p.handR} pole={p.poleR ?? [1, -1, -1]} k={k} item={itemR} /> : <ArmM s={1} a={p.armR} k={k} item={itemR} />}
        {torso}
        <group position={[0, 0.62, 0.01]} rotation={[p.headPitch, p.headYaw ?? 0, p.headRoll ?? 0]}>
          <group position={[0, 0.115, 0.02]} scale={1.12}>
            <Ball p={[0, 0, 0]} s={[0.165, 0.185, 0.165]} c={k.skin} r={0.6} />
            {k.beard && <Ball p={[0, -0.095, 0.035]} s={[0.135, 0.1, 0.128]} c={k.hair} />}
            <Face p={p} k={k} />
            {k.hat ? <>
              <mesh position={[0, 0.055, -0.008]} castShadow><sphereGeometry args={[0.179, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c={k.hat} r={0.95} /></mesh>
              <mesh position={[0, 0.068, -0.005]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.166, 0.028, 10, 32]} /><Mat c={k.hat} r={0.95} /></mesh>
              <Ball p={[0, 0.245, -0.01]} s={0.04} c="#ffffff" />
            </> : <>
              <mesh position={[0, 0.045, -0.018]} rotation={[-0.25, 0, 0]} castShadow><sphereGeometry args={[0.178, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c={k.hair} r={0.9} /></mesh>
              {[-0.09, -0.03, 0.03, 0.09].map((x, n) => <Ball key={x} p={[x, 0.18 - Math.abs(x) * 0.4, 0.075]} s={[0.045, 0.04, 0.06]} c={k.hair} rot={[0.4, 0, n]} />)}
            </>}
          </group>
        </group>
      </group>
    </group>
  );
};

export const REST: Pose = {
  hipY: 0.9, lean: 0, headPitch: 0, armL: { pitch: 0, out: 0.12, elbow: 0.2 }, armR: { pitch: 0, out: 0.12, elbow: 0.2 },
  footL: [0, 0], footR: [0, 0], eyes: 1, brow: 0, mouth: "smile",
};
export const walk = (ph: number, stride: number, lift: number): { l: [number, number]; r: [number, number]; bob: number } => {
  const f = (a: number): [number, number] => { // half the cycle on the ground, half swinging
    const u = ((a / (Math.PI * 2)) % 1 + 1) % 1;
    return u < 0.5 ? [0, mix(stride, -stride, u * 2)] : [Math.sin((u - 0.5) * 2 * Math.PI) * lift, mix(-stride, stride, seg(u, 0.5, 1))];
  };
  return { l: f(ph), r: f(ph + Math.PI), bob: 0.02 * Math.cos(ph * 2) };
};

export const useTex = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => useMemo(() => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  paint(c.getContext("2d")!);
  const x = new THREE.CanvasTexture(c);
  x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8;
  return x;
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);
