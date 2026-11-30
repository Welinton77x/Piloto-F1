// "Vai fazer churrasco pela primeira vez?": estado de cada frame (determinístico). Ações presas às palavras da voz.
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm, CoatPhysics, setCoat} from "./professor.js";
// @ts-ignore módulo JS
import {setBigLimb} from "./gymcast.js";
// @ts-ignore módulo JS
import {SPACE_X, GRILL, GARAGE, HOUSE, STREET_Z, STREET_GRILLS, SAUSAGE_Y, TRUCK, CRANE, LIMO_Z} from "./world.js";
import {cutById, planById, sceneAt, wordLocal, FPS} from "../data/timeline";

type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const spr = (f: number, f0: number, damping = 11) => (f < f0 ? 0 : spring({frame: f - f0, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}}));
export const L = (id: string, fPlan: number) => Math.round((fPlan * cutById[id].dur) / planById[id].durationInFrames);
const W = (id: string, i: number) => wordLocal(id, i);
const prog = (local: number, a: number, b: number) => clamp01((local - a) / Math.max(1, b - a));
const STREET = (id: string) => ["s4", "s5", "s6", "s7", "s8"].includes(id);
const YARD_LATE = (id: string) => ["s12", "s13"].includes(id);
const DRAGON_POS = {x: 3.9, z: -4.2};
const CONDUCT = {x: 3.0, z: 0.5};
const SUNDAY = {x: 3.3, z: -4.2};
const CHAIR = {x: -2.2, z: -1.2};

// ---------- professor ----------
type Pose = {x: number; y: number; z: number; rot: number; seated?: boolean};
const S1_FROM: V3 = [HOUSE.door, 0, HOUSE.z1 + 0.4], S1_TO: V3 = [-1.6, 0, -3.4];
const s1Walk = (local: number) => prog(local, 8, W("s1", 6));
export function profPose(frame: number): Pose | null {
  const {id, local} = sceneAt(frame);
  switch (id) {
    case "s1": {
      const k = s1Walk(local);
      return {x: lerp(S1_FROM[0], S1_TO[0], k), y: 0, z: lerp(S1_FROM[2], S1_TO[2], k), rot: k < 1 ? 0.18 : lerp(0.18, 0.1, prog(local, W("s1", 6), W("s1", 8)))};
    }
    case "s2": return {x: -1.6, y: 0, z: -3.4, rot: 0.55};
    case "s3": return {x: -1.6, y: 0, z: -3.4, rot: 0.3};
    case "s4": return {x: -1.8, y: 0, z: 5.0, rot: 0.3};
    case "s5": return {x: -4.0, y: 0, z: 6.2, rot: 0.3};
    case "s6": return {x: 1.2, y: 0, z: 10.2, rot: -0.3};
    case "s7": return {x: 0.9, y: 0, z: 10.2, rot: -0.45};
    case "s8": return {x: -4.6, y: 0, z: 5.0, rot: 0.55};
    case "s9":
    case "s11": return {x: -4.3, y: -0.85, z: -4.0, rot: 0};
    case "s12":
    case "s13": return {x: CHAIR.x, y: -0.42, z: CHAIR.z + 0.05, rot: 0.15, seated: true};
  }
  return null;
}

// ---------- Cleiton ----------
type DPose = Pose & {yaw: number; pitch: number; fire: number; walk: number};
function dragonPose(frame: number): DPose | null {
  const {id, local} = sceneAt(frame);
  const base = {yaw: 0, pitch: 0, fire: 0, walk: 0, y: 0};
  if (id === "s2") {
    if (local < W("s2", 17) - 2) return null;
    const k = prog(local, W("s2", 17), W("s2", 30));
    const from = {x: 6.4, z: -10.6};
    return {...base, x: lerp(from.x, DRAGON_POS.x, k), z: lerp(from.z, DRAGON_POS.z, k), rot: k < 1 ? -0.38 : lerp(-0.38, 0.1, prog(local, W("s2", 30), W("s2", 32) + 4)), walk: k > 0 && k < 1 ? 1 : 0};
  }
  if (id === "s3") {
    // 1) assa a picanha (vira para a churrasqueira)  2) assa a garagem (vira para trás)  3) volta sorrindo
    const aimGrill = smooth(0, W("s3", 1) - 4, local);
    const aimGarage = smooth(W("s3", 5), W("s3", 6) + 4, local);
    const back = smooth(W("s3", 9) + 8, W("s3", 11), local);
    let rot = lerp(0.1, -0.7, aimGrill);
    rot = lerp(rot, 2.3, aimGarage);
    rot = lerp(rot, 0.1, back);
    const yaw = lerp(lerp(0, -1.05, aimGrill), 0.35, aimGarage) * (1 - back);
    const pitch = lerp(lerp(0, 0.38, aimGrill), 0.05, aimGarage) * (1 - back);
    let fire = 0;
    if (local >= W("s3", 1) && local < W("s3", 5) + 2) fire = 3.2 * spr(local, W("s3", 1));
    if (local >= W("s3", 6) + 4 && local < W("s3", 10) + 4) fire = 5.6 * spr(local, W("s3", 6) + 4);
    return {...base, x: DRAGON_POS.x, z: DRAGON_POS.z, rot, yaw, pitch, fire};
  }
  if (id === "s10") return {...base, x: CONDUCT.x, z: CONDUCT.z, rot: 1.0, yaw: Math.sin(local * 0.2) * 0.15};
  if (id === "s11") {
    const on = local >= W("s11", 4) - 3;
    const beat = Math.max(0, Math.sin((local - W("s11", 4)) * 0.38));
    return {...base, x: CONDUCT.x, z: CONDUCT.z, rot: 0.35, pitch: on ? -0.95 : 0, fire: on ? 4.6 * beat * beat : 0};
  }
  if (YARD_LATE(id)) return {...base, x: SUNDAY.x, z: SUNDAY.z, rot: id === "s13" ? -0.45 : -0.9};
  return null;
}

// ---------- Valdemar ----------
function valdemarPose(frame: number): (Pose & {roll: number}) | null {
  const {id, local} = sceneAt(frame);
  const end = {x: 0.7, z: 1.7};
  if (id === "s12") {
    if (local < W("s12", 13) - 6) return null;
    const k = prog(local, W("s12", 13) - 6, W("s12", 16) + 4);
    const z = lerp(7.5, end.z, 1 - (1 - k) * (1 - k));
    return {x: lerp(0.4, end.x, k), y: 0, z, rot: lerp(0, -0.55, prog(local, W("s12", 16) + 4, W("s12", 17) + 8)), roll: (7.5 - z) / -1.25};
  }
  if (id === "s13") {
    const hop = local - W("s13", 10);
    return {x: end.x, y: hop > 0 ? Math.abs(Math.sin(hop * 0.3)) * 0.6 * Math.exp(-hop / 25) : 0, z: end.z, rot: -0.55, roll: (7.5 - end.z) / -1.25};
  }
  return null;
}

// ---------- rua ----------
const truckX = (frame: number) => {
  const {id, local} = sceneAt(frame);
  if (id === "s4") return lerp(34, TRUCK.x, 1 - Math.pow(1 - prog(local, W("s4", 12) - 12, W("s4", 27) + 8), 2.2));
  return TRUCK.x;
};
const limoFront = (frame: number) => {
  const {id, local} = sceneAt(frame);
  if (id !== "s8") return -3.5;
  return lerp(42, -3.5, 1 - Math.pow(1 - prog(local, W("s8", 17) - 14, W("s8", 24)), 2));
};
/** picanha: posição e cozimento (s6 no gancho; s7 sobe, orbita, volta à grelha) */
const HOOK_Y = 2.25;
const LAND = new THREE.Vector3(STREET_GRILLS[1], GRILL.top + 0.05 + 0.18, STREET_Z - 0.1);
function picanhaState(frame: number) {
  const {id, local} = sceneAt(frame);
  const onHook = new THREE.Vector3(LAND.x, HOOK_Y - 0.55, LAND.z);
  if (id === "s6") return {p: onHook, cook: 0, space: false, trail: 0};
  if (id === "s7") {
    if (local < W("s7", 10)) {
      const k = prog(local, W("s7", 3), W("s7", 10));
      return {p: new THREE.Vector3(LAND.x, onHook.y + 70 * k * k, LAND.z), cook: 0, space: false, trail: k > 0 ? 1 : 0};
    }
    if (local < W("s7", 18)) {
      const k = prog(local, W("s7", 12) - 4, W("s7", 17) + 4);
      const a = -Math.PI / 2 + k * Math.PI * 4;
      const r = 7.5;
      const p = new THREE.Vector3(SPACE_X + Math.cos(a) * 4.1, Math.sin(a) * 6.6, 2.0 + Math.sin(a) * 0.8); // órbita alta e estreita (tela vertical), sempre por fora da Terra
      return {p, cook: k, space: true, trail: 0.6};
    }
    const k = prog(local, W("s7", 18), W("s7", 21) - 6);
    const p = new THREE.Vector3(LAND.x, lerp(34, LAND.y, k * k), LAND.z);
    return {p, cook: 1, space: false, trail: k < 1 ? 1 : 0};
  }
  return {p: LAND.clone(), cook: 1, space: false, trail: 0};
}

// ---------- jaleco ----------
const coatCache: any[] = [];
let phys: any = null;
function coatAt(frame: number) {
  if (!phys) phys = new CoatPhysics();
  while (coatCache.length <= frame) {
    const {id, local} = sceneAt(coatCache.length);
    const walking = id === "s1" && s1Walk(local) > 0 && s1Walk(local) < 1;
    const m = {vel: walking ? 1.2 : 0, legL: walking ? Math.sin(local * 0.45) : 0, legR: walking ? -Math.sin(local * 0.45) : 0, lift: 0};
    let out = null;
    for (let i = 0; i < 4; i++) out = phys.step(1 / FPS / 4, m);
    coatCache.push(out);
  }
  return coatCache[frame];
}

// ---------- tela, fundo, luz ----------
export function screenFx(_frame: number) {
  return {red: 0, white: 0, vhs: 0, sepia: 0};
}
const inSpace = (frame: number) => {
  const {id, local} = sceneAt(frame);
  return id === "s7" && local >= W("s7", 10) && local < W("s7", 18);
};
export function background(frame: number) {
  return inSpace(frame) ? "#05060f" : "#bfe1fa";
}
export function keyLight(frame: number) {
  return inSpace(frame) ? 0.9 : 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
const CAB: V3 = [CRANE.x - 0.69, 3.1, CRANE.z + 0.8];
function camKeys(id: string, local: number): Key[] {
  const d = cutById[id].dur;
  switch (id) {
    case "s1": return [[0, [-0.8, 3.0, -5.0], 27, -4, 9], [d, [-0.8, 3.0, -4.6], 24, 4, 9]];
    case "s2": return [[0, [-0.2, 2.8, -4.2], 22, 6, 8], [W("s2", 14), [-0.2, 2.8, -4.2], 22, 6, 8], [W("s2", 19), [3.2, 2.9, -6.0], 27, 4, 9], [d, [3.2, 2.9, -5.6], 25, 2, 9]];
    case "s3": return [[0, [1.4, 3.0, -5.4], 30, 6, 10], [d, [1.4, 3.0, -5.4], 28, 2, 10]];
    case "s4": return [[0, [1.2, 2.7, 8.0], 31, -2, 8], [d, [1.2, 2.7, 8.0], 29, 2, 8]];
    case "s5": return [[0, [-6.5, 1.8, 8.4], 42, -58, 12], [d, [-6.5, 1.8, 8.4], 39, -52, 12]];
    case "s6": {
      const c = W("s6", 24) - 2;
      return [[0, [-6.4, 7.5, 9.5], 44, 8, 6], [c, [-6.4, 7.5, 9.5], 42, 12, 6], [c + 1, CAB, 9.5, 14, 4], [d, CAB, 8.5, 6, 4]];
    }
    case "s7": {
      const a = W("s7", 10), b = W("s7", 18);
      if (local < a) return [[0, [LAND.x + 0.5, 4.0, 9.0], 30, -6, 8], [a, [LAND.x + 0.5, 30, 9.0], 30, -6, 2]];
      if (local < b) return [[a, [SPACE_X, 0, 0], 40, 18, 22], [b, [SPACE_X, 0, 0], 37, 30, 22]];
      return [[b, [LAND.x + 1.3, 2.4, 9.3], 18, -8, 10], [d, [LAND.x + 1.3, 2.4, 9.3], 16.5, -4, 10]];
    }
    case "s8": return [[0, [1.0, 2.4, 8.4], 27, 0, 8], [d, [1.0, 2.4, 8.4], 27, 0, 8]];
    case "s9": return [[0, [-5.1, 2.4, -3.3], 19, -3, 7], [d, [-5.1, 2.4, -3.3], 17.5, 3, 7]];
    case "s10": return [[0, [5.7, 2.6, -2.6], 33, -12, 10], [d, [5.6, 2.6, -2.6], 31, -8, 10]];
    case "s11": return [[0, [0.0, 3.2, -1.2], 32, 2, 8], [d, [0.0, 3.4, -1.2], 30, 6, 8]];
    case "s12": return [[0, [0.5, 2.8, -1.4], 31, 2, 9], [d, [0.5, 2.8, -1.4], 29.5, 5, 9]];
    case "s13": return [[0, [0.5, 3.1, -1.4], 30, 5, 9], [d, [0.5, 3.1, -1.4], 28, 8, 9]];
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
  const t = new THREE.Vector3(lerp(t0[0], t1[0], k), lerp(t0[1], t1[1], k), lerp(t0[2], t1[2], k));
  if (id === "s8") t.x = Math.max(-1.6, Math.min(8, limoFront(frame) + 2.6)); // acompanha a limusine
  const r = lerp(r0, r1, k), az = THREE.MathUtils.degToRad(lerp(a0, a1, k)), el = THREE.MathUtils.degToRad(lerp(e0, e1, k));
  const pos = new THREE.Vector3(t.x + r * Math.sin(az) * Math.cos(el), t.y + r * Math.sin(el), t.z + r * Math.cos(az) * Math.cos(el));
  const shakeAt = (fs: number, amp: number, len = 20) => {
    const s = local - fs;
    if (s < 0 || s > len) return;
    const a = amp * Math.exp(-s / 7);
    pos.x += Math.sin(s * 2.7) * a;
    pos.y += Math.cos(s * 3.3) * a;
  };
  if (id === "s3") shakeAt(W("s3", 7), 0.25, 30);
  if (id === "s4") shakeAt(W("s4", 27) + 8, 0.3, 24);
  if (id === "s7") shakeAt(W("s7", 21) - 6, 0.3, 20);
  if (id === "s11") for (const w of [4, 7]) shakeAt(W("s11", w), 0.12, 14);
  return {pos, target: t, fov: 24};
}

// ---------- âncoras ----------
export function anchorAt(name: string, frame: number): V3 | null {
  if (name === "prof.head") {
    const p = profPose(frame);
    return p ? [p.x, p.y + 4.3, p.z] : [0, 4, 0];
  }
  return null;
}

// ---------- aplica tudo ----------
const tmp = new THREE.Vector3();
export function applyFrame(refs: any, frame: number) {
  const {id, local} = sceneAt(frame);

  // --- professor ---
  const P = refs.prof.userData.parts;
  const pp = profPose(frame);
  refs.prof.visible = !!pp;
  if (pp) {
    refs.prof.position.set(pp.x, pp.y, pp.z);
    refs.prof.rotation.set(0, pp.rot, 0);
    let mood = "feliz";
    if (id === "s3") mood = local >= W("s3", 2) && local < W("s3", 10) ? "surpreso" : "feliz";
    if (id === "s4" || id === "s8") mood = "surpreso";
    if (id === "s12") mood = "sereno";
    setMood(P, mood);
    refs.soot.visible = (id === "s3" && local >= W("s3", 4)) || ["s4", "s5", "s6", "s7", "s8", "s9", "s11"].includes(id);
    setCoat(P, coatAt(frame));
    const walking = id === "s1" && s1Walk(local) > 0 && s1Walk(local) < 1;
    const leg = walking ? Math.sin(local * 0.45) * 0.45 : 0;
    P.hips[0].rotation.x = pp.seated ? -1.45 : leg;
    P.hips[1].rotation.x = pp.seated ? -1.45 : -leg;
    if (pp.seated) P.flaps.L.rotation.x = P.flaps.R.rotation.x = -1.35;
    let aL: any = {raise: 0.08, forward: walking ? -leg : 0, bend: walking ? 0.2 : 0};
    let aR: any = {raise: 0.08, forward: walking ? leg : 0, bend: walking ? 0.2 : 0};
    if (id === "s2" && local >= W("s2", 12) && local < W("s2", 17) + 6) aR = {raise: 0.3, forward: 1.25, bend: 2.0}; // assobio
    if (id === "s7" && local >= W("s7", 21) - 4) aL = {raise: lerp(0.08, 2.3, spr(local, W("s7", 21) - 4)), forward: 0.3, bend: 0.4};
    if (id === "s9" || id === "s11") aL = aR = {raise: 0.2, forward: 0.9, bend: 0.6};
    if (id === "s12") aL = aR = {raise: 2.6, forward: -0.2, bend: 2.3}; // mãos atrás da cabeça
    if (id === "s13") {
      const kp = spr(local, W("s13", 5) - 3);
      aR = {raise: lerp(0.3, 2.0, kp), forward: 0.9, bend: 0.1, point: kp > 0.3};
      aL = {raise: 0.3, forward: 0.4, bend: 0.4};
    }
    setArm(P.arms[0], aL);
    setArm(P.arms[1], aR);
  }
  refs.backDoor.rotation.y = id === "s1" ? -1.3 * (1 - smooth(W("s1", 6), W("s1", 8), local)) : 0;

  // --- Cleiton ---
  const D = refs.cleiton.userData.parts;
  const dp = dragonPose(frame);
  refs.cleiton.visible = !!dp;
  if (dp) {
    const bob = dp.walk ? Math.abs(Math.sin(local * 0.35)) * 0.12 : 0;
    refs.cleiton.position.set(dp.x, dp.y + bob, dp.z);
    refs.cleiton.rotation.y = dp.rot;
    D.head.rotation.set(dp.pitch, dp.yaw, 0);
    D.legs.forEach((l: any, i: number) => (l.rotation.x = dp.walk ? Math.sin(local * 0.35 + i * Math.PI) * 0.35 : 0));
    D.tail.rotation.y = Math.sin(local * 0.12) * 0.25;
    D.wings.forEach((w: any, i: number) => (w.rotation.z = (i ? -1 : 1) * (0.1 + Math.abs(Math.sin(local * 0.2)) * 0.15)));
    D.fire.userData.set(dp.fire, local);
    D.setMood(dp.fire > 0.1 ? "surpreso" : "feliz");
    const late = YARD_LATE(id);
    D.apron.visible = D.chef.visible = late;
    D.bow.visible = id === "s10" || id === "s11";
    D.heart.visible = id === "s13" && local >= W("s13", 10) - 2;
    D.heart.scale.setScalar(spr(local, W("s13", 10) - 2) * (1 + 0.08 * Math.sin(local * 0.4)));
    D.heart.position.y = 0.2 + Math.max(0, local - W("s13", 10)) * 0.01;
    // braços: batuta no s10, virando a carne no domingo
    const [aR, aL] = D.arms;
    aR.userData.up.rotation.set(-0.5, 0, 0);
    aL.userData.up.rotation.set(-0.5, 0, 0);
    if (id === "s10") aL.userData.up.rotation.set(-1.2 - Math.sin(local * 0.32) * 0.5, 0, -0.3 + Math.sin(local * 0.16) * 0.3);
    if (late) aR.userData.up.rotation.set(-1.0 - Math.abs(Math.sin(local * 0.18)) * 0.6, 0, 0);
    if (id === "s11") aR.userData.up.rotation.x = aL.userData.up.rotation.x = -2.2 + Math.sin(local * 0.38) * 0.3;
  }
  refs.baton.visible = id === "s10";

  // --- garagem: porta sobe (s2) e tosta (s3 em diante) ---
  const open = id === "s1" ? 0 : id === "s2" ? smooth(W("s2", 14) - 4, W("s2", 17) + 10, local) : 1;
  const G = GARAGE;
  refs.garageDoor.scale.y = Math.max(0.04, 1 - open);
  refs.garageDoor.position.y = G.doorH - (G.doorH * Math.max(0.04, 1 - open)) / 2;
  const order = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13"];
  const burn = order.indexOf(id) > order.indexOf("s3") ? 1 : id === "s3" ? smooth(W("s3", 7), W("s3", 10), local) : 0;
  const burnt = new THREE.Color("#3b2a22");
  refs.garageMats.forEach((m: any, i: number) => m.color.copy(refs.garageBase[i]).lerp(burnt, burn * 0.85));
  refs.smoke.forEach((m: any, i: number) => {
    m.visible = burn > 0.3 && !STREET(id);
    if (!m.visible) return;
    const t = ((frame / 60 + m.userData.o) % 1);
    m.position.set((G.x0 + G.x1) / 2 + Math.sin(i * 1.7) * 1.5, G.h + 1.5 + t * 4, (G.z0 + G.z1) / 2 + Math.cos(i) * 1.2);
    m.scale.setScalar(0.6 + t * 1.6);
    m.material.opacity = 0.45 * (1 - t) * (id === "s3" ? 1 : 0.5);
  });
  refs.coals.material.color.set(order.indexOf(id) >= order.indexOf("s3") && !(id === "s3" && local < W("s3", 2)) ? "#ff6a1a" : "#3a2a20");
  refs.coals.material.emissive?.set?.(order.indexOf(id) >= order.indexOf("s3") ? "#ff4d00" : "#000000");
  if (refs.coals.material.emissiveIntensity !== undefined) refs.coals.material.emissiveIntensity = order.indexOf(id) >= order.indexOf("s3") ? 1.0 : 0;
  refs.grillMeat.visible = id === "s3" || YARD_LATE(id);
  refs.grillMeat.userData.setCook(id === "s3" ? smooth(W("s3", 1) + 4, W("s3", 4), local) : 1);

  // --- caminhão e linguiça ---
  const truckOn = ["s4", "s5", "s6"].includes(id) || (id === "s7" && local < W("s7", 10));
  refs.truck.visible = truckOn;
  if (truckOn) {
    refs.truck.position.set(truckX(frame), 0, TRUCK.z);
    const Tk = refs.truck.userData;
    const blink = Math.floor(frame / 6) % 2;
    Tk.lights[0].material.emissiveIntensity = blink ? 1.4 : 0.1;
    Tk.lights[1].material.emissiveIntensity = blink ? 0.1 : 1.4;
    Tk.reel.rotation.z = id === "s5" ? -local * 0.25 : 0;
    Tk.coil.visible = id === "s4" || (id === "s5" && local < W("s5", 8));
  }
  const unroll = id === "s5" ? smooth(W("s5", 8), W("s5", 16), local) : ["s6", "s7"].includes(id) ? 1 : 0;
  refs.sausage.visible = unroll > 0.01;
  refs.sausage.geometry.setDrawRange(0, Math.floor((refs.sausageCount * unroll) / 6) * 6);
  refs.grills.forEach((g: any, i: number) => {
    const on = ["s5", "s6", "s7"].includes(id);
    g.visible = on;
    if (!on) return;
    const t0 = W("s5", 6) + i * 5;
    const k = id === "s5" ? prog(local, t0, t0 + 44) : 1;
    const from = new THREE.Vector3(0, 0, 3.6), to = new THREE.Vector3(STREET_GRILLS[i], 0, STREET_Z - 0.1);
    const mid = new THREE.Vector3(lerp(0, to.x, 0.3), 0, STREET_Z - 1.6);
    const p = k < 0.4 ? from.clone().lerp(mid, k / 0.4) : mid.clone().lerp(to, (k - 0.4) / 0.6);
    const walking = k > 0 && k < 1;
    g.position.set(p.x, walking ? Math.abs(Math.sin(local * 0.6 + i)) * 0.08 : 0, p.z);
    g.rotation.y = walking ? Math.atan2(to.x - p.x, to.z - p.z) * 0.6 : 0;
    g.userData.legs.forEach((l: any, j: number) => (l.rotation.x = walking ? Math.sin(local * 0.6 + j * Math.PI) * 0.5 : 0));
  });

  // --- guindaste, tio Valdir e picanha ---
  const craneOn = id === "s6" || id === "s7";
  refs.crane.visible = craneOn;
  const Cr = refs.crane.userData;
  refs.crane.position.set(CRANE.x, 0, CRANE.z);
  Cr.turret.rotation.y = CRANE.yaw + (id === "s6" ? Math.sin(local * 0.04) * 0.02 : 0);
  const fling = id === "s7" ? spr(local, W("s7", 3) - 4, 8) : 0;
  Cr.boom.rotation.z = CRANE.pitch + fling * 0.12 - (id === "s7" && local > W("s7", 3) + 10 ? 0.06 : 0);
  if (craneOn) {
    refs.crane.updateMatrixWorld(true);
    const tipW = new THREE.Vector3();
    Cr.tip.getWorldPosition(tipW);
    const hookW = new THREE.Vector3(tipW.x, HOOK_Y + (id === "s7" ? fling * 1.5 : 0), tipW.z);
    const lenC = tipW.y - hookW.y;
    Cr.cable.position.copy(refs.crane.worldToLocal(new THREE.Vector3(tipW.x, (tipW.y + hookW.y) / 2, tipW.z)));
    Cr.cable.scale.set(1, lenC, 1);
    Cr.hook.position.copy(refs.crane.worldToLocal(hookW.clone()));
    const U = refs.uncle.userData.parts;
    setBigLimb(U.arms[0], id === "s6" && local >= W("s6", 24) ? {raise: 2.4 + Math.sin(local * 0.5) * 0.3, bend: 0.4} : {raise: 0.3, forward: 0.8, bend: 1.0});
    setBigLimb(U.arms[1], {raise: 0.3, forward: 0.8, bend: 1.0});
    U.face.userData.set("feliz");
  }
  const pk = picanhaState(frame);
  const pkOn = id === "s6" || id === "s7";
  refs.picanha.visible = pkOn;
  refs.picanha.position.copy(pk.p);
  refs.picanha.rotation.set(id === "s7" ? local * 0.15 * (pk.space || pk.trail ? 1 : 0) : 0, id === "s7" ? local * 0.1 : 0, 0);
  if (id === "s7" && local >= W("s7", 21) - 6) refs.picanha.rotation.set(0, 0, 0);
  refs.picanha.userData.setCook(pk.cook);
  refs.picanha.scale.setScalar(pk.space ? 2.6 : 1);
  refs.trail.forEach((m: any, i: number) => {
    m.visible = pkOn && pk.trail > 0;
    if (!m.visible) return;
    const prev = picanhaState(frame - (i + 1) * 2).p;
    m.position.copy(prev);
    m.scale.setScalar((1 - i / 10) * (pk.space ? 1.2 : 0.9));
    m.material.opacity = 0.55 * (1 - i / 10) * pk.trail;
  });
  refs.space.visible = inSpace(frame);
  refs.space.userData.earth.rotation.y = frame * 0.004;

  // --- limusine e padeiro ---
  refs.limo.visible = id === "s8";
  const Lm = refs.limo.userData;
  refs.limo.position.set(limoFront(frame) + Lm.len / 2, 0, LIMO_Z);
  const B = refs.baker.userData.parts;
  const atTable = ["s9", "s10", "s11", "s12", "s13"].includes(id);
  refs.baker.visible = id === "s8" || atTable;
  refs.napkin.visible = atTable;
  if (id === "s8") {
    refs.baker.position.set(limoFront(frame) + 2.4, 0.45, LIMO_Z);
    refs.baker.rotation.y = -Math.PI / 2 + 1.1;
    B.setMood(local > W("s8", 24) ? "feliz" : "feliz");
  } else if (atTable) {
    refs.baker.position.set(-5.9, -0.85, -4.0);
    refs.baker.rotation.y = 0.15;
    B.setMood("feliz");
  }
  for (const a of B.arms) {
    const wave = id === "s8" && local > W("s8", 36);
    a.userData.upper.rotation.z = a.userData.side * -(wave && a.userData.side > 0 ? 2.4 : atTable ? 0.25 : 0.1);
    a.userData.upper.rotation.x = atTable ? -0.9 : 0;
    a.userData.elbow.rotation.x = atTable ? -0.6 : -0.3;
  }

  // --- orquestra ---
  const orch = id === "s10" || id === "s11";
  refs.stands.visible = orch;
  refs.musicians.forEach((m: any, i: number) => {
    if (!orch) return;
    const k = id === "s11" ? 1 : spr(local, W("s10", 15) - 6 + (i % 8) * 2 + Math.floor(i / 8) * 4, 12);
    const h = m.userData.home;
    m.position.set(h.x, h.y - 3.5 * (1 - k), h.z);
    m.visible = k > 0.02;
    const Pm = m.userData.parts;
    const strum = Math.sin(local * 0.9 + i) * 0.3;
    setBigLimb(Pm.arms[1], {raise: 0.35, forward: 1.0 + strum, bend: 1.3});
    setBigLimb(Pm.arms[0], {raise: 0.5, forward: 1.2, bend: 1.6});
    Pm.face.userData.set("feliz");
    Pm.body.rotation.z = Math.sin(local * 0.2 + i) * 0.04;
  });

  // --- vizinhos com farofa ---
  refs.neighbors.forEach((n: any, i: number) => {
    const on = id === "s11" && local >= W("s11", 10) - 14 + i * 7;
    n.visible = on;
    if (!on) return;
    const k = prog(local, W("s11", 10) - 14 + i * 7, W("s11", 10) + 30 + i * 7);
    const to = new THREE.Vector3(-0.2 - i * 0.95, 0, -0.4 + (i % 2) * 0.7);
    const from = new THREE.Vector3(9.5 + i * 1.3, 0, 0.4 + (i % 2) * 0.7);
    n.position.copy(from.clone().lerp(to, k));
    n.rotation.y = k < 1 ? Math.atan2(to.x - from.x, to.z - from.z) * 0.7 : 0.1;
    const step = k > 0 && k < 1 ? Math.sin(local * 0.5 + i) * 0.4 : 0;
    n.userData.parts.hips[0].rotation.x = step;
    n.userData.parts.hips[1].rotation.x = -step;
    setBigLimb(n.userData.parts.arms[0], {raise: 0.2, forward: 1.25, bend: 0.5});
    setBigLimb(n.userData.parts.arms[1], {raise: 0.2, forward: 1.25, bend: 0.5});
    n.userData.parts.face.userData.set("feliz");
  });

  // --- Valdemar com a vinagrete ---
  const vp = valdemarPose(frame);
  refs.valdemar.visible = !!vp;
  if (vp) {
    const V = refs.valdemar.userData;
    refs.valdemar.position.set(vp.x, vp.y, vp.z);
    refs.valdemar.rotation.y = vp.rot;
    V.roll.rotation.x = -vp.roll;
    V.face.userData.set("feliz");
  }
  refs.chair.visible = YARD_LATE(id);

  // batuta (espetinho) na mão do Cleiton
  if (id === "s10") {
    refs.cleiton.updateMatrixWorld(true);
    D.arms[1].userData.grip.getWorldPosition(tmp);
    refs.baton.position.copy(tmp);
    refs.baton.rotation.set(0.6, refs.cleiton.rotation.y, -0.5 + Math.sin(local * 0.32) * 0.5);
  }
}
