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
import {Bg} from "./Sets20";
import {Vapor, Oculos} from "./Sets41";
import {Cosmos, LuaCara} from "./Sets42";
import {Numero7, Calculadora, Lousa, Estrela, Giz} from "./Sets49";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingMat.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_MAT = F(words[words.length - 1].e + 1.2);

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
const ALIBI0 = at(0, "alibi");
const SETE0 = at(0, "sete");
const FUGIU0 = at(0, "fugiu");
const CALCULADORA1 = at(1, "calculadora");
const DIVIDIR1 = at(1, "dividir");
const APERTA2 = at(2, "aperta");
const EXPLODE2 = at(2, "explode");
const VOANDO4 = at(4, "voando");
const LUA4 = at(4, "lua", 0);
const PROFESSORA4 = at(4, "professora");
const OCULOS4 = at(4, "oculos");
const CONTA5 = at(5, "conta");
const QUEIJO5 = at(5, "queijo");
const RESPONDE6 = at(6, "responde");
const IMPRESSIONADA6 = at(6, "impressionada");
const DEZ6 = at(6, "dez");
const ESTRELINHA6 = at(6, "estrelinha");
const CONTA8 = at(8, "conta");
const ACREDITA8 = at(8, "acredita");
const EXTRA8 = at(8, "extra");
const SAUDADE9 = at(9, "saudade");
const DESCE9 = at(9, "desce");
const PARABENS11 = at(11, "parabens");
const COLEGA11 = at(11, "colega");
const COLA11 = at(11, "cola");
const SEGUE12 = at(12, "segue");
const PROFESSORA12 = at(12, "professora");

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
const PROF: ToyLook = {shirt: "#9b59b6", pants: "#3a3f4a", hairStyle: "bun", hair: "#5a3a20", lips: "#c0392b", lashes: true};
/* apresentador animado: fala com a câmera e gesticula */
const TALK = (fr: number, k = 1): Pose => {
  const s = tf(fr);
  return {mouthOpen: 0.25 + 0.35 * Math.abs(Math.sin(s * 11)), eyeWide: 0.6, brow: 0.5 + 0.4 * Math.sin(s * 3), rShoulder: [-0.9 - 0.6 * Math.abs(Math.sin(s * 3.1)) * k, 0, -0.35 - 0.3 * Math.sin(s * 2.3)], rElbow: -0.9 + 0.4 * Math.sin(s * 4), lShoulder: [-0.5 - 0.4 * Math.abs(Math.sin(s * 2.7 + 1)) * k, 0, 0.35 + 0.25 * Math.sin(s * 2.1)], lElbow: -1.0 + 0.3 * Math.sin(s * 3.6), head: [0.05 * Math.sin(s * 5), 0.12 * Math.sin(s * 1.7), 0.06 * Math.sin(s * 2.2)], torso: [0, 0.08 * Math.sin(s * 1.5), 0]};
};
const Sala: React.FC<{lousa?: string; k?: string; night?: boolean}> = ({lousa = "MATEMÁTICA\n2 + 2 = ?", k = "lousa-sala", night = false}) => (
  <>
    <Bg c={night ? "#1a2244" : "#cfe8d8"} />
    <KitchenLights night={night} />
    <mesh position={[0, 2, -1.8]} receiveShadow>
      <boxGeometry args={[12, 4, 0.1]} />
      <meshStandardMaterial color={night ? "#3a5a6a" : "#b8e0c8"} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#c8a070" />
    </mesh>
    <Lousa p={[0, 1.9, -1.72]} s={1.1} text={lousa} k={k} />
  </>
);
const Carteira: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.72, 0]} geometry={rbox(0.8, 0.05, 0.5, 0.02)} material={sm("#c8a060", 0.6)} castShadow />
    {[[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.36, z]} material={sm("#5a5a66", 0.4)}>
        <cylinderGeometry args={[0.02, 0.02, 0.72, 6]} />
      </mesh>
    ))}
  </group>
);
const Espaco: React.FC<{t: number}> = ({t}) => <Cosmos t={t} c1="#0a0a2a" />;

/* 0 — apresentador: fugir da matemática precisa de um álibi: o número sete */
const M0: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.4]} look={[0, 1.2, 0]} fov={54} f={f} a={f >= SETE0 - 2 ? SETE0 - 2 : a} punch={f >= SETE0 - 2 ? 10 : 7} />
    <Sala />
    {f >= SETE0 - 2 && <Numero7 p={[0.7, 0, 0.6]} r={[0, -0.4, 0]} s={1.1} t={t} blink={blinkCurve(f)} walk={f >= FUGIU0 ? 1 : 0} happy={f >= FUGIU0 ? 1 : 0.3} />}
    <PBoy id="m0" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.6, Math.abs(Math.sin(tf(fr) * 4)) * 0.04, 0.6], rotY: 0.25, ...TALK(fr)})} />
  </>
);
/* 1/2/3 — o sete preso na calculadora; dividir por zero → explode em confete */
const M1: React.FC<ShotProps> = ({f, a, t}) => {
  const boom = f >= EXPLODE2 - 2;
  const fly = boom ? clamp((f - EXPLODE2 + 2) / 20) : 0;
  const disp = f >= APERTA2 + 30 ? "7 ÷ 0" : f >= APERTA2 ? "7 ÷" : "7";
  return (
    <>
      <Cam pos={[0, 1.6, 4.2]} look={[0, 1.3, 0]} fov={54} f={f} a={boom ? EXPLODE2 - 2 : a} punch={boom ? 12 : 7} />
      <Sala />
      {!boom && <Calculadora p={[0.45, 1.4, 0.2]} r={[0, -0.25, 0]} s={1.2} text={disp} k={"calc-" + disp} press={f >= APERTA2 && Math.floor((f - APERTA2) / 10) % 2 === 0 ? 10 : -1} />}
      {boom && fly < 1 && <Numero7 p={[0.45, 1.0 + fly * 4, 0.2]} r={[0, 0, fly * 8]} s={0.9} t={t} blink={0} happy={1} />}
      <PBoy id="m1" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.6, 0, 0.6], rotY: 0.4, ...(fr >= APERTA2 && fr < EXPLODE2 ? {rShoulder: [-1.5, 0.3, 0], rElbow: -0.2 + 0.3 * Math.sin(tf(fr) * 20), mouthOpen: 0.3} : boom ? {...ARMS_UP, eyeWide: 1, mouthOpen: 0.8} : TALK(fr))})} />
    </>
  );
};
/* 4/5 — o sete vai parar na Lua: a professora de matemática dos ETs, de óculos e giz */
const M4: React.FC<ShotProps> = ({f, a, t}) => {
  const k = clamp((f - a) / 50);
  const prof = f >= PROFESSORA4 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.6]} look={[0, 1.7, 0]} fov={56} f={f} a={a} />
      <Espaco t={t} />
      <group position={[0.3, 2.2, -1.2]}>
        <LuaCara p={[0, 0, 0]} s={1.3} t={t} blink={blinkCurve(f)} mouth={f >= CONTA5 ? 0.3 + 0.3 * Math.sin(t * 10) : 0.1} />
        {f >= OCULOS4 - 4 && <Oculos p={[0, 0.2, 1.3]} s={4.2} />}
        {f >= OCULOS4 && <Giz p={[1.25, -0.5, 0.6]} r={[0, 0, 0.6]} s={2.0} />}
      </group>
      {f >= QUEIJO5 - 4 && <Lousa p={[-0.3, 0.6, 0.4]} s={0.75} text={"QUEIJO ÷ 3 RATOS = ?"} k="lousa-queijo" />}
      <Numero7 p={[lerp(-1.6, -0.6, k), lerp(0.4, 1.1, k) + Math.sin(t * 3) * 0.05, 0.6]} r={[0, 0.5, prof ? 0 : t * 3]} s={0.8} t={t} blink={blinkCurve(f + 4)} happy={1} />
    </>
  );
};
/* 6/7 — "zero, porque os ratos comem tudo": nota dez e uma estrelinha de verdade */
const M6: React.FC<ShotProps> = ({f, a, t}) => {
  const st = f >= ESTRELINHA6 - 4 ? clamp((f - ESTRELINHA6 + 4) / 20) : 0;
  return (
    <>
      <Cam pos={[0, 1.6, 4.6]} look={[0, 1.5, 0]} fov={56} f={f} a={f >= IMPRESSIONADA6 ? IMPRESSIONADA6 : a} punch={f >= IMPRESSIONADA6 ? 10 : 7} />
      <Espaco t={t} />
      <group position={[0.5, 2.3, -1.2]}>
        <LuaCara p={[0, 0, 0]} s={1.1} t={t} blink={blinkCurve(f)} mouth={f >= IMPRESSIONADA6 ? 0.8 : 0.2} />
        <Oculos p={[0, 0.17, 1.1]} s={3.6} />
      </group>
      {st > 0 && <Estrela p={[lerp(0.5, -0.45, st), lerp(2.0, 2.15, st), lerp(-0.6, 0.6, st)]} s={1.0} t={t} />}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.4, 8]} />
        <meshStandardMaterial color="#c8c4b4" />
      </mesh>
      <PBoy id="m6" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.45, 0, 0.6], rotY: 0.4, ...(fr < IMPRESSIONADA6 ? {...TALK(fr), rShoulder: [-2.6, 0, -0.3], rElbow: -0.1} : {...ARMS_UP, smile: 1, mouthOpen: 0.6, pos: [-0.45, Math.abs(Math.sin(tf(fr) * 7)) * 0.25, 0.6]})})} />
      <Numero7 p={[0.45, 0, 0.7]} r={[0, -0.4, 0]} s={0.8} t={t} blink={blinkCurve(f + 4)} happy={1} />
    </>
  );
};
/* 8 — o sete conta pra professora que era intercâmbio espacial; ela acredita e dá ponto extra */
const M8: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.6]} look={[0, 1.2, 0]} fov={54} f={f} a={a} />
    <Sala lousa={"INTERCÂMBIO\nESPACIAL"} k="lousa-inter" />
    <PBoy id="m8p" a={a} f={f} look={PROF} pose={(fr) => ({...idle(fr), pos: [0.85, 0, 0.2], rotY: -0.6, ...(fr >= ACREDITA8 ? {smile: 1, rShoulder: [-2.4, 0, -0.3], rElbow: -0.2} : {brow: -0.6, rShoulder: [-0.6, 0, -0.9], rElbow: -2.1, lShoulder: [-0.6, 0, 0.9], lElbow: -2.1})})} />
    <Numero7 p={[0.15, 0, 0.6]} r={[0, 0.3, 0]} s={0.9} t={t} blink={blinkCurve(f)} happy={1} walk={f < ACREDITA8 ? 0.5 : 0} />
    <PBoy id="m8" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.6], rotY: 0.4, ...TALK(fr)})} />
  </>
);
/* 9/10 — a Lua desce toda noite pra assistir aula na sua escola */
const M9: React.FC<ShotProps> = ({f, a, t}) => {
  const d = f >= DESCE9 - 4 ? clamp((f - DESCE9 + 4) / 30) : 0;
  return (
    <>
      <Cam pos={[0, 1.6, 4.6]} look={[0, 1.3, 0]} fov={54} f={f} a={a} />
      <Sala night lousa={"AULA DE\nMATEMÁTICA"} k="lousa-noite" />
      <Carteira p={[0.5, 0, 0.0]} />
      <group position={[0.5, lerp(2.9, 1.15, easeOut(d)), 0.0]}>
        <LuaCara p={[0, 0, 0]} s={0.4} t={t} blink={blinkCurve(f)} mouth={0.2} />
        <Oculos p={[0, 0.07, 0.4]} s={1.4} />
      </group>
      <PBoy id="m9" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.65, 0, 0.6], rotY: 0.5, ...TALK(fr)})} />
    </>
  );
};
/* 11 — PARABÉNS: a sua colega de carteira é a Lua... e ela cola de você */
const M11: React.FC<ShotProps> = ({f, a, t}) => {
  const desk = f >= COLEGA11 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.15, 0]} fov={54} f={f} a={desk ? COLEGA11 - 4 : a} punch={10} />
      <Sala lousa={"PROVA\n7 x 7 = ?"} k="lousa-prova" />
      {desk && <Carteira p={[-0.35, 0, 0.4]} />}
      {desk && <Carteira p={[0.6, 0, 0.4]} />}
      {desk && (
        <group position={[0.6, 1.15, 0.4]} rotation={[0, f >= COLA11 ? -0.6 : 0, 0]}>
          <LuaCara p={[0, 0, 0]} s={0.38} t={t} blink={blinkCurve(f)} mouth={0.2} />
          <Oculos p={[0, 0.07, 0.38]} s={1.35} />
        </group>
      )}
      <PBoy id="m11" a={a} f={f} pose={(fr) =>
        !desk
          ? {...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 0.6], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6}
          : {...idle(fr), pos: [-0.35, 0, 0.75], rotY: 0, head: [0.2, 0.3, 0], brow: -0.6, eyeWide: 0.5, rShoulder: [-1.2, 0, -0.2], rElbow: -1.2}
      } />
    </>
  );
};
/* 12 — furioso: senão a professora descobre que o intercâmbio era mentira */
const M12: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.4]} fov={54} f={f} a={a} punch={14} />
    <Sala />
    <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
    {f >= PROFESSORA12 - 4 && <PBoy id="m12p" a={PROFESSORA12 - 4} f={f} look={PROF} pose={(fr) => ({...idle(fr), pos: [0.85, lerp(-1.8, 0, easeOut(clamp((fr - PROFESSORA12 + 4) / 10))), 0.5], rotY: -0.5, brow: -1, rShoulder: [-0.6, 0, -0.9], rElbow: -2.1, lShoulder: [-0.6, 0, 0.9], lElbow: -2.1})} />}
    <PBoy id="m12" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.0], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
    <Vapor p={[0, 2.25, 1.0]} t={t} />
  </>
);

const SHOTS: Shot[] = [
  {from: 0, Comp: M0},
  {from: L(1), Comp: M1},
  {from: L(4), Comp: M4},
  {from: L(6), Comp: M6},
  {from: L(8), Comp: M8},
  {from: L(9), Comp: M9},
  {from: L(11), Comp: M11},
  {from: L(12), Comp: M12},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_MAT} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["fugir", "matematica", "alibi", "sete", "calculadora", "zero", "confete", "fuga", "aritmetica", "lua", "professora", "alienigenas", "oculos", "giz", "queijo", "ratos", "nota", "dez", "estrelinha", "aprovacao", "lunar", "intercambio", "espacial", "acredita", "extra", "saudade", "escola", "matricula", "intergalactica", "parabens", "colega", "provas", "segue", "perfil", "mentira"]);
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
  [L(3), L(4), ["FUGA", "ARITMÉTICA"]],
  [L(7), L(8), ["APROVAÇÃO", "LUNAR"]],
  [L(10), L(11), ["MATRÍCULA", "INTERGALÁCTICA"]],
];
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE12 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoMat: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={SETE0} to={FUGIU0 - 2} text="7️⃣ OI!" size={130} color="#ff3030" />
      <Ono from={FUGIU0} to={L(1) - 2} text="FUGITIVO 🏃" size={110} color="#ffffff" />
      <Ono from={DIVIDIR1} to={L(2) - 2} text="÷ 0 ?!" size={160} color="#ffd21f" />
      <Ono from={APERTA2} to={EXPLODE2 - 2} text="BIP BIP BIP" size={120} color="#3aff6a" />
      <Ono from={EXPLODE2} to={L(3) - 2} text="BOOOM! 🎉" size={150} color="#ff9a3a" />
      <Confetti from={EXPLODE2} to={EXPLODE2 + 45} />
      <Ono from={VOANDO4} to={LUA4 - 2} text="FIIIUUU!" size={130} color="#7fd0ff" />
      <Ono from={OCULOS4} to={CONTA5 - 2} text="TOC TOC 🖍️" size={110} color="#ffffff" />
      <Ono from={RESPONDE6 + 10} to={IMPRESSIONADA6 - 2} text="ZERO! 🐭🐭🐭" size={110} color="#ffd21f" />
      <Plaque from={DEZ6} to={L(7) - 2} text={"📝 NOTA 10\n⭐ ESTRELINHA"} x={540} y={420} size={62} />
      <Plaque from={EXTRA8} to={L(9) - 2} text={"+1 PONTO EXTRA ✅"} x={540} y={420} size={60} />
      <Ono from={DESCE9} to={L(10) - 2} text="🌙 DESCENDO..." size={110} color="#ffd21f" />
      <Confetti from={PARABENS11} to={PARABENS11 + 60} />
      <Ono from={COLA11} to={L(12) - 2} text="👀 COLA!" size={140} color="#ffffff" />
      <Angry from={L(12)} />
      <Ono from={SEGUE12 - 6} to={TOTAL_MAT - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_MAT - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozmat.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx7/pof.mp3" from={SETE0} dur={20} v={FXV * 0.5} />
      <SND src="sfx20/lamp.mp3" from={APERTA2} dur={20} v={FXV * 0.6} />
      <SND src="sfx20/lamp.mp3" from={APERTA2 + 10} dur={20} v={FXV * 0.6} />
      <SND src="sfx20/lamp.mp3" from={APERTA2 + 20} dur={20} v={FXV * 0.6} />
      <SND src="sfx18/boom.mp3" from={EXPLODE2} dur={40} v={FXV * 0.5} />
      <SND src="sfx7/confetti.mp3" from={EXPLODE2} dur={50} v={FXV * 0.4} />
      <SND src="sfx11/rocket.mp3" from={VOANDO4} dur={45} v={FXV * 0.35} />
      <SND src="sfx10/bonk.mp3" from={OCULOS4} dur={20} v={FXV * 0.4} />
      <SND src="sfx18/brilho.mp3" from={ESTRELINHA6} dur={40} v={FXV * 0.5} />
      <SND src="sfx9/yay.mp3" from={ACREDITA8} dur={40} v={FXV * 0.3} />
      <SND src="sfx9/wobble.mp3" from={DESCE9} dur={45} v={FXV * 0.35} />
      <SND src="sfx9/yay.mp3" from={PARABENS11} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS11} dur={50} v={FXV * 0.4} />
      <SND src="sfx20/steam.mp3" from={L(12)} dur={45} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
