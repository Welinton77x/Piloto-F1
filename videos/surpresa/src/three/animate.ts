// "Vai ter prova surpresa?": estado de cada frame (determinístico). Ações presas às palavras da voz.
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm} from "./professor.js";
// @ts-ignore módulo JS
import {setBigLimb} from "./gymcast.js";
// @ts-ignore módulo JS
import {DESK_Z, PROF_START, ROOM, TEACHER} from "./world.js";
import {cutById, planById, sceneAt, wordLocal, FPS} from "../data/timeline";

type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const spr = (f: number, f0: number, damping = 11) => (f < f0 ? 0 : spring({frame: f - f0, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}}));
export const L = (id: string, fPlan: number) => (planById[id].durationInFrames ? Math.round((fPlan * cutById[id].dur) / planById[id].durationInFrames) : fPlan);
const W = (id: string, i: number) => wordLocal(id, i);
const prog = (local: number, a: number, b: number) => clamp01((local - a) / Math.max(1, b - a));
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const CLOCK_WALL = {x: 4.6, y: 4.2, z: ROOM.z0 + 0.2};
const CLOCK_FLOOR = {x: 1.2, y: 1.8, z: -4.4};

// ---------- Professor ----------
export type Pose = {x: number; y: number; z: number; rot: number; walk: number};
export function profPose(frame: number): Pose | null {
  const {id, local} = sceneAt(frame);
  const d = cutById[id].dur;
  switch (id) {
    case "s1": return {x: PROF_START.x, y: 0, z: PROF_START.z, rot: 0, walk: 0};
    case "s2": return {x: PROF_START.x, y: 0, z: PROF_START.z, rot: 0, walk: 0};
    case "s3": return {x: -1.6, y: 0, z: 0.4, rot: 0, walk: 0};
    case "s4": return {x: -1.0, y: 0, z: 0.6, rot: 0, walk: 0};
    case "s5": {
      const k = prog(local, 0, d - 10);
      return {x: lerp(-0.6, 0.3, k), y: 0, z: lerp(0.6, 0.2, k), rot: 0.25, walk: k > 0 && k < 1 ? 0.3 : 0};
    }
    case "s6": return {x: 0, y: 0, z: 1.0, rot: 0, walk: 0};
  }
  return null;
}

// ---------- estado de cena ----------
export function screenFx(_frame: number) {
  return {red: 0, white: 0, vhs: 0, sepia: 0, night: 0};
}
export function background(_frame: number) {
  return "#e4f0dc";
}
export function keyLight(_frame: number) {
  return 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
function camKeys(id: string, local: number): Key[] {
  const d = cutById[id].dur;
  switch (id) {
    case "s1": return [[0, [0.6, 2.4, -0.6], 28, 0, 3], [d, [0.6, 2.4, -0.6], 28, 0, 3]];
    case "s2": return [[0, [0.2, 2.6, -0.2], 18, 0, 3], [d, [0.2, 2.6, -0.2], 18, 0, 3]];
    case "s3": return [[0, [-1.8, 2.2, -0.6], 20, 0, 4], [d, [-1.8, 2.2, -0.6], 20, 0, 4]];
    case "s4": return [[0, [1.3, 2.2, -0.6], 27, 0, 4], [d, [1.3, 2.2, -0.6], 27, 0, 4]];
    case "s5": {
      const k = smooth(0, d - 6, local);
      const t: V3 = [lerp(4.6, 1.2, k), 2.4, lerp(-0.6, -2.4, k)];
      return [[local, t, 22, 0, 4], [local + 1, t, 22, 0, 4]];
    }
    case "s6": return [[0, [1.0, 2.4, 0], 26, 0, 3], [d, [1.0, 2.4, 0], 26, 0, 3]];
  }
  return [[0, [0, 2, 0], 20, 0, 10], [d, [0, 2, 0], 20, 0, 10]];
}
export function cameraAt(frame: number): CamPose {
  const {id, local} = sceneAt(frame);
  const keys = camKeys(id, local);
  let i = 0;
  while (i < keys.length - 2 && local >= keys[i + 1][0]) i++;
  const [f0, t0, r0, a0, e0] = keys[i];
  const [f1, t1, r1, a1, e1] = keys[i + 1];
  const k = f1 - f0 <= 1 ? (local >= f1 ? 1 : 0) : smooth(f0, f1, local);
  const t = v(lerp(t0[0], t1[0], k), lerp(t0[1], t1[1], k), lerp(t0[2], t1[2], k));
  const r = lerp(r0, r1, k), az = THREE.MathUtils.degToRad(lerp(a0, a1, k)), el = THREE.MathUtils.degToRad(lerp(e0, e1, k));
  const pos = v(t.x + r * Math.sin(az) * Math.cos(el), t.y + r * Math.sin(el), t.z + r * Math.cos(az) * Math.cos(el));
  return {pos, target: t, fov: 24};
}

// ---------- âncoras (para os selos) ----------
export function anchorAt(name: string, frame: number): V3 | null {
  if (name === "prof.head") {
    const p = profPose(frame);
    if (!p) return [0, 4, 0];
    return [p.x, p.y + 4.3, p.z];
  }
  return null;
}

// ---------- aplica tudo ----------
export function applyFrame(refs: any, frame: number) {
  const {id, local} = sceneAt(frame);

  // --- Professor ---
  const P = refs.prof.userData.parts;
  const pp = profPose(frame)!;
  const bob = pp.walk ? Math.abs(Math.sin(local * pp.walk)) * 0.07 : 0;
  refs.prof.position.set(pp.x, pp.y + bob, pp.z);
  // na cena 2 ele vira para o colega, olhando pelos binóculos
  const rotY = pp.rot; // o corpo fica de frente; quem mira é o binóculo
  const aim = id === "s2" ? 0.6 * smooth(W("s2", 20), W("s2", 20) + 15, local) : 0; // mira no colega
  refs.prof.rotation.set(0, rotY, 0);
  let mood = "feliz";
  if (id === "s2" && local >= W("s2", 11)) mood = "surpreso";
  if (id === "s4" && local >= W("s4", 26)) mood = "surpreso";
  if (id === "s5" && local >= W("s5", 24)) mood = "bravo";
  setMood(P, mood);
  const walk = pp.walk ? Math.sin(local * pp.walk) * 0.5 : 0;
  P.hips[0].rotation.x = walk;
  P.hips[1].rotation.x = -walk;
  let aL: any = {raise: 0.1, forward: walk ? -walk : 0, bend: walk ? 0.4 : 0.1};
  let aR: any = {raise: 0.1, forward: walk ? walk : 0, bend: walk ? 0.4 : 0.1};
  if (id === "s1") aR = {raise: 0.25 + Math.sin(local * 0.3) * 0.15, forward: 0.2, bend: 0.2}; // acenando
  if (id === "s2") aL = aR = {raise: 0.2, forward: 1.3, bend: 1.2}; // binóculos no rosto
  if (id === "s3") aR = {raise: 0.9, forward: 0.4, bend: 0.1, point: true}; // apontando de lado para o formigueiro
  if (id === "s4") aR = {raise: 0.25, forward: 0.6, bend: 0.9};
  if (id === "s6") aR = {raise: 0.2 + Math.sin(local * 0.4) * 0.2, forward: 0.1, bend: 0.4};
  setArm(P.arms[0], aL);
  setArm(P.arms[1], aR);

  // binóculos: presos ao rosto do Professor na cena 2
  refs.bino.visible = id === "s2" && local >= W("s2", 11) - 4;
  refs.bino.position.set(pp.x + Math.sin(rotY) * 0.66, 3.02, pp.z + Math.cos(rotY) * 0.66);
  refs.bino.rotation.set(0, rotY + aim, 0);

  // formigueiro: as formigas se mexem em fila na cena 3
  refs.anthill.visible = id === "s3";
  // contagem: o Professor aponta uma formiga de cada vez e ela cresce
  const count = Math.floor(prog(local, W("s3", 11), W("s3", 21)) * 14);
  refs.anthill.userData.ants.forEach((a: any, i: number) => {
    a.position.y = 0.1 + Math.abs(Math.sin(local * 0.25 + i)) * 0.05;
    a.scale.setScalar(id === "s3" && i === count ? 2.4 : 1);
  });

  // gelatina na carteira: aparece na cena 4 e cai da carteira ao ser lambida
  refs.glue.visible = id === "s4" || id === "s5";

  // cachorro: entra andando pelo corredor e lambe a folha
  const dogK = prog(local, W("s4", 26), W("s4", 31));
  refs.dog.visible = id === "s4";
  refs.dog.position.set(lerp(6.4, 3.0, dogK), 0, lerp(0.3, -0.5, dogK));
  refs.dog.rotation.set(0, Math.PI / 2 + 0.2, 0);
  refs.dog.position.y = dogK > 0 && dogK < 1 ? Math.abs(Math.sin(local * 0.4)) * 0.06 : 0;
  // lambendo a folha: a cabeça balança depois que ele chega na carteira
  if (id === "s4" && local >= W("s4", 31)) refs.dog.rotation.x = Math.sin((local - W("s4", 31)) * 0.5) * 0.25;

  // colega sentado com a folha na carteira
  // turma sempre na sala; a professora acena na abertura e aponta o quadro na contagem
  refs.students.forEach((st: any, i: number) => {
    st.position.y = 0;
    st.visible = true;
  });
  const TP = refs.professora.userData.parts;
  refs.professora.position.set(TEACHER.x, Math.abs(Math.sin(local * 0.2)) * (id === "s6" ? 0.05 : 0), TEACHER.z);
  let tArm: any = {raise: 0.15, forward: 0.1, bend: 0.1};
  if (id === "s1") tArm = {raise: 2.1 + Math.sin(local * 0.35) * 0.3, forward: 0, bend: 0.5}; // acena
  if (id === "s3") tArm = {raise: 0.2, forward: 1.1, bend: 0.2}; // aponta o quadro
  if (id === "s6") tArm = {raise: 0.2 + Math.sin(local * 0.4) * 0.2, forward: 0.1, bend: 0.4};
  setBigLimb(TP.arms[1], tArm);

  // relógio: fica na parede e sai com pernas de pato na cena 5
  const ck = refs.clock;
  const cl = id === "s5" ? prog(local, W("s5", 26), W("s5", 36)) : 0;
  const onFloor = cl > 0;
  const ckPos = onFloor ? {x: lerp(CLOCK_WALL.x, CLOCK_FLOOR.x, smooth(0, 1, cl)), y: lerp(CLOCK_WALL.y, CLOCK_FLOOR.y, smooth(0, 1, cl)), z: lerp(CLOCK_WALL.z, CLOCK_FLOOR.z, smooth(0, 1, cl))} : CLOCK_WALL;
  ck.position.set(ckPos.x, ckPos.y + (onFloor ? Math.abs(Math.sin(local * 0.3)) * 0.08 : 0), ckPos.z);
  ck.rotation.set(0, onFloor ? -0.3 : 0, 0);
  ck.userData.legs.forEach((l: any) => (l.visible = onFloor));
  // dando aula de horário: os ponteiros giram rápido depois de "dar aula"
  const teach = id === "s5" && local >= W("s5", 36);
  ck.userData.hands.forEach((h: any, i: number) => {
    h.rotation.z = teach ? -(local - W("s5", 36)) * (0.35 + i * 0.25) : 0;
  });
}
