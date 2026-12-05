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
import {sm, rbox, Dog, Sofa} from "./Sets9";
import {Backyard, SkyDome} from "./Sets13";
import {BedroomC, Hen} from "./Sets19";
import {Bg} from "./Sets20";
import {AlarmClock} from "./Sets21";
import {Vapor} from "./Sets41";
import {MeiaViva} from "./Sets43";
import {Papel} from "./Sets45";
import {Moedas} from "./Sets51";
import {HumorRelogio, Ampulheta, Pilha, Biscoito, Controle} from "./Sets52";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingDesperta.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_DESPERTA = F(words[words.length - 1].e + 1.2);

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
const DESCULPAS0 = at(0, "desculpas");
const SONECA1 = at(1, "soneca");
const QUATRO1 = at(1, "quatro");
const CADERNINHO1 = at(1, "caderninho");
const TERAPIA2 = at(2, "terapia");
const AMPULHETA2 = at(2, "ampulheta");
const ATRASADA2 = at(2, "atrasada");
const DIVA4 = at(4, "diva");
const PROBLEMAS4 = at(4, "problemas");
const TOCA5 = at(5, "toca");
const VIZINHO5 = at(5, "vizinho");
const CACHORRO5 = at(5, "cachorro");
const GALO5 = at(5, "galo");
const PILHA7 = at(7, "pilha", 0);
const CONTROLE7 = at(7, "controle");
const SOFA7 = at(7, "sofa");
const ENFIA8 = at(8, "enfia");
const MOEDAS8 = at(8, "moedas");
const BISCOITO8 = at(8, "biscoito");
const MEIA8 = at(8, "meia");
const CONTROLE8 = at(8, "controle");
const ENTREGA10 = at(10, "entrega");
const CHORA10 = at(10, "chora");
const PROMETE10 = at(10, "promete");
const PARABENS11 = at(11, "parabens");
const AMA11 = at(11, "ama");
const PERDEU11 = at(11, "perdeu");
const SEGUE12 = at(12, "segue");
const DESPERTADOR12 = at(12, "despertador");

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
/* apresentador animado: fala com a câmera e gesticula */
const TALK = (fr: number, k = 1): Pose => {
  const s = tf(fr);
  return {mouthOpen: 0.25 + 0.35 * Math.abs(Math.sin(s * 11)), eyeWide: 0.6, brow: 0.5 + 0.4 * Math.sin(s * 3), rShoulder: [-0.9 - 0.6 * Math.abs(Math.sin(s * 3.1)) * k, 0, -0.35 - 0.3 * Math.sin(s * 2.3)], rElbow: -0.9 + 0.4 * Math.sin(s * 4), lShoulder: [-0.5 - 0.4 * Math.abs(Math.sin(s * 2.7 + 1)) * k, 0, 0.35 + 0.25 * Math.sin(s * 2.1)], lElbow: -1.0 + 0.3 * Math.sin(s * 3.6), head: [0.05 * Math.sin(s * 5), 0.12 * Math.sin(s * 1.7), 0.06 * Math.sin(s * 2.2)], torso: [0, 0.08 * Math.sin(s * 1.5), 0]};
};
const PIJAMA: ToyLook = {shirt: "#8ac8ff", pants: "#8ac8ff", hairStyle: "spiky", hair: "#2a1a10", plaid: "#5a9ad8"};
const Quarto: React.FC<{night?: boolean}> = ({night = false}) => (
  <>
    <BedroomC night={night} />
    <KitchenLights night={night} />
    <pointLight position={[0.5, 2.6, 1.5]} intensity={night ? 6 : 8} distance={10} color={night ? "#a0b4ff" : "#fff4e0"} />
    <mesh position={[1.25, 0.3, -1.2]} geometry={rbox(0.5, 0.6, 0.45, 0.03)} material={sm("#a0703a", 0.6)} castShadow />
  </>
);
const Relogio: React.FC<{t: number; s?: number; p?: V3; ring?: number; angry?: number; cry?: number; love?: number; scared?: number}> = ({t, s = 1.6, p = [1.25, 0.6, -1.2], ring = 0, angry = 0, cry = 0, love = 0, scared = 0}) => (
  <>
    <AlarmClock p={p} rotY={-0.4} s={s} t={t} ring={ring} scared={scared} />
    <group rotation={[0, -0.4, 0]} position={p}>
      <HumorRelogio p={[0, 0, 0]} s={s} t={t} angry={angry} cry={cry} love={love} />
    </group>
  </>
);
const Consultorio: React.FC = () => (
  <>
    <Casa wall="#d8eef0" />
    <Sofa p={[0.2, 0, -0.9]} rotY={0} color="#8a4ab8" />
    <mesh position={[-1.0, 1.9, -1.74]} geometry={rbox(0.7, 0.5, 0.03, 0.02)} material={sm("#3a86ff", 0.5)} />
  </>
);

/* 0/1 — o despertador te odeia: 4.200 sonecas anotadas no caderninho */
const D0: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.4]} look={[0.2, 1.0, -0.4]} fov={54} f={f} a={f >= QUATRO1 - 2 ? QUATRO1 - 2 : a} punch={f >= QUATRO1 - 2 ? 10 : 7} />
    <Quarto />
    <Relogio t={t} angry={1} ring={f >= SONECA1 && f < QUATRO1 ? 0.4 : 0} />
    {f >= CADERNINHO1 - 4 && <Papel p={[0.85, 1.4 + Math.sin(t * 3) * 0.04, -0.7]} r={[0, -0.4, 0]} s={1.5} text={"SONECAS:\n4.200"} k="caderninho" />}
    <PBoy id="d0" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.55, Math.abs(Math.sin(tf(fr) * 4)) * 0.04, 0.6], rotY: 0.35, ...TALK(fr)})} />
  </>
);
/* 2/3 — terapia com a ampulheta, que vive atrasada */
const D2: React.FC<ShotProps> = ({f, a, t}) => {
  const amp = f >= AMPULHETA2 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.6]} look={[0, 1.1, -0.3]} fov={54} f={f} a={amp ? AMPULHETA2 - 4 : a} punch={amp ? 9 : 7} />
      {f >= TERAPIA2 - 2 ? <Consultorio /> : <Quarto />}
      {f >= TERAPIA2 - 2 && <Relogio t={t} p={[-0.3, 0.45, -0.85]} s={1.3} angry={1} />}
      {amp && <Ampulheta p={[lerp(2.2, 0.8, easeOut(clamp((f - AMPULHETA2 + 4) / 30))), 0, 0.1]} r={[0, -0.4, 0]} s={1.0} t={t} blink={blinkCurve(f)} />}
      <PBoy id="d2" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.85, 0, 0.7], rotY: 0.4, ...TALK(fr)})} />
    </>
  );
};
/* 4 — a ampulheta deita no divã e conta os problemas DELA */
const D4: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.4]} look={[0, 0.9, -0.5]} fov={54} f={f} a={a} />
    <Consultorio />
    <Ampulheta p={[0.75, 0.5, -0.7]} r={[0, 0, Math.PI / 2]} s={0.9} t={t} blink={blinkCurve(f)} talk={f >= PROBLEMAS4 ? 1 : 0.4} />
    <Relogio t={t} p={[0.05, 0, 0.3]} s={1.6} angry={f >= PROBLEMAS4 ? 1 : 0.4} />
    <PBoy id="d4" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.85, 0, 0.6], rotY: 0.4, ...TALK(fr)})} />
  </>
);
/* 5/6 — toca às 3 da manhã: vizinho, cachorro e o galo acordam */
const D5: React.FC<ShotProps> = ({f, a, t}) => {
  const out = f >= VIZINHO5 - 4;
  if (!out)
    return (
      <>
        <Cam pos={[0, 2.4, 3.8]} look={[0.3, 0.8, -0.5]} fov={54} f={f} a={a} punch={10} />
        <Quarto night />
        <Relogio t={t} ring={f >= TOCA5 ? 1 : 0} angry={1} />
        <group position={[0, 0.98, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
          <PBoy id="d5" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0, blink: fr >= TOCA5 ? 0 : 0.95, eyeWide: fr >= TOCA5 ? 1 : 0, mouthOpen: fr >= TOCA5 ? 0.7 : 0, brow: fr >= TOCA5 ? 1 : 0})} />
        </group>
      </>
    );
  return (
    <>
      <Cam pos={[0, 1.6, 5.0]} look={[0, 1.1, 0]} fov={56} f={f} a={VIZINHO5 - 4} />
      <SkyDome night={f >= GALO5 + 10 ? 0.5 : 1} t={t} />
      <hemisphereLight args={["#c8d4ff", "#3a4a3a", 1.1]} />
      <pointLight position={[0, 3, 3]} intensity={6} distance={12} color="#a0b4ff" />
      <Backyard t={t} night={1} />
      <PBoy id="d5v" a={VIZINHO5 - 4} f={f} look={PIJAMA} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.4], rotY: 0.5, eyeWide: 1, mouthOpen: 0.6, brow: 1, ...ARMS_UP})} />
      {f >= CACHORRO5 - 4 && <Dog d={{pos: [0.25, 0, 0.7], rotY: -0.3, t, mouth: Math.abs(Math.sin(t * 14)), tail: 1, blink: 0}} s={0.9} />}
      {f >= GALO5 - 4 && <Hen p={[0.95, 0.9, -0.5]} rotY={-0.6} s={1.0} t={t} jump={Math.abs(Math.sin(t * 8)) * 0.3} />}
    </>
  );
};
/* 7/8/9 — a pilha tá no controle, que sumiu no sofá desde o natal; escavação */
const D7: React.FC<ShotProps> = ({f, a, t}) => {
  const dig = f >= ENFIA8 - 2;
  const pop = (x: number) => (f >= x - 2 ? clamp((f - x + 2) / 14) : 0);
  const item = (k: number, x: number): V3 => [lerp(0.2, x, k), 0.6 + Math.sin(k * Math.PI) * 1.2 + k * 0.4, lerp(-0.6, 0.4, k)];
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.0, -0.3]} fov={54} f={f} a={dig ? ENFIA8 - 2 : a} punch={dig ? 9 : 7} />
      <Casa wall="#f2e0c8" />
      <Sofa p={[0.2, 0, -0.8]} rotY={0} color="#3cb3a5" />
      {f >= PILHA7 - 4 && !dig && <Pilha p={[0.9, 1.6 + Math.sin(t * 3) * 0.05, 0.2]} r={[0, 0, 0.3]} s={2} />}
      {f >= CONTROLE7 - 4 && !dig && <Controle p={[0.4, 1.5, 0.3]} r={[0.2, 0, -0.3]} s={2} />}
      {pop(MOEDAS8) > 0 && <Moedas p={item(pop(MOEDAS8), -0.9)} n={8} t={t} />}
      {pop(BISCOITO8) > 0 && <Biscoito p={item(pop(BISCOITO8), -0.3)} s={2} />}
      {pop(MEIA8) > 0 && <MeiaViva p={item(pop(MEIA8), 0.4)} s={0.6} t={t} face={0} />}
      {pop(CONTROLE8) > 0 && <Controle p={item(pop(CONTROLE8), 1.0)} r={[0, 0, t * 2]} s={2.2} />}
      <PBoy id="d7" a={a} f={f} pose={(fr) => ({...idle(fr), pos: dig ? [-0.15, 0, -0.2] : [-0.7, 0, 0.6], rotY: dig ? 0.2 : 0.4, ...(dig ? {torso: [0.6, 0, 0], rShoulder: [-1.2, 0, -0.2], rElbow: -0.1 + 0.3 * Math.sin(tf(fr) * 12), head: [0.2, 0, 0], eyeWide: 1} : TALK(fr))})} />
    </>
  );
};
/* 10 — entrega a pilha; o despertador chora de emoção e promete */
const D10: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.4, 3.4]} look={[0.4, 0.9, -0.6]} fov={54} f={f} a={a} />
    <Quarto />
    <Relogio t={t} cry={f >= CHORA10 ? 1 : 0} love={f >= PROMETE10 ? 1 : 0} />
    <PBoy id="d10" a={a} f={f} item={f < CHORA10 ? <Pilha p={[0, 0.05, 0]} s={1.2} /> : undefined} pose={(fr) => ({...idle(fr), pos: [0.0, 0, -0.1], rotY: 0.9, ...(fr < CHORA10 ? {rShoulder: [-1.4, 0, -0.1], rElbow: -0.3} : {smile: 1, mouthOpen: 0.4})})} />
  </>
);
/* 11 — PARABÉNS: ele te ama tanto que não toca nunca mais... e você perdeu a hora */
const D11: React.FC<ShotProps> = ({f, a, t}) => {
  const late = f >= AMA11 - 4;
  return (
    <>
      <Cam pos={late ? [0, 2.4, 3.8] : [0, 1.6, 4.4]} look={late ? [0.3, 0.8, -0.5] : [0, 1.15, 0]} fov={54} f={f} a={late ? AMA11 - 4 : a} punch={10} />
      <Quarto />
      {late && <Relogio t={t} love={1} />}
      {late ? (
        <group position={[0, 0.98, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
          <PBoy id="d11b" a={AMA11 - 4} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0, blink: fr >= PERDEU11 + 10 ? 0 : 0.95, eyeWide: fr >= PERDEU11 + 10 ? 1 : 0, mouthOpen: fr >= PERDEU11 + 10 ? 0.8 : 0, brow: fr >= PERDEU11 + 10 ? 1 : 0})} />
        </group>
      ) : (
        <PBoy id="d11" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 1.0], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6})} />
      )}
    </>
  );
};
/* 12 — furioso: senão o despertador toca no seu ouvido às 3 da manhã */
const D12: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.6]} fov={54} f={f} a={a} punch={14} />
    <Quarto />
    <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
    {f >= DESPERTADOR12 - 4 && <Relogio t={t} p={[0.7, lerp(0.4, 1.5, easeOut(clamp((f - DESPERTADOR12 + 4) / 10))), 1.3]} s={1.4} ring={1} angry={1} />}
    <PBoy id="d12" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.2], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
    <Vapor p={[0, 2.25, 1.2]} t={t} />
  </>
);

const SHOTS: Shot[] = [
  {from: 0, Comp: D0},
  {from: L(2), Comp: D2},
  {from: L(4), Comp: D4},
  {from: L(5), Comp: D5},
  {from: L(7), Comp: D7},
  {from: L(10), Comp: D10},
  {from: L(11), Comp: D11},
  {from: L(12), Comp: D12},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_DESPERTA} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["despertador", "odiar", "desculpas", "soneca", "duzentas", "caderninho", "terapia", "terapeuta", "ampulheta", "atrasada", "tratamento", "cronologico", "diva", "problemas", "irritado", "toca", "vizinho", "cachorro", "galo", "dia", "alarme", "coletivo", "pilha", "controle", "sofa", "natal", "moedas", "biscoito", "meia", "escavacao", "estofada", "chora", "emocao", "promete", "parabens", "ama", "escola", "segue", "perfil", "ouvido"]);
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
  [L(3), L(4), ["TRATAMENTO", "CRONOLÓGICO"]],
  [L(6), L(7), ["ALARME", "COLETIVO"]],
  [L(9), L(10), ["ESCAVAÇÃO", "ESTOFADA"]],
];
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE12 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoDesperta: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={DESCULPAS0} to={SONECA1 - 2} text="😤 HMPF!" size={130} color="#ff3030" />
      <BigNum from={QUATRO1} to={CADERNINHO1 - 2} text="4.200 😴" size={140} />
      <Ono from={CADERNINHO1} to={L(2) - 2} text="📒 ANOTADO!" size={110} color="#ffffff" />
      <Ono from={AMPULHETA2} to={L(3) - 2} text="⏳ ATRASADA" size={110} color="#ffd21f" />
      <Plaque from={L(4) + 5} to={DIVA4 - 2} text={"⏰ 40 MIN\nDE ATRASO"} x={540} y={420} size={60} />
      <Ono from={PROBLEMAS4} to={L(5) - 2} text="BLÁ BLÁ BLÁ" size={120} color="#ffffff" />
      <Ono from={TOCA5} to={VIZINHO5 - 4} text="TRIIIIIIM! 3:00" size={110} color="#ff3030" />
      <Ono from={VIZINHO5} to={CACHORRO5 - 2} text="AAAH!" size={140} color="#ffffff" />
      <Ono from={CACHORRO5} to={GALO5 - 2} text="AU AU AU!" size={130} color="#ffd21f" />
      <Ono from={GALO5} to={L(6) - 2} text="CÓCÓRICÓ?!" size={130} color="#ff9a3a" />
      <Ono from={SOFA7} to={L(8) - 2} text="🎄 DESDE O NATAL" size={100} color="#ffffff" />
      <Ono from={MOEDAS8} to={BISCOITO8 - 2} text="PLIN PLIN" size={120} color="#ffd21f" />
      <Ono from={BISCOITO8} to={MEIA8 - 2} text="🍪 2019" size={130} color="#ffffff" />
      <Ono from={MEIA8} to={CONTROLE8 - 2} text="🧦 ACHEI!" size={120} color="#ffffff" />
      <Ono from={CONTROLE8} to={L(9) - 2} text="TCHARAM! 📺" size={120} color="#3aff6a" />
      <Ono from={CHORA10} to={PROMETE10 - 2} text="BUÁÁÁ! 😭" size={130} color="#7fd0ff" />
      <Ono from={PROMETE10} to={L(11) - 2} text="🤞 PROMETO!" size={120} color="#ff9ec7" />
      <Confetti from={PARABENS11} to={PARABENS11 + 60} />
      <Ono from={PERDEU11} to={L(12) - 2} text="😱 ATRASADO!" size={120} color="#ff3030" />
      <Angry from={L(12)} />
      <Ono from={SEGUE12 - 6} to={TOTAL_DESPERTA - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_DESPERTA - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozdesperta.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx9/alarm.mp3" from={SONECA1} dur={25} v={FXV * 0.3} />
      <SND src="sfx10/bonk.mp3" from={CADERNINHO1} dur={20} v={FXV * 0.4} />
      <SND src="sfx7/whoosh.mp3" from={AMPULHETA2} dur={25} v={FXV * 0.4} />
      <SND src="sfx9/alarm.mp3" from={TOCA5} dur={50} v={FXV * 0.6} />
      <SND src="sfx10/bonk.mp3" from={VIZINHO5} dur={25} v={FXV * 0.4} />
      <SND src="sfx20/cluck.mp3" from={GALO5} dur={40} v={FXV * 0.5} />
      <SND src="sfx20/clack.mp3" from={MOEDAS8} dur={25} v={FXV * 0.5} />
      <SND src="sfx7/pof.mp3" from={BISCOITO8} dur={20} v={FXV * 0.5} />
      <SND src="sfx7/pof.mp3" from={MEIA8} dur={20} v={FXV * 0.5} />
      <SND src="sfx18/brilho.mp3" from={CONTROLE8} dur={40} v={FXV * 0.5} />
      <SND src="sfx18/brilho.mp3" from={PROMETE10} dur={40} v={FXV * 0.4} />
      <SND src="sfx9/yay.mp3" from={PARABENS11} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS11} dur={50} v={FXV * 0.4} />
      <SND src="sfx10/bonk.mp3" from={PERDEU11 + 10} dur={25} v={FXV * 0.5} />
      <SND src="sfx20/steam.mp3" from={L(12)} dur={45} v={FXV * 0.5} />
      <SND src="sfx9/alarm.mp3" from={DESPERTADOR12} dur={45} v={FXV * 0.45} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
