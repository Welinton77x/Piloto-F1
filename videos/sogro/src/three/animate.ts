// "Vai conhecer o sogro pela primeira vez": estado de cada frame (determinístico). Ações presas às palavras da voz.
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm} from "./professor.js";
// @ts-ignore módulo JS
import {setBigLimb} from "./gymcast.js";
// @ts-ignore módulo JS
import {SALA, KIT, STREET, STREET_Z, ROOM} from "./world.js";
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

// posições fixas (coordenadas do mundo)
const PROF_SALA = {x: -1.6, z: 1.2, rot: 2.2};
const SOGRO_SALA = {x: 1.8, z: -1.2, rot: -0.95};
const SOGRO_FRENTE = {x: STREET + 8.4, z: -0.2, rot: -Math.PI / 2};


// ---------- Professor ----------
export type Pose = {x: number; y: number; z: number; rot: number; walk: number; seated?: boolean; lying?: boolean};
export function profPose(frame: number): Pose | null {
  const {id, local} = sceneAt(frame);
  const d = cutById[id].dur;
  switch (id) {
    case "s1":
    case "s2":
      return {x: PROF_SALA.x, y: 0, z: PROF_SALA.z, rot: PROF_SALA.rot, walk: 0};
    case "s3": {
      const k = prog(local, 8, d - 24);
      const walking = k > 0 && k < 1;
      return {x: lerp(STREET - 2.6, STREET + 3.4, k), y: 0, z: 1.8, rot: Math.PI / 2, walk: walking ? 0.35 : 0};
    }
    case "s4":
      return {x: STREET + 3.2, y: 0, z: 2.0, rot: 0.93, walk: 0};
    case "s5": {
      const k = prog(local, 0, d - 10);
      return {x: lerp(STREET - 6, STREET + 5, k), y: 0, z: 1.6, rot: Math.PI / 2, walk: k > 0 && k < 1 ? 0.35 : 0};
    }
    case "s6":
      return {x: KIT - 1.4, y: 0, z: -2.2, rot: Math.PI, walk: 0};
    case "s7":
      return {x: STREET + 0.5, y: 0, z: 1.6, rot: 0, walk: 0};
  }
  return null;
}

// ---------- sogro e sogra ----------
export function sogroPose(frame: number): {x: number; z: number; rot: number} | null {
  const {id} = sceneAt(frame);
  if (id === "s1" || id === "s2") return SOGRO_SALA;
  if (id === "s3" || id === "s4" || id === "s5") return SOGRO_FRENTE;
  if (id === "s7") return {x: STREET + 3.6, z: 1.2, rot: 0};
  return null;
}
export function sograPose(frame: number): {x: number; z: number; rot: number} | null {
  const {id, local} = sceneAt(frame);
  if (id !== "s6") return null;
  const k = prog(local, 0, 40);
  return {x: lerp(KIT + 6.2, KIT + 3.4, k), z: -2.0, rot: -Math.PI / 2};
}

// ---------- estados de cena ----------
export function screenFx(_frame: number) {
  return {red: 0, white: 0, vhs: 0, sepia: 0, night: 0};
}
export function background(frame: number) {
  const {id} = sceneAt(frame);
  return id === "s3" || id === "s4" || id === "s5" || id === "s7" ? "#9fd6ff" : "#f4ead8";
}
export function keyLight(_frame: number) {
  return 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
function camKeys(id: string, local: number): Key[] {
  const d = cutById[id].dur;
  // enquadramentos centrados (az 0): o alvo fica no meio dos personagens da cena
  switch (id) {
    case "s1": return [[0, [0.1, 2.4, 0], 25, 0, 3], [d, [0.1, 2.4, 0], 25, 0, 3]];
    case "s2": return [[0, [0.1, 2.4, 0], 24, 0, 3], [d, [0.1, 2.4, 0], 24, 0, 3]];
    case "s3": {
      const p = profPose(cutById.s3.start + local)!;
      const t: V3 = [p.x + 1.5, 2.2, p.z];
      return [[local, t, 22, 0, 4], [local + 1, t, 22, 0, 4]];
    }
    case "s4": return [[0, [STREET + 5.2, 2.2, 3.8], 32, 0, 8], [d, [STREET + 5.2, 2.2, 3.8], 32, 0, 8]];
    case "s5": {
      const p = profPose(cutById.s5.start + local)!;
      const t: V3 = [p.x + 0.5, 2.4, p.z];
      return [[local, t, 15, 0, 4], [local + 1, t, 15, 0, 4]];
    }
    case "s6": return [[0, [KIT + 1.0, 2.2, -2.0], 27, 0, 5], [d, [KIT + 1.0, 2.2, -2.0], 27, 0, 5]];
    case "s7": return [[0, [STREET + 2.05, 2.4, 1.6], 18, 0, 4], [d, [STREET + 2.05, 2.4, 1.6], 18, 0, 4]];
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
    if (!p) return [STREET, 4, 0];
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
  const bob = pp.walk ? Math.abs(Math.sin(local * pp.walk)) * 0.07 : 0; // pisada: sobe e desce ao andar
  refs.prof.position.set(pp.x, pp.y + bob, pp.z);
  refs.prof.rotation.set(0, pp.rot, 0);
  let mood = "feliz";
  if (id === "s2" && local >= W("s2", 8)) mood = "surpreso";
  if (id === "s3") mood = "surpreso";
  if (id === "s4" && local >= W("s4", 8)) mood = "eureka";
  if (id === "s5") mood = "feliz";
  if (id === "s6" && local >= W("s6", 17)) mood = "bravo";
  setMood(P, mood);
  const walk = pp.walk ? Math.sin(local * pp.walk) * 0.5 : 0;
  P.hips[0].rotation.x = walk;
  P.hips[1].rotation.x = -walk;
  let aL: any = {raise: 0.1, forward: walk ? -walk : 0, bend: walk ? 0.4 : 0.1};
  let aR: any = {raise: 0.1, forward: walk ? walk : 0, bend: walk ? 0.4 : 0.1};
  if (id === "s2") aR = {raise: 0.3, forward: 1.35, bend: 0.35};
  if (id === "s3") aL = aR = {raise: 0.15, forward: 0.9, bend: 0.5};
  if (id === "s4" && local >= W("s4", 8)) aR = {raise: 0.3, forward: 1.5, bend: 0.2, point: true};
  if (id === "s5") aL = aR = {raise: 0.3, forward: 1.0, bend: 0.9};
  if (id === "s6") aR = {raise: 0.2, forward: 1.0, bend: 1.2};
  if (id === "s7") aR = {raise: 2.4 + Math.sin(local * 0.4) * 0.3, forward: 0, bend: 0.5};
  setArm(P.arms[0], aL);
  setArm(P.arms[1], aR);

  // --- sogro ---
  const so = sogroPose(frame);
  refs.sogro.visible = !!so;
  if (so) {
    refs.sogro.position.set(so.x, 0, so.z);
    refs.sogro.rotation.set(0, so.rot, 0);
    refs.sogro.scale.set(1, 1, 1);
    const SP = refs.sogro.userData.parts;
    if (id === "s2") {
      // aperto de mão: o sogro se achata como um saco de batata (mola com leve sobressalto)
      const k = spr(local, W("s2", 8), 7);
      refs.sogro.scale.set(1 + 0.25 * k, 1 - 0.28 * k, 1 + 0.25 * k);
      setBigLimb(SP.arms[1], {raise: 0.2, forward: 1.2, bend: 0.4});
    } else if (id === "s7") {
      setBigLimb(SP.arms[1], {raise: 2.2 + Math.sin(local * 0.4) * 0.3, forward: 0, bend: 0.5});
    }
  }

  // --- sogra ---
  const sg = sograPose(frame);
  refs.sogra.visible = !!sg;
  if (sg) {
    const walkingS = prog(local, 0, 40) < 1;
    const sgBob = walkingS ? Math.abs(Math.sin(local * 0.35)) * 0.06 : 0;
    refs.sogra.position.set(sg.x, sgBob, sg.z);
    refs.sogra.rotation.set(0, sg.rot, 0);
    const GP = refs.sogra.userData.parts;
    GP.hips[0].rotation.x = walkingS ? Math.sin(local * 0.35) * 0.5 : 0;
    GP.hips[1].rotation.x = walkingS ? -Math.sin(local * 0.35) * 0.5 : 0;
  }

  // --- objetos ---
  // carro com flores: as flores brotam do capô entre as palavras 8 e 12
  const fk = smooth(W("s4", 8), W("s4", 12), local);
  const pop = spr(local, W("s4", 8), 9); // flores brotam com mola (passam do tamanho e assentam)
  refs.flowers.scale.setScalar(Math.max(0.001, id === "s4" ? 1.6 * pop : 1.6));
  // carro quica quando as flores caem no capô
  const cs = local - W("s4", 12);
  const bounce = id === "s4" && cs > 0 ? 0.12 * Math.exp(-cs / 6) * Math.abs(Math.cos(cs * 0.7)) : 0;
  refs.car.position.set(STREET + 7.0, bounce, 4.8);
  refs.flowers.visible = id === "s4" || id === "s5" || id === "s6" || id === "s7";
  refs.car.visible = id === "s4" || id === "s3" || id === "s5" || id === "s7";

  // cavalo de pau: sempre na mão do Professor durante a cavalgada
  refs.horse.visible = id === "s5";
  refs.horse.position.set(pp.x + 0.95, pp.walk ? Math.abs(Math.sin(local * pp.walk)) * 0.05 : 0, pp.z);
  refs.horse.rotation.set(0, pp.rot, 0);

  // cortador de grama: empurrado à frente do Professor na cena do bigode
  refs.mower.visible = id === "s3";
  refs.mower.position.set(pp.x + 0.95, id === "s3" ? 0.012 * Math.sin(local * 1.7) : 0, pp.z); // o cortador vibra ao empurrar
  refs.mower.rotation.set(0, pp.rot, 0);

  // vapor da panela na cozinha
  refs.steam.forEach((s: any, i: number) => {
    const k = ((local * 0.03 + i * 0.33) % 1);
    s.position.set(-1.0 + (i - 1) * 0.22 + Math.sin(local * 0.05 + i) * 0.15 * k, 1.9 + k * 1.4, ROOM.z0 + 0.8);
    s.scale.setScalar(0.6 + k * 0.6);
    s.visible = id === "s6";
  });
}
