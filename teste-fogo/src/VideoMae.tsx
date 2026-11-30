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
import {sm, rbox, Dog} from "./Sets9";
import {Fridge} from "./Sets11";
import {Chinelo} from "./Sets13";
import {Sparkles} from "./Sets19";
import {Bg} from "./Sets20";
import {Vapor} from "./Sets41";
import {PoteSorvete} from "./Sets43";
import {Coroa, Abacaxi, MicroOndas, Martelo, FotoBebe, PanelaJuri, Pia, Papel} from "./Sets45";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingMae.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_MAE = F(words[words.length - 1].e + 1.2);

/* ---------- personagens ---------- */
const BOY: ToyLook = {hoodie: true};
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
const PROVA0 = at(0, "prova");
const ARGUMENTO0 = at(0, "argumento");
const OFICIO0 = at(0, "oficio");
const TESTEMUNHA1 = at(1, "testemunha");
const CHINELO1 = at(1, "chinelo");
const TIME1 = at(1, "time");
const TRABALHOU1 = at(1, "trabalhou");
const ADVOGADO3 = at(3, "advogado");
const ABACAXI3 = at(3, "abacaxi");
const GELADEIRA3 = at(3, "geladeira");
const MANTEIGA3 = at(3, "manteiga");
const FEIJAO3 = at(3, "feijao");
const ADIANTADO5 = at(5, "adiantado");
const COROA5 = at(5, "coroa");
const CORTA5 = at(5, "corta");
const ENTREGA5 = at(5, "entrega");
const REI6 = at(6, "rei");
const RECONHECER6 = at(6, "reconhecer");
const TRIBUNAL8 = at(8, "tribunal");
const JUIZ8 = at(8, "juiz");
const APITA8 = at(8, "apita");
const PROVA9 = at(9, "prova");
const FOTO9 = at(9, "foto");
const CULPADO9 = at(9, "culpado");
const DEPOR11 = at(11, "depor");
const OLHA11 = at(11, "olha", 0);
const OLHA11B = at(11, "olha", 1);
const VOA11 = at(11, "voa");
const APITA12 = at(12, "apita");
const JURI12 = at(12, "juri");
const PALMAS12 = at(12, "palmas");
const PERDE14 = at(14, "perde", 0);
const COROA14 = at(14, "coroa");
const REINO14 = at(14, "reino");
const LEMBRA14 = at(14, "lembra");
const PARABENS15 = at(15, "parabens");
const DISCUTIR15 = at(15, "discutir");
const LAVAR15 = at(15, "lavar");
const SEGUE16 = at(16, "segue");
const CHINELO16 = at(16, "chinelo");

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
const MAE: ToyLook = {shirt: "#e85a8a", pants: "#3a3f4a", hairStyle: "bun", hair: "#3a2416", apron: true, lips: "#c0392b", lashes: true};
const Cozinha: React.FC<{fridge?: boolean}> = ({fridge = true}) => (
  <>
    <Casa wall="#fbe3c0" />
    <mesh position={[-0.4, 0.45, -1.45]} geometry={rbox(3.2, 0.9, 0.6, 0.03)} material={sm("#f2f2f2", 0.4)} castShadow receiveShadow />
    <mesh position={[-0.4, 0.92, -1.45]} geometry={rbox(3.3, 0.05, 0.65, 0.02)} material={sm("#8a5a2a", 0.5)} />
    {fridge && <Fridge p={[1.65, 0, -1.3]} rotY={-0.3} f={{blink: 1}} />}
  </>
);
const Mesa: React.FC<{p?: V3}> = ({p = [0, 0, 0]}) => (
  <group position={p}>
    <mesh position={[0, 0.76, 0]} geometry={rbox(1.8, 0.07, 0.9, 0.03)} material={sm("#a0703a", 0.6)} castShadow receiveShadow />
    {[[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.37, z]} material={sm("#7a4a20", 0.6)}>
        <boxGeometry args={[0.07, 0.74, 0.07]} />
      </mesh>
    ))}
  </group>
);
const CROSS: Pose = {rShoulder: [-0.6, 0, -0.9], rElbow: -2.1, lShoulder: [-0.6, 0, 0.9], lElbow: -2.1};

/* 0 — discussão com a mãe: ela só aceita prova, testemunha e ofício carimbado */
const G0: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.6]} look={[0, 1.15, 0]} fov={54} f={f} a={a} />
    <Cozinha />
    <PBoy id="g0" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.6, 0, 0.4], rotY: 0.8, mouthOpen: 0.3 + 0.3 * Math.sin(tf(fr) * 12), brow: -0.6, rShoulder: [-1.2 + 0.4 * Math.sin(tf(fr) * 6), 0, -0.3], rElbow: -0.6})} />
    <PBoy id="g0m" a={a} f={f} look={MAE} pose={(fr) => ({...idle(fr), pos: [0.65, 0, 0.3], rotY: -0.8, ...CROSS, brow: -0.8, mouthOpen: fr >= ARGUMENTO0 ? 0.3 : 0})} />
    {f >= OFICIO0 && <Papel p={[0.35, 1.5 + Math.sin(t * 3) * 0.05, 0.6]} r={[0, -0.3, 0]} s={1.6} text={"OFÍCIO\n★ CARIMBADO ★"} k="oficio" />}
  </>
);
/* 1/2 — a testemunha é o chinelo; ele é do time dela desde 1995 */
const G1: React.FC<ShotProps> = ({f, a, t}) => {
  const side = f >= TIME1 - 4 ? clamp((f - TIME1 + 4) / 20) : 0;
  return (
    <>
      <Cam pos={[0, 1.5, 4.4]} look={[0, 0.9, 0]} fov={54} f={f} a={a} />
      <Cozinha />
      <PBoy id="g1" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.75, 0, 0.3], rotY: 0.5, head: [0.3, 0.3, 0], eyeWide: fr >= TIME1 ? 1 : 0.4, mouthOpen: fr >= TIME1 ? 0.5 : 0.1, brow: fr >= TIME1 ? 1 : 0})} />
      <PBoy id="g1m" a={a} f={f} look={MAE} pose={(fr) => ({...idle(fr), pos: [0.85, 0, 0.1], rotY: -0.6, ...CROSS, smile: fr >= TIME1 ? 0.8 : 0, brow: fr >= TIME1 ? 0.2 : -0.6})} />
      {f >= CHINELO1 - 4 && (
        <Chinelo p={[lerp(-0.1, 0.45, easeOut(side)), Math.sin(side * Math.PI) * 0.3, 0.7]} r={[0, lerp(0.6, -0.4, side), 0]} s={1.3} c={{alive: 1, blink: blinkCurve(f), smile: side, mouth: 0.2}} stand />
      )}
    </>
  );
};
/* 3/4 — o advogado: um abacaxi na geladeira, atrás do pote de manteiga que é feijão */
const G3: React.FC<ShotProps> = ({f, a, t}) => {
  const open = f >= GELADEIRA3 - 6 ? clamp((f - GELADEIRA3 + 6) / 10) : 0;
  const pop = f >= ABACAXI3 - 4 ? clamp((f - ABACAXI3 + 4) / 12) : 0;
  return (
    <>
      <Cam pos={[0.6, 1.5, 3.8]} look={[0.9, 1.1, -0.5]} fov={54} f={f} a={a} />
      <Cozinha fridge={false} />
      <Fridge p={[1.0, 0, -0.9]} rotY={-0.15} f={{open, blink: 1}} />
      {open > 0.3 && <PoteSorvete p={[1.05, 0.95, -0.55]} s={0.7} label="#ffd21f" open={f >= FEIJAO3 - 4 ? 1 : 0} fill="feijao" />}
      {pop > 0 && <Abacaxi p={[0.75 + pop * 0.2, 0.0, -0.2 + pop * 0.4]} rotY={-0.3} s={0.9} t={t} blink={blinkCurve(f)} mouth={0.3 + 0.2 * Math.sin(t * 9)} crown="velha" />}
      <PBoy id="g3" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0.3, 0, 0.5], rotY: 0.8, eyeWide: fr >= ABACAXI3 ? 1 : 0.4, mouthOpen: fr >= ABACAXI3 ? 0.5 : 0.1, brow: fr >= FEIJAO3 ? 1 : 0})} />
    </>
  );
};
/* 5/6/7 — coroa fora de moda; corta o pelo do cachorro em forma de coroa; o cachorro vira rei */
const G5: React.FC<ShotProps> = ({f, a, t}) => {
  const king = f >= REI6 - 4;
  if (!king)
    return (
      <>
        <Cam pos={[0, 1.4, 4.8]} look={[0, 0.9, 0]} fov={54} f={f} a={a} />
        <Cozinha />
        <Abacaxi p={[0.62, 0, 0.3]} rotY={-0.5} s={0.95} t={t} blink={blinkCurve(f)} mouth={f < CORTA5 ? 0.3 + 0.3 * Math.sin(t * 10) : 0.2} crown={f >= ENTREGA5 + 6 ? "nova" : "velha"} arm={f < COROA5 ? 1 : 0} />
        <Dog d={{pos: [-0.15, 0, 0.6], rotY: 0.3, t, tail: 1, blink: blinkCurve(f + 5), mouth: 0.3}} s={0.9} />
        {f >= CORTA5 - 2 && f < ENTREGA5 + 6 && <Coroa p={[-0.15, 0.78, 0.82]} s={0.9} color="#c8a070" />}
        <PBoy id="g5" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.3], rotY: 0.6, eyeWide: 0.5, ...(fr >= CORTA5 && fr < ENTREGA5 ? {rShoulder: [-1.3, 0, -0.2], rElbow: -0.3 + 0.3 * Math.sin(tf(fr) * 20)} : {})})} />
      </>
    );
  return (
    <>
      <Cam pos={[0, 1.4, 4.0]} look={[0, 0.9, 0]} fov={54} f={f} a={REI6 - 4} punch={10} />
      <Cozinha />
      <mesh position={[0.25, 0.25, 0.3]} geometry={rbox(0.9, 0.5, 0.7, 0.08)} material={sm("#a01a3a", 0.6)} castShadow />
      <mesh position={[0.25, 0.9, 0.0]} geometry={rbox(0.9, 1.0, 0.12, 0.06)} material={sm("#a01a3a", 0.6)} />
      <Dog d={{pos: [0.25, 0.5, 0.3], rotY: f >= RECONHECER6 ? 1.2 : 0, t, tail: 0.3, blink: blinkCurve(f), head: [-0.2, 0, 0]}} s={0.9} />
      <Coroa p={[0.25, 1.28, 0.52]} s={0.9} />
      <Sparkles p={[0.25, 1.3, 0.4]} t={t} spread={0.6} n={10} />
      <PBoy id="g6" a={REI6 - 4} f={f} pose={(fr) => ({...idle(fr), pos: [-0.7, 0, 0.5], rotY: 0.6, rShoulder: [-2.4, 0, -0.3], rElbow: -0.3 + 0.3 * Math.sin(tf(fr) * 12), eyeWide: 0.5, mouthOpen: 0.4, brow: fr >= RECONHECER6 ? -0.6 : 0.4})} />
    </>
  );
};
/* tribunal: mesa da cozinha, micro-ondas juiz, júri de panelas */
const Tribunal: React.FC<{f: number; t: number; beep?: number; clap?: number}> = ({f, t, beep = 0, clap = 0}) => (
  <>
    <Cozinha fridge={false} />
    <Mesa p={[0, 0, -0.5]} />
    <MicroOndas p={[0, 0.8, -0.7]} s={1.1} t={t} beep={beep} blink={blinkCurve(f)} />
    {[-1.4, -1.0].map((x, i) => (
      <PanelaJuri key={i} p={[x, 0.95, -1.45]} s={0.9} t={t} clap={clap} ph={i} />
    ))}
    {[1.0, 1.4].map((x, i) => (
      <PanelaJuri key={"b" + i} p={[x, 0.95, -1.45]} s={0.9} t={t} clap={clap} ph={i + 2} />
    ))}
  </>
);
/* 8 — tribunal na mesa da cozinha; juiz micro-ondas só decide quando apita */
const G8: React.FC<ShotProps> = ({f, a, t}) => {
  const beep = f >= APITA8 && f < APITA8 + 20 ? Math.abs(Math.sin(f * 0.6)) : 0;
  return (
    <>
      <Cam pos={[0, 2.0, 5.0]} look={[0, 1.0, -0.3]} fov={54} f={f} a={a} />
      <Tribunal f={f} t={t} beep={beep} />
      <Abacaxi p={[-0.25, 0, 0.75]} rotY={0.2} s={0.75} t={t} blink={blinkCurve(f)} mouth={0.2} crown="nova" />
      <PBoy id="g8" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.85, 0, 0.6], rotY: 0.5, eyeWide: 0.5})} />
      <PBoy id="g8m" a={a} f={f} look={MAE} pose={(fr) => ({...idle(fr), pos: [0.9, 0, 0.6], rotY: -0.5, ...CROSS, brow: -0.6})} />
    </>
  );
};
/* 9/10 — a prova vs a foto de bebê com cara de culpado */
const G9: React.FC<ShotProps> = ({f, a, t}) => {
  const photo = f >= FOTO9 - 4;
  return (
    <>
      <Cam pos={[0, 1.8, 5.0]} look={[0, 1.15, -0.2]} fov={54} f={f} a={f >= CULPADO9 - 4 ? CULPADO9 - 4 : a} punch={f >= CULPADO9 - 4 ? 10 : 7} />
      <Tribunal f={f} t={t} />
      <PBoy id="g9" a={a} f={f} item={<Papel s={1.3} text={"PROVA\n✔"} k="prova" />} pose={(fr) => ({...idle(fr), pos: [-0.85, 0, 0.6], rotY: 0.5, rShoulder: [-1.6, 0.2, 0], rElbow: -0.3, eyeWide: fr >= CULPADO9 ? 1 : 0.4, mouthOpen: fr >= CULPADO9 ? 0.6 : 0.2})} />
      {photo && <FotoBebe p={[0.35, 1.75 + Math.sin(t * 3) * 0.04, 1.0]} r={[0, -0.15, 0]} s={1.7} />}
      <PBoy id="g9m" a={a} f={f} look={MAE} pose={(fr) => ({...idle(fr), pos: [0.9, 0, 0.6], rotY: -0.5, ...(photo ? {rShoulder: [-2.0, -0.2, 0], rElbow: -0.3, smile: 0.8} : CROSS)})} />
    </>
  );
};
/* 11 — o chinelo depõe... olha pra você, olha pra sua mãe... e voa na sua direção */
const G11: React.FC<ShotProps> = ({f, a, t}) => {
  const fly = f >= VOA11 - 2 ? clamp((f - VOA11 + 2) / 10) : 0;
  const look: [number, number] = f >= OLHA11B ? [0.6, 0] : f >= OLHA11 ? [-0.6, 0] : [0, 0];
  return (
    <>
      <Cam pos={[0, 1.5, 4.4]} look={[0, 1.0, -0.2]} fov={54} f={f} a={f >= VOA11 - 2 ? VOA11 - 2 : a} punch={f >= VOA11 - 2 ? 12 : 7} />
      <Tribunal f={f} t={t} />
      <mesh position={[0.1, 0.3, 0.4]} geometry={rbox(0.5, 0.6, 0.4, 0.04)} material={sm("#8a5a2a", 0.6)} castShadow />
      <Chinelo p={[lerp(0.1, -0.7, fly), 0.62 + Math.sin(fly * Math.PI) * 0.5 + fly * 0.6, lerp(0.4, 0.85, fly)]} r={[fly * 6, fly < 1 ? 0 : 0.4, fly * 4]} s={1.3} c={{alive: 1, blink: blinkCurve(f), look, mouth: fly > 0 ? 0.6 : 0}} stand />
      <PBoy id="g11" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.75, 0, 0.8], rotY: 0.4, eyeWide: fr >= OLHA11 ? 1 : 0.4, mouthOpen: fr >= VOA11 ? 0.8 : 0.1, brow: fr >= VOA11 ? 1 : 0, ...(fr >= VOA11 + 6 ? {torso: [-0.3, 0, 0.3], head: [-0.3, 0, 0.3]} : {})})} />
      <PBoy id="g11m" a={a} f={f} look={MAE} pose={(fr) => ({...idle(fr), pos: [0.9, 0, 0.7], rotY: -0.5, ...CROSS, smile: fr >= VOA11 ? 1 : 0})} />
    </>
  );
};
/* 12/13 — micro-ondas apita três vezes; o júri de panelas bate palmas */
const G12: React.FC<ShotProps> = ({f, a, t}) => {
  const beep = f >= APITA12 && f < APITA12 + 36 ? (Math.floor((f - APITA12) / 6) % 2 === 0 ? 1 : 0) : 0;
  return (
    <>
      <Cam pos={[0, 1.6, 4.0]} look={[0, 1.1, -0.6]} fov={54} f={f} a={a} />
      <Tribunal f={f} t={t} beep={beep} clap={f >= PALMAS12 - 4 ? 1 : 0} />
      <Martelo p={[0.6, 1.0 + (beep ? 0.1 : 0), -0.5]} r={[0, 0, 0.3]} s={1.2} />
    </>
  );
};
/* 14 — todo mundo perde; a mãe nem lembra por que discutiam */
const G14: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.0, 0]} fov={54} f={f} a={a} />
    <Cozinha />
    <Abacaxi p={[-0.3, 0, 0.5]} rotY={0.2} s={0.85} t={t} blink={0.3} crown={f >= COROA14 ? "nenhuma" : "nova"} sad={1} mouth={0.1} />
    <Dog d={{pos: [0.35, 0, 0.7], rotY: -0.3, t, tail: 0, blink: 0.4}} s={0.85} />
    {f < REINO14 && <Coroa p={[0.35, 0.75, 0.9]} s={0.85} />}
    <PBoy id="g14" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-1.0, 0, 0.3], rotY: 0.6, brow: -0.8, head: [0.3, 0, 0]})} />
    <PBoy id="g14m" a={a} f={f} look={MAE} pose={(fr) => ({...idle(fr), pos: [1.0, 0, 0.2], rotY: -0.6, ...(fr >= LEMBRA14 ? {rShoulder: [-0.6, 0, -1.2], rElbow: -1.6, lShoulder: [-0.6, 0, 1.2], lElbow: -1.6, head: [0, 0, 0.2], mouthOpen: 0.2} : CROSS)})} />
  </>
);
/* 15 — PARABÉNS: é só não discutir... e lavar a louça */
const G15: React.FC<ShotProps> = ({f, a, t}) => {
  const wash = f >= LAVAR15 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.1, 0]} fov={54} f={f} a={wash ? LAVAR15 - 4 : a} punch={10} />
      <Cozinha />
      {wash && <Pia p={[0, 0, -0.3]} t={t} />}
      <PBoy id="g15" a={a} f={f} pose={(fr) =>
        !wash
          ? {...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 0.6], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6}
          : {...idle(fr), pos: [0, 0, 0.45], rotY: Math.PI, rShoulder: [-1.2, 0, -0.2 + 0.2 * Math.sin(tf(fr) * 10)], rElbow: -0.8, lShoulder: [-1.2, 0, 0.2 - 0.2 * Math.sin(tf(fr) * 10)], lElbow: -0.8}
      } />
      {wash && <PBoy id="g15m" a={LAVAR15 - 4} f={f} look={MAE} pose={(fr) => ({...idle(fr), pos: [1.05, 0, 0.5], rotY: -0.6, smile: 1, ...CROSS})} />}
    </>
  );
};
/* 16 — furioso: AGORA SEGUE O PERFIL... senão o chinelo vai te achar */
const G16: React.FC<ShotProps> = ({f, a, t}) => {
  const fly = f >= CHINELO16 - 4 ? clamp((f - CHINELO16 + 4) / 30) : 0;
  return (
    <>
      <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.4]} fov={54} f={f} a={a} punch={14} />
      <Cozinha />
      <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
      {fly > 0 && <Chinelo p={[lerp(1.6, 0.7, fly), 1.4 + Math.sin(t * 6) * 0.15, 0.6]} r={[0, -0.5, Math.sin(t * 8) * 0.3]} s={1.2} c={{alive: 1, blink: 0, look: [-0.5, 0], mouth: 0.5}} stand />}
      <PBoy id="g16" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.0], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
      <Vapor p={[0, 2.25, 1.0]} t={t} />
    </>
  );
};

const SHOTS: Shot[] = [
  {from: 0, Comp: G0},
  {from: L(1), Comp: G1},
  {from: L(3), Comp: G3},
  {from: L(5), Comp: G5},
  {from: L(8), Comp: G8},
  {from: L(9), Comp: G9},
  {from: L(11), Comp: G11},
  {from: L(12), Comp: G12},
  {from: L(14), Comp: G14},
  {from: L(15), Comp: G15},
  {from: L(16), Comp: G16},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_MAE} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["discussao", "mae", "prova", "argumento", "testemunha", "oficio", "carimbado", "chinelo", "time", "traicao", "borracha", "advogado", "abacaxi", "geladeira", "manteiga", "feijao", "recrutamento", "tropical", "coroa", "cachorro", "rei", "bairro", "monarquia", "canina", "tribunal", "juiz", "micro-ondas", "apita", "bebe", "culpado", "jurisprudencia", "materna", "depor", "voa", "juri", "panelas", "veredito", "chinelistico", "perde", "parabens", "louca", "segue", "perfil", "achar"]);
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
  [L(2), L(3), ["TRAIÇÃO DE", "BORRACHA"]],
  [L(4), L(5), ["RECRUTAMENTO", "TROPICAL"]],
  [L(7), L(8), ["MONARQUIA", "CANINA"]],
  [L(10), L(11), ["JURISPRUDÊNCIA", "MATERNA"]],
  [L(13), L(14), ["VEREDITO", "CHINELÍSTICO"]],
];
const Flash: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  if (f < at || f > at + 8) return null;
  return <AbsoluteFill style={{background: "#ffffff", opacity: 1 - (f - at) / 8}} />;
};
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE16 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoMae: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Plaque from={OFICIO0} to={L(1) - 2} text={"📜 PROVA ✔ TESTEMUNHA ✔\nOFÍCIO CARIMBADO ✔"} x={540} y={420} size={48} />
      <Ono from={CHINELO1} to={TIME1 - 3} text="TÓIM!" size={130} color="#ffd21f" />
      <Plaque from={TRABALHOU1} to={L(2) - 2} text={"🩴 DO TIME DA MÃE\nDESDE 1995"} x={540} y={420} size={58} />
      <Ono from={GELADEIRA3 - 4} to={ABACAXI3 + 20} text="NHÉÉÉC" size={120} color="#ffffff" />
      <Ono from={FEIJAO3} to={L(4) - 2} text="FEIJÃO?!" size={130} color="#ffffff" />
      <Plaque from={ADIANTADO5} to={COROA5 - 2} text={"💰 PAGAMENTO\nADIANTADO"} x={540} y={420} size={60} />
      <Ono from={CORTA5} to={ENTREGA5 - 2} text="ZZZT ZZZT!" size={120} color="#ffffff" />
      <Ono from={REI6} to={L(7) - 2} text="👑 TCHARAM!" size={120} color="#ffd21f" />
      <Ono from={APITA8} to={L(9) - 2} text="PIIIII!" size={140} color="#3aff6a" />
      <Ono from={CULPADO9 - 4} to={L(10) - 2} text="😳" size={170} color="#ffffff" />
      <Ono from={VOA11} to={L(12) - 2} text="PLOFT!" size={170} color="#ff9a3a" />
      <Ono from={APITA12} to={JURI12 - 2} text="PI! PI! PI!" size={130} color="#3aff6a" />
      <Ono from={PALMAS12} to={L(13) - 2} text="PLÉM PLÉM PLÉM!" size={100} color="#cfd4da" />
      <Ono from={LEMBRA14} to={L(15) - 2} text="🤷‍♀️" size={170} color="#ffffff" />
      <Confetti from={PARABENS15} to={PARABENS15 + 60} />
      <Ono from={LAVAR15} to={L(16) - 2} text="🧽 CHUÁ CHUÁ" size={110} color="#7fd0ff" />
      <Angry from={L(16)} />
      <Ono from={SEGUE16 - 6} to={TOTAL_MAE - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_MAE - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozmae.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx10/bonk.mp3" from={OFICIO0} dur={25} v={FXV * 0.5} />
      <SND src="sfx7/boing.mp3" from={CHINELO1} dur={30} v={FXV * 0.5} />
      <SND src="sfx18/brilho.mp3" from={ABACAXI3} dur={40} v={FXV * 0.4} />
      <SND src="sfx7/pof.mp3" from={FEIJAO3 - 4} dur={20} v={FXV * 0.5} />
      <SND src="sfx18/brilho.mp3" from={REI6} dur={40} v={FXV * 0.45} />
      <SND src="sfx20/lamp.mp3" from={APITA8} dur={25} v={FXV * 0.6} />
      <SND src="sfx7/whoosh.mp3" from={VOA11 - 2} dur={25} v={FXV * 0.5} />
      <SND src="sfx10/bonk.mp3" from={VOA11 + 8} dur={25} v={FXV * 0.7} />
      <SND src="sfx20/lamp.mp3" from={APITA12} dur={20} v={FXV * 0.6} />
      <SND src="sfx20/lamp.mp3" from={APITA12 + 12} dur={20} v={FXV * 0.6} />
      <SND src="sfx20/lamp.mp3" from={APITA12 + 24} dur={20} v={FXV * 0.6} />
      <SND src="sfx20/clack.mp3" from={PALMAS12} dur={30} v={FXV * 0.6} />
      <SND src="sfx9/yay.mp3" from={PARABENS15} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS15} dur={50} v={FXV * 0.4} />
      <SND src="sfx17/splash.mp3" from={LAVAR15} dur={40} v={FXV * 0.35} />
      <SND src="sfx20/steam.mp3" from={L(16)} dur={45} v={FXV * 0.5} />
      <SND src="sfx7/whoosh.mp3" from={CHINELO16 - 4} dur={25} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
