import React, {useRef} from "react";
import * as THREE from "three";
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame, useThree} from "@react-three/fiber";
import type {Pose} from "./Boy";
import {Toy, ToyLook} from "./Toy";
import {Post} from "./Post";
import {fontFamily} from "./Video";
import {Sky, SunLight, Town, V3} from "./Sets5";
import {sm, rbox} from "./Sets9";
import {SunFace, Moon, Backyard, SkyDome} from "./Sets13";
import {BedroomC, Hen} from "./Sets19";
import {Bg} from "./Sets20";
import {Gato} from "./Sets40";
import {Vapor} from "./Sets41";
import {CrocsGrande, ET, NaveChinelo, Pave, Sinal, Oco} from "./Sets48";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingCaimbra2.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_CAIMBRA = F(words[words.length - 1].e + 1.2);

/* ---------- personagens ---------- */
const BOY: ToyLook = {hoodie: true, crocs: "#ffd21f"};
const NEIGHBORS: ToyLook[] = [
  {shirt: "#e8414f", pants: "#101018", hairStyle: "spiky", hair: "#2a1a10"},
  {shirt: "#2ecc71", pants: "#2e86de", hairStyle: "ponytail", hair: "#5a3a20", lips: "#c0392b"},
  {shirt: "#9b59b6", pants: "#101018", hairStyle: "curly", hair: "#101018"},
  {shirt: "#ff8a1f", pants: "#5a4a3a", hairStyle: "bun", hair: "#d9d9d9"},
  {shirt: "#2e86de", pants: "#ffffff", hairStyle: "mohawk", hair: "#101018"},
  {shirt: "#f06292", pants: "#3a3f4a", hairStyle: "long", hair: "#2a1a10", lips: "#c0392b"},
];

const blinkCurve = (f: number) => clamp(1 - Math.abs(((f + 20) % 97) - 3) / 3);
const idle = (f: number, extra: Pose = {}): Pose => ({breathe: Math.sin((f / FPS) * 2.4), blink: blinkCurve(f), ...extra});
const ARMS_UP: Pose = {rShoulder: [-2.9, 0, -0.35], rElbow: -0.2, lShoulder: [-2.9, 0, 0.35], lElbow: -0.2};
const HOLD: Pose = {rShoulder: [-1.0, 0.35, 0.05], rElbow: -1.3};
const SIP: Pose = {rShoulder: [-1.15, 0.12, 0.05], rElbow: -1.8, head: [-0.18, 0, 0]};
const RUN = (t: number, i = 0): Pose => ({walk: t * 16 + i, walkAmt: 1.3, rShoulder: [-0.9 * Math.sin(t * 16 + i), 0, -0.15], rElbow: -1.2, lShoulder: [0.9 * Math.sin(t * 16 + i), 0, 0.15], lElbow: -1.2, torso: [0.25, 0, 0]});

type ShotProps = {f: number; a: number; b: number; t: number};
type Shot = {from: number; Comp: React.FC<ShotProps>};
const Cam: React.FC<{pos: V3; look: V3; fov: number; f: number; a: number; punch?: number}> = ({pos, look, fov, f, a, punch = 7}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...pos);
  c.fov = fov + punch * (1 - easeOut(clamp((f - a) / 9)));
  c.near = 0.03;
  c.far = 900;
  c.updateProjectionMatrix();
  c.lookAt(...look);
  return null;
};
const InHand: React.FC<{palm: React.RefObject<THREE.Object3D | null>; children: React.ReactNode}> = ({palm, children}) => {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!palm.current || !g.current) return;
    palm.current.updateWorldMatrix(true, false);
    const m = palm.current.matrixWorld.clone();
    const par = g.current.parent;
    if (par) {
      par.updateWorldMatrix(true, false);
      m.premultiply(par.matrixWorld.clone().invert());
    }
    m.decompose(g.current.position, g.current.quaternion, g.current.scale);
  }, -1);
  return <group ref={g}>{children}</group>;
};
const HandToy: React.FC<{pose: Pose; look: ToyLook; headExtra?: React.ReactNode; item: React.ReactNode}> = ({pose, look, headExtra, item}) => {
  const palm = useRef<THREE.Object3D>(null);
  return (
    <>
      <Toy pose={pose} look={look} palmRef={palm} headExtra={headExtra} />
      <InHand palm={palm}>{item}</InHand>
    </>
  );
};
const KitchenLights: React.FC<{night?: boolean}> = ({night = false}) => (
  <>
    <hemisphereLight args={[night ? "#9fb0ff" : "#fff6e6", "#b08a60", night ? 0.6 : 1.0]} />
    <pointLight position={[0.3, 3.2, 1.6]} intensity={night ? 7 : 10} distance={12} decay={1.4} color="#fff4e0" castShadow />
  </>
);
const DayOut: React.FC<{x?: number; z?: number}> = ({x = 0, z = 0}) => (
  <>
    <Sky />
    <hemisphereLight args={["#d6ecff", "#a08a5e", 1.1]} />
    <SunLight target={[x, 1, z]} dir={[-6, 10, 7]} intensity={2.6} ext={12} />
  </>
);
/** coração batendo (na frente do peito) */
const Heart: React.FC<{p: V3; s: number}> = ({p, s}) => {
  const m = sm("#e8262d", 0.3, {emissive: "#e8262d", emissiveIntensity: 0.6});
  return (
    <group position={p} scale={s}>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[0.06 * sd, 0.05, 0]} material={m}>
          <sphereGeometry args={[0.08, 14, 10]} />
        </mesh>
      ))}
      <mesh position={[0, -0.05, 0]} rotation={[0, 0, Math.PI]} material={m}>
        <coneGeometry args={[0.135, 0.18, 16]} />
      </mesh>
    </group>
  );
};
/** risquinhos de velocidade atrás de quem corre */
const SpeedLines: React.FC<{p: V3; dir?: number}> = ({p, dir = -1}) => {
  const r = rng(9);
  const ls = Array.from({length: 7}, () => [r() * 2.2, 0.3 + r() * 1.4, (r() - 0.5) * 0.4] as V3);
  return (
    <group position={p}>
      {ls.map((q, i) => (
        <mesh key={i} position={[dir * (0.6 + q[0]), q[1], q[2]]}>
          <boxGeometry args={[0.9 + (i % 3) * 0.4, 0.025, 0.025]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- horários ---------- */
const CAIMBRA0 = at(0, "caimbra");
const ESTICA0 = at(0, "estica");
const ANTENA0 = at(0, "antena");
const GATINHO1 = at(1, "gatinho");
const CROCS1 = at(1, "crocs");
const UM2 = at(2, "um");
const DOIS2 = at(2, "dois");
const CINCO2 = at(2, "cinco");
const DEZ2 = at(2, "dez");
const CATORZE2 = at(2, "catorze");
const NAVE4 = at(4, "nave");
const BUZINA4 = at(4, "buzina");
const DESCEM5 = at(5, "descem");
const PANTUFA5 = at(5, "pantufa");
const MIMICA5 = at(5, "mimica");
const CHORO6 = at(6, "choro");
const LUA6 = at(6, "lua");
const DESMAIA6 = at(6, "desmaia");
const LAMBE6 = at(6, "lambe");
const TIO8 = at(8, "tio");
const ACORDA8 = at(8, "acorda");
const TRADUZ8 = at(8, "traduz", 1);
const RIEM9 = at(9, "riem");
const TREMER9 = at(9, "tremer");
const SOL9 = at(9, "sol");
const GALO9 = at(9, "galo");
const FURADEIRA9 = at(9, "furadeira");
const QUINTO11 = at(11, "quinto");
const OCO11 = at(11, "oco");
const ECO11 = at(11, "eco");
const LEVAM12 = at(12, "levam", 0);
const TIO12 = at(12, "tio");
const EMBORA13 = at(13, "embora");
const PASSA13 = at(13, "passa");
const PARABENS14 = at(14, "parabens");
const FURINHO14 = at(14, "furinho");
const SERTANEJO14 = at(14, "sertanejo");
const SEGUE15 = at(15, "segue");
const GATINHO15 = at(15, "gatinho");

/* ---------- física e utilidades ---------- */
const tf = (fr: number) => fr / FPS;
const hop = (fr: number, from: number, dur = 16, h = 0.4) => {
  const k = (fr - from) / dur;
  return k > 0 && k < 1 ? Math.sin(k * Math.PI) * h : 0;
};
const PBoy: React.FC<{id: string; a: number; f: number; pose: (fr: number) => Pose; item?: React.ReactNode; look?: ToyLook}> = ({id, a, f, pose, item, look = BOY}) => {
  const p = physics(id + ":" + a, pose, a, f);
  return item !== undefined ? <HandToy pose={p} look={look} item={item} /> : <Toy pose={p} look={look} />;
};
const Street: React.FC<{t: number}> = ({t}) => (
  <>
    <DayOut />
    <group position={[0, 0, -2.5]}>
      <Town t={t} galo={false} variant="nova" flat clouds />
    </group>
  </>
);
const Casa: React.FC<{wall?: string}> = ({wall = "#f6d9a8"}) => (
  <>
    <Bg c="#f3e3c8" />
    <KitchenLights />
    <mesh position={[0, 2, -1.8]} receiveShadow>
      <boxGeometry args={[12, 4, 0.1]} />
      <meshStandardMaterial color={wall} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#c99a6a" />
    </mesh>
  </>
);
const TIO: ToyLook = {shirt: "#2e86de", plaid: "#1a4a8a", pants: "#c8a070", kit: "#ffffff", shoe: "#8a5a2a", sole: "#5a3a1a", belly: 0.8, hairStyle: "buzz", hair: "#3a2a1a"};
const eaten = (f: number) => (f >= QUINTO11 ? 15 : f >= CATORZE2 ? 14 : f >= DEZ2 ? 10 : f >= CINCO2 ? 5 : f >= DOIS2 ? 2 : f >= UM2 ? 1 : 0);
const Quarto: React.FC = () => (
  <>
    <BedroomC night />
    <KitchenLights night />
    <pointLight position={[0.5, 2.6, 1.5]} intensity={8} distance={10} color="#ffe6b0" />
  </>
);
const Quintal: React.FC<{t: number; night?: number}> = ({t, night = 1}) => (
  <>
    <SkyDome night={night} t={t} />
    <hemisphereLight args={["#c8d4ff", "#3a4a3a", 0.9 + (1 - night) * 0.5]} />
    <SunLight target={[0, 1, 0]} dir={[-6, 10, 7]} intensity={0.8 + 1.8 * (1 - night)} ext={12} />
    <pointLight position={[0, 3, 3]} intensity={6 * night} distance={12} color="#a0b4ff" />
    <Backyard t={t} night={night} />
  </>
);
const gatoBob = (t: number, eating: boolean) => (eating ? Math.abs(Math.sin(t * 12)) * 0.05 : 0);

/* 0 — câimbra no dedão às três da manhã: o dedão é uma antena */
const C0: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 2.6, 3.8]} look={[0, 0.8, -0.4]} fov={54} f={f} a={f >= CAIMBRA0 ? CAIMBRA0 : a} punch={f >= CAIMBRA0 ? 10 : 7} />
    <Quarto />
    <group position={[0, 0.98, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
      <PBoy id="c0" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0, blink: fr >= CAIMBRA0 ? 0 : 0.95, eyeWide: fr >= CAIMBRA0 ? 1 : 0, mouthOpen: fr >= CAIMBRA0 && fr < ANTENA0 ? 0.9 : 0.3, brow: fr >= CAIMBRA0 ? 1 : 0})} />
    </group>
    {f >= ANTENA0 - 4 && <Sinal p={[0.1, 1.15, 0.95]} t={t} s={0.8} />}
  </>
);
/* 1/2/3 — o gatinho que come furinho de Crocs: 1, 2, 5, 10, 14 */
const C1: React.FC<ShotProps> = ({f, a, t}) => {
  const n = eaten(f);
  const eating = f >= UM2 - 2 && f < L(3);
  return (
    <>
      <Cam pos={[0, 1.2, 2.6]} look={[0, 0.35, 0]} fov={54} f={f} a={f >= UM2 - 2 ? UM2 - 2 : a} punch={8} />
      <Quarto />
      <CrocsGrande p={[0.25, 0, 0.6]} r={[0, -0.5, 0]} s={1.0} n={16 - n} />
      {f >= GATINHO1 - 4 && <Gato p={[-0.3, gatoBob(t, eating), 0.6]} r={[0, 0.9, 0]} s={1.4} t={t} angry={0} />}
    </>
  );
};
/* 4/5 — nave em forma de chinelo pousa no quintal; descem três ETs de pantufa */
const C4: React.FC<ShotProps> = ({f, a, t}) => {
  const land = clamp((f - a) / 50);
  return (
    <>
      <Cam pos={[0, 1.7, 5.2]} look={[0, 1.4, 0]} fov={56} f={f} a={a} />
      <Quintal t={t} />
      <NaveChinelo p={[0.2, lerp(5, 1.9, easeOut(land)), -0.8]} s={1.1} t={t} beam={f >= DESCEM5 - 4 ? 1 : 0} />
      {f >= DESCEM5 - 4 &&
        [0, 1, 2].map((i) => {
          const k = clamp((f - DESCEM5 + 4 - i * 6) / 20);
          return <ET key={i} p={[-0.5 + i * 0.5, lerp(1.5, 0, k), 0.2 + (i % 2) * 0.3]} s={1.2} t={t + i} blink={blinkCurve(f + i * 5)} mime={f >= MIMICA5 ? 1 : 0} />;
        })}
      <PBoy id="c4" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-1.0, 0, 1.0], rotY: 0.6, head: [-0.3, 0.3, 0], eyeWide: 1, mouthOpen: 0.5, brow: 1})} />
    </>
  );
};
/* 6/7 — o ET chora, aponta pra lua e desmaia na cerca; o gatinho lambe a Crocs */
const C6: React.FC<ShotProps> = ({f, a, t}) => {
  const faint = f >= DESMAIA6 - 2 ? clamp((f - DESMAIA6 + 2) / 12) : 0;
  const lick = f >= LAMBE6 - 4;
  return (
    <>
      <Cam pos={[0, 1.5, 4.4]} look={[0, 1.0, 0]} fov={54} f={f} a={lick ? LAMBE6 - 4 : a} punch={lick ? 9 : 7} />
      <Quintal t={t} />
      {f >= LUA6 - 4 && <Moon p={[1.2, 3.4, -3]} r={0.3} />}
      <ET p={[0.1, faint * 0.5, 0.3]} s={1.3} t={t} cry={f >= CHORO6 ? 1 : 0} mime={f >= LUA6 && faint === 0 ? 1 : 0} faint={faint} blink={faint ? 1 : 0} />
      <ET p={[-0.6, 0, -0.2]} s={1.1} t={t + 1} blink={blinkCurve(f)} />
      <ET p={[0.75, 0, -0.2]} s={1.1} t={t + 2} blink={blinkCurve(f + 7)} />
      {lick && <CrocsGrande p={[-0.75, 0, 0.9]} r={[0, 0.6, 0]} s={0.8} n={16 - eaten(f)} />}
      {lick && <Gato p={[-0.35, gatoBob(t, true), 0.95]} r={[0, -1.2, 0]} s={1.2} t={t} angry={0} />}
    </>
  );
};
/* 8 — o tio do pavê traduz: é pavê ou pra comer? */
const C8: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.6]} look={[0, 1.1, 0]} fov={54} f={f} a={a} />
    <Quintal t={t} />
    {[0, 1, 2].map((i) => <ET key={i} p={[0.25 + i * 0.4, 0, -0.3 + (i % 2) * 0.3]} s={1.1} t={t + i} blink={blinkCurve(f + i * 5)} mime={f < TRADUZ8 ? 1 : 0} laugh={f >= TRADUZ8 + 20 ? 1 : 0} />)}
    {f >= ACORDA8 - 4 && (
      <PBoy id="c8t" a={ACORDA8 - 4} f={f} look={TIO} item={<Pave s={1.2} />} pose={(fr) => {
        const w = clamp((fr - ACORDA8 + 4) / 24);
        return {...idle(fr), pos: [lerp(-2.0, -0.55, easeOut(w)), 0, 0.5], rotY: w < 1 ? 1.4 : 0.6, ...(w < 1 ? {walk: tf(fr) * 9, walkAmt: 1} : {}), blink: fr < TRADUZ8 ? 0.6 : 0, mouthOpen: fr >= TRADUZ8 ? 0.3 + 0.3 * Math.sin(tf(fr) * 12) : 0, smile: fr >= TRADUZ8 ? 1 : 0, rShoulder: [-1.2, 0.3, 0], rElbow: -0.8};
      }} />
    )}
    <PBoy id="c8" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-1.1, 0, 1.0], rotY: 0.6, eyeWide: 0.6})} />
  </>
);
/* 9/10 — risada de três horas: nave treme, sol nasce, galo canta, furadeira */
const C9: React.FC<ShotProps> = ({f, a, t}) => {
  const day = f >= SOL9 - 4 ? clamp((f - SOL9 + 4) / 20) : 0;
  return (
    <>
      <Cam pos={[0, 1.8, 5.4]} look={[0, 1.4, 0]} fov={56} f={f} a={a} punch={f >= TREMER9 ? 9 : 7} />
      <Quintal t={t} night={1 - day} />
      {day > 0 && <SunFace p={[1.2, 3.4 + day * 0.4, -3]} r={0.5} t={t} />}
      <NaveChinelo p={[0.6, 1.9, -1.4]} s={1.0} t={t} shake={f >= TREMER9 ? 1 : 0} />
      {[0, 1, 2].map((i) => <ET key={i} p={[-0.4 + i * 0.45, 0, 0.2 + (i % 2) * 0.3]} s={1.1} t={t + i} laugh={1} />)}
      {f >= GALO9 - 4 && <Hen p={[-1.1, 0, -0.4]} rotY={0.8} s={1.0} t={t} jump={Math.abs(Math.sin(t * 8)) * 0.3} />}
      <PBoy id="c9t" a={a} f={f} look={TIO} item={<Pave s={1.2} />} pose={(fr) => ({...idle(fr), pos: [-0.75, 0, 0.9], rotY: 0.5, smile: 1, mouthOpen: 0.5, rShoulder: [-1.2, 0.3, 0], rElbow: -0.8})} />
    </>
  );
};
/* 11 — o gatinho come o décimo quinto furinho e fica oco (eco no miau) */
const C11: React.FC<ShotProps> = ({f, a, t}) => {
  const oco = f >= OCO11 - 2;
  return (
    <>
      <Cam pos={[0, 1.2, 2.6]} look={[0, 0.4, 0]} fov={54} f={f} a={oco ? OCO11 - 2 : a} punch={oco ? 12 : 7} />
      <Quintal t={t} night={0} />
      <CrocsGrande p={[0.3, 0, 0.5]} r={[0, -0.5, 0]} s={1.0} n={16 - eaten(f)} />
      <Gato p={[-0.25, gatoBob(t, !oco), 0.55]} r={[0, oco ? 0.2 : 0.9, 0]} s={1.5} t={t} angry={0} />
      {oco && <Oco p={[-0.25, 0.42, 1.03]} s={1.0} t={t} />}
    </>
  );
};
/* 12/13 — os ETs levam o gatinho (cantor) e o tio (empresário); a nave vai embora, a câimbra passa */
const C12: React.FC<ShotProps> = ({f, a, t}) => {
  const up = f >= LEVAM12 ? clamp((f - LEVAM12) / 60) : 0;
  const tioUp = f >= TIO12 ? clamp((f - TIO12) / 40) : 0;
  const go = f >= EMBORA13 - 4 ? clamp((f - EMBORA13 + 4) / 30) : 0;
  return (
    <>
      <Cam pos={[0, 1.8, 5.4]} look={[0, 1.5, 0]} fov={56} f={f} a={a} />
      <Quintal t={t} night={0} />
      <SunFace p={[1.2, 3.8, -3]} r={0.5} t={t} />
      <NaveChinelo p={[0.2 + go * 3, 2.6 + go * 3, -0.6]} s={1.0} t={t} beam={go > 0 ? 0 : 1} />
      {go === 0 && <Gato p={[0.2, up * 2.0, -0.4]} r={[0, 0, t * 2]} s={1.2} t={t} angry={0} />}
      {go === 0 && (
        <group position={[-0.2, tioUp * 1.6, -0.3]}>
          <PBoy id="c12t" a={a} f={f} look={TIO} item={<Pave s={1.2} />} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0.3, smile: 1, ...ARMS_UP})} />
        </group>
      )}
      <PBoy id="c12" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.9, 0, 1.0], rotY: 0.4, head: [-0.4, 0, 0], eyeWide: 1, mouthOpen: 0.4, ...(fr >= PASSA13 ? {smile: 1, ...ARMS_UP} : {})})} />
    </>
  );
};
/* 14 — PARABÉNS: câimbra passou; Crocs sem nenhum furinho; o dedão toca sertanejo */
const C14: React.FC<ShotProps> = ({f, a, t}) => {
  const late = f >= FURINHO14 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.1, 0]} fov={54} f={f} a={late ? FURINHO14 - 4 : a} punch={10} />
      <Quintal t={t} night={0} />
      {late && <CrocsGrande p={[0.6, 0.6 + Math.sin(t * 3) * 0.05, 0.9]} r={[0.3, -0.6, 0]} s={1.0} n={0} />}
      {f >= SERTANEJO14 - 4 && <Sinal p={[-0.05, 0.1, 0.75]} t={t} s={0.6} color="#ffd21f" />}
      <PBoy id="c14" a={a} f={f} pose={(fr) =>
        !late
          ? {...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 0.6], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6}
          : {...idle(fr), pos: [-0.2, 0, 0.6], rotY: 0.2, head: [0.4, 0, 0], brow: -0.6, eyeWide: 0.4}
      } />
    </>
  );
};
/* 15 — furioso: AGORA SEGUE O PERFIL... senão o gatinho come os furinhos da sua Crocs */
const C15: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.4]} fov={54} f={f} a={a} punch={14} />
    <Quintal t={t} night={0} />
    <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
    {f >= GATINHO15 - 4 && <Gato p={[0.75, gatoBob(t, true), 1.3]} r={[0, -0.6, 0]} s={1.4} t={t} angry={1} />}
    <PBoy id="c15" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.0], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
    <Vapor p={[0, 2.25, 1.0]} t={t} />
  </>
);

const SHOTS: Shot[] = [
  {from: 0, Comp: C0},
  {from: L(1), Comp: C1},
  {from: L(4), Comp: C4},
  {from: L(6), Comp: C6},
  {from: L(8), Comp: C8},
  {from: L(9), Comp: C9},
  {from: L(11), Comp: C11},
  {from: L(12), Comp: C12},
  {from: L(14), Comp: C14},
  {from: L(15), Comp: C15},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_CAIMBRA} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["dedao", "caimbra", "estica", "alienigenas", "antena", "gatinho", "racao", "furinho", "crocs", "catorze", "dieta", "furistica", "nave", "chinelo", "buzina", "pamonha", "verdes", "pantufa", "mimica", "novela", "mexicana", "choro", "lua", "desmaia", "lambe", "contato", "podologico", "tio", "pave", "bermuda", "comer", "riem", "tremer", "sol", "galo", "furadeira", "rindo", "gargalhada", "intergalactica", "quinto", "oco", "eco", "cantor", "empresario", "embora", "passa", "parabens", "sertanejo", "segue", "perfil"]);
const Tag: React.FC<{from: number; to: number; text: string; x?: number; y?: number}> = ({from, to, text, x = 540, y = 420}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const s = pop(f, from, 8) * (1 - ramp(f, to - 5, to));
  return (
    <div style={{position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: "#ffffff", color: "#101018", fontFamily, fontWeight: 900, fontSize: 54, padding: "12px 28px", borderRadius: 40, boxShadow: "0 4px 0 rgba(0,0,0,0.25)", whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 10}}>
      <span style={{width: 18, height: 18, borderRadius: 9, background: "#101018", display: "inline-block"}} />
      {text}
    </div>
  );
};
const Ono: React.FC<{from: number; to: number; text: string; x?: number; y?: number; size?: number; color?: string; rot?: number}> = ({from, to, text, x = 540, y = 460, size = 150, color = "#ffd21f", rot = -8}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const s = pop(f, from, 10) * (1 - ramp(f, to - 5, to));
  return (
    <div style={{position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${rot}deg)`, fontFamily, fontWeight: 900, fontSize: size, color, WebkitTextStroke: "12px #101018", paintOrder: "stroke fill", whiteSpace: "nowrap", letterSpacing: 2}}>
      {text}
    </div>
  );
};
const BigNum: React.FC<{from: number; to: number; text: string; y?: number; size?: number}> = ({from, to, text, y = 420, size = 140}) => <Ono from={from} to={to} text={text} x={540} y={y} size={size} color="#ffffff" rot={-3} />;
const Bubble: React.FC<{from: number; to: number; text: string; x?: number; y?: number; size?: number}> = ({from, to, text, x = 540, y = 420, size = 50}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const s = pop(f, from, 10) * (1 - ramp(f, to - 5, to));
  return (
    <div style={{position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: "#ffffff", color: "#101018", fontFamily, fontWeight: 900, fontSize: size, padding: "18px 30px", borderRadius: 34, border: "6px solid #101018", whiteSpace: "nowrap", textAlign: "center"}}>
      {text}
      <div style={{position: "absolute", left: "45%", bottom: -34, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: "34px solid #101018"}} />
    </div>
  );
};
const FastFwd: React.FC<{from: number; to: number; text: string}> = ({from, to, text}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const a = (f - from) * 0.9;
  return (
    <>
      <div style={{position: "absolute", left: 760, top: 300, fontSize: 110, fontFamily, color: "#ffffff", WebkitTextStroke: "8px #101018", paintOrder: "stroke fill"}}>⏩</div>
      <Ono from={from} to={to} text={text} x={540} y={540} size={110} color="#ffffff" rot={-3} />
      <svg width={1080} height={1920} style={{position: "absolute", inset: 0}}>
        <g transform="translate(260,370)">
          <circle r={85} fill="#ffffff" stroke="#101018" strokeWidth={12} />
          <line x1={0} y1={0} x2={55 * Math.sin(a)} y2={-55 * Math.cos(a)} stroke="#101018" strokeWidth={10} strokeLinecap="round" />
          <line x1={0} y1={0} x2={36 * Math.sin(a / 12)} y2={-36 * Math.cos(a / 12)} stroke="#e8262d" strokeWidth={12} strokeLinecap="round" />
        </g>
      </svg>
    </>
  );
};
const HANDLE = "@e.naoepossivel";
const FollowCard: React.FC<{from: number; to: number; tap: number}> = ({from, to, tap}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const s = pop(f, from, 12) * (1 - ramp(f, to - 8, to));
  const done = f >= tap + 2;
  const press = 1 - 0.1 * Math.sin(clamp((f - tap + 3) / 6) * Math.PI);
  return (
    <div style={{position: "absolute", left: 230, top: 1540, width: 620, height: 140, transform: `scale(${s})`, transformOrigin: "50% 50%"}}>
      <div style={{position: "absolute", inset: 0, background: "#ffffff", borderRadius: 34, boxShadow: "0 8px 0 rgba(0,0,0,0.22), 0 0 0 4px rgba(16,16,24,0.9)", display: "flex", alignItems: "center", padding: "0 20px", gap: 16}}>
        <div style={{width: 100, height: 100, borderRadius: "50%", overflow: "hidden", border: "4px solid #ffd21f", flexShrink: 0, background: "#eee"}}>
          <Img src={staticFile("perfil.png")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
        </div>
        <div style={{flex: 1, fontFamily, fontWeight: 900, fontSize: 34, color: "#101018", letterSpacing: -0.5, whiteSpace: "nowrap"}}>{HANDLE}</div>
        <div style={{flexShrink: 0, transform: `scale(${press})`, background: done ? "#e4e4ea" : "#ffd21f", color: done ? "#3a3a44" : "#101018", fontFamily, fontWeight: 900, fontSize: 28, padding: "12px 18px", borderRadius: 22, border: done ? "4px solid #c9c9d2" : "4px solid #101018", whiteSpace: "nowrap"}}>
          {done ? "Seguindo ✓" : "+ Seguir"}
        </div>
      </div>
    </div>
  );
};


/* ---------- título amarelo no topo (igual à referência) ---------- */
const TopTitle: React.FC<{from: number; to: number; text: string; size?: number}> = ({from, to, text, size = 88}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const s = pop(f, from, 10) * (1 - ramp(f, to - 5, to));
  return (
    <div style={{position: "absolute", left: 540, top: 250, width: 980, transform: `translate(-50%,-50%) scale(${s})`, textAlign: "center", fontFamily, fontWeight: 900, fontSize: size, lineHeight: 1.0, color: "#ffd21f", WebkitTextStroke: "12px #101018", paintOrder: "stroke fill", textTransform: "uppercase"}}>
      {text}
    </div>
  );
};
/* ---------- plaquinha amarela ---------- */
const Plaque: React.FC<{from: number; to: number; text: string; x?: number; y?: number; size?: number}> = ({from, to, text, x = 540, y = 600, size = 46}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const s = pop(f, from, 10) * (1 - ramp(f, to - 5, to));
  return (
    <div style={{position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(-3deg)`, background: "#ffd21f", border: "6px solid #101018", fontFamily, fontWeight: 900, fontSize: size, color: "#101018", padding: "10px 22px", textAlign: "center", whiteSpace: "pre", lineHeight: 1.05}}>
      {text}
    </div>
  );
};
/* ---------- relógio do fiado (3:00 → 0:00) ---------- */
const FiadoClock: React.FC<{from: number; to: number; end: number; start?: number}> = ({from, to, end, start = 1}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const s = pop(f, from, 10) * (1 - ramp(f, to - 5, to));
  const k = clamp((f - from) / (end - from));
  const secs = Math.max(0, Math.round(180 * start * (1 - k)));
  const txt = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  return (
    <div style={{position: "absolute", left: 830, top: 560, transform: `translate(-50%,-50%) scale(${s})`, width: 230, height: 230, borderRadius: 115, background: "#ffffff", border: "10px solid #101018", display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontWeight: 900, fontSize: 70, color: secs < 30 ? "#e8262d" : "#101018"}}>
      {txt}
    </div>
  );
};

/* ======================= vídeo ======================= */
const FXV = 0.3;
const SND: React.FC<{src: string; from: number; dur?: number; v: number}> = ({src, from, dur = 60, v}) => (
  <Sequence from={Math.max(0, from)} durationInFrames={dur}>
    <Audio src={staticFile(src)} volume={v} />
  </Sequence>
);
const TITLES: [number, number, string[]][] = [
  [L(3), L(4), ["DIETA", "FURÍSTICA"]],
  [L(7), L(8), ["CONTATO", "PODOLÓGICO"]],
  [L(10), L(11), ["GARGALHADA", "INTERGALÁCTICA"]],
];
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE15 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoCaimbra: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={CAIMBRA0} to={ANTENA0 - 2} text="AAAAAI! 🦶" size={130} color="#ffffff" />
      <Ono from={ANTENA0} to={L(1) - 2} text="📡 BIP BIP" size={120} color="#3aff6a" />
      <Ono from={CROCS1} to={UM2 - 2} text="NHAC?" size={130} color="#ffd21f" />
      <BigNum from={UM2} to={DOIS2 - 1} text="1 🕳️" size={150} />
      <BigNum from={DOIS2} to={CINCO2 - 1} text="2 🕳️" size={150} />
      <BigNum from={CINCO2} to={DEZ2 - 1} text="5 🕳️" size={150} />
      <BigNum from={DEZ2} to={CATORZE2 - 1} text="10 🕳️" size={150} />
      <BigNum from={CATORZE2} to={L(3) - 2} text="14 🕳️" size={150} />
      <Ono from={BUZINA4} to={L(5) - 2} text="BI-BIIII! 🌽" size={120} color="#ffd21f" />
      <Ono from={MIMICA5} to={L(6) - 2} text="🎭 MÍMICA" size={110} color="#ffffff" />
      <Ono from={CHORO6} to={DESMAIA6 - 2} text="BUÁÁ! 😭" size={120} color="#7fd0ff" />
      <Ono from={DESMAIA6} to={LAMBE6 - 2} text="PLOFT!" size={150} color="#ffffff" />
      <Ono from={LAMBE6} to={L(7) - 2} text="SLURP" size={130} color="#ff9ec7" />
      <Bubble from={TRADUZ8} to={L(9) - 2} text="É PAVÊ OU PRA COMER?" x={540} y={430} size={50} />
      <Ono from={RIEM9} to={SOL9 - 2} text="KKKKKKKKK" size={120} color="#3aff6a" />
      <Ono from={GALO9} to={FURADEIRA9 - 2} text="CÓCÓRICÓ!" size={120} color="#ff9a3a" />
      <Ono from={FURADEIRA9} to={L(10) - 2} text="RÉÉÉÉÉÉN!" size={120} color="#ffffff" />
      <BigNum from={QUINTO11 - 4} to={OCO11 - 2} text="15 🕳️" size={150} />
      <Ono from={OCO11} to={ECO11 - 2} text="OCO!" size={170} color="#ffffff" />
      <Ono from={ECO11} to={L(12) - 2} text="MIAU... iau... au..." size={90} color="#ffffff" />
      <Ono from={LEVAM12} to={TIO12 - 2} text="🎤 CANTOR" size={110} color="#ffd21f" />
      <Ono from={TIO12} to={L(13) - 2} text="💼 EMPRESÁRIO" size={100} color="#ffffff" />
      <Ono from={EMBORA13} to={PASSA13 - 2} text="FIIIUUU!" size={130} color="#7fd0ff" />
      <Confetti from={PARABENS14} to={PARABENS14 + 60} />
      <Ono from={SERTANEJO14} to={L(15) - 2} text="🎶 🤠 🎶" size={140} color="#ffffff" />
      <Angry from={L(15)} />
      <Ono from={SEGUE15 - 6} to={TOTAL_CAIMBRA - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_CAIMBRA - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozcaimbra2.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx10/bonk.mp3" from={CAIMBRA0} dur={25} v={FXV * 0.5} />
      <SND src="sfx20/lamp.mp3" from={ANTENA0} dur={20} v={FXV * 0.6} />
      <SND src="sfx19/meow.mp3" from={GATINHO1} dur={40} v={FXV * 0.5} />
      <SND src="sfx20/crunch.mp3" from={UM2} dur={20} v={FXV * 0.5} />
      <SND src="sfx20/crunch.mp3" from={DOIS2} dur={20} v={FXV * 0.5} />
      <SND src="sfx20/crunch.mp3" from={CINCO2} dur={20} v={FXV * 0.5} />
      <SND src="sfx20/crunch.mp3" from={DEZ2} dur={20} v={FXV * 0.5} />
      <SND src="sfx20/crunch.mp3" from={CATORZE2} dur={20} v={FXV * 0.5} />
      <SND src="sfx11/rocket.mp3" from={NAVE4} dur={50} v={FXV * 0.35} />
      <SND src="sfx20/airhorn.mp3" from={BUZINA4} dur={35} v={FXV * 0.4} />
      <SND src="sfx10/bonk.mp3" from={DESMAIA6} dur={25} v={FXV * 0.5} />
      <SND src="sfx9/wobble.mp3" from={TREMER9} dur={50} v={FXV * 0.4} />
      <SND src="sfx20/cluck.mp3" from={GALO9} dur={40} v={FXV * 0.5} />
      <SND src="sfx20/crunch.mp3" from={QUINTO11} dur={20} v={FXV * 0.6} />
      <SND src="sfx19/meow.mp3" from={ECO11} dur={40} v={FXV * 0.5} />
      <SND src="sfx19/meow.mp3" from={ECO11 + 14} dur={40} v={FXV * 0.25} />
      <SND src="sfx19/meow.mp3" from={ECO11 + 28} dur={40} v={FXV * 0.12} />
      <SND src="sfx11/rocket.mp3" from={EMBORA13} dur={45} v={FXV * 0.4} />
      <SND src="sfx9/yay.mp3" from={PARABENS14} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS14} dur={50} v={FXV * 0.4} />
      <SND src="sfx20/steam.mp3" from={L(15)} dur={45} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
