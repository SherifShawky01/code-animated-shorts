// Gym chat jokes: a phone chat plays out on top, two 3D gym guys react below. ~10 s, no voice.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import * as THREE from "three";
import { Person, Pose, REST, Skin, seg } from "../whatif3d/Rig";

const { fontFamily } = loadFont("normal", { weights: ["700", "900"], subsets: ["latin"] });
const W = 1080, H = 1920, TOP = 1060;
type Msg = { me?: boolean; text: string; at: number; big?: boolean };
export type Chat = { name: string; avatar: string; hook: string; msgs: Msg[]; punch: number; dur: number };

export const CHATS: Record<string, Chat> = {
  bench: { name: "Gym Bro 💪", avatar: "🦍", hook: "my gym bro is so sweet 🥹", punch: 5.2, dur: 10, msgs: [
    { text: "Bro you look HUGE lately 😭🔥", at: 0.0 }, { me: true, text: "Stop it 🥹", at: 1.2 },
    { text: "Fr you inspire the whole gym ❤️", at: 2.2 }, { me: true, text: "Love you bro 🥹❤️", at: 3.5 },
    { text: "Now get off the bench. You've been on your phone for 25 minutes 🐴", at: 5.2, big: true }, { me: true, text: "🙂🙂🙂🙂", at: 7.2 } ] },
  mom: { name: "Mom ❤️", avatar: "👩", hook: "mom noticed my gains 🥹", punch: 5.2, dur: 10, msgs: [
    { text: "My son got so strong 😍", at: 0.0 }, { me: true, text: "You noticed?? 🥹💪", at: 1.2 },
    { text: "Arms like a superhero ❤️", at: 2.2 }, { me: true, text: "Best mom ever 😭❤️", at: 3.5 },
    { text: "Good. Come carry ALL the groceries. ONE trip 🛍️🛍️🛍️", at: 5.2, big: true }, { me: true, text: "🙂🙂🙂🙂", at: 7.2 } ] },
  coach: { name: "Coach 🏋️", avatar: "🧔", hook: "coach finally said it 🥹", punch: 5.2, dur: 10, msgs: [
    { text: "Best leg day I've ever seen 👏", at: 0.0 }, { me: true, text: "Really coach?? 🥹", at: 1.2 },
    { text: "I'm proud of you champ ❤️", at: 2.2 }, { me: true, text: "I can't feel my legs 😭", at: 3.5 },
    { text: "Great. Warm-up done. Now we start 😈", at: 5.2, big: true }, { me: true, text: "🙂🙂🙂🙂", at: 7.2 } ] },
};

const A: Skin = { skin: "#c98a5e", hair: "#1d1512", top: "#e5484d", pants: "#24262d", shoe: "#ffffff", buff: 1, tank: true, beard: true };
const B: Skin = { skin: "#f0bd94", hair: "#b5763a", top: "#34b6c9", pants: "#2c3350", shoe: "#ffd23f", buff: 0.65, tank: true, hat: "#f4a51c" };

const Cam: React.FC<{ z: number }> = ({ z }) => {
  const cam = useThree().camera as THREE.PerspectiveCamera;
  cam.fov = 34; cam.aspect = W / (H - TOP); cam.position.set(0, 1.42, z); cam.lookAt(0, 1.18, 0); cam.updateProjectionMatrix();
  return null;
};
const bro = (t: number, punch: number, off: number): Pose => {
  const k = seg(t, punch + 0.45, punch + 0.75), b = t + off, blink = (b % 2.6) < 0.12 ? 0.1 : 1, hh = Math.abs(Math.sin(b * 9)) * k;
  const s = off ? -1 : 1;
  return {
    ...REST, hipY: 0.88 + 0.012 * Math.sin(b * 3), lean: 0.03 + k * (0.22 + 0.14 * Math.sin(b * 9)), roll: 0.04 * s * Math.sin(b * 2.2),
    headPitch: 0.16 * (1 - k) - 0.3 * k + 0.14 * hh, headYaw: s * (0.28 - 0.1 * k), headRoll: 0.1 * Math.sin(b * 6) * k,
    armL: off ? { pitch: 0.75 * k, out: 0.28 - 0.1 * k, elbow: 0.5 + 1.3 * k } : { pitch: 0.2, out: 0.3 + 0.3 * k, elbow: 0.6 + 0.7 * hh },
    armR: off ? { pitch: 0.2, out: 0.3 + 0.3 * k, elbow: 0.6 + 0.8 * hh } : { pitch: 1.05, out: -0.1, elbow: 1.1 + 0.3 * hh },
    eyes: k > 0.5 ? 0.16 : blink, brow: k > 0.5 ? -0.8 : t > punch ? -1 : 0, mouth: k > 0.5 ? "laugh" : t > punch ? "open" : "smile", look: [s * 0.3, -0.5],
  };
};
const Phone: React.FC = () => (
  <group rotation={[-0.5, 0.2, 0]}>
    <mesh castShadow><boxGeometry args={[0.13, 0.25, 0.018]} /><meshStandardMaterial color="#111318" roughness={0.3} /></mesh>
    <mesh position={[0, 0, -0.011]}><planeGeometry args={[0.115, 0.23]} /><meshBasicMaterial color="#8fd3ff" side={THREE.DoubleSide} /></mesh>
  </group>
);
export const Gym: React.FC = () => (
  <>
    <mesh position={[0, 1.5, -2.2]} receiveShadow><planeGeometry args={[14, 7]} /><meshStandardMaterial color="#3a4052" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#1c1e25" roughness={0.6} /></mesh>
    {[0, 1].map((r) => Array.from({ length: 9 }, (_, i) => {
      const x = -2.4 + i * 0.6, y = 0.7 + r * 0.75, R = 0.11 + ((i + r) % 3) * 0.02, c = ["#e5484d", "#f4a51c", "#34b6c9"][(i + r) % 3];
      return (
        <group key={`${r}${i}`} position={[x, y, -1.8]}>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[R, R, 0.12, 20]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>)}
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.3, 10]} /><meshStandardMaterial color="#cfd4dc" metalness={0.5} roughness={0.3} /></mesh>
        </group>
      );
    }))}
    {[0.55, 1.3].map((y) => <mesh key={y} position={[0, y, -1.8]} castShadow><boxGeometry args={[6, 0.06, 0.4]} /><meshStandardMaterial color="#0f1116" /></mesh>)}
  </>
);

const Bubble: React.FC<{ m: Msg; t: number }> = ({ m, t }) => {
  const k = interpolate(t, [m.at, m.at + 0.28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  if (t < m.at) return null;
  return (
    <div style={{ display: "flex", justifyContent: m.me ? "flex-end" : "flex-start", transform: `scale(${k})`, transformOrigin: m.me ? "right bottom" : "left bottom", marginTop: 18 }}>
      <div style={{ maxWidth: 900, background: m.me ? "#3a52d6" : m.big ? "#e5484d" : "#2a2e39", color: "#fff", borderRadius: 34, borderBottomRightRadius: m.me ? 8 : 34, borderBottomLeftRadius: m.me ? 34 : 8, padding: "18px 30px 20px", fontSize: m.big ? 50 : 45, fontWeight: 700, lineHeight: 1.22 }}>{m.text}</div>
    </div>
  );
};

export const GymChat: React.FC<{ id: string }> = ({ id }) => {
  const c = CHATS[id], f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const z = t < c.punch ? 4.3 - 0.12 * t : 3.2 + 0.25 * seg(t, c.punch + 0.5, c.dur), sh = t > c.punch && t < c.punch + 0.35 ? Math.sin(t * 90) * 14 : 0;
  const typing = c.msgs.some((m) => !m.me && m.at > 0 && t > m.at - 0.75 && t < m.at);
  return (
    <AbsoluteFill style={{ background: "#0d0f14", fontFamily: `${fontFamily}, "Segoe UI Emoji"`, color: "#fff" }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: W, height: TOP, overflow: "hidden", transform: `translateX(${sh}px)` }}>
        <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontSize: 58, fontWeight: 900 }}><span style={{ background: "#ffd21f", color: "#14110a", padding: "6px 26px 12px", borderRadius: 14, display: "inline-block", transform: "rotate(-1.5deg)" }}>{c.hook}</span></div>
        <div style={{ position: "absolute", top: 190, left: 0, right: 0, height: 120, zIndex: 2, background: "#191c25", display: "flex", alignItems: "center", gap: 24, padding: "0 46px" }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: "#3b4152", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>{c.avatar}</div>
          <div><div style={{ fontSize: 42, fontWeight: 900 }}>{c.name}</div><div style={{ fontSize: 27, color: typing ? "#5ee08a" : "#9aa3b5" }}>{typing ? "typing..." : "online"}</div></div>
        </div>
        <div style={{ position: "absolute", top: 310, bottom: 24, left: 46, right: 46, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          {c.msgs.map((m, i) => <Bubble key={i} m={m} t={t} />)}
        </div>
      </div>
      <div style={{ position: "absolute", top: TOP, left: 0, width: W, height: H - TOP, transform: `translateX(${sh * 0.6}px)` }}>
        <ThreeCanvas width={W} height={H - TOP} shadows gl={{ antialias: true }}>
          <Cam z={z} />
          <color attach="background" args={["#1a1d26"]} />
          <hemisphereLight args={["#ffffff", "#5a6078", 1.7]} />
          <directionalLight position={[2.5, 4.5, 4]} intensity={3.2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-2} />
          <pointLight position={[-2.5, 2, -1]} intensity={9} color="#ff5a3c" /><pointLight position={[2.5, 2, -1]} intensity={9} color="#38a8ff" />
          <Gym />
          <group position={[-0.46, 0, 0]} rotation={[0, 0.25, 0]}><Person p={bro(t, c.punch, 0)} k={A} itemR={<Phone />} /></group>
          <group position={[0.46, 0, -0.05]} rotation={[0, -0.25, 0]}><Person p={bro(t, c.punch, 0.7)} k={B} /></group>
        </ThreeCanvas>
      </div>
      <div style={{ position: "absolute", top: TOP - 3, left: 0, right: 0, height: 6, background: "#ffd21f" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: t > c.punch && t < c.punch + 0.15 ? 0.35 : 0 }} />
      <Audio src={staticFile("doorway/music.wav")} volume={(fr) => (fr / fps > c.punch ? 0 : 0.28)} />
      {c.msgs.map((m, i) => <Sequence key={i} from={Math.round(m.at * fps)}><Audio src={staticFile("sfx/pop.wav")} volume={0.7} /></Sequence>)}
      <Sequence from={Math.round(c.punch * fps)}><Audio src={staticFile("sfx/boom.wav")} volume={0.9} /></Sequence>
      <Sequence from={Math.round(7.2 * fps)}><Audio src={staticFile("sfx/cringe.wav")} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};
