// "O despertador não tocou?": estado de cada frame (determinístico). Ações presas às palavras da voz.
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm, CoatPhysics, setCoat} from "./professor.js";
// @ts-ignore módulo JS
import {setBigLimb} from "./gymcast.js";
// @ts-ignore módulo JS
import {BED, STAND, BATH, KIT, STREET, OFFICE, HOUSE, NEIGH, STREET_Z, MEET} from "./world.js";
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

const BX = (BED.x0 + BED.x1) / 2;
const SIT = {x: BX, y: 0.06, z: BED.z1 - 0.35};
const LIE = {x: BX, y: BED.top + 0.4, z: -1.75};
const HOUSE_C = STREET + (HOUSE.x0 + HOUSE.x1) / 2;
const MY_DOOR = v(STREET + HOUSE.door, 0, HOUSE.z1 + 0.6);
const NB_DOOR = v(STREET + NEIGH.door, 0, NEIGH.z1 + 0.6);

// cortes internos presos às palavras
const s1Up = () => W("s1", 4);
const s3Out = () => W("s3", 2), s3Land = () => W("s3", 12);
const s5Out = () => W("s5", 12);
const s7Meet = () => W("s7", 7), s7Boss = () => W("s7", 16);
const s9Out = () => W("s9", 6), s9Night = () => W("s9", 14);
const night = (id: string, local: number) => (id === "s9" && local >= s9Night()) || id === "s10";

function carPos(local: number) {
  const k1 = prog(local, s5Out(), W("s5", 15)), k2 = prog(local, W("s5", 15), cutById.s5.dur);
  return k1 < 1 ? MY_DOOR.clone().lerp(v(MY_DOOR.x, 0, STREET_Z + 0.4), k1) : v(lerp(MY_DOOR.x, STREET + 14, k2), 0, STREET_Z + 0.4);
}
type Pose = {x: number; y: number; z: number; rot: number; seated?: boolean; lying?: boolean; fly?: boolean; walk?: number};
export function profPose(frame: number): Pose | null {
  const {id, local} = sceneAt(frame);
  const d = cutById[id].dur;
  switch (id) {
    case "s1": return local < s1Up() ? {...LIE, rot: 0, lying: true} : {...SIT, rot: 0, seated: true};
    case "s2": return {x: BATH + 0.8, y: 0, z: -3.5, rot: -0.15};
    case "s3": {
      if (local < s3Out()) {
        const k = smooth(W("s3", 1) - 3, s3Out() + 6, local);
        return {x: BATH + 0.8, y: k * 7, z: -3.5, rot: -0.15, fly: k > 0.02};
      }
      if (local < s3Land()) {
        const k = prog(local, s3Out(), s3Land());
        const p0 = v(HOUSE_C - 0.5, HOUSE.h + 0.5, -5), p1 = v(STREET + 10, 15, -9);
        const p = p0.clone().lerp(p1, k);
        p.y += Math.sin(k * Math.PI) * 4;
        return {x: p.x, y: p.y, z: p.z, rot: 0.9, fly: true};
      }
      const k = smooth(s3Land(), s3Land() + 12, local);
      return {x: OFFICE, y: lerp(4, 0, k), z: 2.0, rot: 0, fly: k < 1};
    }
    case "s4": return {x: KIT + 0.7, y: 0, z: -3.3, rot: -0.75};
    case "s5": {
      if (local < s5Out()) return {x: KIT + 0.7, y: 0, z: -3.3, rot: -0.75};
      const k = prog(local, W("s5", 15), d);
      return {x: lerp(MY_DOOR.x, STREET + 9, k), y: 0, z: lerp(MY_DOOR.z, STREET_Z - 1.2, Math.min(1, k * 2.5)), rot: k > 0 ? 1.2 : 0.3, walk: k > 0 && k < 1 ? 0.75 : 0};
    }
    case "s6": return {...SIT, rot: 0, seated: true};
    case "s7": {
      if (local < s7Meet()) {
        const k = prog(local, 0, s7Meet());
        return {x: lerp(STREET - 9, STREET - 1, k), y: 0, z: STREET_Z - 2.3, rot: Math.PI / 2, walk: 0.45};
      }
      return {x: OFFICE + 2.6, y: 0, z: 1.4, rot: Math.PI + 0.45};
    }
    case "s8": return {x: 3.1, y: 0, z: -3.4, rot: -1.25};
    case "s9": {
      if (local < s9Out()) return {x: 3.1, y: 0, z: -3.4, rot: -1.25};
      if (local < s9Night()) return null;
      return {x: STREET + 6.6, y: 0, z: 0.8, rot: 1.15};
    }
    case "s10": return {x: STREET + 6.6, y: 0, z: 0.8, rot: 0.55};
  }
  return null;
}

// ---------- jaleco/pijama ----------
const coatCache: any[] = [];
let phys: any = null;
function coatAt(frame: number) {
  if (!phys) phys = new CoatPhysics();
  while (coatCache.length <= frame) {
    const p = profPose(coatCache.length);
    let m = {vel: 0, acc: 0, lift: 0, legL: 0, legR: 0};
    if (p?.fly) m = {vel: 1.5, acc: 0, lift: 0.8, legL: 0, legR: 0};
    if (p?.walk) m = {vel: 1.2, acc: 0, lift: 0, legL: 0.4, legR: -0.4};
    let out = null;
    for (let i = 0; i < 4; i++) out = phys.step(1 / FPS / 4, m);
    coatCache.push(out);
  }
  return coatCache[frame];
}

// ---------- tela, fundo, luz ----------
export function screenFx(frame: number) {
  const {id, local} = sceneAt(frame);
  let white = 0;
  if (id === "s9") {
    const s = local - s9Night();
    if (s >= 0 && s < 8) white = 0.5 * (1 - s / 8);
  }
  return {red: 0, white, vhs: 0, sepia: 0, night: night(id, local) ? 0.62 : 0};
}
export function background(frame: number) {
  const {id, local} = sceneAt(frame);
  if (night(id, local)) return "#16204a";
  return "#9fd6ff";
}
export function keyLight(frame: number) {
  const {id, local} = sceneAt(frame);
  return night(id, local) ? 0.42 : 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
function camKeys(id: string, local: number): Key[] {
  const d = cutById[id].dur;
  switch (id) {
    case "s1": {
      if (local < s1Up()) return [[0, [BX + 0.8, 1.9, -3.6], 12.5, 14, 15], [s1Up(), [BX + 0.9, 1.9, -3.8], 11.5, 18, 15]];
      return [[s1Up(), [BX + 0.8, 2.6, -2.2], 13, 8, 6], [d, [BX + 0.8, 2.6, -2.2], 12, 2, 6]];
    }
    case "s2": return [[0, [BATH - 0.2, 3.1, -3.9], 12.5, 6, 4], [d, [BATH + 0.3, 3.2, -3.7], 9.5, 0, 4]];
    case "s3": {
      if (local < s3Out()) return [[0, [BATH + 0.6, 4.0, -3.6], 13, 0, 2], [s3Out(), [BATH + 0.6, 5.0, -3.6], 13, 0, 0]];
      if (local < s3Land()) {
        const p = profPose(cutById.s3.start + local)!;
        const t: V3 = [p.x, Math.max(4.5, p.y + 1.0), p.z];
        return [[local, t, 22, 0, 4], [local + 1, t, 22, 0, 4]];
      }
      return [[s3Land(), [OFFICE, 2.8, 0.4], 15.5, 0, 8], [d, [OFFICE, 2.8, 0.8], 13.5, 4, 8]];
    }
    case "s4": return [[0, [KIT - 0.4, 2.5, -4.1], 12.5, 4, 4], [d, [KIT - 0.4, 2.5, -4.1], 11, -2, 4]];
    case "s5": {
      if (local < s5Out()) return [[0, [KIT - 0.9, 2.0, -4.6], 9.5, -2, 6], [s5Out(), [KIT - 0.9, 2.0, -4.6], 8.5, 2, 6]];
      const c = carPos(local);
      const t: V3 = [Math.max(MY_DOOR.x + 1.0, c.x - 2.2), 2.0, 2.0];
      return [[local, t, 19, 0, 9], [local + 1, t, 19, 0, 9]];
    }
    case "s6": return [[0, [BX + 0.4, 1.7, -1.0], 11, 12, 14], [d, [BX + 0.3, 1.5, -0.7], 8.5, 16, 18]];
    case "s7": {
      if (local < s7Meet()) return [[0, [STREET - 7, 2.0, STREET_Z - 2.3], 15, 8, 4], [s7Meet(), [STREET - 2, 2.0, STREET_Z - 2.3], 15, 8, 4]];
      if (local < s7Boss()) return [[s7Meet(), [OFFICE + 0.6, 2.6, -1.4], 17, 0, 10], [s7Boss(), [OFFICE + 0.5, 2.6, -1.8], 15.5, 0, 10]];
      return [[s7Boss(), [OFFICE, 2.7, MEET.z0 - 0.9], 8.5, 0, 6], [d, [OFFICE, 2.7, MEET.z0 - 0.9], 7.5, 4, 6]];
    }
    case "s8": return [[0, [2.2, 2.5, -4.0], 12, -22, 4], [d, [2.2, 2.5, -4.0], 10.5, -16, 4]];
    case "s9": {
      if (local < s9Out()) return [[0, [1.6, 1.9, -4.8], 6.5, 14, 6], [s9Out(), [1.6, 1.9, -4.8], 5.5, 8, 6]];
      if (local < s9Night()) {
        const k = prog(local, s9Out() + 4, s9Night() - 4);
        const t: V3 = [lerp(MY_DOOR.x + 0.8, NB_DOOR.x - 1.2, k), 1.6, -0.6];
        return [[local, t, 14, 0, 6], [local + 1, t, 14, 0, 6]];
      }
      return [[s9Night(), [STREET + 8.1, 2.5, -0.4], 17.5, -4, 5], [d, [STREET + 8.1, 2.5, -0.4], 16, -8, 5]];
    }
    case "s10": return [[0, [STREET + 8.2, 3.6, -0.4], 17.5, -6, 5], [d, [STREET + 8.2, 3.6, -0.4], 16.5, -2, 5]];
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
  const shakeAt = (fs: number, amp: number, len = 20) => {
    const s = local - fs;
    if (s < 0 || s > len) return;
    const a = amp * Math.exp(-s / 7);
    pos.x += Math.sin(s * 2.7) * a;
    pos.y += Math.cos(s * 3.3) * a;
  };
  if (id === "s2" && local >= W("s2", 21)) {
    const a = 0.05;
    pos.x += Math.sin(local * 2.9) * a;
    pos.y += Math.cos(local * 3.7) * a;
  }
  if (id === "s3") shakeAt(s3Out(), 0.35, 22);
  if (id === "s3") shakeAt(s3Land() + 10, 0.2, 16);
  if (id === "s5") shakeAt(W("s5", 3), 0.12, 16);
  return {pos, target: t, fov: 24};
}

// ---------- âncoras ----------
export function anchorAt(name: string, frame: number): V3 | null {
  if (name === "prof.head") {
    const p = profPose(frame);
    if (!p) return [STREET + 4, 4, -1];
    if (p.lying) return [p.x, p.y + 1.2, p.z - 3.6];
    return [p.x, p.y + (p.seated ? 3.9 : 4.3), p.z];
  }
  return null;
}

// ---------- aplica tudo ----------
const tmp = v(0, 0, 0);
const q = new THREE.Quaternion();
function holdIn(obj: any, arm: any, root: any, flipX = 0) {
  root.updateMatrixWorld(true);
  arm.userData.grip.getWorldPosition(tmp);
  arm.userData.grip.getWorldQuaternion(q);
  obj.position.copy(tmp);
  obj.quaternion.copy(q);
  if (flipX) obj.rotateX(flipX);
}
export function applyFrame(refs: any, frame: number) {
  const {id, local} = sceneAt(frame);
  const d = cutById[id].dur;
  const isNight = night(id, local);

  // --- Professor ---
  const P = refs.prof.userData.parts;
  const pp = profPose(frame);
  refs.prof.visible = !!pp;
  if (pp) {
    refs.prof.position.set(pp.x, pp.y, pp.z);
    refs.prof.rotation.set(pp.lying ? -Math.PI / 2 : 0, pp.rot, 0);
    let mood = "feliz";
    if (id === "s1") mood = local < s1Up() ? "sereno" : "surpreso";
    if (id === "s2" && local >= W("s2", 21)) mood = "surpreso";
    if (id === "s3" || id === "s5") mood = "surpreso";
    if (id === "s7" && local >= s7Boss()) mood = "surpreso";
    if (id === "s8") mood = local >= W("s8", 10) ? "bravo" : "feliz";
    if (id === "s9") mood = local >= s9Night() ? "bravo" : "surpreso";
    if (id === "s4" && local >= W("s4", 9)) mood = "eureka";
    setMood(P, mood);
    setCoat(P, coatAt(frame));
    const walk = pp.walk ? Math.sin(local * pp.walk) * 0.5 : 0;
    P.hips[0].rotation.x = pp.seated ? -1.45 : pp.fly ? 0.2 : walk;
    P.hips[1].rotation.x = pp.seated ? -1.45 : pp.fly ? -0.2 : -walk;
    P.flaps.L.rotation.x = P.flaps.R.rotation.x = pp.seated ? -1.35 : 0;
    let aL: any = {raise: 0.1, forward: walk ? -walk : 0, bend: walk ? 0.4 : 0.1};
    let aR: any = {raise: 0.1, forward: walk ? walk : 0, bend: walk ? 0.4 : 0.1};
    if (pp.seated) aL = aR = {raise: 0.15, forward: 0.7, bend: 0.4};
    if (pp.lying) aL = aR = {raise: 0.1, forward: 0, bend: 0};
    if (id === "s1" && !pp.lying) aL = aR = {raise: 2.2, forward: 0.4, bend: 0.6}; // susto
    if (id === "s2" || (id === "s3" && local < s3Out() && !pp.fly)) aR = {raise: 0.35, forward: 1.25, bend: 2.15 + (local >= W("s2", 21) || id === "s3" ? Math.sin(local * 2.5) * 0.08 : Math.sin(local * 0.6) * 0.15)};
    if (pp.fly) aR = aL = {raise: 2.9, forward: 0.05, bend: 0.05}; // agarrado na escova
    if (id === "s4" && local >= W("s4", 9) - 3) aR = {raise: 0.3, forward: 1.5, bend: 0.2, point: true};
    if (id === "s5" && local < s5Out()) aL = aR = {raise: 1.2, forward: 0.6, bend: 1.0};
    if (id === "s5" && local >= s5Out() && pp.walk) aR = {raise: 0.3, forward: 1.7, bend: 0.1};
    if (id === "s7" && local >= s7Meet()) aL = aR = {raise: 0.4, forward: 0.4, bend: 0.8};
    if (id === "s8" && local >= W("s8", 10) - 3) aR = {raise: 0.2, forward: 1.45, bend: 0.1, point: true};
    if (id === "s9" && local < s9Out()) aR = {raise: 0.2, forward: 0.9, bend: 1.2};
    if (id === "s9" && local >= s9Night()) aL = aR = {raise: 0.4, forward: 1.6, bend: 2.2}; // tapa os ouvidos
    if (id === "s10") {
      const kp = spr(local, W("s10", 5) - 3);
      aR = {raise: lerp(0.1, 2.0, kp), forward: 0.9, bend: 0.1, point: kp > 0.3};
    }
    setArm(P.arms[0], aL);
    setArm(P.arms[1], aR);
  }
  refs.cap.visible = !!pp;
  refs.foam.visible = (id === "s2" && local >= W("s2", 9)) || id === "s3";
  refs.foam.scale.setScalar(id === "s2" ? lerp(0.4, 1, smooth(W("s2", 9), W("s2", 22), local)) : 1.15);
  refs.sock.visible = id === "s6" || id === "s7";
  refs.bread.visible = (id === "s6" && local >= W("s6", 12)) || id === "s7";
  refs.blanket.visible = id === "s1" && local < s1Up();

  // --- escova elétrica ---
  const br = refs.brush;
  br.visible = id === "s2" || (id === "s3" && local < s3Land());
  if (br.visible && pp) {
    holdIn(br, P.arms[1], refs.prof, Math.PI);
    br.scale.setScalar(pp.fly ? 1.8 : 1.15);
    if (id === "s2" && local >= W("s2", 21)) br.position.x += Math.sin(local * 3.1) * 0.03;
    br.userData.flame.visible = !!pp.fly;
    br.userData.flame.scale.set(1, 1 + Math.sin(local * 1.3) * 0.25, 1);
  }
  // painel do forro do banheiro sai voando
  const pk = id === "s3" ? prog(local, W("s3", 1) + 4, s3Out()) : 0;
  refs.bathPanel.position.y = pk * 6;
  refs.bathPanel.rotation.z = pk * 1.2;
  refs.bathPanel.visible = !(id === "s3" && local >= s3Out());
  // telhado da casa estoura (cacos)
  refs.debris.forEach((db: any, i: number) => {
    db.visible = id === "s3" && local >= s3Out() && local < s3Land();
    if (!db.visible) return;
    const t = (local - s3Out()) / FPS;
    const vv = db.userData.v;
    db.position.set(HOUSE_C - 0.5 + vv.x * t, HOUSE.h + 1.6 + vv.y * t - 6 * t * t, -5 + vv.z * t);
    db.rotation.set(t * 5 + i, t * 3, t * 4);
  });

  // --- despertador ---
  const ck = refs.clock, CU = ck.userData;
  const onStand = id === "s1" || id === "s6" || id === "s8" || (id === "s9" && local < s9Out());
  const walking = id === "s9" && local >= s9Out() && local < s9Night();
  const atNeighbor = (id === "s9" && local >= s9Night()) || id === "s10";
  ck.visible = onStand || walking || atNeighbor;
  CU.bag.visible = id === "s9" && (local >= W("s9", 3) || walking || atNeighbor);
  CU.legs.forEach((l: any) => (l.rotation.x = 0));
  CU.body.rotation.set(0, 0, 0);
  CU.body.position.y = 0;
  let sad = 0, angry = 0;
  if (onStand) {
    ck.position.set(STAND.x - 0.15, STAND.top + 0.02, STAND.z + 0.1);
    ck.rotation.set(0, id === "s8" || id === "s9" ? 1.0 : 0.35, 0);
    ck.scale.setScalar(0.9);
    if (id === "s1" && local < s1Up()) CU.body.rotation.z = 0; // em silêncio
    if (id === "s8") sad = smooth(W("s8", 11), W("s8", 13), local);
    if (id === "s9") sad = 1;
  }
  if (walking) {
    const k = prog(local, s9Out() + 4, s9Night() - 4);
    ck.position.set(lerp(MY_DOOR.x + 0.8, NB_DOOR.x - 1.2, k), 0, lerp(-0.6, -0.9, k));
    ck.rotation.set(0, Math.PI / 2, 0);
    ck.scale.setScalar(1.7);
    CU.legs[0].rotation.x = Math.sin(local * 0.7) * 0.6;
    CU.legs[1].rotation.x = -Math.sin(local * 0.7) * 0.6;
    CU.body.position.y = Math.abs(Math.sin(local * 0.7)) * 0.05;
    sad = 1;
  }
  if (atNeighbor) {
    ck.position.set(STREET + NEIGH.win - 1.55, 0, NEIGH.z1 + 0.7);
    ck.rotation.set(0, -0.2, 0);
    ck.scale.setScalar(1.3);
    sad = 0;
  }
  CU.brows[0].rotation.z = sad * 0.4 - angry * 0.4; // triste: pontas de dentro sobem
  CU.brows[1].rotation.z = sad * -0.4 + angry * 0.4;
  CU.mouth.rotation.z = sad > 0.5 ? 0 : Math.PI;

  // --- cafeteira ---
  const cf = refs.coffee, FU = cf.userData;
  cf.visible = id === "s4" || id === "s5";
  if (cf.visible) {
    const race = id === "s5" ? spr(local, W("s5", 3)) : 0;
    FU.race.visible = race > 0.02;
    FU.race.scale.setScalar(Math.max(0.01, race));
    FU.flames.forEach((f: any) => (f.scale.set(1, 1 + Math.sin(local * 1.7) * 0.3, 1)));
    if (id === "s4" || local < s5Out()) {
      cf.position.set(KIT - 1.2, 1.12, -5.15);
      cf.rotation.set(0, 0.25, 0);
      cf.scale.setScalar(1.15);
      FU.body.rotation.z = id === "s5" && local < W("s5", 4) ? Math.sin(local * 2.2) * 0.06 : 0;
      FU.wheels.forEach((w: any) => (w.rotation.x = 0));
    } else {
      const k1 = prog(local, s5Out(), W("s5", 15));
      cf.position.copy(carPos(local));
      cf.rotation.set(0, k1 < 1 ? 0 : Math.PI / 2, 0);
      cf.scale.setScalar(1.7);
      FU.body.rotation.z = 0;
      FU.wheels.forEach((w: any) => (w.rotation.x = local * 0.8));
    }
  }

  // --- pombos ---
  const followers = id === "s7";
  refs.pigeons.forEach((pg: any, i: number) => {
    pg.visible = followers;
    if (!followers) return;
    pg.scale.setScalar(1.0);
    if (local < s7Meet() && pp) {
      const hop = Math.abs(Math.sin(local * 0.5 + i));
      pg.position.set(pp.x - 1.4 - i * 0.75, hop * 0.25, pp.z + ((i % 3) - 1) * 0.6);
      pg.rotation.set(0, Math.PI / 2, 0);
    } else {
      // em cima da mesa de reunião e no chão em volta
      const spots: V3[] = [[-0.95, MEET.top, -1.9], [0.95, MEET.top, -0.3], [0.95, MEET.top, -3.6], [-2.9, 0, 1.0], [-3.6, 0, -2.2], [-0.95, MEET.top, 0.3], [3.4, 0, -2.6]];
      const s = spots[i];
      pg.position.set(OFFICE + s[0], s[1] + Math.abs(Math.sin(local * 0.4 + i)) * 0.08, s[2]);
      pg.rotation.set(0, i * 1.3, 0);
    }
    pg.userData.head.rotation.x = Math.sin(local * 0.5 + i) * 0.25;
  });
  refs.boss.visible = id === "s7" && local >= s7Meet();
  refs.boss.position.set(OFFICE + MEET.x, 1.12, MEET.z0 - 0.75);
  refs.boss.rotation.set(0, 0, 0);
  refs.boss.userData.head.rotation.x = Math.sin(local * 0.2) * 0.12;
  refs.coworkers.forEach((c: any, i: number) => {
    c.visible = (id === "s3" && local >= s3Land()) || (id === "s7" && local >= s7Meet());
    const Pc = c.userData.parts;
    Pc.face.userData.set(id === "s7" && local >= s7Boss() ? "surpreso" : id === "s3" ? "surpreso" : "feliz");
    setBigLimb(Pc.arms[0], {raise: 0.15, forward: 0.9, bend: 0.6});
    setBigLimb(Pc.arms[1], {raise: 0.15, forward: 0.9, bend: 0.6});
    Pc.head.rotation.y = id === "s3" ? (i < 2 ? -0.9 : 0.9) : 0;
  });

  // --- galo, notas, celular ---
  const rs = refs.rooster, RU = rs.userData;
  rs.visible = (id === "s9" && local >= W("s9", 10)) || id === "s10";
  if (rs.visible) {
    if (id === "s9" && local < s9Night()) {
      rs.position.set(NB_DOOR.x + 0.6, 0, NB_DOOR.z + 0.3);
      rs.rotation.set(0, -0.6, 0);
      rs.scale.setScalar(1.25);
    } else {
      rs.position.set(STREET + NEIGH.win + 0.2, 1.38, NEIGH.z1 + 0.45);
      rs.rotation.set(0, -0.25, 0);
      rs.scale.setScalar(1.15);
    }
    const sing = night(id, local) && id === "s9";
    RU.head.rotation.x = sing ? -0.25 + Math.sin(local * 0.5) * 0.12 : 0;
    RU.gtr.visible = id === "s9" && local >= s9Night();
    RU.gtr.rotation.z = 0.9 + (sing ? Math.sin(local * 1.4) * 0.05 : 0);
    RU.wingR.rotation.set(id === "s10" ? -1.3 : sing ? Math.sin(local * 1.4) * 0.3 : 0, 0, id === "s10" ? 0.3 : 0);
  }
  refs.notes.forEach((n: any) => {
    n.visible = id === "s9" && local >= W("s9", 24);
    if (!n.visible) return;
    const t = ((local / 40 + n.userData.o) % 1);
    n.position.set(STREET + NEIGH.win + 0.3 - t * 2.2, 3.2 + t * 2.4, NEIGH.z1 + 0.8);
    n.scale.setScalar(1.6);
    n.rotation.z = Math.sin(t * 8) * 0.3;
  });
  refs.phone.visible = id === "s10" && rs.visible;
  if (refs.phone.visible) {
    rs.updateMatrixWorld(true);
    RU.wingR.userData.grip.getWorldPosition(tmp);
    refs.phone.position.copy(tmp);
    refs.phone.rotation.set(0, -0.25, 0);
    refs.phone.scale.setScalar(1.6);
  }

  // --- noite: lua e janela do vizinho acesa ---
  refs.street.moon.visible = isNight;
  refs.street.nb.userData.win.userData.glass.material.color.set(isNight ? "#ffd36b" : "#9fd6ff");
  refs.street.mine.userData.win.userData.glass.material.color.set(isNight ? "#ffd36b" : "#9fd6ff");
  refs.street.townGlass.color.set(isNight ? "#ffd36b" : "#9fd6ff");
  refs.street.townGlass.emissive.set(isNight ? "#a87a1e" : "#000000");
}
