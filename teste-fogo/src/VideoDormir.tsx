import React, {useRef} from "react";
import * as THREE from "three";
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame, useThree} from "@react-three/fiber";
import type {Pose} from "./Boy";
import {Toy, ToyLook} from "./Toy";
import {Post} from "./Post";
import {fontFamily} from "./Video";
import {Sky, SunLight, Town, V3, BeachChair} from "./Sets5";
import {sm, rbox} from "./Sets9";
import {Fridge} from "./Sets11";
import {Octopus, Phone} from "./Sets12";
import {BedroomC, Sparkles} from "./Sets19";
import {Bg} from "./Sets20";
import {Beach} from "./Sets21";
import {Pillow} from "./Sets22";
import {Stamp} from "./Sets23";
import {Caranguejo} from "./Sets30";
import {Turtle} from "./Sets33";
import {Vapor, Oculos} from "./Sets41";
import {Gravata} from "./Sets42";
import {FundoMar, Banheira, Cartorio, CarteiraTrab, CameraFoto, CasaPraia, RingLight} from "./Sets44";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingDormir.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_DORMIR = F(words[words.length - 1].e + 1.2);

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
const TRAVESSEIRO0 = at(0, "travesseiro");
const NOVO0 = at(0, "novo");
const SEIS0 = at(0, "seis");
const PONTO0 = at(0, "ponto");
const CARTEIRA1 = at(1, "carteira");
const TARTARUGA1 = at(1, "tartaruga");
const SUBMARINO2 = at(2, "submarino");
const NAO2 = at(2, "nao");
const BANHEIRA2 = at(2, "banheira");
const ENCHE2 = at(2, "enche");
const AFUNDA2 = at(2, "afunda");
const FILA4 = at(4, "fila");
const POLVOS4 = at(4, "polvos");
const CARANGUEJO4 = at(4, "caranguejo");
const GELADEIRA4 = at(4, "geladeira");
const ESPERANDO4 = at(4, "esperando");
const FOTO5 = at(5, "foto");
const VERGONHA5 = at(5, "vergonha");
const FECHADO5 = at(5, "fechado");
const TIRA6 = at(6, "tira");
const APROVA6 = at(6, "aprova");
const TAMBEM6 = at(6, "tambem");
const MAO8 = at(8, "mao");
const APOSENTA8 = at(8, "aposenta");
const PRAIA8 = at(8, "praia");
const INFLUENCIADOR8 = at(8, "influenciador");
const MENSAGENS8 = at(8, "mensagens");
const MORA10 = at(10, "mora");
const PARABENS11 = at(11, "parabens");
const TARTARUGA11 = at(11, "tartaruga");
const CINCO11 = at(11, "cinco");
const SEGUE12 = at(12, "segue");
const CARIMBAR12 = at(12, "carimbar");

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
const Quarto: React.FC = () => (
  <>
    <BedroomC />
    <KitchenLights />
    <pointLight position={[0.5, 2.6, 1.5]} intensity={8} distance={10} color="#fff4e0" />
  </>
);
/* boneco deitado na cama do quarto */
const Deitado: React.FC<{id: string; a: number; f: number; awake?: number; sad?: number}> = ({id, a, f, awake = 0, sad = 0}) => (
  <group position={[0, 0.98, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
    <PBoy id={id} a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0, blink: awake ? 0 : 0.95, eyeWide: awake, brow: sad ? -0.8 : awake ? 1 : 0, mouthOpen: awake ? 0.6 : 0})} />
  </group>
);
/* fila do cartório no fundo do mar */
const Fila: React.FC<{t: number; f: number; show: number}> = ({t, f, show}) => (
  <>
    {show >= 1 &&
      [0, 1, 2].map((i) => <Octopus key={i} o={{pos: [-1.3 + i * 0.55, 0, 0.9 - i * 0.15], rotY: 0.4, t: t + i, blink: blinkCurve(f + i * 7), s: 0.45}} />)}
    {show >= 2 && <Caranguejo p={[0.35, 0, 0.7]} rotY={-0.3} s={0.7} t={t} />}
    {show >= 3 && <Fridge p={[1.05, 0, 0.5]} rotY={-0.5} f={{blink: 0.6, t}} />}
  </>
);

/* 0 — dormir até meio-dia: travesseiro novo bate ponto às seis */
const D0: React.FC<ShotProps> = ({f, a, t}) => {
  const alarm = f >= SEIS0 - 2;
  return (
    <>
      <Cam pos={[0, 2.6, 3.6]} look={[0, 0.8, -0.6]} fov={54} f={f} a={alarm ? SEIS0 - 2 : a} punch={alarm ? 10 : 7} />
      <Quarto />
      <Pillow p={[0.62, 0.95 + (alarm ? Math.abs(Math.sin(t * 14)) * 0.15 : 0), -1.2]} r={[0, -0.3, 0]} s={0.7} t={t} mood={f >= TRAVESSEIRO0 ? "happy" : "sleep"} mouth={alarm ? 0.8 : 0} bounce={f >= NOVO0 ? 1 : 0} />
      {f >= NOVO0 && <Gravata p={[0.68, 0.86 + (alarm ? Math.abs(Math.sin(t * 14)) * 0.15 : 0), -0.98]} s={1.4} color="#1a3a8a" />}
      <Deitado id="d0" a={a} f={f} awake={alarm ? 1 : 0} />
    </>
  );
};
/* 1 — carteira de trabalho de travesseiro → a tartaruga do cartório no fundo do mar */
const D1: React.FC<ShotProps> = ({f, a, t}) => {
  if (f < TARTARUGA1 - 4)
    return (
      <>
        <Cam pos={[0, 1.6, 4.8]} look={[0, 1.2, 0]} fov={54} f={f} a={a} />
        <Quarto />
        {f >= CARTEIRA1 - 4 && <CarteiraTrab p={[0.35, 1.7 + Math.sin(t * 3) * 0.05, 0.4]} r={[0, Math.sin(t * 2) * 0.5, 0]} s={1.6} />}
        {f >= CARTEIRA1 - 4 && <Sparkles p={[0.35, 1.7, 0.5]} t={t} spread={0.5} n={8} />}
        <PBoy id="d1" a={a} f={f} item={<Pillow p={[0, 0, 0]} s={0.45} t={t} mood="happy" />} pose={(fr) => ({...idle(fr), pos: [-0.5, 0, 0.9], rotY: 0.4, rShoulder: [-0.9, 0.3, 0], rElbow: -0.8, eyeWide: 0.6, mouthOpen: 0.2})} />
      </>
    );
  return (
    <>
      <Cam pos={[0, 1.6, 4.6]} look={[0, 1.2, -0.4]} fov={54} f={f} a={TARTARUGA1 - 4} />
      <FundoMar t={t} />
      <Cartorio p={[0, 0, -0.8]} s={1} />
      <Turtle p={[0, 1.05, -0.95]} rotY={0} s={0.8} t={t} blink={blinkCurve(f)} watch={false} />
      <Stamp p={[0.45, 1.06, -0.65]} s={1.2} />
    </>
  );
};
/* 2/3 — sem submarino: banheira → afunda com fé */
const D2: React.FC<ShotProps> = ({f, a, t}) => {
  const sink = f >= AFUNDA2 - 4 ? clamp((f - AFUNDA2 + 4) / 40) * 0.45 : 0;
  const under = f >= L(3) - 6;
  if (!under)
    return (
      <>
        <Cam pos={[0, 2.0, 5.4]} look={[0, 0.9, 0]} fov={54} f={f} a={a} />
        <Casa wall="#cfeaf2" />
        <Banheira p={[0.2, -sink * 1.2, 0]} s={1.1} water={f >= ENCHE2 ? 1 : 0} />
        {f < BANHEIRA2 - 2 ? (
          <PBoy id="d2" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.85, 0, 0.9], rotY: 0.4, brow: fr >= NAO2 ? -0.6 : 0.5, mouthOpen: 0.2, ...(fr >= SUBMARINO2 && fr < NAO2 ? {rShoulder: [-1.2, 0, -0.4], rElbow: -2.0, head: [-0.2, 0.3, 0]} : {})})} />
        ) : (
          <PBoy id="d2b" a={BANHEIRA2 - 2} f={f} pose={(fr) => ({...idle(fr), pos: [0.2, -0.12 - sink * 1.2, 0.0], rotY: 0, legLift: 1, eyeWide: 0.6, smile: fr >= AFUNDA2 ? 0 : 0.5, brow: fr >= AFUNDA2 ? 1 : 0, ...(fr >= AFUNDA2 ? {} : {})})} />
        )}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={sm("#ffffff", 0.3)}>
          <planeGeometry args={[4, 3]} />
        </mesh>
      </>
    );
  const y = lerp(4, 0.05, easeOut(clamp((f - L(3) + 6) / 50)));
  return (
    <>
      <Cam pos={[0, 1.6, 4.8]} look={[0, 1.4, 0]} fov={56} f={f} a={L(3) - 6} />
      <FundoMar t={t} />
      <group position={[0, y, 0.3]} rotation={[0, 0.3, Math.sin(t * 2) * 0.05]}>
        <Banheira p={[0, 0, 0]} s={1.0} water={0} />
        <PBoy id="d3" a={L(3) - 6} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0.15, 0], rotY: 0, legLift: 1, ...ARMS_UP, eyeWide: 1, mouthOpen: 0.5, smile: 1})} />
      </group>
    </>
  );
};
/* 4 — o cartório: a fila (3 polvos, caranguejo, geladeira de 1998) */
const D4: React.FC<ShotProps> = ({f, a, t}) => {
  const show = f >= GELADEIRA4 - 3 ? 3 : f >= CARANGUEJO4 - 3 ? 2 : f >= POLVOS4 - 3 ? 1 : 0;
  return (
    <>
      <Cam pos={[f >= GELADEIRA4 - 3 ? 0.5 : 0, 1.7, 5.4]} look={[f >= GELADEIRA4 - 3 ? 0.5 : 0, 1.0, -0.2]} fov={54} f={f} a={f >= GELADEIRA4 - 3 ? GELADEIRA4 - 3 : a} />
      <FundoMar t={t} />
      <Cartorio p={[0, 0, -1.4]} s={1} />
      <Turtle p={[0, 1.05, -1.55]} s={0.8} t={t} blink={blinkCurve(f)} watch={false} />
      <Fila t={t} f={f} show={show} />
      <PBoy id="d4" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.95, 0, 1.0], rotY: 2.6, eyeWide: fr >= GELADEIRA4 ? 1 : 0.3, brow: fr >= ESPERANDO4 ? -0.6 : 0, head: [0, fr >= GELADEIRA4 ? 0.4 : 0, 0]})} />
    </>
  );
};
/* 5/6/7 — foto 3x4 do travesseiro, olho fechado; a tartaruga aprova (também de olho fechado) */
const D5: React.FC<ShotProps> = ({f, a, t}) => {
  const flash = f >= TIRA6 && f < TIRA6 + 8 ? 1 - (f - TIRA6) / 8 : 0;
  const stamp = f >= APROVA6 - 2 && f < APROVA6 + 10 ? Math.sin(((f - APROVA6 + 2) / 12) * Math.PI) : 0;
  const tBlink = f >= TAMBEM6 + 8 ? 1 : blinkCurve(f);
  return (
    <>
      <Cam pos={[0, 1.6, 4.8]} look={[0, 1.2, -0.4]} fov={54} f={f} a={f >= TAMBEM6 + 6 ? TAMBEM6 + 6 : a} punch={f >= TAMBEM6 + 6 ? 10 : 7} />
      <FundoMar t={t} />
      <Cartorio p={[0, 0, -1.0]} s={1} />
      <Turtle p={[0.3, 1.05, -1.15]} rotY={-0.2} s={0.8} t={t} blink={tBlink} watch={false} />
      <Stamp p={[0.75, 1.06 + stamp * 0.35, -0.85]} s={1.2} />
      <Pillow p={[-0.15, 1.12, -0.75]} s={0.55} t={t} mood={f >= VERGONHA5 - 4 ? "sleep" : "happy"} />
      <PBoy id="d5" a={a} f={f} item={f >= TIRA6 - 10 && f < APROVA6 ? <CameraFoto s={0.9} flash={flash} r={[0, Math.PI, 0]} /> : undefined} pose={(fr) => ({...idle(fr), pos: [-0.65, 0, 0.5], rotY: 0.7, eyeWide: fr >= TAMBEM6 ? 1 : 0.4, mouthOpen: fr >= TAMBEM6 ? 0.6 : 0.1, brow: fr >= TAMBEM6 ? 1 : 0, ...(fr >= TIRA6 - 10 && fr < APROVA6 ? {rShoulder: [-1.5, 0.2, 0], rElbow: -0.4} : {})})} />
    </>
  );
};
/* 8/9 — o travesseiro se aposenta: casa na praia, influenciador, não responde */
const D8: React.FC<ShotProps> = ({f, a, t}) => {
  if (f < PRAIA8 - 4)
    return (
      <>
        <Cam pos={[0, 1.6, 4.0]} look={[0, 1.2, 0]} fov={54} f={f} a={a} />
        <FundoMar t={t} />
        <Pillow p={[0.1, 0.9 + Math.abs(Math.sin(t * 6)) * (f >= APOSENTA8 ? 0.2 : 0), 0.2]} s={0.9} t={t} mood="happy" mouth={f >= APOSENTA8 ? 0.6 : 0.2} bounce={1} />
        <CarteiraTrab p={[0.55, 1.2, 0.5]} r={[0, -0.4, 0.2]} s={1.0} />
        {f >= APOSENTA8 && <Sparkles p={[0.1, 1.2, 0.3]} t={t} spread={0.7} n={10} />}
      </>
    );
  return (
    <>
      <Cam pos={[0.3, 1.3, 3.4]} look={[0.4, 0.8, 0]} fov={54} f={f} a={PRAIA8 - 4} />
      <DayOut />
      <Beach t={t} />
      <CasaPraia p={[-0.9, 0, -1.6]} s={1.0} />
      <BeachChair p={[0.3, 0, 0.3]} rotY={-0.3} />
      <Pillow p={[0.3, 0.55, 0.3]} r={[0, -0.3, 0]} s={0.7} t={t} mood="happy" />
      <Oculos p={[0.3, 0.72, 0.52]} s={1.3} dark />
      {f >= INFLUENCIADOR8 - 4 && <RingLight p={[0.95, 0, 0.7]} s={0.8} />}
      {f >= INFLUENCIADOR8 - 4 && <Phone p={[0.62, 0.85, 0.6]} r={[0, -0.6, 0]} s={1.4} ring={0} t={t} />}
    </>
  );
};
/* 10 — tem um travesseiro aposentado... mas ele não mora mais com você */
const D10: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 2.6, 3.6]} look={[0, 0.8, -0.6]} fov={54} f={f} a={a} />
    <Quarto />
    <Deitado id="d10" a={a} f={f} awake={1} sad={1} />
  </>
);
/* 11 — PARABÉNS → dorme em cima de uma tartaruga → ela acorda às cinco */
const D11: React.FC<ShotProps> = ({f, a, t}) => {
  if (f < TARTARUGA11 - 4)
    return (
      <>
        <Cam pos={[0, 1.6, 4.4]} look={[0, 1.1, 0]} fov={54} f={f} a={a} punch={10} />
        <Quarto />
        <PBoy id="d11" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 1.2], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6})} />
      </>
    );
  const wake = f >= CINCO11 - 4;
  return (
    <>
      <Cam pos={[0, 2.8, 6.2]} look={[0, 1.1, 0.5]} fov={54} f={f} a={wake ? CINCO11 - 4 : TARTARUGA11 - 4} punch={wake ? 10 : 7} />
      <Quarto />
      <Turtle p={[0, 0, 1.0]} rotY={0.4} s={1.6} t={t} blink={wake ? 0 : 1} watch={false} walk={wake ? 1 : 0} />
      <group position={[0, 1.42 + (wake ? Math.abs(Math.sin(t * 10)) * 0.1 : 0), 0.95]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <PBoy id="d11b" a={TARTARUGA11 - 4} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0, blink: wake ? 0 : 0.95, eyeWide: wake ? 1 : 0, mouthOpen: wake ? 0.7 : 0, brow: wake ? 1 : 0})} />
      </group>
    </>
  );
};
/* 12 — furioso: AGORA SEGUE O PERFIL... senão a tartaruga carimba a sua testa */
const D12: React.FC<ShotProps> = ({f, a, t}) => {
  const st = f >= CARIMBAR12 - 4 ? clamp((f - CARIMBAR12 + 4) / 10) : 0;
  return (
    <>
      <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.6]} fov={54} f={f} a={a} punch={14} />
      <Quarto />
      <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
      {st > 0 && (
        <>
          <Turtle p={[0.85, 0, 0.5]} rotY={-0.6} s={1.0} t={t} blink={0} watch={false} />
          <Stamp p={[0.6, 1.0 + Math.abs(Math.sin(t * 8)) * 0.3, 1.1]} s={1.3} />
        </>
      )}
      <PBoy id="d12" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.2], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
      <Vapor p={[0, 2.25, 1.2]} t={t} />
    </>
  );
};

const SHOTS: Shot[] = [
  {from: 0, Comp: D0},
  {from: L(1), Comp: D1},
  {from: L(2), Comp: D2},
  {from: L(4), Comp: D4},
  {from: L(5), Comp: D5},
  {from: L(8), Comp: D8},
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
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_DORMIR} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["dormir", "meio-dia", "travesseiro", "aposentado", "seis", "ponto", "carteira", "trabalho", "tartaruga", "cartorio", "mar", "submarino", "banheira", "afunda", "fe", "mergulho", "domestica", "polvos", "caranguejo", "geladeira", "esperando", "foto", "vergonha", "fechado", "aprova", "burocracia", "sonolenta", "aposenta", "praia", "influenciador", "mensagens", "abandono", "macio", "parabens", "cinco", "segue", "perfil", "carimbar", "testa"]);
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
  [L(3), L(4), ["MERGULHO DA", "FÉ DOMÉSTICA"]],
  [L(7), L(8), ["BUROCRACIA", "SONOLENTA"]],
  [L(9), L(10), ["ABANDONO", "MACIO"]],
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
const FOLLOW_FROM = SEGUE12 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoDormir: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={NOVO0} to={SEIS0 - 3} text="👔 EXPEDIENTE" size={100} color="#ffffff" />
      <Ono from={SEIS0 - 2} to={L(1) - 2} text="TRIIIIM! 6:00" size={120} color="#ff3030" />
      <Ono from={CARTEIRA1} to={TARTARUGA1 - 4} text="TCHARAM!" size={120} color="#ffd21f" />
      <Ono from={TARTARUGA1} to={L(2) - 2} text="GLUB GLUB" size={120} color="#7fd0ff" />
      <Ono from={SUBMARINO2} to={NAO2 - 2} text="SUBMARINO?" size={110} color="#ffffff" />
      <Ono from={NAO2} to={BANHEIRA2 - 2} text="NÃO TEM 😐" size={110} color="#ffffff" />
      <Ono from={ENCHE2} to={AFUNDA2 - 2} text="SHHHHH!" size={120} color="#7fd0ff" />
      <Ono from={AFUNDA2} to={L(3) - 2} text="GLUB... GLUB..." size={110} color="#7fd0ff" />
      <Ono from={FILA4} to={POLVOS4 - 3} text="SENHA 9.999" size={110} color="#ffd21f" />
      <Plaque from={GELADEIRA4} to={L(5) - 2} text={"⏳ ESPERANDO\nDESDE 1998"} x={540} y={420} size={60} />
      <Plaque from={FOTO5} to={VERGONHA5 - 2} text={"📷 FOTO 3x4"} x={540} y={420} size={64} />
      <Ono from={FECHADO5 - 4} to={L(6) - 2} text="😳" size={170} color="#ffffff" />
      <Flash at={TIRA6} />
      <Ono from={TIRA6} to={APROVA6 - 2} text="FLASH!" size={140} color="#ffffff" />
      <Ono from={APROVA6} to={TAMBEM6 - 2} text="TUM! APROVADO" size={110} color="#e8262d" />
      <Ono from={TAMBEM6 + 6} to={L(7) - 2} text="😴" size={170} color="#ffffff" />
      <Ono from={APOSENTA8} to={PRAIA8 - 4} text="APOSENTOU! 🎉" size={110} color="#ffd21f" />
      <Plaque from={MENSAGENS8} to={L(9) - 2} text={"✓✓ VISUALIZOU\nE NÃO RESPONDEU"} x={540} y={420} size={58} />
      <Ono from={MORA10} to={L(11) - 2} text="🥲" size={170} color="#ffffff" />
      <Confetti from={PARABENS11} to={PARABENS11 + 60} />
      <Ono from={CINCO11 - 4} to={L(12) - 2} text="TRIIIIM! 5:00" size={120} color="#ff3030" />
      <Ono from={CARIMBAR12} to={TOTAL_DORMIR - 1} text="TUM! TUM!" size={120} color="#e8262d" />
      <Angry from={L(12)} />
      <Ono from={SEGUE12 - 6} to={CARIMBAR12 - 2} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_DORMIR - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozdormir.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx9/alarm.mp3" from={SEIS0 - 2} dur={45} v={FXV * 0.45} />
      <SND src="sfx18/brilho.mp3" from={CARTEIRA1} dur={40} v={FXV * 0.4} />
      <SND src="sfx17/splash.mp3" from={TARTARUGA1} dur={40} v={FXV * 0.35} />
      <SND src="sfx17/splash.mp3" from={ENCHE2} dur={40} v={FXV * 0.4} />
      <SND src="sfx17/splash.mp3" from={AFUNDA2} dur={40} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={TIRA6} dur={20} v={FXV * 0.9} />
      <SND src="sfx10/bonk.mp3" from={APROVA6} dur={25} v={FXV * 0.6} />
      <SND src="sfx9/yay.mp3" from={APOSENTA8} dur={40} v={FXV * 0.3} />
      <SND src="sfx9/yay.mp3" from={PARABENS11} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS11} dur={50} v={FXV * 0.4} />
      <SND src="sfx9/alarm.mp3" from={CINCO11 - 4} dur={45} v={FXV * 0.45} />
      <SND src="sfx20/steam.mp3" from={L(12)} dur={45} v={FXV * 0.5} />
      <SND src="sfx10/bonk.mp3" from={CARIMBAR12} dur={25} v={FXV * 0.6} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
