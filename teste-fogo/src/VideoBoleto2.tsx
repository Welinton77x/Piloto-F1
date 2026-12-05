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
import {Pigeon} from "./Sets6";
import {BedroomC, Sparkles} from "./Sets19";
import {Bg} from "./Sets20";
import {Elephant} from "./Sets24";
import {Vapor} from "./Sets41";
import {MeiaViva, PoteSorvete} from "./Sets43";
import {Papel} from "./Sets45";
import {Cartola, Coelho, CaixaEletronico, Piano, Moedas} from "./Sets51";
import {Captions, StageTitle, Confetti, Wd, clean} from "./Overlays";
import {physics} from "./Physics";
import {FPS, clamp, lerp, ramp, pop, easeInOut, easeOut, canvasTex, rng} from "./util";
import W from "./timingBoleto2.json";

const words = W as Wd[];
const F = (sec: number) => Math.round(sec * FPS);
const L = (i: number) => F(words.find((w) => w.line === i)!.s);
const at = (i: number, txt: string, n = 0) => {
  const list = words.filter((w) => w.line === i && clean(w.w) === clean(txt));
  if (list.length <= n) throw new Error(`palavra não encontrada: ${i} ${txt} ${n}`);
  return F(list[n].s);
};
export const TOTAL_BOLETO2 = F(words[words.length - 1].e + 1.2);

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
const MAGICO0 = at(0, "magico");
const COELHO0 = at(0, "coelho");
const CARTOLA0 = at(0, "cartola");
const BATE1 = at(1, "bate");
const ORELHA1 = at(1, "orelha");
const MEIA1 = at(1, "meia");
const ABRACADABRA3 = at(3, "abracadabra");
const POMBA3 = at(3, "pomba", 0);
const VOANDO3 = at(3, "voando");
const FILA4 = at(4, "fila");
const CAIXA4 = at(4, "caixa");
const CARIMBA4 = at(4, "carimba");
const RECLAMA6 = at(6, "reclama");
const FEITICO6 = at(6, "feitico");
const ELEFANTE6 = at(6, "elefante");
const PIANO6 = at(6, "piano");
const AVO6 = at(6, "avo");
const OCULOS7 = at(7, "oculos");
const PAGA7 = at(7, "paga");
const POTE7 = at(7, "pote");
const SOME9 = at(9, "some");
const POMBA9 = at(9, "pomba");
const ELEFANTE9 = at(9, "elefante");
const SAI9 = at(9, "sai");
const PARABENS10 = at(10, "parabens");
const QUARTO10 = at(10, "quarto");
const ENTREGA10 = at(10, "entrega");
const SEGUE11 = at(11, "segue");
const POMBA11 = at(11, "pomba");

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
const VOVO: ToyLook = {hairStyle: "bun", hair: "#f2f2f2", shirt: "#8e5aa8", pants: "#5a4a6a", skin: "#f1c8a0", lips: "#c0606a", browColor: "#e2e2e2"};
const Sala: React.FC = () => (
  <>
    <Casa wall="#e8d8f8" />
    <mesh position={[0.35, 0.4, -0.5]} geometry={rbox(1.4, 0.8, 0.8, 0.04)} material={sm("#8a5a2a", 0.6)} castShadow receiveShadow />
  </>
);
const Banco: React.FC = () => (
  <>
    <Casa wall="#d8e4ee" />
    <mesh position={[0, 2.4, -1.74]} geometry={rbox(1.4, 0.4, 0.04, 0.03)} material={sm("#2e6fd8", 0.5)} />
    <Papel p={[0, 2.4, -1.71]} s={2.6} text={"BANCO"} k="placa-banco" />
    {[-1.2, -0.6, 0].map((x, i) => (
      <mesh key={i} position={[x, 0.45, 0.3]} material={sm("#c8a070", 0.6)}>
        <cylinderGeometry args={[0.02, 0.02, 0.9, 6]} />
      </mesh>
    ))}
  </>
);
const pombaP = (pos: V3, t: number, flap = 1, rotY = 0) => ({pos, rotY, flap, t});

/* 0 — pro boleto sumir, um mágico: o coelho que nunca saiu da cartola */
const Q0: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.6, 4.4]} look={[0, 1.1, 0]} fov={54} f={f} a={f >= COELHO0 - 2 ? COELHO0 - 2 : a} punch={f >= COELHO0 - 2 ? 9 : 7} />
    <Sala />
    {f >= MAGICO0 - 2 && <Cartola p={[0.45, 0.8, -0.5]} s={0.9} t={t} />}
    {f >= COELHO0 - 2 && <Coelho p={[0.45, 1.5, -0.5]} s={0.9} t={t} out={0} ears />}
    <PBoy id="q0" a={a} f={f} item={<Papel s={1.3} text={"BOLETO\nR$ 9.999"} k="boleto" />} pose={(fr) => ({...idle(fr), pos: [-0.55, Math.abs(Math.sin(tf(fr) * 4)) * 0.04, 0.6], rotY: 0.3, ...TALK(fr), rShoulder: [-1.5, 0.3, -0.1], rElbow: -0.4})} />
  </>
);
/* 1/2 — bate três vezes; ele põe só a orelha; a caixinha de correio é uma meia */
const Q1: React.FC<ShotProps> = ({f, a, t}) => {
  const knock = f >= BATE1 && f < ORELHA1;
  return (
    <>
      <Cam pos={[0.2, 1.5, 3.4]} look={[0.3, 1.1, -0.4]} fov={54} f={f} a={a} />
      <Sala />
      <Cartola p={[0.45, 0.8, -0.5]} s={0.9} t={t} shake={knock ? 1 : 0} />
      {f >= ORELHA1 - 2 && <Coelho p={[0.45, 1.42, -0.5]} s={0.9} t={t} out={0} ears />}
      {f >= MEIA1 - 4 && <MeiaViva p={[-0.05, 0.8, -0.3]} s={0.8} t={t} face={0} />}
      <PBoy id="q1" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.45, 0, 0.4], rotY: 0.6, ...(knock ? {rShoulder: [-1.6, 0.3, 0], rElbow: -0.4 + 0.4 * Math.abs(Math.sin(tf(fr) * 14))} : TALK(fr))})} />
    </>
  );
};
/* 3 — abracadabra: o boleto vira pomba e voa pro banco */
const Q3: React.FC<ShotProps> = ({f, a, t}) => {
  const dove = f >= POMBA3 - 4;
  const fly = f >= VOANDO3 - 2 ? clamp((f - VOANDO3 + 2) / 25) : 0;
  return (
    <>
      <Cam pos={[0.2, 1.6, 3.8]} look={[0.3, 1.3, -0.4]} fov={54} f={f} a={dove ? POMBA3 - 4 : a} punch={dove ? 10 : 7} />
      <Sala />
      <Cartola p={[0.45, 0.8, -0.5]} s={0.9} t={t} />
      <Coelho p={[0.45, 1.25, -0.5]} s={0.9} t={t} out={0.3} talk={f >= ABRACADABRA3 && !dove ? 1 : 0} blink={blinkCurve(f)} />
      {!dove && <Papel p={[0.45, 1.75, -0.35]} s={1.3} text={"BOLETO\nR$ 9.999"} k="boleto" />}
      {dove && (
        <group position={[0.45 + fly * 2.2, 1.7 + fly * 1.2, -0.3]} scale={2.4}>
          <Pigeon p={pombaP([0, 0, 0], t, 1, fly > 0 ? Math.PI / 2 : 0)} />
        </group>
      )}
      <PBoy id="q3" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.55, 0, 0.5], rotY: 0.5, ...(dove ? {eyeWide: 1, mouthOpen: 0.6, brow: 1, head: [-0.2, 0.3, 0]} : TALK(fr))})} />
    </>
  );
};
/* 4/5 — a pomba na fila do banco; o caixa eletrônico de óculos carimba de novo */
const Q4: React.FC<ShotProps> = ({f, a, t}) => {
  const st = f >= CARIMBA4 - 2 && f < CARIMBA4 + 12 ? Math.sin(((f - CARIMBA4 + 2) / 14) * Math.PI) : 0;
  return (
    <>
      <Cam pos={[0, 1.5, 4.4]} look={[0, 1.1, -0.3]} fov={54} f={f} a={a} />
      <Banco />
      <CaixaEletronico p={[0.6, 0, -0.9]} rotY={-0.3} s={1.0} t={t} blink={blinkCurve(f)} stamp={st} />
      <group position={[-0.1, 0, 0.0]} scale={2.4}>
        <Pigeon p={pombaP([0, 0, 0], t, 0, 0.8)} />
      </group>
      {f >= CARIMBA4 && <Papel p={[0.15, 1.0, -0.4]} r={[-0.6, 0, 0]} s={1.3} text={"BOLETO\nCARIMBADO"} k="boleto-carimbo" />}
      <PBoy id="q4a" a={a} f={f} look={VOVO} pose={(fr) => ({...idle(fr), pos: [-0.9, 0, 0.5], rotY: 0.6, blink: 0.4})} />
    </>
  );
};
/* 6 — reclama; feitiço mais forte: elefante, piano... e a sua avó */
const Q6: React.FC<ShotProps> = ({f, a, t}) => {
  const ele = f >= ELEFANTE6 - 2, pia = f >= PIANO6 - 2, avo = f >= AVO6 - 2;
  const popY = (x: number) => clamp((f - x + 2) / 10);
  return (
    <>
      <Cam pos={[0, 1.8, 5.2]} look={[0, 1.1, -0.3]} fov={56} f={f} a={avo ? AVO6 - 2 : a} punch={avo ? 12 : 7} />
      <Sala />
      <Cartola p={[0.35, 0.8, -0.5]} s={0.9} t={t} shake={f >= FEITICO6 ? 1 : 0} />
      <Coelho p={[0.35, 1.25, -0.5]} s={0.9} t={t} out={0.3} talk={f < ELEFANTE6 ? 1 : 0} blink={blinkCurve(f)} />
      {ele && <Elephant helmet={false} p={[1.2, lerp(1.5, 0, easeOut(popY(ELEFANTE6))), -1.0]} rotY={-0.5} s={0.6} t={t} blink={blinkCurve(f + 3)} />}
      {pia && <Piano p={[-1.15, lerp(1.5, 0, easeOut(popY(PIANO6))), -0.6]} r={[0, 0.5, 0]} s={0.8} />}
      {avo && <PBoy id="q6v" a={AVO6 - 2} f={f} look={VOVO} pose={(fr) => ({...idle(fr), pos: [0.35, lerp(1.6, 0.8, easeOut(clamp((fr - AVO6 + 2) / 10))), -0.2], rotY: 0, smile: 1, blink: 0.3})} />}
      <PBoy id="q6" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.6, 0, 0.8], rotY: 0.5, ...(fr < ELEFANTE6 ? {...TALK(fr), brow: -0.6} : {eyeWide: 1, mouthOpen: 0.7, brow: 1})})} />
    </>
  );
};
/* 7/8 — a avó paga com moedas de dez centavos do pote de sorvete de 1998 */
const Q7: React.FC<ShotProps> = ({f, a, t}) => {
  const pay = f >= PAGA7 - 2;
  return (
    <>
      <Cam pos={[0, 1.5, 3.8]} look={[0.1, 1.0, -0.3]} fov={54} f={f} a={pay ? PAGA7 - 2 : a} punch={pay ? 9 : 7} />
      <Sala />
      <Papel p={[0.35, 0.9, -0.3]} r={[-1.2, 0, 0.2]} s={1.4} text={"BOLETO\nR$ 9.999"} k="boleto" />
      {f >= POTE7 - 4 && <PoteSorvete p={[0.85, 0.8, -0.4]} s={1.0} open={1} fill="flocos" label="#ff9ec7" />}
      {pay && <Moedas p={[0.35, 0.82, -0.3]} n={30} t={t} rain={1} />}
      <PBoy id="q7v" a={a} f={f} look={VOVO} pose={(fr) => ({...idle(fr), pos: [-0.15, 0, 0.3], rotY: 0.3, head: [0.3, 0, 0], blink: 0.3, smile: 0.6, ...(pay ? {rShoulder: [-1.3, 0.3, 0], rElbow: -0.4 + 0.3 * Math.sin(tf(fr) * 12)} : {})})} />
      <PBoy id="q7" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.85, 0, 0.6], rotY: 0.6, eyeWide: pay ? 1 : 0.5, mouthOpen: pay ? 0.6 : 0.2})} />
    </>
  );
};
/* 9 — o boleto some! pomba volta, elefante sai tocando piano, o coelho sai da cartola */
const Q9: React.FC<ShotProps> = ({f, a, t}) => {
  const gone = f >= SOME9 - 2;
  const eleGo = f >= ELEFANTE9 - 2 ? clamp((f - ELEFANTE9 + 2) / 40) : 0;
  const out = f >= SAI9 - 2 ? clamp((f - SAI9 + 2) / 12) : 0;
  return (
    <>
      <Cam pos={[0, 1.7, 5.0]} look={[0, 1.1, -0.3]} fov={56} f={f} a={a} punch={8} />
      <Sala />
      {!gone && <Papel p={[0.35, 1.3, -0.3]} s={1.4} text={"BOLETO\nR$ 9.999"} k="boleto" />}
      {gone && <Sparkles p={[0.35, 1.3, -0.3]} t={t} spread={0.5} n={10} />}
      {f >= POMBA9 - 2 && (
        <group position={[lerp(2.5, -0.9, clamp((f - POMBA9 + 2) / 25)), 1.9, -0.5]} scale={2.2}>
          <Pigeon p={pombaP([0, 0, 0], t, 1, -Math.PI / 2)} />
        </group>
      )}
      <group position={[eleGo * 3, 0, 0]}>
        <Elephant helmet={false} p={[1.1, 0, -1.0]} rotY={-0.5 + eleGo * 2} s={0.6} t={t} trunkUp={1} />
        <Piano p={[0.6, 0, -0.9]} r={[0, -0.3, 0]} s={0.6} />
      </group>
      <Cartola p={[0.35, 0.8, -0.5]} s={0.9} t={t} />
      <Coelho p={[0.35 - out * 0.6, lerp(1.25, 0.8, out), -0.5 + out * 0.6]} s={0.9} t={t} out={out > 0 ? 1 : 0.3} wand blink={blinkCurve(f)} />
      <PBoy id="q9" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [-0.8, 0, 0.8], rotY: 0.5, ...(gone ? {...ARMS_UP, smile: 1, mouthOpen: 0.6} : TALK(fr))})} />
    </>
  );
};
/* 10 — PARABÉNS: o boleto sumiu... mas o coelho mora no seu quarto e entrega boleto de aluguel */
const Q10: React.FC<ShotProps> = ({f, a, t}) => {
  const room = f >= QUARTO10 - 4;
  return (
    <>
      <Cam pos={[0, 1.6, 4.4]} look={[0, 1.15, 0]} fov={54} f={f} a={room ? QUARTO10 - 4 : a} punch={10} />
      {room ? (
        <>
          <BedroomC />
          <KitchenLights />
        </>
      ) : (
        <Sala />
      )}
      {room && <Cartola p={[0.75, 0, 0.4]} s={0.9} t={t} />}
      {room && <Coelho p={[0.75, 0.8, 0.4]} rotY={-0.4} s={1.0} t={t} out={1} wand blink={blinkCurve(f)} talk={1} />}
      {f >= ENTREGA10 - 4 && <Papel p={[0.3, 1.35 + Math.sin(t * 3) * 0.04, 0.8]} r={[0, -0.2, 0]} s={1.6} text={"ALUGUEL DA\nCARTOLA"} k="aluguel" />}
      <PBoy id="q10" a={a} f={f} pose={(fr) =>
        !room
          ? {...idle(fr), pos: [0, Math.abs(Math.sin(tf(fr) * 7)) * 0.3, 0.6], rotY: 0, ...ARMS_UP, rShoulder: [-2.9, 0, -0.35 - 0.3 * Math.sin(tf(fr) * 14)], lShoulder: [-2.9, 0, 0.35 + 0.3 * Math.sin(tf(fr) * 14)], smile: 1, mouthOpen: 0.6}
          : {...idle(fr), pos: [-0.55, 0, 0.8], rotY: 0.4, brow: -0.8, head: [0.2, 0.3, 0], mouthOpen: 0.2}
      } />
    </>
  );
};
/* 11 — furioso: senão a pomba volta com os juros */
const Q11: React.FC<ShotProps> = ({f, a, t}) => (
  <>
    <Cam pos={[0, 1.5, 4.6]} look={[0, 1.15, 0.4]} fov={54} f={f} a={a} punch={14} />
    <Sala />
    <pointLight position={[0, 2.2, 2.5]} intensity={8} distance={6} color="#ff3020" />
    {f >= POMBA11 - 4 && (
      <group position={[lerp(2.4, 0.85, easeOut(clamp((f - POMBA11 + 4) / 14))), 1.7, 1.0]} scale={2.2}>
        <Pigeon p={pombaP([0, 0, 0], t, 1, -1.2)} />
      </group>
    )}
    {f >= POMBA11 + 8 && <Papel p={[0.9, 1.25, 1.1]} r={[0, -0.4, 0]} s={1.3} text={"JUROS\n+999%"} k="juros" />}
    <PBoy id="q11" a={a} f={f} pose={(fr) => ({...idle(fr), pos: [0, hop(fr, a, 10, 0.2) + Math.sin(tf(fr) * 40) * 0.01, 1.0], rotY: 0, torso: [0.15, 0, 0], brow: -1, eyeWide: 0.3, mouthOpen: 0.7, smile: 0, rShoulder: [-1.5, 0, -0.1], rElbow: 0, lShoulder: [0.1, 0, 0.6], lElbow: -1.6})} />
    <Vapor p={[0, 2.25, 1.0]} t={t} />
  </>
);

const SHOTS: Shot[] = [
  {from: 0, Comp: Q0},
  {from: L(1), Comp: Q1},
  {from: L(3), Comp: Q3},
  {from: L(4), Comp: Q4},
  {from: L(6), Comp: Q6},
  {from: L(7), Comp: Q7},
  {from: L(9), Comp: Q9},
  {from: L(10), Comp: Q10},
  {from: L(11), Comp: Q11},
];

const Scene: React.FC<{f: number}> = ({f}) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (f >= SHOTS[k].from) i = k;
  const s = SHOTS[i];
  const C = s.Comp;
  return (
    <>
      <C key={i} f={f} a={s.from} b={SHOTS[i + 1]?.from ?? TOTAL_BOLETO2} t={f / FPS} />
      <Post bloom={0.5} />
    </>
  );
};

/* ======================= camadas 2D ======================= */
const KEYS = new Set(["boleto", "suma", "magico", "coelho", "cartola", "pagar", "bate", "orelha", "correio", "meia", "atendimento", "cartolistico", "abracadabra", "pomba", "banco", "fila", "senha", "caixa", "eletronico", "oculos", "carimba", "burocracia", "voadora", "reclama", "feitico", "elefante", "piano", "avo", "moedas", "centavos", "sorvete", "magica", "vovo", "some", "parabens", "quarto", "aluguel", "segue", "perfil", "juros"]);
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
  [L(2), L(3), ["ATENDIMENTO", "CARTOLÍSTICO"]],
  [L(5), L(6), ["BUROCRACIA", "VOADORA"]],
  [L(8), L(9), ["MÁGICA", "DA VOVÓ"]],
];
const Angry: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(255,0,0,0) 40%, rgba(220,0,0,${0.35 * k}) 100%)`}} />;
};
const FOLLOW_FROM = SEGUE11 - 6;
const FOLLOW_TAP = FOLLOW_FROM + 30;
export const VideoBoleto2: React.FC = () => {
  const f = useCurrentFrame();
  const cuts = SHOTS.slice(1).map((s) => s.from);
  return (
    <AbsoluteFill style={{background: "#000"}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: false}} dpr={1}>
        <Scene f={f} />
      </ThreeCanvas>

      <Ono from={CARTOLA0} to={BATE1 - 2} text="🎩 ?" size={140} color="#ffffff" />
      <Ono from={BATE1} to={ORELHA1 - 2} text="TOC TOC TOC" size={120} color="#ffd21f" />
      <Ono from={ORELHA1} to={MEIA1 - 3} text="👂 OI?" size={120} color="#ffffff" />
      <Ono from={MEIA1} to={L(2) - 2} text="📬 = 🧦" size={130} color="#ffffff" />
      <Ono from={ABRACADABRA3} to={POMBA3 - 4} text="✨ ABRACADABRA" size={100} color="#e08aff" />
      <Ono from={POMBA3} to={VOANDO3 - 2} text="PUF! 🕊️" size={140} color="#ffffff" />
      <Ono from={VOANDO3} to={L(4) - 2} text="PRUU PRUU" size={120} color="#cfd4da" />
      <Ono from={FILA4} to={CARIMBA4 - 2} text="SENHA 999" size={110} color="#ffd21f" />
      <Ono from={CARIMBA4} to={L(5) - 2} text="TUM! 🏦" size={140} color="#e8262d" />
      <Ono from={ELEFANTE6} to={PIANO6 - 2} text="🐘 PUF!" size={130} color="#ffffff" />
      <Ono from={PIANO6} to={AVO6 - 2} text="🎹 PUF!" size={130} color="#ffffff" />
      <Ono from={AVO6} to={L(7) - 2} text="👵 PUF!" size={140} color="#ffffff" />
      <Ono from={PAGA7} to={L(8) - 2} text="PLIN PLIN PLIN 🪙" size={100} color="#ffd21f" />
      <Ono from={SOME9} to={POMBA9 - 2} text="SUMIU! ✨" size={130} color="#3aff6a" />
      <Ono from={ELEFANTE9} to={SAI9 - 2} text="🎶 PLIM PLOM" size={110} color="#ffffff" />
      <Confetti from={PARABENS10} to={PARABENS10 + 60} />
      <Ono from={ENTREGA10} to={L(11) - 2} text="😩" size={170} color="#ffffff" />
      <Angry from={L(11)} />
      <Ono from={SEGUE11 - 6} to={TOTAL_BOLETO2 - 1} text="😡" size={200} color="#ffffff" />

      {TITLES.map(([x, nx, lines], i) => (
        <StageTitle key={i} from={x + 2} to={nx - 3} lines={lines} />
      ))}
      <Captions words={words} keys={KEYS} />
      <FollowCard from={FOLLOW_FROM} to={TOTAL_BOLETO2 - 1} tap={FOLLOW_TAP} />

      {/* ---------- áudio: som junto de cada onomatopeia ---------- */}
      <Audio src={staticFile("vozboleto2.mp3")} />
      {cuts.map((c) => (
        <SND key={"w" + c} src="sfx7/whoosh.mp3" from={c - 3} dur={25} v={FXV * 0.12} />
      ))}
      <SND src="sfx5/knock.mp3" from={BATE1} dur={30} v={FXV * 0.6} />
      <SND src="sfx18/brilho.mp3" from={ABRACADABRA3} dur={40} v={FXV * 0.45} />
      <SND src="sfx12/poof.mp3" from={POMBA3} dur={30} v={FXV * 0.5} />
      <SND src="sfx7/whoosh.mp3" from={VOANDO3} dur={25} v={FXV * 0.45} />
      <SND src="sfx10/bonk.mp3" from={CARIMBA4} dur={25} v={FXV * 0.6} />
      <SND src="sfx12/poof.mp3" from={ELEFANTE6} dur={30} v={FXV * 0.5} />
      <SND src="sfx12/poof.mp3" from={PIANO6} dur={30} v={FXV * 0.5} />
      <SND src="sfx12/poof.mp3" from={AVO6} dur={30} v={FXV * 0.5} />
      <SND src="sfx20/clack.mp3" from={PAGA7} dur={30} v={FXV * 0.6} />
      <SND src="sfx18/brilho.mp3" from={SOME9} dur={40} v={FXV * 0.5} />
      <SND src="sfx9/yay.mp3" from={PARABENS10} dur={50} v={FXV * 0.35} />
      <SND src="sfx7/confetti.mp3" from={PARABENS10} dur={50} v={FXV * 0.4} />
      <SND src="sfx20/steam.mp3" from={L(11)} dur={45} v={FXV * 0.5} />
      <SND src="sfx2/click.mp3" from={FOLLOW_TAP - 2} dur={20} v={FXV * 0.8} />
    </AbsoluteFill>
  );
};
