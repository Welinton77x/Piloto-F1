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
import {Fridge} from "./Sets11";
import {Hen} from "./Sets19";
import {Bg} from "./Sets20";
import {Vapor} from "./Sets41";
import {NuvemMiojo} from "./Sets42";
import {MicroOndas, Papel} from "./Sets45";
import {BuracoTempo} from "./Sets47";
import {ET} from "./Sets48";
import {SacheVivo, MiojoBloco, TigelaMiojo, FioMacarrao, Embrulho} from "./Sets50";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingPortal.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_PORTAL = F(words[words.length - 1].e + 1.2);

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
const PORTAL0 = at(0, "portal", 0);
const FACINHO0 = at(0, "facinho");
const CABECA1 = at(1, "cabeca");
const TEMPERO1 = at(1, "tempero");
const NUVENS1 = at(1, "nuvens");
const SACHE3 = at(3, "sache");
const MUMIA3 = at(3, "mumia");
const QUILOMETROS4 = at(4, "quilometros");
const CACHORRO4 = at(4, "cachorro");
const CORRER4 = at(4, "correr");
const PRAIA5 = at(5, "praia");
const QUARTEIRAO5 = at(5, "quarteirao");
const DORMINDO5 = at(5, "dormindo");
const PRESENTE5 = at(5, "presente");
const EXPLICA7 = at(7, "explica");
const PESADA7 = at(7, "pesada");
const SOFA8 = at(8, "sofa");
const GELADEIRA8 = at(8, "geladeira");
const BOLETO8 = at(8, "boleto");
const FECHA8 = at(8, "fecha", 2);
const APITA10 = at(10, "apita");
const PARABENS11 = at(11, "parabens");
const LADO11 = at(11, "lado");
const ALIENIGENA11 = at(11, "alienigena");
const SEGUE12 = at(12, "segue");
const CARTEIRA12 = at(12, "carteira");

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
const Cozinha: React.FC = () => (
  <>
    <Casa wall="#fbe3c0" />
    <mesh position={[-0.2, 0.45, -1.2]} geometry={rbox(3.4, 0.9, 0.6, 0.03)} material={sm("#f2f2f2", 0.4)} castShadow receiveShadow />
    <mesh position={[-0.2, 0.92, -1.2]} geometry={rbox(3.5, 0.05, 0.65, 0.02)} material={sm("#8a5a2a", 0.5)} />
  </>
);
const Tempero: React.FC<{t: number}> = ({t}) => (
  <>
    <Bg c="#ffcf5a" />
    <hemisphereLight args={["#fff6d0", "#c88a2a", 1.4]} />
    <directionalLight position={[2, 5, 4]} intensity={1.6} />
    <NuvemMiojo p={[-0.8, 3.0, -1]} s={1.0} t={t} />
    <NuvemMiojo p={[0.9, 3.4, -1.5]} s={0.8} t={t + 1} />
    <NuvemMiojo p={[0.2, 2.2, -2.2]} s={0.7} t={t + 2} />
    {[0, 1].map((i) => <Hen key={i} p={[-1.1 + i * 2.2, 1.0 + Math.sin(t * 2 + i) * 0.2, -1.2]} rotY={i ? -0.6 : 0.6} s={0.7} t={t} jump={0} />)}
  </>
);

/* 0 — esquentando o miojo, abre um portal no micro-ondas: facinho de resolver */
const P0: React.FC<ShotProps> = ({f, a, t}) => {
  const por = f >= PORTAL0 - 2 ? clamp((f - PORTAL0 + 2) / 12) : 0;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.2, -0.4]} fov={54} f={f} a={por > 0 ? PORTAL0 - 2 : a} punch={por > 0 ? 10 : 7} />
      <Cozinha />
      <MicroOndas p={[0.55, 0.95, -1.25]} s={1.1} t={t} wig={false} face={false} beep={por > 0 ? 0.5 + 0.5 * Math.sin(t * 9) : 0} />
      {por > 0 && <BuracoTempo p={[0.43, 1.23, -0.93]} s={0.33} t={t} k={por} />}
      <PBoy id="p0" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.55, Math.abs(Math.sin(tf(fr) * 4)) * 0.04, 0.5], rotY: 0.3, ...TALK(fr), ...(fr >= PORTAL0 && fr < FACINHO0 ? {eyeWide: 1, mouthOpen: 0.8, brow: 1} : {})})} />
    </>
  );
};
/* 1/2 — o portal leva pra dimensão do tempero: tudo tem gosto de galinha caipira */
const P1: React.FC<ShotProps> = ({f, a, t}) => {
  const inside = f >= TEMPERO1 - 6;
  if (!inside)
    return (
      <>
        <Cam pos={[0.3, 1.5, 3.2]} look={[0.5, 1.2, -1]} fov={54} f={f} a={a} />
        <Cozinha />
        <MicroOndas p={[0.55, 0.95, -1.25]} s={1.1} t={t} wig={false} face={false} beep={1} />
        <BuracoTempo p={[0.43, 1.23, -0.93]} s={0.33} t={t} k={1} />
        <PBoy id="p1" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0.2, 0, -0.35], rotY: 2.6, torso: [0.5, 0, 0], head: [0.3, 0, 0]})} />
      </>
    );
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.6, 0]} fov={56} f={f} a={TEMPERO1 - 6} punch={10} />
      <Tempero t={t} />
      <group position={[0, 0.6 + Math.sin(t * 2) * 0.1, 0.3]} rotation={[0, 0, Math.sin(t * 1.5) * 0.2]}>
        <PBoy id="p1b" a={TEMPERO1 - 6} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0, ...TALK(fr), ...(fr >= NUVENS1 ? {rShoulder: [-2.7, 0, -0.3], rElbow: -0.1} : {})})} />
      </group>
    </>
  );
};
/* 3 — o sachê de tempero, preso no miojo, enrolado igual múmia */
const P3: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0.2, 1.1, -0.4]} fov={54} f={f} a={f >= SACHE3 - 2 ? SACHE3 - 2 : a} punch={f >= SACHE3 - 2 ? 9 : 7} />
    <Cozinha />
    <MicroOndas p={[1.1, 0.95, -1.25]} s={1.0} t={t} wig={false} face={false} />
    <BuracoTempo p={[0.98, 1.2, -0.95]} s={0.3} t={t} k={1} />
    <MiojoBloco p={[0.2, 0.95, -1.0]} s={1.3} />
    {f >= SACHE3 - 2 && <SacheVivo p={[0.2, 1.35, -0.9]} s={1.0} t={t} blink={blinkCurve(f)} wrapped={f >= MUMIA3 - 4 ? 1 : 0} talk={0} />}
    <PBoy id="p3" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.55, 0, 0.3], rotY: 0.4, ...TALK(fr)})} />
  </>
);
/* 4/5/6 — 4 km de macarrão; amarra no cachorro; ele corre e dorme embrulhado */
const P4: React.FC<ShotProps> = ({f, a, t}) => {
  const run = f >= CORRER4 - 2;
  if (!run)
    return (
      <>
        <Cam pos={[0, 1.5, 4.8]} look={[0, 1.0, 0]} fov={54} f={f} a={a} />
        <Cozinha />
        <MiojoBloco p={[0.2, 0.95, -1.0]} s={1.3} />
        <FioMacarrao a={[0.2, 1.0, -0.9]} b={[0.45, 0.35, 0.6]} k={1} n={30} />
        {f >= CACHORRO4 - 4 && <Dog d={{pos: [0.55, 0, 0.6], rotY: -0.5, t, tail: 1, blink: blinkCurve(f), mouth: 0.4, tongue: 0.6}} s={0.9} />}
        <PBoy id="p4" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.55, 0, 0.4], rotY: 0.5, ...TALK(fr)})} />
      </>
    );
  const sleep = f >= DORMINDO5 - 2;
  const dx = sleep ? 0 : Math.sin(tf(f) * 2) * 1.6;
  return (
    <>
      <Cam pos={[0, 1.7, 5.2]} look={[0, 0.9, 0]} fov={54} f={f} a={sleep ? DORMINDO5 - 2 : CORRER4 - 2} punch={sleep ? 10 : 7} />
      <Street t={t} />
      {!sleep && <SpeedLines p={[dx - 0.8, 0.6, 0.6]} dir={-1} />}
      {!sleep && <FioMacarrao a={[-3, 0.4, 0.4]} b={[dx, 0.4, 0.6]} k={1} n={60} />}
      <group position={[sleep ? 0.1 : dx, 0, 0.6]} rotation={[0, sleep ? 0.3 : Math.cos(tf(f) * 2) > 0 ? Math.PI / 2 : -Math.PI / 2, sleep ? 0 : 0]}>
        <Dog d={{pos: [0, 0, 0], rotY: 0, t, tail: sleep ? 0 : 1, blink: sleep ? 1 : 0, walk: sleep ? 0 : 1, mouth: sleep ? 0 : 0.5, tongue: sleep ? 0 : 0.8}} s={0.9} />
        {sleep && <Embrulho p={[0, 0, 0]} s={1.0} />}
      </group>
    </>
  );
};
/* 7/8/9 — o sachê explica: joga a coisa mais pesada. Sofá, geladeira... o boleto fecha o portal */
const P7: React.FC<ShotProps> = ({f, a, t}) => {
  const throwK = (x: number) => (f >= x - 2 ? clamp((f - x + 2) / 14) : 0);
  const ks = throwK(SOFA8), kg = throwK(GELADEIRA8), kb = throwK(BOLETO8);
  const close = f >= FECHA8 - 2 ? clamp((f - FECHA8 + 2) / 10) : 0;
  const PORT: V3 = [0.4, 1.7, -1.4];
  const fly = (k: number): V3 => [lerp(-0.6, PORT[0], k), lerp(0.2, PORT[1], k) + Math.sin(k * Math.PI) * 0.8, lerp(0.6, PORT[2], k)];
  return (
    <>
      <Cam pos={[0, 1.7, 4.8]} look={[0, 1.3, -0.4]} fov={54} f={f} a={close > 0 ? FECHA8 - 2 : a} punch={close > 0 ? 12 : 7} />
      <Cozinha />
      {close < 1 && <BuracoTempo p={PORT} s={1.3} t={t} k={1 - close} />}
      <SacheVivo p={[1.0, 1.15 + Math.sin(t * 3) * 0.05, -0.8]} r={[0, -0.4, 0]} s={1.0} t={t} blink={blinkCurve(f)} talk={f >= EXPLICA7 && f < SOFA8 ? 1 : 0} />
      {ks > 0 && ks < 1 && <group position={fly(ks)} rotation={[ks * 3, ks * 2, 0]} scale={0.6}><Sofa p={[0, 0, 0]} rotY={0} color="#3cb3a5" /></group>}
      {kg > 0 && kg < 1 && <group position={fly(kg)} rotation={[kg * 3, kg * 2, 0]} scale={0.5}><Fridge p={[0, 0, 0]} f={{blink: 1}} /></group>}
      {kb > 0 && kb < 1 && <Papel p={fly(kb)} r={[0, kb * 6, kb * 3]} s={1.8} text={"BOLETO\nR$ 9.999"} k="boleto" />}
      <PBoy id="p7" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.75, 0, 0.6], rotY: 0.6, ...((ks > 0 && ks < 0.4) || (kg > 0 && kg < 0.4) || (kb > 0 && kb < 0.4) ? {rShoulder: [-2.6, 0, -0.3], rElbow: -0.2, lShoulder: [-2.6, 0, 0.3], lElbow: -0.2, mouthOpen: 0.6} : close > 0 ? {...ARMS_UP, smile: 1, mouthOpen: 0.6} : TALK(fr))})} />
    </>
  );
};
/* 10 — o micro-ondas apita, o miojo tá pronto */
const P10: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.0]} look={[0.1, 1.1, -0.6]} fov={54} f={f} a={a} />
    <Cozinha />
    <MicroOndas p={[0.55, 0.95, -1.25]} s={1.1} t={t} wig={false} face={false} beep={f >= APITA10 && f < APITA10 + 20 ? (Math.floor((f - APITA10) / 5) % 2 ? 1 : 0) : 0} />
    <TigelaMiojo p={[-0.15, 0.95, -1.0]} s={1.2} t={t} />
    <PBoy id="p10" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.5, 0, 0.3], rotY: 0.6, smile: 1, ...TALK(fr)})} />
  </>
);
/* 11 — PARABÉNS: o miojo ficou do outro lado... um alienígena tá comendo */
const P11: React.FC<ShotProps> = ({f, a, t}) => {
  const other = f >= LADO11 - 4;
  if (!other)
    return (
      <>
        <Cam pos={[0, 1.6, 4.4]} look={[0, 1.15, 0]} fov={54} f={f} a={a} punch={10} />
        <Cozinha />
        <PBoy id="p11" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 0.6], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6})} />
      </>
    );
  return (
    <>
      <Cam pos={[0, 1.3, 3.2]} look={[0, 0.9, 0]} fov={54} f={f} a={LADO11 - 4} punch={10} />
      <Tempero t={t} />
      <ET p={[0, 0, 0.4]} s={1.6} t={t} blink={blinkCurve(f)} laugh={f >= ALIENIGENA11 ? 0.5 : 0} />
      <TigelaMiojo p={[0.05, 0.62, 0.75]} s={1.1} t={t} />
    </>
  );
};
/* 12 — furioso: senão o próximo boleto abre um portal na sua carteira */
const P12: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.4]} fov={54} f={f} a={a} punch={14} />
    <Cozinha />
    <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
    {f >= CARTEIRA12 - 6 && (
      <group position={[0.85, 1.5 + Math.sin(t * 3) * 0.06, 0.9]}>
        <Papel p={[0, 0, 0]} s={1.6} text={"BOLETO\nR$ 9.999"} k="boleto" />
        <BuracoTempo p={[0, -0.05, 0.02]} s={0.12} t={t} k={1} />
      </group>
    )}
    <PBoy id="p12" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.0], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
    <Vapor p={[0, 2.25, 1.0]} t={t} />
  </>
);

const SHOTS: Shot[] = [
  {from: 0, Comp: P0},
  {from: L(1), Comp: P1},
  {from: L(3), Comp: P3},
  {from: L(4), Comp: P4},
  {from: L(7), Comp: P7},
  {from: L(10), Comp: P10},
  {from: L(11), Comp: P11},
  {from: L(12), Comp: P12},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_PORTAL} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["miojo", "portal", "micro-ondas", "facinho", "resolver", "tempero", "galinha", "caipira", "nuvens", "vazamento", "temperistico", "sache", "mumia", "quilometros", "macarrao", "cachorro", "correr", "praia", "quarteirao", "dormindo", "presente", "corrida", "pesada", "sofa", "geladeira", "boleto", "medo", "fechamento", "financeiro", "apita", "pronto", "parabens", "alienigena", "segue", "perfil", "carteira"]);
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
  [L(2), L(3), ["VAZAMENTO", "TEMPERÍSTICO"]],
  [L(6), L(7), ["CORRIDA DO", "MACARRÃO"]],
  [L(9), L(10), ["FECHAMENTO", "FINANCEIRO"]],
];
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE12 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoPortal: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={PORTAL0} to={FACINHO0 - 2} text="VUUUSH! 🌀" size={130} color="#e08aff" />
      <Ono from={FACINHO0} to={L(1) - 2} text="FACINHO! 👌" size={120} color="#3aff6a" />
      <Ono from={CABECA1} to={TEMPERO1 - 6} text="ESPIANDO... 👀" size={100} color="#ffffff" />
      <Ono from={NUVENS1} to={L(2) - 2} text="🐔 GOSTO DE GALINHA" size={90} color="#ffffff" />
      <Ono from={MUMIA3} to={L(4) - 2} text="🧟 MÚMIA DE MIOJO" size={100} color="#ffd21f" />
      <BigNum from={QUILOMETROS4} to={CACHORRO4 - 2} text="4 KM 🍜" size={130} />
      <Ono from={CORRER4} to={DORMINDO5 - 2} text="ZUUUUM! 🐕" size={120} color="#ffffff" />
      <Ono from={PRESENTE5} to={L(6) - 2} text="🎁 Zzz..." size={120} color="#ffffff" />
      <Ono from={SOFA8} to={GELADEIRA8 - 2} text="TUM! ❌" size={140} color="#ffffff" />
      <Ono from={GELADEIRA8} to={BOLETO8 - 2} text="TUM! ❌" size={140} color="#ffffff" />
      <Ono from={FECHA8} to={L(9) - 2} text="PLOFT! 😱" size={140} color="#3aff6a" />
      <Ono from={APITA10} to={L(11) - 2} text="PIIII! 🍜" size={130} color="#3aff6a" />
      <Confetti from={PARABENS11} to={PARABENS11 + 60} />
      <Ono from={ALIENIGENA11} to={L(12) - 2} text="NHAM NHAM 👽" size={110} color="#6ad86a" />
      <Angry from={L(12)} />
      <Ono from={SEGUE12 - 6} to={TOTAL_PORTAL - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_PORTAL - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozportal.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx11/rocket.mp3" from={PORTAL0} dur={45} v={FXV * 0.35} />
      <SND src="sfx18/brilho.mp3" from={TEMPERO1} dur={40} v={FXV * 0.4} />
      <SND src="sfx20/cluck.mp3" from={NUVENS1} dur={40} v={FXV * 0.4} />
      <SND src="sfx20/unravel.mp3" from={MUMIA3} dur={40} v={FXV * 0.45} />
      <SND src="sfx7/whoosh.mp3" from={CORRER4} dur={30} v={FXV * 0.5} />
      <SND src="sfx10/scooter.mp3" from={PRAIA5} dur={50} v={FXV * 0.3} />
      <SND src="sfx10/bonk.mp3" from={SOFA8 + 10} dur={25} v={FXV * 0.6} />
      <SND src="sfx10/bonk.mp3" from={GELADEIRA8 + 10} dur={25} v={FXV * 0.6} />
      <SND src="sfx7/pof.mp3" from={FECHA8} dur={25} v={FXV * 0.6} />
      <SND src="sfx20/lamp.mp3" from={APITA10} dur={20} v={FXV * 0.7} />
      <SND src="sfx9/yay.mp3" from={PARABENS11} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS11} dur={50} v={FXV * 0.4} />
      <SND src="sfx20/crunch.mp3" from={ALIENIGENA11} dur={25} v={FXV * 0.5} />
      <SND src="sfx20/steam.mp3" from={L(12)} dur={45} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
