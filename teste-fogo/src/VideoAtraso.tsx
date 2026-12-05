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
import {Office, Sparkles} from "./Sets19";
import {Bg, Baguette} from "./Sets20";
import {Vapor} from "./Sets41";
import {Ponteiro, MesaSinuca, Almondega, VentTeto, VassouraViva, FolhasCalendario, Espiral, Berco} from "./Sets46";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingAtraso.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_ATRASO = F(words[words.length - 1].e + 1.2);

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
const ATRASAR0 = at(0, "atrasar");
const UNIVERSO0 = at(0, "universo");
const PONTEIRO1 = at(1, "ponteiro");
const FUGIU1 = at(1, "fugiu");
const SINUCA1 = at(1, "sinuca");
const BAR3 = at(3, "bar");
const VASSOURA3 = at(3, "vassoura");
const VENTILADOR3 = at(3, "ventilador");
const PARTIDA3 = at(3, "partida");
const BAGUETE4 = at(4, "baguete");
const ALMONDEGA4 = at(4, "almondega");
const TACADA6 = at(6, "tacada");
const QUICA6 = at(6, "quica");
const BATE6 = at(6, "bate");
const ACERTA6 = at(6, "acerta");
const VOLTA7 = at(7, "volta");
const CONTRARIO7 = at(7, "contrario");
const VOLTAR7 = at(7, "voltar");
const ONTEM8 = at(8, "ontem");
const NASCEU8 = at(8, "nasceu");
const PARTO8 = at(8, "parto");
const MEDICO10 = at(10, "medico");
const ATE10 = at(10, "ate");
const PARABENS11 = at(11, "parabens");
const BEBE11 = at(11, "bebe");
const CHEFE11 = at(11, "chefe");
const SEGUE12 = at(12, "segue");
const PONTEIRO12 = at(12, "ponteiro");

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
const MEDICO: ToyLook = {shirt: "#ffffff", pants: "#8ad0c0", hairStyle: "buzz", hair: "#5a5a5a", apron: true, belly: 0.3};
const Cozinha: React.FC = () => (
  <>
    <Casa wall="#fbe3c0" />
    <mesh position={[-0.4, 0.45, -1.45]} geometry={rbox(3.2, 0.9, 0.6, 0.03)} material={sm("#f2f2f2", 0.4)} castShadow receiveShadow />
    <mesh position={[-0.4, 0.92, -1.45]} geometry={rbox(3.3, 0.05, 0.65, 0.02)} material={sm("#8a5a2a", 0.5)} />
  </>
);
/* relógio de parede (minuto opcional; mAng = ângulo do ponteiro dos minutos) */
const Relogio: React.FC<{p: V3; s?: number; minute?: boolean; mAng?: number; hAng?: number}> = ({p, s = 1, minute = true, mAng = 0, hAng = -1.0}) => (
  <group position={p} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={sm("#e8414f", 0.4)}>
      <cylinderGeometry args={[0.5, 0.5, 0.06, 36]} />
    </mesh>
    <mesh position={[0, 0, 0.032]} material={sm("#ffffff", 0.5)}>
      <circleGeometry args={[0.44, 36]} />
    </mesh>
    {Array.from({length: 12}, (_, i) => (
      <mesh key={i} position={[Math.sin((i * Math.PI) / 6) * 0.38, Math.cos((i * Math.PI) / 6) * 0.38, 0.035]} material={sm("#101018", 0.5)}>
        <boxGeometry args={[0.025, 0.06, 0.005]} />
      </mesh>
    ))}
    <group position={[0, 0, 0.04]} rotation={[0, 0, hAng]}>
      <mesh position={[0, 0.12, 0]} material={sm("#101018", 0.4)}>
        <boxGeometry args={[0.04, 0.24, 0.01]} />
      </mesh>
    </group>
    {minute && (
      <group position={[0, 0, 0.045]} rotation={[0, 0, mAng]}>
        <mesh position={[0, 0.17, 0]} material={sm("#101018", 0.4)}>
          <boxGeometry args={[0.025, 0.34, 0.01]} />
        </mesh>
      </group>
    )}
    <mesh position={[0, 0, 0.05]} material={sm("#d9b040", 0.3)}>
      <sphereGeometry args={[0.03, 10, 8]} />
    </mesh>
  </group>
);
/* bar escuro */
const Bar: React.FC = () => (
  <>
    <Bg c="#120e0a" />
    <hemisphereLight args={["#ffe0b0", "#20140a", 1.1]} />
    <pointLight position={[0, 2.4, 2.4]} intensity={7} distance={8} color="#ffd8a0" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#3a2414" />
    </mesh>
    <mesh position={[0, 2, -2.2]}>
      <boxGeometry args={[12, 4, 0.1]} />
      <meshStandardMaterial color="#2a1a10" />
    </mesh>
    <mesh position={[-1.6, 1.6, -2.1]} geometry={rbox(0.9, 0.35, 0.05, 0.02)} material={sm("#ff4ad8", 0.3, {emissive: "#ff4ad8", emissiveIntensity: 1.2})} />
  </>
);
/* hospital */
const Hospital: React.FC = () => (
  <>
    <Bg c="#e8f4f8" />
    <KitchenLights />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#d8e8ec" />
    </mesh>
    <mesh position={[0, 2, -1.8]}>
      <boxGeometry args={[12, 4, 0.1]} />
      <meshStandardMaterial color="#cfeef0" />
    </mesh>
    <mesh position={[0.9, 2.3, -1.74]} geometry={rbox(0.5, 0.5, 0.02, 0.03)} material={sm("#e8262d", 0.5)} />
    <mesh position={[0.9, 2.3, -1.72]} geometry={rbox(0.12, 0.36, 0.01, 0.01)} material={sm("#ffffff", 0.5)} />
    <mesh position={[0.9, 2.3, -1.72]} geometry={rbox(0.36, 0.12, 0.01, 0.01)} material={sm("#ffffff", 0.5)} />
  </>
);

/* 0 — quer não chegar atrasado: vai precisar atrasar o tempo */
const T0: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.6]} look={[0, 1.3, 0]} fov={54} f={f} a={a} />
    <Cozinha />
    <Relogio p={[0.6, 2.3, -1.7]} s={1.0} mAng={-t * 2} hAng={-2.2} />
    <PBoy id="t0" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.4, 0, 0.4], rotY: 0.3, head: [-0.3, 0.4, 0], eyeWide: 1, brow: 1, mouthOpen: fr >= ATRASAR0 ? 0.5 : 0.2, ...(fr >= UNIVERSO0 ? ARMS_UP : {rShoulder: [-1.6, 0.4, -0.2], rElbow: -0.2})})} />
  </>
);
/* 1/2 — o ponteiro fugiu do relógio da cozinha e virou jogador de sinuca */
const T1: React.FC<ShotProps> = ({f, a, t}) => {
  const out = f >= FUGIU1 - 4 ? clamp((f - FUGIU1 + 4) / 16) : 0;
  const pro = f >= SINUCA1 - 4;
  return (
    <>
      <Cam pos={[0, 1.7, 3.6]} look={[0.2, 1.5, -1]} fov={54} f={f} a={a} />
      <Cozinha />
      <Relogio p={[0.3, 2.2, -1.7]} s={1.3} minute={out === 0} hAng={-2.2} />
      {out > 0 && <Ponteiro p={[lerp(0.3, -0.5, out), lerp(2.0, 0, Math.min(1, out * 1.3)) + Math.sin(out * Math.PI) * 0.4, -0.6]} r={[0, 0.4, out < 1 ? out * 6 : 0]} s={0.8} t={t} blink={blinkCurve(f)} hat={pro} walk={pro ? 0 : 1} cue={pro} />}
      {pro && <Sparkles p={[-0.5, 1.2, -0.5]} t={t} spread={0.5} n={8} />}
    </>
  );
};
/* 3 — bar escuro: o ponteiro joga sinuca com a vassoura e o ventilador */
const T3: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 2.0, 4.8]} look={[0, 1.0, -0.4]} fov={54} f={f} a={a} />
    <Bar />
    <MesaSinuca p={[0, 0, -0.6]} s={1.0} />
    <Ponteiro p={[0.15, 0, 0.35]} r={[0, -0.2, 0]} s={1.0} t={t} blink={blinkCurve(f)} cue />
    {f >= VASSOURA3 - 4 && <VassouraViva p={[0.85, 0, 0.0]} r={[0, -0.4, 0.05]} s={1.1} blink={blinkCurve(f + 5)} />}
    {f >= VENTILADOR3 - 4 && <VentTeto p={[1.35, 0, -0.9]} s={1.0} t={t} blink={blinkCurve(f + 9)} />}
    <PBoy id="t3" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.75, 0, -0.1], rotY: 0.6, eyeWide: 0.7, brow: fr >= PARTIDA3 ? 1 : 0})} />
  </>
);
/* 4/5 — não sabe jogar: baguete de taco e almôndega de bola branca */
const T4: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 2.3, 4.6]} look={[0, 0.95, -0.4]} fov={54} f={f} a={a} />
    <Bar />
    <MesaSinuca p={[0, 0, -0.6]} s={1.0} />
    {f >= ALMONDEGA4 - 2 && <Almondega p={[-0.45, 0.86, -0.6]} s={1.0} />}
    {f >= ALMONDEGA4 - 2 && <Sparkles p={[-0.45, 1.0, -0.6]} t={t} spread={0.3} n={6} />}
    <PBoy id="t4" a={a} f={f} item={f >= BAGUETE4 - 4 ? <Baguette s={1.6} r={[0, 0, Math.PI / 2]} /> : undefined} pose={(fr) => ({...idle(fr), pos: [-0.85, 0, -0.3], rotY: 1.0, rShoulder: [-1.3, 0, -0.2], rElbow: -0.4, eyeWide: 0.6, smile: fr >= ALMONDEGA4 ? 0.8 : 0})} />
  </>
);
/* 6 — a tacada: quica três vezes, bate no ventilador e acerta todas */
const T6: React.FC<ShotProps> = ({f, a, t}) => {
  const k = f >= QUICA6 - 4 ? clamp((f - QUICA6 + 4) / 45) : 0;
  const hit = f >= ACERTA6 - 4 ? clamp((f - ACERTA6 + 4) / 25) : 0;
  const bx = k < 0.66 ? lerp(-0.45, 0.6, k / 0.66) : lerp(0.6, 0.35, (k - 0.66) / 0.34);
  const by = 0.86 + Math.abs(Math.sin(k * Math.PI * 3)) * (k < 0.66 ? 0.45 : 0.9);
  return (
    <>
      <Cam pos={[0, 2.6, 4.4]} look={[0.1, 0.95, -0.5]} fov={54} f={f} a={a} punch={f >= ACERTA6 - 4 ? 10 : 7} />
      <Bar />
      <MesaSinuca p={[0, 0, -0.6]} s={1.0} k={hit} />
      <VentTeto p={[1.1, 0, -0.7]} s={1.0} t={t} spin={f >= BATE6 ? 3 : 1} blink={f >= BATE6 ? 1 : 0} />
      <Almondega p={[bx, by, -0.6]} s={1.0} />
      <PBoy id="t6" a={a} f={f} item={<Baguette s={1.6} r={[0, 0, Math.PI / 2]} />} pose={(fr) => ({...idle(fr), pos: [-0.95, 0, -0.4], rotY: 1.3, torso: [0.3, 0, 0], rShoulder: [-1.0 + (fr >= TACADA6 && fr < TACADA6 + 8 ? 0.6 : 0), 0, -0.2], rElbow: -0.3, eyeWide: fr >= ACERTA6 ? 1 : 0.4, mouthOpen: fr >= ACERTA6 ? 0.7 : 0.1})} />
    </>
  );
};
/* 7 — o ponteiro volta pro relógio, mas gira ao contrário: o tempo volta */
const T7: React.FC<ShotProps> = ({f, a, t}) => {
  const back = f >= CONTRARIO7 - 4 ? (f - CONTRARIO7 + 4) * 0.5 : 0;
  return (
    <>
      <Cam pos={[0, 1.8, 3.4]} look={[0, 1.9, -1]} fov={54} f={f} a={a} punch={f >= VOLTAR7 ? 12 : 7} />
      <Cozinha />
      {f >= VOLTAR7 - 2 && <Espiral p={[0.3, 2.2, -1.75]} t={t} s={1.3} />}
      <Relogio p={[0.3, 2.2, -1.7]} s={1.3} minute={f >= VOLTA7} mAng={back} hAng={-2.2 + back / 12} />
      {f < VOLTA7 && <Ponteiro p={[-0.5, 0, -0.6]} r={[0, 0.4, 0]} s={0.8} t={t} blink={blinkCurve(f)} hat />}
      {f >= VOLTAR7 && <FolhasCalendario c={[0, 0, 0]} t={t} />}
    </>
  );
};
/* 8/9 — ontem, semana passada... o dia em que você nasceu: chega atrasado no próprio parto */
const T8: React.FC<ShotProps> = ({f, a, t}) => {
  if (f < NASCEU8 + 6)
    return (
      <>
        <Cam pos={[0, 1.6, 4.4]} look={[0, 1.4, 0]} fov={56} f={f} a={a} />
        <Bg c="#1a0a3a" />
        <ambientLight intensity={1.0} />
        <directionalLight position={[2, 4, 5]} intensity={1.5} />
        <Espiral p={[0, 1.6, -1.5]} t={t} s={2.5} />
        <FolhasCalendario c={[0, -0.5, 0]} t={t} n={24} />
        <group position={[0, 1.4, 0]} rotation={[0, 0, t * 4]}>
          <PBoy id="t8" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, -0.9, 0], ...ARMS_UP, eyeWide: 1, mouthOpen: 0.7, brow: 1})} />
        </group>
      </>
    );
  const run = clamp((f - NASCEU8 - 6) / 22);
  return (
    <>
      <Cam pos={[0, 1.6, 4.6]} look={[0, 1.1, 0]} fov={54} f={f} a={NASCEU8 + 6} />
      <Hospital />
      <Berco p={[0.35, 0, -0.6]} s={1.0} />
      <PBoy id="t8m" a={NASCEU8 + 6} f={f} look={MEDICO} pose={(fr) => ({...idle(fr), pos: [0.95, 0, 0.1], rotY: -0.7, rShoulder: [-1.4, 0, -0.1], rElbow: -1.5, head: [0.3, 0, 0], brow: -0.8})} />
      <PBoy id="t8b" a={NASCEU8 + 6} f={f} pose={(fr) => ({...idle(fr), pos: [lerp(-2.0, -0.6, easeOut(run)), 0, 0.6], rotY: run < 1 ? 1.4 : 0.6, ...(run < 1 ? RUN(tf(fr)) : {}), eyeWide: 1, mouthOpen: 0.6, brow: 1})} />
    </>
  );
};
/* 10 — o médico: até pra nascer você se atrasou? */
const T10: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.0]} look={[0.2, 1.3, 0]} fov={54} f={f} a={a} />
    <Hospital />
    <Berco p={[0.35, 0, -0.6]} s={1.0} />
    <PBoy id="t10m" a={a} f={f} look={MEDICO} pose={(fr) => ({...idle(fr), pos: [0.75, 0, 0.1], rotY: -0.6, ...(fr >= ATE10 ? {rShoulder: [-1.6, 0, -0.2], rElbow: -0.2, mouthOpen: 0.3 + 0.3 * Math.sin(tf(fr) * 12)} : {rShoulder: [-1.4, 0, -0.1], rElbow: -1.5}), brow: -0.8})} />
    <PBoy id="t10" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.6, 0, 0.6], rotY: 0.6, head: [0.3, 0, 0], brow: -0.6, eyeWide: 0.3})} />
  </>
);
/* 11 — PARABÉNS: não chegou atrasado no trabalho... mas agora é um bebê, e o chefe é uma almôndega */
const T11: React.FC<ShotProps> = ({f, a, t}) => {
  const baby = f >= BEBE11 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.1, 0]} fov={54} f={f} a={baby ? BEBE11 - 4 : a} punch={10} />
      <Office />
      <KitchenLights />
      {!baby && <PBoy id="t11" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 0.9], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6})} />}
      {baby && (
        <>
          <group position={[-0.5, 0, 0.8]} scale={0.5}>
            <PBoy id="t11b" a={BEBE11 - 4} f={f} pose={(fr) => ({...idle(fr), pos: [0, 0, 0], rotY: 0.5, eyeWide: 1, mouthOpen: 0.4, brow: 0.6})} />
          </group>
          {f >= CHEFE11 - 4 && <Almondega p={[0.55, 0.55 + Math.abs(Math.sin(t * 4)) * 0.04, 0.7]} s={5} face={1} tie t={t} blink={blinkCurve(f)} mouth={0.4} />}
        </>
      )}
    </>
  );
};
/* 12 — furioso: AGORA SEGUE O PERFIL... senão o ponteiro atrasa o seu fim de semana */
const T12: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.4]} fov={54} f={f} a={a} punch={14} />
    <Cozinha />
    <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
    {f >= PONTEIRO12 - 4 && <Ponteiro p={[0.85, lerp(-1.6, 0, easeOut(clamp((f - PONTEIRO12 + 4) / 10))), 0.5]} r={[0, -0.5, 0]} s={0.9} t={t} blink={0} hat cue />}
    <PBoy id="t12" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.0], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
    <Vapor p={[0, 2.25, 1.0]} t={t} />
  </>
);

const SHOTS: Shot[] = [
  {from: 0, Comp: T0},
  {from: L(1), Comp: T1},
  {from: L(3), Comp: T3},
  {from: L(4), Comp: T4},
  {from: L(6), Comp: T6},
  {from: L(7), Comp: T7},
  {from: L(8), Comp: T8},
  {from: L(10), Comp: T10},
  {from: L(11), Comp: T11},
  {from: L(12), Comp: T12},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_ATRASO} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["atrasado", "atrasar", "tempo", "universo", "ponteiro", "minutos", "fugiu", "relogio", "sinuca", "desercao", "cronologica", "bar", "vassoura", "ventilador", "partida", "baguete", "almondega", "gastronomica", "tacada", "quica", "acerta", "contrario", "voltar", "ontem", "nasceu", "parto", "atraso", "existencial", "medico", "atrasou", "parabens", "bebe", "chefe", "segue", "perfil", "semana"]);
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
  [L(2), L(3), ["DESERÇÃO", "CRONOLÓGICA"]],
  [L(5), L(6), ["SINUCA", "GASTRONÔMICA"]],
  [L(9), L(10), ["ATRASO", "EXISTENCIAL"]],
];
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE12 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoAtraso: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={ATRASAR0} to={UNIVERSO0 - 2} text="TIC TAC TIC TAC" size={100} color="#ffffff" />
      <Ono from={FUGIU1} to={SINUCA1 - 3} text="FUUUI!" size={140} color="#ffd21f" />
      <Ono from={SINUCA1} to={L(2) - 2} text="🎱 PROFISSIONAL" size={100} color="#ffffff" />
      <Plaque from={PARTIDA3} to={L(4) - 2} text={"🎱 1 PARTIDA\nVALENDO O TEMPO"} x={540} y={420} size={58} />
      <Ono from={BAGUETE4} to={ALMONDEGA4 - 2} text="🥖 TACO!" size={120} color="#ffd21f" />
      <Ono from={ALMONDEGA4} to={L(5) - 2} text="BOLA BRANCA?!" size={110} color="#ffffff" />
      <Ono from={TACADA6} to={QUICA6 - 2} text="TOC!" size={160} color="#ffffff" />
      <Ono from={QUICA6} to={BATE6 - 2} text="BOING BOING BOING" size={90} color="#ffd21f" />
      <Ono from={BATE6} to={ACERTA6 - 2} text="PLENG!" size={140} color="#7fd0ff" />
      <Ono from={ACERTA6} to={L(7) - 2} text="PLÉC PLÉC PLÉC!" size={110} color="#2ecc40" />
      <Ono from={VOLTAR7} to={L(8) - 2} text="VRRRUUUM ⏪" size={120} color="#7fd0ff" />
      <Ono from={ONTEM8} to={NASCEU8 - 2} text="⏪ ⏪ ⏪" size={150} color="#ffffff" />
      <Ono from={PARTO8} to={L(9) - 2} text="CHEGUEI!" size={130} color="#ffffff" />
      <Bubble from={ATE10} to={L(11) - 2} text="ATÉ PRA NASCER?!" x={620} y={520} size={56} />
      <Confetti from={PARABENS11} to={PARABENS11 + 60} />
      <Ono from={BEBE11} to={CHEFE11 - 3} text="👶" size={170} color="#ffffff" />
      <Ono from={CHEFE11} to={L(12) - 2} text="CHEFE 🧆" size={120} color="#ffd21f" />
      <Angry from={L(12)} />
      <Ono from={SEGUE12 - 6} to={TOTAL_ATRASO - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_ATRASO - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozatraso.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx9/alarm.mp3" from={ATRASAR0} dur={30} v={FXV * 0.3} />
      <SND src="sfx7/whoosh.mp3" from={FUGIU1} dur={25} v={FXV * 0.5} />
      <SND src="sfx18/brilho.mp3" from={SINUCA1} dur={40} v={FXV * 0.4} />
      <SND src="sfx18/brilho.mp3" from={ALMONDEGA4} dur={40} v={FXV * 0.4} />
      <SND src="sfx20/clack.mp3" from={TACADA6} dur={25} v={FXV * 0.7} />
      <SND src="sfx7/boing.mp3" from={QUICA6} dur={30} v={FXV * 0.45} />
      <SND src="sfx10/bonk.mp3" from={BATE6} dur={25} v={FXV * 0.6} />
      <SND src="sfx20/clack.mp3" from={ACERTA6} dur={30} v={FXV * 0.8} />
      <SND src="sfx9/wobble.mp3" from={VOLTAR7} dur={50} v={FXV * 0.45} />
      <SND src="sfx11/rocket.mp3" from={ONTEM8} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/pof.mp3" from={PARTO8} dur={20} v={FXV * 0.5} />
      <SND src="sfx9/yay.mp3" from={PARABENS11} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS11} dur={50} v={FXV * 0.4} />
      <SND src="sfx20/steam.mp3" from={L(12)} dur={45} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
