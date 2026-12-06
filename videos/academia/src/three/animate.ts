// "Primeiro dia na academia? Então nunca faça essas 5 coisas": estado de cada frame (determinístico).
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm, CoatPhysics, setCoat} from "./professor.js";
// @ts-ignore módulo JS
import {setBigLimb} from "./gymcast.js";
// @ts-ignore módulo JS
import {PARK_X, DOOR, GYM, WIN, TREAD, VALD_POS, BAKERY, MIRROR} from "./world.js";
import {cutById, planById, sceneAt, wordLocal, FPS} from "../data/timeline";

type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const easeIn = (x: number) => clamp01(x) ** 2;
export const spr = (f: number, f0: number, damping = 11) => (f < f0 ? 0 : spring({frame: f - f0, fps: FPS, config: {damping, stiffness: 170, mass: 0.7}}));
export const L = (id: string, fPlan: number) => Math.round((fPlan * cutById[id].dur) / planById[id].durationInFrames);
const W = (id: string, i: number) => wordLocal(id, i);
const DOOR_X = (DOOR.x0 + DOOR.x1) / 2;
const ARMORED = (id: string) => ["s2", "s3", "s4", "s5"].includes(id);
const prog = (local: number, a: number, b: number) => clamp01((local - a) / Math.max(1, b - a));
// s12 (chamada para seguir): o cenário fica como no último frame do s11; só a câmera, os gestos e o card mudam
const END11 = () => cutById.s11.start + cutById.s11.dur - 1;
const map12 = (frame: number) => (sceneAt(frame).id === "s12" ? END11() : frame);

// ---------- academia inteira (desce no s5) ----------
/** s5: a academia afunda (tomada A) e pousa no estacionamento G2 (tomada B, a partir da palavra "desce"). */
const s5B = () => W("s5", 15);
const s5Land = () => W("s5", 16) + 8;
export function gymOffset(frame: number): V3 {
  const {id, local} = sceneAt(frame);
  if (id !== "s5") return [0, 0, 0];
  if (local < s5B()) return [0, -16 * easeIn(prog(local, W("s5", 8) + 3, s5B())), 0];
  const k = prog(local, s5B(), s5Land());
  const bounce = local > s5Land() ? Math.abs(Math.sin((local - s5Land()) * 0.35)) * 0.25 * Math.exp(-(local - s5Land()) / 6) : 0;
  return [PARK_X, 13 * (1 - k * k) + bounce, 0];
}

// ---------- professor (coordenadas da academia) ----------
export type Pose = {x: number; y: number; z: number; rot: number; seated?: boolean; flip?: number};
/** posição atrás da barra do Valdemar (no referencial do halter) */
function behindBar(): Pose {
  const r = VALD_POS.rot, lz = -0.62;
  return {x: VALD_POS.x + lz * Math.sin(r), y: 0, z: VALD_POS.z + lz * Math.cos(r), rot: r};
}
const S1_FROM: V3 = [3.0, 0, -5.2], S1_TO: V3 = [1.2, 0, 0.5];
const S2_FROM: V3 = [DOOR_X, 0, -6.6], S2_TO: V3 = [2.2, 0, -1.5];
function s1Walk(local: number) {
  return prog(local, 4, L("s1", 105));
}
function s2Walk(local: number) {
  return prog(local, W("s2", 5) + 6, W("s2", 19));
}
function flight(local: number) {
  // s7: voo de costas pela janela até o cesto de pães
  const t0 = W("s7", 2), tW = W("s7", 4), t1 = W("s7", 9);
  if (local < tW) {
    const k = prog(local, t0, tW);
    return {x: lerp(TREAD.x - 0.2, GYM.x0 - 0.6, k * k), y: lerp(0.38, 2.6, k), z: TREAD.z, spin: k * Math.PI * 0.8};
  }
  const t = prog(local, tW, t1);
  return {
    x: lerp(GYM.x0 - 0.6, BAKERY.basket[0], t),
    y: lerp(2.6, BAKERY.basket[1] - 0.95, t) + 16 * t * (1 - t) * (1 - t * 0.3),
    z: lerp(TREAD.z, BAKERY.basket[2], t),
    spin: Math.PI * 0.8 + t * (Math.PI * 4 - Math.PI * 0.8),
  };
}
export function profPose(frame: number): Pose {
  frame = map12(frame);
  const {id, local} = sceneAt(frame);
  switch (id) {
    case "s1": {
      const k = s1Walk(local);
      return {x: lerp(S1_FROM[0], S1_TO[0], k), y: 0, z: lerp(S1_FROM[2], S1_TO[2], k), rot: k < 1 ? -0.31 : lerp(-0.31, -0.12, smooth(L("s1", 105), L("s1", 125), local))};
    }
    case "s2": {
      const k = s2Walk(local);
      return {x: lerp(S2_FROM[0], S2_TO[0], k), y: 0, z: lerp(S2_FROM[2], S2_TO[2], k), rot: -0.15};
    }
    case "s3": return {x: 1.4, y: 0, z: -0.6, rot: -0.35};
    case "s4":
    case "s5": return behindBar();
    case "s6": return {x: TREAD.x - 0.2, y: 0.38, z: TREAD.z, rot: Math.PI / 2};
    case "s7": {
      const f = flight(local);
      const landed = local >= W("s7", 9);
      return {x: f.x, y: f.y, z: f.z, rot: Math.PI / 2, seated: local >= W("s7", 8), flip: landed ? 0 : f.spin};
    }
    case "s8": return {x: -2.3, y: 0, z: -3.0, rot: -0.22};
    case "s9":
    case "s10": return {x: 0, y: 0, z: 0.3, rot: 0};
    case "s11": return {x: 0.1, y: 0, z: 1.6, rot: 0.5};
  }
  return {x: 0, y: 0, z: 0, rot: 0};
}
export function trainerPose(frame: number): Pose | null {
  frame = map12(frame);
  const {id, local} = sceneAt(frame);
  if (id === "s1" || id === "s2") return {x: -1.0, y: 0, z: -0.8, rot: id === "s2" ? 0.75 : 0.35};
  if (id === "s3") return {x: -1.3, y: 0, z: -0.2, rot: 0.45};
  if (id === "s5") return {x: -1.5, y: 0, z: -0.6, rot: 0.3};
  if (id === "s11") {
    const k = prog(local, W("s11", 8), W("s11", 12) + 6);
    return {x: lerp(DOOR_X, 1.4, k), y: 0, z: lerp(-6.6, -1.6, k), rot: -0.1};
  }
  return null;
}
function valdemarPose(frame: number): (Pose & {roll: number}) | null {
  frame = map12(frame);
  const {id, local} = sceneAt(frame);
  if (id === "s4" || id === "s5") return {x: VALD_POS.x, y: 0, z: VALD_POS.z, rot: VALD_POS.rot, roll: 0};
  if (id === "s11") {
    if (local < W("s11", 14) - 4) return null;
    const k = prog(local, W("s11", 14) - 4, W("s11", 17));
    const z = lerp(-5.9, -3.6, 1 - (1 - k) * (1 - k));
    return {x: DOOR_X, y: 0, z, rot: lerp(0, -0.6, smooth(W("s11", 17), W("s11", 18), local)), roll: (z + 5.9) / 1.25};
  }
  return null;
}

// ---------- jaleco (física integrada desde o frame 0) ----------
function motion(frame: number) {
  const {id, local} = sceneAt(frame);
  if (id === "s1") {
    const walking = local > 4 && local < L("s1", 105);
    return {vel: walking ? 1.3 : 0, legL: walking ? Math.sin(local * 0.45) : 0, legR: walking ? -Math.sin(local * 0.45) : 0, lift: 0};
  }
  if (id === "s6") {
    const turbo = local >= W("s6", 11);
    const ph = local * (turbo ? 1.1 : 0.4);
    return {vel: turbo ? 2.8 : 0.9, legL: Math.sin(ph), legR: -Math.sin(ph), lift: turbo ? 0.6 : 0};
  }
  if (id === "s7" && local < W("s7", 8)) return {vel: local >= W("s7", 2) ? -2.5 : 2.8, legL: 0, legR: 0, lift: 1};
  return {vel: 0, legL: 0, legR: 0, lift: 0};
}
const coatCache: any[] = [];
let phys: any = null;
function coatAt(frame: number) {
  if (!phys) phys = new CoatPhysics();
  while (coatCache.length <= frame) {
    const m = motion(coatCache.length);
    let out = null;
    for (let i = 0; i < 4; i++) out = phys.step(1 / FPS / 4, m);
    coatCache.push(out);
  }
  return coatCache[frame];
}

// ---------- efeitos de tela, fundo e luz ----------
export function screenFx(frame: number) {
  const {id, local} = sceneAt(frame);
  let white = 0;
  if (id === "s8") for (const w of [3, 7]) {
    const s = local - W("s8", w);
    if (s >= 0 && s < 8) white = Math.max(white, 0.85 * (1 - s / 8));
  }
  return {red: 0, white, vhs: 0, sepia: 0};
}
export function background(frame: number) {
  const {id, local} = sceneAt(frame);
  if (id === "s5" && local >= s5B()) return "#3d4148";
  return "#cfe3f5";
}
export function keyLight(frame: number) {
  const {id, local} = sceneAt(frame);
  if (id === "s10") return 1 - 0.4 * smooth(0, 20, local);
  if (id === "s5" && local >= s5B()) return 0.85;
  return 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
function camKeys(id: string, local: number): Key[] {
  const d = cutById[id].dur;
  switch (id) {
    case "s1": return [[0, [0.45, 2.9, -1.2], 28, -6, 9], [d, [0.25, 2.9, -0.8], 25.5, 2, 8]];
    case "s2": {
      const a = W("s2", 5) - 6;
      return [[0, [2.6, 2.4, -4.0], 15, -14, 6], [a, [2.6, 2.4, -4.0], 14, -10, 6], [a + 1, [2.8, 2.6, -4.2], 19, -8, 6], [d, [2.2, 2.7, -1.8], 16, -2, 6]];
    }
    case "s3": return [[0, [0.05, 2.6, -0.4], 25, -2, 6], [d, [0.05, 2.6, -0.4], 23.5, 3, 6]];
    case "s4": return [[0, [0.6, 1.6, -0.4], 22, 22, 9], [d, [0.6, 1.6, -0.4], 20.5, 30, 9]];
    case "s5": {
      if (local < s5B()) return [[0, [0.6, 1.6, -0.4], 20.5, 30, 9], [d, [0.6, 1.6, -0.4], 20.5, 30, 9]];
      const b = s5B();
      return [[b, [PARK_X + 0.6, 3.0, 0], 30, 3, 6], [d, [PARK_X + 0.6, 3.0, 0], 27, 6, 6]];
    }
    case "s6": return [[0, [TREAD.x + 0.4, 2.5, TREAD.z], 16, 14, 7], [d, [TREAD.x + 0.2, 2.5, TREAD.z], 14, 6, 7]];
    case "s7": {
      const tB = W("s7", 4) + 2;
      if (local < tB) return [[0, [-6.4, 2.7, 0.6], 15, 50, 6], [tB, [-6.8, 2.8, 0.6], 14, 50, 6]];
      return [[tB, [-9.6, 3.4, 0.6], 21, -40, 7], [W("s7", 9), [-19.4, 2.4, 0.6], 18.5, 52, 6], [d, [-19.4, 2.3, 0.6], 17.5, 55, 6]];
    }
    case "s8": return [[0, [-3.6, 2.6, -3.6], 22.5, 4, 7], [d, [-3.6, 2.6, -3.6], 21, 7, 7]];
    case "s9": return [[0, [0, 3.8, -1.4], 25.5, -2, 8], [d, [0, 3.8, -1.4], 27, 3, 8]];
    case "s10": return [[0, [0, 4.0, -1.4], 27.5, 3, 8], [d, [0, 4.2, -1.4], 30, 0, 9]];
    case "s11": return [[0, [2.0, 3.4, -1.8], 31, 4, 8], [d, [2.0, 3.4, -1.6], 30, 7, 8]];
    case "s12": return [[0, [1.8, 3.5, -1.2], 28.5, 7, 8], [d, [1.8, 3.6, -1.2], 25, 11, 8]];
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
  const r = lerp(r0, r1, k), az = THREE.MathUtils.degToRad(lerp(a0, a1, k)), el = THREE.MathUtils.degToRad(lerp(e0, e1, k));
  const pos = new THREE.Vector3(t.x + r * Math.sin(az) * Math.cos(el), t.y + r * Math.sin(el), t.z + r * Math.cos(az) * Math.cos(el));
  const shakeAt = (fs: number, amp: number, len = 20) => {
    const s = local - fs;
    if (s < 0 || s > len) return;
    const a = amp * Math.exp(-s / 7);
    pos.x += Math.sin(s * 2.7) * a;
    pos.y += Math.cos(s * 3.3) * a;
  };
  if (id === "s2") for (const w of [10, 13, 16, 19]) shakeAt(W("s2", w), 0.08, 10);
  if (id === "s5") {
    if (local < s5B()) {
      shakeAt(W("s5", 8), 0.25, 40);
      const s = local - W("s5", 1);
      if (s > 0) pos.x += Math.sin(s * 1.9) * 0.03; // força tremendo
    } else shakeAt(s5Land(), 0.45, 30);
  }
  if (id === "s7") shakeAt(W("s7", 9), 0.2, 16);
  if (id === "s11") for (const w of [8, 10, 12]) shakeAt(W("s11", w), 0.07, 10);
  return {pos, target: t, fov: 24};
}

// ---------- âncoras (selos acima das cabeças) ----------
export function anchorAt(name: string, frame: number): V3 | null {
  const [gx, gy, gz] = gymOffset(frame);
  const {id} = sceneAt(frame);
  if (name === "prof.head") {
    const p = profPose(frame);
    return [p.x + gx, p.y + gy + (ARMORED(id) ? 4.6 : 4.2), p.z + gz];
  }
  if (name === "valdemar") {
    const v = valdemarPose(frame);
    return v ? [v.x + gx, 3.4 + gy, v.z + gz] : [DOOR_X, 3.4, -3.6];
  }
  return null;
}

// ---------- aplica tudo ----------
const tmp = new THREE.Vector3();
function moodOf(id: string, who: "prof" | "trainer", local: number, fallback = "feliz") {
  const list = (planById[id].moods as any)[who] as {f: number; mood: string}[] | undefined;
  if (!list) return fallback;
  let m = list[0].mood;
  for (const k of list) if (local >= L(id, k.f)) m = k.mood;
  return m;
}
export function applyFrame(refs: any, realFrame: number) {
  const frame = map12(realFrame);
  const {id, local} = sceneAt(frame);
  const G = refs.gym;
  const [gx, gy, gz] = gymOffset(frame);
  G.position.set(gx, gy, gz);
  const P = refs.prof.userData.parts;
  const T = refs.trainer.userData.parts;

  // --- professor ---
  const pp = profPose(frame);
  refs.prof.position.set(pp.x, pp.y, pp.z);
  refs.prof.rotation.set(0, pp.rot, 0);
  P.body.rotation.set(0, 0, 0);
  P.body.position.set(0, 0, 0);
  if (pp.flip) {
    // gira de costas no voo (em torno do quadril)
    P.body.position.y = 1.6;
    P.body.rotation.x = -pp.flip;
    P.body.position.add(new THREE.Vector3(0, -1.6, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -pp.flip));
  }
  let mood = moodOf(id, "prof", local);
  if (id === "s4") mood = local >= W("s4", 7) ? "feliz" : "sereno";
  if (id === "s5") mood = local >= W("s5", 8) ? "surpreso" : "bravo";
  if (id === "s7") mood = local >= W("s7", 10) ? "feliz" : "surpreso";
  if (id === "s8") mood = local >= W("s8", 20) ? "surpreso" : "feliz";
  if (id === "s9") mood = local >= W("s9", 6) ? "sereno" : "feliz";
  if (id === "s11") mood = local >= W("s11", 10) ? "surpreso" : "feliz";
  setMood(P, mood);
  const armored = ARMORED(id);
  P.armor.set(armored);
  P.flaps.L.visible = P.flaps.R.visible = P.flaps.back.visible = !armored;
  setCoat(P, coatAt(frame));
  if (pp.seated) P.flaps.L.rotation.x = P.flaps.R.rotation.x = -1.35;
  // pernas
  let legA = 0;
  if (id === "s1" && s1Walk(local) > 0 && s1Walk(local) < 1) legA = Math.sin(local * 0.45) * 0.45;
  if (id === "s2" && s2Walk(local) > 0 && s2Walk(local) < 1) legA = Math.sin(local * 0.22) * 0.35;
  if (id === "s6") legA = Math.sin(local * (local >= W("s6", 11) ? 1.1 : 0.4)) * (local >= W("s6", 11) ? 0.75 : 0.35);
  if (id === "s7" && !pp.seated) legA = Math.sin(local * 0.6) * 0.5;
  P.hips[0].rotation.x = pp.seated ? -1.45 : legA;
  P.hips[1].rotation.x = pp.seated ? -1.45 : -legA;
  if (id === "s6") P.body.rotation.x = local >= W("s6", 11) ? 0.16 : 0.05;
  if (id === "s5" && local < s5B() && local >= W("s5", 1)) {
    P.body.rotation.x = -0.12; // puxando para trás
    P.body.position.x = Math.sin(local * 2.1) * 0.025;
  }
  // braços (arms[0] = esquerdo do personagem, lado +x)
  let aL: any = {raise: 0.08}, aR: any = {raise: 0.08};
  const swing = legA * 0.8;
  if (id === "s1" || id === "s2") {
    aL = {raise: 0.1, forward: -swing, bend: 0.2};
    aR = {raise: 0.1, forward: swing, bend: 0.2};
  }
  if (id === "s3" && local >= W("s3", 6)) {
    const k = spr(local, W("s3", 6));
    aR = {raise: lerp(0.08, 0.35, k), forward: lerp(0, 2.6, k), bend: 0.25};
  }
  if (id === "s4" || id === "s5") {
    const k = id === "s5" ? 1 : spr(local, W("s4", 7));
    aL = aR = {raise: lerp(0.08, 0.12, k), forward: lerp(0, 0.55, k), bend: lerp(0, 0.05, k)};
  }
  if (id === "s6") {
    const run = Math.sin(local * (local >= W("s6", 11) ? 1.1 : 0.4)) * 0.8;
    aL = {raise: 0.12, forward: run, bend: 1.4};
    aR = {raise: 0.12, forward: -run, bend: 1.4};
  }
  if (id === "s7") aL = aR = pp.seated && local >= W("s7", 10) ? {raise: 2.4, bend: 0.3} : {raise: 1.2, forward: 0.6, bend: 0.4};
  if (id === "s8") {
    const k = spr(local, 4);
    aL = {raise: lerp(0.08, 0.3, k), forward: lerp(0, 1.9, k), bend: lerp(0, 0.75, k)};
    aR = {raise: 0.5, forward: 0.2, bend: 0.4};
  }
  if (id === "s9" || id === "s10") {
    const up = id === "s10" || local >= W("s9", 4);
    const k = id === "s10" ? 1 : spr(local, W("s9", 4));
    aL = up ? {raise: lerp(0.08, 2.65, k), forward: 0.15, bend: 0.15} : {raise: 0.08};
    aR = local >= W("s9", 6) || id === "s10" ? {raise: 0.15, forward: 0.85, bend: 2.15} : {raise: 0.08};
  }
  if (id === "s11") aR = local < W("s11", 11) ? {raise: 0.12, forward: 0.5, bend: 0.4} : {raise: 0.6, forward: 0.9, bend: 0.2};
  setArm(P.arms[0], aL);
  setArm(P.arms[1], aR);
  // capa da armadura
  P.armor.cape.rotation.x = 0.12 + (id === "s2" ? 0.18 + Math.sin(local * 0.15) * 0.08 : 0.03 * Math.sin(local * 0.1));

  // --- personal ---
  const tp = trainerPose(frame);
  refs.trainer.visible = !!tp;
  if (tp) {
    refs.trainer.position.set(tp.x, tp.y, tp.z);
    refs.trainer.rotation.y = tp.rot;
    let tm = moodOf(id, "trainer", local);
    if (id === "s2") tm = local >= W("s2", 5) ? "surpreso" : "feliz";
    if (id === "s5") tm = "surpreso";
    T.face.userData.set(tm);
    const arm11 = id === "s11";
    T.armor.set(arm11);
    T.cap.visible = !arm11;
    T.whistle.visible = !arm11;
    let tL: any = {raise: 0.25}, tR: any = {raise: 0.25};
    if (id === "s1") tR = {raise: 2.5 + Math.sin(local * 0.35) * 0.25, forward: 0, bend: 0.3}; // acenando
    if (id === "s3") {
      if (local >= W("s3", 1) - 3 && local < W("s3", 6)) tR = {raise: 0.25, forward: 1.15, bend: 2.0}; // apito
      if (local >= W("s3", 6)) tR = {raise: lerp(0.25, 1.25, spr(local, W("s3", 6))), forward: 0.55, bend: 2.4}; // continência
    }
    if (id === "s5") tL = tR = {raise: 2.3, bend: 0.4};
    if (arm11) {
      const step = Math.sin(local * 0.24) * 0.35 * (local > W("s11", 8) && local < W("s11", 12) + 6 ? 1 : 0);
      refs.trainer.userData.parts.hips[0].rotation.x = step;
      refs.trainer.userData.parts.hips[1].rotation.x = -step;
      tL = {raise: 0.3, forward: -step, bend: 0.2};
      tR = {raise: 0.3, forward: step, bend: 0.2};
      T.armor.cape.rotation.x = 0.2 + Math.sin(local * 0.15) * 0.08;
    } else T.hips[0].rotation.x = T.hips[1].rotation.x = 0;
    setBigLimb(T.arms[0], tL);
    setBigLimb(T.arms[1], tR);
  }

  // --- Valdemar ---
  const vp = valdemarPose(frame);
  refs.valdemar.visible = !!vp;
  if (vp) {
    const V = refs.valdemar.userData;
    refs.valdemar.position.set(vp.x, 0, vp.z);
    refs.valdemar.rotation.y = vp.rot;
    V.roll.rotation.x = vp.roll;
    V.pack.visible = id === "s11";
    V.face.userData.set(id === "s5" && local >= W("s5", 8) ? "surpreso" : "feliz");
    // piscadinha ao ouvir o próprio nome
    const blinkAt = id === "s4" ? W("s4", 18) + 4 : -99;
    const b = local - blinkAt;
    V.face.scale.y = b >= 0 && b < 6 ? 0.15 + Math.abs(b - 3) * 0.28 : 1;
  }

  // --- portas, contraluz, fumaça, holofote, trombetas ---
  let open = 0;
  if (id === "s1") open = 1 - smooth(L("s1", 115), L("s1", 150), local);
  if (id === "s2") open = spr(local, W("s2", 5) - 4, 9);
  if (id === "s3") open = 1;
  if (id === "s11") open = spr(local, W("s11", 6), 9);
  refs.doors.forEach((d: any) => (d.rotation.y = d.userData.s * open * 1.45));
  const smokeOn = id === "s2" ? W("s2", 5) - 4 : id === "s11" ? W("s11", 6) : -1;
  refs.smoke.forEach((m: any, i: number) => {
    const s = local - smokeOn;
    m.visible = smokeOn >= 0 && s >= 0;
    if (!m.visible) return;
    const u = m.userData;
    const t = ((s / 70 + u.o) % 1);
    m.position.set(u.x - 0.6 + Math.sin(i) * 0.3, 0.4 + t * 1.6, GYM.z0 + 0.4 + t * 1.8);
    m.scale.setScalar(u.s * (0.6 + t * 1.2));
    m.material.opacity = 0.45 * (1 - t) * clamp01(s / 10);
  });
  let spotAt: number[] | null = null;
  if (id === "s2" && local >= W("s2", 5)) spotAt = [pp.x, pp.z];
  if (id === "s10") spotAt = [pp.x, pp.z];
  if (id === "s11" && tp && local >= W("s11", 6)) spotAt = [tp.x, tp.z];
  refs.spot.visible = !!spotAt;
  if (spotAt) refs.spot.position.set(spotAt[0], (GYM.h - 0.1) / 2, spotAt[1]);
  refs.trumpets.forEach((tr: any, i: number) => {
    tr.visible = id === "s2" && local >= W("s2", 7) - 3;
    tr.scale.setScalar(spr(local, W("s2", 7) - 3) * 1.4);
    tr.position.y = 4.9 + Math.sin(local * 0.2 + i) * 0.1;
  });

  // --- choir ---
  const choirOn = id === "s9" || id === "s10";
  refs.choir.visible = choirOn;
  refs.singers.forEach((s: any, i: number) => {
    const h = s.userData.home;
    const k = id === "s10" ? 1 : spr(local, W("s9", 12) + i * 3, 12);
    s.position.set(h.x, h.y - 4.2 * (1 - k), h.z);
    s.visible = k > 0.01;
    const sp = s.userData.parts;
    sp.face.userData.set("surpreso");
    const bis = id === "s9" && local >= W("s9", 21);
    const sway = Math.sin(local * 0.12 + i) * 0.1;
    setBigLimb(sp.arms[0], bis ? {raise: 2.6, bend: 0.2} : {raise: 0.4 + sway, forward: 0.6, bend: 1.2});
    setBigLimb(sp.arms[1], bis ? {raise: 2.6, bend: 0.2} : {raise: 0.4 - sway, forward: 0.6, bend: 1.2});
    s.rotation.y = -h.x * 0.06;
  });
  refs.notes.forEach((n: any, i: number) => {
    n.visible = (id === "s9" && local >= W("s9", 6)) || id === "s10";
    if (!n.visible) return;
    const t = ((local / 55 + i / 8) % 1);
    n.position.set(Math.sin(i * 2.3) * 2.4 + Math.sin(t * 5 + i) * 0.3, 3.2 + t * 3.0, -1.0 + (i % 3) * 0.6);
    n.scale.setScalar(Math.min(1, t * 5) * (1 - t * 0.3));
    n.rotation.set(0, 0, Math.sin(t * 6 + i) * 0.3);
  });

  // --- objetos de mão ---
  refs.gym.updateMatrixWorld(true);
  const toGym = (v: THREE.Vector3) => refs.gym.worldToLocal(v);
  const miniHand = id === "s3" && local >= W("s3", 6) ? P.arms[1] : id === "s9" || id === "s10" ? P.arms[0] : id === "s11" ? P.arms[1] : null;
  refs.mini.visible = !!miniHand;
  if (miniHand) {
    if (id === "s11" && local >= W("s11", 11)) {
      // escorrega da mão e cai no chão
      const s = (local - W("s11", 11)) / FPS;
      refs.mini.position.set(pp.x + 0.45, Math.max(0.16, 1.45 - 4.9 * s * s), pp.z + 0.6);
      refs.mini.rotation.set(0, 0.4, Math.min(1.2, s * 6));
    } else {
      miniHand.userData.grip.getWorldPosition(tmp);
      refs.mini.position.copy(toGym(tmp));
      refs.mini.rotation.set(0, pp.rot, id === "s3" ? 0 : Math.PI / 2);
      if (id === "s3") refs.mini.rotation.set(0, pp.rot + Math.PI / 2, Math.PI / 2);
    }
  }
  refs.phone.visible = id === "s8";
  if (id === "s8") {
    P.arms[0].userData.grip.getWorldPosition(tmp);
    refs.phone.position.copy(toGym(tmp));
    refs.phone.position.y += 0.18;
    refs.phone.rotation.set(-0.3, pp.rot + Math.PI, 0);
  }

  // --- espelho ---
  const M = refs.mirror.userData;
  M.face.visible = id === "s8";
  M.crack.visible = id === "s8" && local >= W("s8", 20);
  M.crack.scale.setScalar(Math.max(0.01, spr(local, W("s8", 20), 14)));
  const roll = id === "s8" ? smooth(W("s8", 18) - 4, W("s8", 18) + 6, local) : 0;
  M.eyes.forEach((e: any) => {
    e.userData.pupil.position.set(lerp(0.13, 0.0, roll), lerp(-0.05, 0.19, roll), 0.08);
    e.userData.lid.rotation.x = lerp(0.45, 0.25, roll);
  });
  M.face.position.y = 0.35 - (id === "s8" && local >= W("s8", 18) ? 0.05 * Math.sin((local - W("s8", 18)) * 0.2) : 0);

  // --- esteira, chuva, vento ---
  refs.treadmill.visible = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"].includes(id);
  const Td = refs.treadmill.userData;
  const turbo = id === "s6" && local >= W("s6", 11);
  const beltSpeed = id === "s6" ? (turbo ? 0.35 : 0.08) : 0;
  Td.stripes.forEach((s: any, i: number) => {
    const x = ((-1.25 + i * 0.5 - local * beltSpeed) % 3 + 3) % 3 - 1.25;
    s.position.x = x > 1.3 ? x - 3 : x;
  });
  Td.panelMat.map = Td.screens[turbo && Math.floor(local / 5) % 2 ? 1 : 0];
  Td.blades.rotation.x = id === "s6" && local >= W("s6", 14) ? local * 0.9 : 0;
  const rainOn = (id === "s6" && local >= W("s6", 18) - 3) || (id === "s7" && local < W("s7", 4));
  refs.rain.forEach((d: any) => {
    d.visible = rainOn;
    if (!rainOn) return;
    const u = d.userData;
    const t = ((frame / 16 + u.o) % 1);
    d.position.set(u.x - t * 0.6, 5.5 - t * 5.2, u.z);
    d.rotation.z = -0.25;
  });
  const windOn = (id === "s6" && local >= W("s6", 14)) || (id === "s7" && local < W("s7", 4));
  refs.wind.forEach((w: any) => {
    w.visible = windOn;
    if (!windOn) return;
    const u = w.userData;
    const t = ((frame / 12 + u.o) % 1);
    w.position.set(TREAD.x + 2.2 - t * 5.0, u.y, u.z);
    w.scale.x = 0.5 + Math.sin(t * Math.PI);
  });

  // --- janela, cacos, fachada ---
  const crossed = id === "s7" && local >= W("s7", 4);
  refs.pane.visible = !crossed;
  refs.shards.forEach((s: any) => {
    s.visible = crossed;
    if (!crossed) return;
    const t = (local - W("s7", 4)) / FPS;
    const u = s.userData;
    s.position.set(GYM.x0 - 0.15 + u.vx * t, Math.max(0.14, u.y + u.vy * t - 4.9 * t * t), u.z + u.vz * t);
    s.rotation.set(t * 5 + u.s, t * 7, 0);
  });
  refs.gymFront.visible = id === "s7" && local >= W("s7", 4) + 2;

  // --- padaria ---
  const B = refs.baker.userData.parts;
  const landed = id === "s7" && local >= W("s7", 9);
  B.setMood(landed ? "surpreso" : "feliz");
  for (const a of B.arms) {
    a.userData.upper.rotation.z = a.userData.side * -(landed ? 2.3 : 0.1);
    a.userData.elbow.rotation.x = landed ? -0.3 : -0.4;
  }
  refs.basket.scale.set(1, landed ? 1 - 0.18 * Math.exp(-(local - W("s7", 9)) / 5) * Math.abs(Math.cos((local - W("s7", 9)) * 0.5)) : 1, 1);
  refs.steam.forEach((m: any) => {
    m.visible = id === "s7" && local >= W("s7", 10);
    if (!m.visible) return;
    const t = (((local - W("s7", 10)) / 40 + m.userData.o) % 1);
    m.position.set(BAKERY.basket[0] - 0.6 + Math.sin(t * 6) * 0.2, BAKERY.basket[1] + 0.9 + t * 2.4, BAKERY.basket[2] + 0.9 * Math.cos(m.userData.o * 6));
    m.scale.setScalar(0.6 + t * 1.4);
    m.material.opacity = 0.55 * (1 - t);
  });

  // --- poeira do pouso no G2 ---
  const dustOn = id === "s5" && local >= s5Land() - 1;
  refs.dust.forEach((m: any, i: number) => {
    m.visible = dustOn;
    if (!dustOn) return;
    const s = (local - s5Land()) / FPS;
    const a = m.userData.a;
    const rx = 8.6 + s * 2.2, rz = 5.6 + s * 1.6;
    m.position.set(Math.cos(a) * rx, 0.4 + s * 0.8, -0.5 + Math.sin(a) * rz);
    m.scale.setScalar(1 + s * 1.5);
    m.material.opacity = 0.65 * Math.max(0, 1 - s / 1.4);
  });

  // --- s12: "segue o Professor. Até o Valdemar já segue." ---
  const real = sceneAt(realFrame);
  if (real.id === "s12") {
    const l = real.local;
    setMood(P, "feliz");
    const kp = spr(l, W("s12", 5) - 3);
    setArm(P.arms[1], {raise: lerp(0.6, 2.0, kp), forward: lerp(0.9, 0.9, kp), bend: lerp(0.2, 0.1, kp), point: kp > 0.3}); // aponta para o card de seguir
    setArm(P.arms[0], {raise: 0.08});
    const V = refs.valdemar.userData;
    const hop = l - (W("s12", 10) - 2);
    refs.valdemar.position.y = hop > 0 ? Math.abs(Math.sin(hop * 0.28)) * 0.7 * Math.exp(-hop / 22) : 0;
    V.face.userData.set("feliz");
    const b = l - (W("s12", 12) + 2);
    V.face.scale.y = b >= 0 && b < 6 ? 0.15 + Math.abs(b - 3) * 0.28 : 1;
    T.face.userData.set("feliz");
    if (l >= W("s12", 12)) setBigLimb(T.arms[0], {raise: lerp(0.3, 2.5, spr(l, W("s12", 12))), bend: 0.3});
  }
}

// referências usadas só para conferir medidas
export const _dims = {MIRROR, WIN};
