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
import {Rain} from "./Sets13";
import {Bg} from "./Sets20";
import {Maquina} from "./Sets30";
import {Vapor, Oculos} from "./Sets41";
import {MeiaViva} from "./Sets43";
import {MicroOndas} from "./Sets45";
import {Ferro, Tabua, BuracoTempo, CoisasTerca, Pregador, Bandeira, CalendarioDuasTercas} from "./Sets47";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingBuraco.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_BURACO = F(words[words.length - 1].e + 1.2);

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
const QUEIMAR0 = at(0, "queimar");
const TAMPAR0 = at(0, "tampar");
const FUNCIONA0 = at(0, "funciona");
const SAINDO1 = at(1, "saindo");
const TRANSITO1 = at(1, "transito");
const CHUVA1 = at(1, "chuva");
const REUNIAO1 = at(1, "reuniao");
const VALDIR3 = at(3, "valdir");
const MICRO3 = at(3, "micro-ondas");
const APERTAR4 = at(4, "apertar");
const PISCAR4 = at(4, "piscar");
const APARECE5 = at(5, "aparece");
const MEIAS5 = at(5, "meias");
const SUMIU5 = at(5, "sumiu");
const ATRAS7 = at(7, "atras", 1);
const HINO7 = at(7, "hino");
const PRESIDENTE7 = at(7, "presidente");
const PACIENCIA8 = at(8, "paciencia");
const ENTREGA8 = at(8, "entrega");
const MUITA8 = at(8, "muita");
const COSTURA10 = at(10, "costura");
const PERFEITO10 = at(10, "perfeito");
const PROBLEMA10 = at(10, "problema");
const DUAS11 = at(11, "duas");
const SEGUNDA11 = at(11, "segunda");
const PARABENS12 = at(12, "parabens");
const TERCA12 = at(12, "terca-feira");
const SEGUE13 = at(13, "segue");
const VALDIR13 = at(13, "valdir");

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
const VALDIR: ToyLook = {shirt: "#8a5a3a", pants: "#3a3f4a", hairStyle: "bald", skin: "#f0c8a0", belly: 0.5, browColor: "#ffffff"};
/* Seu Valdir: velhinho minúsculo de óculos */
const Valdir: React.FC<{id: string; p: V3; a: number; f: number; t: number; talk?: number; rotY?: number; s?: number; sew?: number}> = ({id, p, a, f, t, talk = 0, rotY = 0, s = 0.32, sew = 0}) => (
  <group position={p} scale={s}>
    <PBoy id={id} a={a} f={f} look={VALDIR} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY, mouthOpen: talk ? 0.3 + 0.3 * Math.sin(tf(fr) * 12) : 0, brow: 0.3, ...(sew ? {rShoulder: [-1.4 + 0.4 * Math.sin(tf(fr) * 14), 0, -0.3], rElbow: -0.8} : {})})} />
    <group rotation={[0, rotY, 0]}>
      <Oculos p={[0, 1.66, 0.34]} s={1.7} />
    </group>
  </group>
);
const Lav: React.FC<{t: number}> = ({t}) => (
  <>
    <Bg c="#d9eef8" />
    <KitchenLights />
    <mesh position={[0, 2, -1.8]} receiveShadow>
      <boxGeometry args={[12, 4, 0.1]} />
      <meshStandardMaterial color="#bfe0ef" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#e8e2d6" />
    </mesh>
  </>
);
const Cozinha: React.FC = () => (
  <>
    <Casa wall="#fbe3c0" />
    <mesh position={[-0.2, 0.45, -1.2]} geometry={rbox(3.2, 0.9, 0.6, 0.03)} material={sm("#f2f2f2", 0.4)} castShadow receiveShadow />
    <mesh position={[-0.2, 0.92, -1.2]} geometry={rbox(3.3, 0.05, 0.65, 0.02)} material={sm("#8a5a2a", 0.5)} />
  </>
);

/* 0 — passando roupa: o ferro queima um buraco no tempo; a tábua não tampa (só funciona em 1987) */
const B0: React.FC<ShotProps> = ({f, a, t}) => {
  const hole = f >= QUEIMAR0 - 2 ? clamp((f - QUEIMAR0 + 2) / 12) : 0;
  const lift = f >= TAMPAR0 - 4 ? clamp((f - TAMPAR0 + 4) / 14) : 0;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.2, 0]} fov={54} f={f} a={f >= QUEIMAR0 - 2 ? QUEIMAR0 - 2 : a} punch={f >= QUEIMAR0 - 2 ? 10 : 7} />
      <Lav t={t} />
      {hole > 0 && <BuracoTempo p={[0.35, 1.55, -0.3]} s={1.0} t={t} k={hole} />}
      <Tabua p={[0.35, lift * 0.7, -0.1 + lift * 0.2]} r={[lift * 1.2, 0, 0]} s={1} label={f >= FUNCIONA0 - 4} />
      {hole === 0 && <Ferro p={[0.35, 0.89, -0.1]} r={[0, 0.4, 0]} s={1.2} t={t} steam={1} />}
      <PBoy id="b0" a={a} f={f} item={hole === 0 ? undefined : undefined} pose={(fr) => ({...idle(fr), pos: [-0.65, 0, 0.35], rotY: 0.6, eyeWide: fr >= QUEIMAR0 ? 1 : 0.3, mouthOpen: fr >= QUEIMAR0 ? 0.6 : 0, brow: fr >= QUEIMAR0 ? 1 : 0, ...(lift > 0 ? {rShoulder: [-2.4, 0, -0.3], lShoulder: [-2.4, 0, 0.3], rElbow: -0.3, lElbow: -0.3} : {rShoulder: [-1.0, 0.3, 0], rElbow: -0.7})})} />
    </>
  );
};
/* 1/2 — pelo buraco sai a terça-feira passada: trânsito, chuva e a reunião */
const B1: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.4]} look={[0.1, 1.3, 0]} fov={54} f={f} a={a} />
    <Lav t={t} />
    <BuracoTempo p={[0.3, 1.7, -0.3]} s={1.1} t={t} k={1} />
    <CoisasTerca c={[0.3, 1.7, -0.3]} t={t} k={1} />
    {f >= CHUVA1 - 2 && <Rain c={[0.3, 0, 0.3]} size={[1.6, 1.6, 1.2]} t={t} k={1} color="#7fb8ff" n={80} />}
    <Tabua p={[0.35, 0, -0.1]} s={1} />
    <PBoy id="b1" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.5], rotY: 0.5, eyeWide: 1, mouthOpen: 0.5, brow: 1, head: [-0.2, 0.3, 0]})} />
  </>
);
/* 3 — o Seu Valdir mora no relógio do micro-ondas que ninguém acertou */
const B3: React.FC<ShotProps> = ({f, a, t}) => {
  const close = f >= MICRO3 - 4;
  return (
    <>
      <Cam pos={close ? [0, 1.25, 1.6] : [0, 1.5, 4.2]} look={close ? [0.2, 1.15, -1.2] : [0, 1.1, -0.6]} fov={54} f={f} a={close ? MICRO3 - 4 : a} punch={close ? 10 : 7} />
      <Cozinha />
      <MicroOndas p={[0.1, 0.95, -1.25]} s={1.0} t={t} wig={false} face={false} beep={close ? 0.5 + 0.5 * Math.sin(t * 8) : 0} />
      {close && <Valdir id="b3v" p={[0.0, 1.03, -0.95]} a={MICRO3 - 4} f={f} t={t} s={0.17} />}
      {!close && <PBoy id="b3" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.3], rotY: 0.5, eyeWide: 0.6})} />}
    </>
  );
};
/* 4/5/6 — aperta zero zero zero, ele pisca e aparece; cobra a meia de 2020 */
const B4: React.FC<ShotProps> = ({f, a, t}) => {
  const out = f >= PISCAR4 - 2;
  const beep = f >= APERTAR4 && f < PISCAR4 ? (Math.floor((f - APERTAR4) / 6) % 2 ? 1 : 0) : 0;
  return (
    <>
      <Cam pos={[0, 1.5, 3.6]} look={[0, 1.1, -0.8]} fov={54} f={f} a={out ? PISCAR4 - 2 : a} punch={out ? 10 : 7} />
      <Cozinha />
      <MicroOndas p={[0.2, 0.95, -1.25]} s={1.0} t={t} wig={false} face={false} beep={beep} />
      {out && <Valdir id="b4v" p={[-0.25, 0.95, -1.0]} a={PISCAR4 - 2} f={f} t={t} s={0.32} talk={f >= APARECE5 ? 1 : 0} />}
      {f >= MEIAS5 && <MeiaViva p={[0.75, 1.5 + Math.sin(t * 3) * 0.05, -0.6]} r={[0, -0.4, 0.2]} s={0.9} t={t} face={0} />}
      <PBoy id="b4" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.1], rotY: 0.7, eyeWide: fr >= PISCAR4 ? 1 : 0.5, ...(fr >= APERTAR4 && fr < PISCAR4 ? {rShoulder: [-1.4, 0.3, 0], rElbow: -0.3 + 0.2 * Math.sin(tf(fr) * 20)} : {})})} />
    </>
  );
};
/* 7/8/9 — atrás da máquina: um país, hino, bandeira e o presidente pregador; troca a meia pela paciência */
const B7: React.FC<ShotProps> = ({f, a, t}) => {
  const behind = f >= ATRAS7 - 4;
  if (!behind)
    return (
      <>
        <Cam pos={[0, 1.5, 4.2]} look={[0, 1.0, -0.6]} fov={54} f={f} a={a} />
        <Lav t={t} />
        <Maquina p={[0.3, 0, -0.9]} s={1.15} t={t} mood="happy" />
        <PBoy id="b7" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.65, 0, 0.3], rotY: 0.6, head: [0.1, 0.4, 0]})} />
      </>
    );
  const give = f >= ENTREGA8 - 4 ? clamp((f - ENTREGA8 + 4) / 16) : 0;
  return (
    <>
      <Cam pos={[0, 1.5, 4.6]} look={[0, 0.95, -0.3]} fov={54} f={f} a={ATRAS7 - 4} punch={9} />
      <Bg c="#cfe8f5" />
      <KitchenLights />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#9ad06a" />
      </mesh>
      {f >= HINO7 - 4 && <Bandeira p={[-0.9, 0, -0.6]} s={1.2} t={t} />}
      {[-0.4, 0.0, 0.4].map((x, i) => <MeiaViva key={i} p={[x * 2.2 + 0.4, 0, -1.2]} s={0.6} t={t} color={["#ffffff", "#ffd21f", "#3a86ff"][i]} blink={blinkCurve(f + i * 7)} />)}
      {f >= PRESIDENTE7 - 4 && <Pregador p={[0.5, 0, 0.0]} rotY={-0.4} s={1.4} t={t} blink={blinkCurve(f)} mouth={f >= PACIENCIA8 ? 0.4 + 0.3 * Math.sin(t * 10) : 0.1} />}
      {give > 0 && give < 1 && (
        <mesh position={[lerp(-0.45, 0.3, give), 1.2 + Math.sin(give * Math.PI) * 0.3, 0.1]} material={sm("#ffd21f", 0.3, {emissive: "#ffb000", emissiveIntensity: 1.5})}>
          <sphereGeometry args={[0.08, 12, 10]} />
        </mesh>
      )}
      <PBoy id="b8" a={ATRAS7 - 4} f={f} pose={(fr) => ({...idle(fr), pos: [-0.6, 0, -0.1], rotY: 0.6, eyeWide: 0.6, mouthOpen: 0.2, brow: fr >= MUITA8 ? -0.6 : 0, ...(give > 0 && give < 1 ? {rShoulder: [-1.4, 0, -0.2], rElbow: -0.2} : {})})} />
    </>
  );
};
/* 10 — o Seu Valdir costura o buraco com o fio do ferro... e costura a terça junto */
const B10: React.FC<ShotProps> = ({f, a, t}) => {
  const close = f >= COSTURA10 - 2 ? clamp((f - COSTURA10 + 2) / 40) : 0;
  return (
    <>
      <Cam pos={[0, 1.5, 4.2]} look={[0.1, 1.3, 0]} fov={54} f={f} a={f >= PROBLEMA10 - 2 ? PROBLEMA10 - 2 : a} punch={f >= PROBLEMA10 - 2 ? 10 : 7} />
      <Lav t={t} />
      {close < 1 && <BuracoTempo p={[0.3, 1.7, -0.3]} s={1.1} t={t} k={1 - close * 0.95} />}
      {f >= PERFEITO10 && (
        <mesh position={[0.3, 1.7, -0.25]} rotation={[0, 0, 0.3]} geometry={rbox(0.5, 0.04, 0.02, 0.01)} material={sm("#1a1a22", 0.5)} />
      )}
      {f >= PROBLEMA10 && <CalendarioDuasTercas p={[0.3, 1.25, -0.2]} s={0.5} />}
      <Tabua p={[0.35, 0, -0.1]} s={1} />
      <Valdir id="b10v" p={[0.3, 0.89, -0.1]} a={a} f={f} t={t} s={0.3} sew={f < PERFEITO10 ? 1 : 0} />
      <Ferro p={[0.75, 0.89, -0.1]} r={[0, 0.4, 0]} s={1.1} t={t} />
      <PBoy id="b10" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.5], rotY: 0.5, eyeWide: fr >= PROBLEMA10 ? 1 : 0.4, brow: fr >= PROBLEMA10 ? 1 : 0, smile: fr >= PERFEITO10 && fr < PROBLEMA10 ? 1 : 0})} />
    </>
  );
};
/* 11 — duas terças por semana; na segunda terça você passa roupa de novo */
const B11: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.2]} look={[0, 1.3, 0]} fov={54} f={f} a={a} />
    <Lav t={t} />
    <CalendarioDuasTercas p={[0.3, 2.3, -1.7]} s={1.0} />
    <Tabua p={[0.35, 0, -0.1]} s={1} />
    {f >= SEGUNDA11 && <Ferro p={[0.35 + Math.sin(t * 4) * 0.2, 0.89, -0.1]} r={[0, 0.4, 0]} s={1.2} t={t} steam={1} />}
    <PBoy id="b11" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.55, 0, 0.35], rotY: 0.7, brow: -0.8, head: [0.3, 0, 0], ...(fr >= SEGUNDA11 ? {rShoulder: [-1.0, 0.3, 0], rElbow: -0.7 + 0.2 * Math.sin(tf(fr) * 8)} : {})})} />
  </>
);
/* 12 — PARABÉNS: consertou o tempo... agora tem mais uma terça pra passar roupa */
const B12: React.FC<ShotProps> = ({f, a, t}) => {
  const iron = f >= TERCA12 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.15, 0]} fov={54} f={f} a={iron ? TERCA12 - 4 : a} punch={10} />
      <Lav t={t} />
      {iron && <Tabua p={[0.35, 0, -0.1]} s={1} />}
      {iron && <Ferro p={[0.35 + Math.sin(t * 4) * 0.2, 0.89, -0.1]} r={[0, 0.4, 0]} s={1.2} t={t} steam={1} />}
      {iron && [0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-1.2, 0.08 + i * 0.1, -0.5]} rotation={[0, i * 0.3, 0]} geometry={rbox(0.5, 0.08, 0.4, 0.03)} material={sm(["#e8262d", "#3a86ff", "#ffd21f", "#2ecc40", "#ffffff"][i], 0.8)} />)}
      <PBoy id="b12" a={a} f={f} pose={(fr) =>
        !iron
          ? {...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 0.6], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6}
          : {...idle(fr), pos: [-0.55, 0, 0.35], rotY: 0.7, brow: -0.8, head: [0.3, 0, 0], rShoulder: [-1.0, 0.3, 0], rElbow: -0.7 + 0.2 * Math.sin(tf(fr) * 8)}
      } />
    </>
  );
};
/* 13 — furioso: AGORA SEGUE O PERFIL... senão o Seu Valdir atrasa o seu micro-ondas pra sempre */
const B13: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.4]} fov={54} f={f} a={a} punch={14} />
    <Lav t={t} />
    <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
    {f >= VALDIR13 - 4 && <Valdir id="b13v" p={[0.75, lerp(-0.8, 0, easeOut(clamp((f - VALDIR13 + 4) / 10))), 1.1]} a={VALDIR13 - 4} f={f} t={t} s={0.4} rotY={-0.4} talk={1} />}
    <PBoy id="b13" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.0], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
    <Vapor p={[0, 2.25, 1.0]} t={t} />
  </>
);

const SHOTS: Shot[] = [
  {from: 0, Comp: B0},
  {from: L(1), Comp: B1},
  {from: L(3), Comp: B3},
  {from: L(4), Comp: B4},
  {from: L(7), Comp: B7},
  {from: L(10), Comp: B10},
  {from: L(11), Comp: B11},
  {from: L(12), Comp: B12},
  {from: L(13), Comp: B13},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_BURACO} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["roupa", "ferro", "buraco", "tempo", "tabua", "terca-feira", "transito", "chuva", "reuniao", "e-mail", "vazamento", "temporal", "valdir", "multiverso", "micro-ondas", "zero", "piscar", "meias", "meia", "cobranca", "textil", "maquina", "pais", "hino", "bandeira", "presidente", "pregador", "paciencia", "entrega", "diplomacia", "varal", "costura", "perfeito", "problema", "duas", "tercas", "parabens", "segue", "perfil", "sempre"]);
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
  [L(2), L(3), ["VAZAMENTO", "TEMPORAL"]],
  [L(6), L(7), ["COBRANÇA", "TÊXTIL"]],
  [L(9), L(10), ["DIPLOMACIA", "DO VARAL"]],
];
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE13 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoBuraco: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={QUEIMAR0} to={TAMPAR0 - 2} text="TSSSS! 🔥" size={130} color="#ff9a3a" />
      <Ono from={FUNCIONA0} to={L(1) - 2} text="SÓ EM 1987 📅" size={110} color="#ffffff" />
      <Ono from={TRANSITO1} to={CHUVA1 - 2} text="BI BIII!" size={130} color="#ffd21f" />
      <Ono from={CHUVA1} to={REUNIAO1 - 2} text="PLIC PLOC" size={120} color="#7fd0ff" />
      <Plaque from={REUNIAO1} to={L(2) - 2} text={"📧 REUNIÃO QUE PODIA\nSER UM E-MAIL"} x={540} y={420} size={52} />
      <Plaque from={MICRO3} to={L(4) - 2} text={"⏰ 00:00\nNINGUÉM NUNCA ACERTOU"} x={540} y={420} size={56} />
      <Ono from={APERTAR4} to={PISCAR4 - 2} text="BIP BIP BIP" size={120} color="#3aff6a" />
      <Ono from={PISCAR4} to={L(5) - 2} text="PLIM! 👴" size={130} color="#ffffff" />
      <Plaque from={SUMIU5} to={L(6) - 2} text={"🧦 MEIA PERDIDA\nEM 2020"} x={540} y={420} size={60} />
      <Ono from={HINO7} to={PRESIDENTE7 - 2} text="🎺 TÃ-TÃ-TÃÃ!" size={110} color="#ffd21f" />
      <Ono from={PRESIDENTE7} to={L(8) - 2} text="SR. PRESIDENTE" size={100} color="#2ecc40" />
      <Ono from={ENTREGA8} to={MUITA8 - 2} text="PACIÊNCIA -100%" size={100} color="#ff3030" />
      <Ono from={COSTURA10} to={PERFEITO10 - 2} text="ZIP ZIP ZIP" size={120} color="#ffffff" />
      <Ono from={PERFEITO10} to={PROBLEMA10 - 2} text="✨ PERFEITO" size={110} color="#ffd21f" />
      <Ono from={DUAS11} to={L(12) - 2} text="TERÇA x2 😩" size={120} color="#ffffff" />
      <Confetti from={PARABENS12} to={PARABENS12 + 60} />
      <Ono from={TERCA12} to={L(13) - 2} text="TSSSS... 😩" size={110} color="#ff9a3a" />
      <Angry from={L(13)} />
      <Ono from={SEGUE13 - 6} to={TOTAL_BURACO - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_BURACO - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozburaco.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx20/sizzle.mp3" from={QUEIMAR0} dur={40} v={FXV * 0.5} />
      <SND src="sfx11/rocket.mp3" from={QUEIMAR0 + 6} dur={45} v={FXV * 0.3} />
      <SND src="sfx10/bonk.mp3" from={FUNCIONA0} dur={25} v={FXV * 0.4} />
      <SND src="sfx17/splash.mp3" from={CHUVA1} dur={40} v={FXV * 0.35} />
      <SND src="sfx20/lamp.mp3" from={APERTAR4} dur={20} v={FXV * 0.6} />
      <SND src="sfx20/lamp.mp3" from={APERTAR4 + 12} dur={20} v={FXV * 0.6} />
      <SND src="sfx20/lamp.mp3" from={APERTAR4 + 24} dur={20} v={FXV * 0.6} />
      <SND src="sfx18/brilho.mp3" from={PISCAR4} dur={40} v={FXV * 0.45} />
      <SND src="sfx18/brilho.mp3" from={PRESIDENTE7} dur={40} v={FXV * 0.4} />
      <SND src="sfx7/pof.mp3" from={ENTREGA8} dur={20} v={FXV * 0.5} />
      <SND src="sfx20/unravel.mp3" from={COSTURA10} dur={40} v={FXV * 0.5} />
      <SND src="sfx9/yay.mp3" from={PARABENS12} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS12} dur={50} v={FXV * 0.4} />
      <SND src="sfx20/sizzle.mp3" from={TERCA12} dur={40} v={FXV * 0.35} />
      <SND src="sfx20/steam.mp3" from={L(13)} dur={45} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
