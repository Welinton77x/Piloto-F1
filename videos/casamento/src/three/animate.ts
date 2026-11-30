// "Vai num casamento pela primeira vez?": estado de cada frame (determinístico). Ações presas às palavras da voz.
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm, CoatPhysics, setCoat} from "./professor.js";
// @ts-ignore módulo JS
import {setBigLimb} from "./gymcast.js";
// @ts-ignore módulo JS
import {CH, TOWER, ALTAR, BEACH_X, LUSTRE, PROF_SEAT, CORO} from "./world.js";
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
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ORDER = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13"];
const after = (id: string, ref: string) => ORDER.indexOf(id) > ORDER.indexOf(ref);

// posições de casamento
const BRIDE = {x: 0.9, z: -8.6, rot: -Math.PI / 2 + 0.35};
const GROOM = {x: -0.9, z: -8.6, rot: Math.PI / 2 - 0.35};
const PRIEST = {x: 0, y: 0.6, z: -11.4};
const CAKE_SPOT = v(-0.9, 0, -8.6);
const CAKE_ASIDE = v(-3.2, 0.3, -10.2);
const DOOR_P = v(0, 0.4, CH.z1 + 0.6);
const SKY_Z = 24;

type Pose = {x: number; y: number; z: number; rot: number; seated?: boolean; hang?: boolean; fly?: boolean};

// ---------- tomadas que dependem de palavras ----------
const s1In = () => W("s1", 6);
const s3Door = () => W("s3", 4), s3Land = () => W("s3", 13), s3Alt = () => W("s3", 12) - 2;
const s5Out = () => W("s5", 11);
const s8B = () => W("s8", 12);
const s11Out = () => W("s11", 4), s11Beach = () => W("s11", 9);
const s12Sky = () => W("s12", 13);
const inSky = (id: string, local: number) => id === "s2" || (id === "s12" && local >= s12Sky()) || id === "s13";
const atBeach = (id: string, local: number) => id === "s11" && local >= s11Beach();

// ---------- Professor ----------
function skyY(id: string, local: number) {
  if (id === "s2") return lerp(32, 18, prog(local, 0, cutById.s2.dur));
  if (id === "s12") return lerp(30, 24, prog(local, s12Sky(), cutById.s12.dur));
  return lerp(24, 19, prog(local, 0, cutById.s13.dur));
}
function profFlight(local: number): THREE.Vector3 {
  // s3: do céu até a porta, depois rasante pelo corredor até o altar
  const a = v(0, 14, SKY_Z), d = DOOR_P, e = v(1.9, 0, -7.4);
  if (local < s3Door()) return a.clone().lerp(d, 1 - Math.pow(1 - prog(local, 0, s3Door()), 1.6));
  const k = prog(local, s3Door(), s3Land());
  const p = d.clone().lerp(e, k);
  p.y = k < 1 ? 0.5 + Math.sin(k * Math.PI) * 0.4 : 0;
  return p;
}
export function profPose(frame: number): Pose | null {
  const {id, local} = sceneAt(frame);
  switch (id) {
    case "s1": {
      const k = prog(local, s1In() - 4, cutById.s1.dur - 10);
      return {x: 0, y: 0, z: lerp(CH.z1 + 2, 5.0, k), rot: Math.PI};
    }
    case "s2": return {x: 0, y: skyY(id, local), z: SKY_Z, rot: 0.3, fly: true};
    case "s3": {
      const p = profFlight(local);
      return {x: p.x, y: p.y, z: p.z, rot: local < s3Door() ? 0.3 : local < s3Land() ? Math.PI : -0.3, fly: local < s3Land()};
    }
    case "s4":
    case "s5": {
      const spin = id === "s5" ? spinAngle(local) : 0;
      return {x: LUSTRE.x + Math.sin(spin) * 0.55, y: LUSTRE.top - 1.25 - 3.35, z: LUSTRE.z + Math.cos(spin) * 0.55, rot: spin, hang: true};
    }
    case "s6":
    case "s7": return {x: PROF_SEAT.x, y: -0.2, z: PROF_SEAT.z + 0.05, rot: Math.PI, seated: true};
    case "s8": return local < s8B() ? null : {x: 0, y: CORO.y, z: 10.0, rot: Math.PI};
    case "s10":
    case "s11": return atBeach(id, local) ? null : {x: 2.2, y: 0.3, z: -9.6, rot: -0.5};
    case "s12": return local < s12Sky() ? {x: -0.8, y: 0, z: -6.0, rot: Math.PI / 2 - 0.4} : {x: -2.2, y: skyY(id, local), z: SKY_Z, rot: 0.25, fly: true};
    case "s13": return {x: -2.2, y: skyY(id, local), z: SKY_Z, rot: 0.25, fly: true};
  }
  return null;
}
function spinAngle(local: number) {
  const t = local / FPS;
  return 0.9 * t * t + 2.5 * t; // acelera
}

// ---------- noivos, padre, padrinhos ----------
function couplePose(frame: number, who: "bride" | "groom"): Pose | null {
  const {id, local} = sceneAt(frame);
  const base = who === "bride" ? BRIDE : GROOM;
  if (id === "s1" && local < s1In()) return null;
  if (id === "s3" && who === "groom" && local >= s3Land() - 2) return {x: -2.3, y: 0, z: -8.0, rot: Math.PI / 2, seated: false};
  if (id === "s8" && who === "bride") return {x: base.x, y: 0, z: base.z, rot: Math.PI};
  if (id === "s10" || (id === "s11" && local < 3)) return {x: who === "bride" ? 0.6 : -0.6, y: 0, z: -7.6, rot: 0};
  if (id === "s11") {
    if (atBeach(id, local)) {
      const k = prog(local, s11Beach(), W("s11", 11));
      return {x: BEACH_X + (who === "bride" ? 0.65 : -0.65), y: lerp(9, 0.75, k * k), z: -0.95, rot: 0, seated: true};
    }
    const k = prog(local, 2, s11Out());
    const start = v(who === "bride" ? 0.6 : -0.6, 0, -7.6), door = v(who === "bride" ? 0.5 : -0.5, 2.2, CH.z1 + 0.5), out = v((who === "bride" ? 4.5 : 3.5), 15, 34);
    const p = local < s11Out() ? start.clone().lerp(door, k) : door.clone().lerp(out, prog(local, s11Out(), s11Beach()));
    if (local < s11Out()) p.y = 0.2 + Math.sin(k * Math.PI) * 2.6 + k * 2.0;
    return {x: p.x, y: p.y, z: p.z, rot: 0, fly: true};
  }
  if (id === "s12" || id === "s13") return null;
  return {x: base.x, y: 0, z: base.z, rot: base.rot};
}
function priestPose(frame: number): Pose | null {
  const {id, local} = sceneAt(frame);
  if (id === "s1" && local < s1In()) return null;
  if (id === "s9") return {x: 0.2, y: 1.3, z: -5.0, rot: 0.2};
  if (id === "s12") return local < s12Sky() ? {x: 0.8, y: 0, z: -6.0, rot: -Math.PI / 2 + 0.4} : {x: 2.2, y: skyY(id, local) - 0.6, z: SKY_Z, rot: -0.25, fly: true};
  if (id === "s13") return {x: 2.2, y: skyY(id, local) - 0.6, z: SKY_Z, rot: -0.25, fly: true};
  if (id === "s11" && atBeach(id, local)) return null;
  return {x: PRIEST.x, y: PRIEST.y, z: PRIEST.z, rot: 0};
}

// ---------- jaleco ----------
const coatCache: any[] = [];
let phys: any = null;
function coatAt(frame: number) {
  if (!phys) phys = new CoatPhysics();
  while (coatCache.length <= frame) {
    const {id, local} = sceneAt(coatCache.length);
    let m = {vel: 0, acc: 0, lift: 0, legL: 0, legR: 0};
    if (id === "s1" && local > s1In()) m = {vel: 1.1, acc: 0, lift: 0, legL: Math.sin(local * 0.45), legR: -Math.sin(local * 0.45)};
    if (id === "s2" || id === "s12" || id === "s13") m = {vel: -0.6, acc: 0, lift: 0.7, legL: 0, legR: 0};
    if (id === "s3" && local < s3Land()) m = {vel: 2.2, acc: 0, lift: 0.5, legL: 0, legR: 0};
    if (id === "s5") m = {vel: 2.8, acc: 0, lift: 1, legL: 0, legR: 0};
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
  if (id === "s4") {
    const s = local - W("s4", 28);
    if (s >= 0 && s < 8) white = 0.8 * (1 - s / 8);
  }
  if (id === "s11") {
    const s = local - 2;
    if (s >= 0 && s < 6) white = 0.5 * (1 - s / 6);
  }
  return {red: 0, white, vhs: 0, sepia: 0};
}
export function background(frame: number) {
  const {id, local} = sceneAt(frame);
  return atBeach(id, local) ? "#8fd3ff" : "#bfe1fa";
}
export function keyLight(_frame: number) {
  return 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
const ALTAR_VIEW = (tz: number, r: number, ty = 2.4): V3 => [0, ty, tz]; // olhando a entrada a partir do altar (az 180)
function camKeys(id: string, local: number, frame: number): Key[] {
  const d = cutById[id].dur;
  switch (id) {
    case "s1": {
      if (local < s1In()) return [[0, [3.2, 8.8, CH.z1], 60, 18, 4], [s1In(), [3.2, 8.8, CH.z1], 56, 12, 4]];
      return [[s1In(), [0, 2.6, 4.5], 13.5, 180, 12], [d, [0, 2.6, 4.5], 12.5, 186, 12]];
    }
    case "s2": {
      const y = skyY(id, local);
      return [[0, [0, y + 3.2, SKY_Z], 27, 58, 2], [d, [0, y + 3.2, SKY_Z], 25, 42, 2]];
    }
    case "s3": {
      if (local < s3Door()) return [[0, [0, 6.5, CH.z1 + 3], 36, 10, 4], [s3Door(), [0, 4.5, CH.z1 + 3], 32, 4, 4]];
      if (local < s3Alt()) return [[s3Door(), [0, 2.0, 2.5], 14.5, 180, 4], [s3Alt(), [0, 2.0, 0.5], 13.5, 176, 4]];
      return [[s3Alt(), [-0.3, 3.5, -9.0], 16, 0, 5], [d, [-0.3, 3.5, -9.0], 15, 4, 5]];
    }
    case "s4": return [[0, [0, 5.2, 0.4], 11.5, 0, 6], [d, [0, 5.2, 0.4], 10.5, 6, 6]];
    case "s5": {
      if (local < s5Out()) return [[0, [0, 5.2, 0.4], 11.5, 4, 6], [s5Out(), [0, 5.2, 0.4], 12.5, -4, 6]];
      return [[s5Out(), [5.0, 9.0, CH.z1 + 1], 34, -18, 6], [d, [6.5, 12.0, TOWER.bell[2]], 26, -22, 4]];
    }
    case "s6": return [[0, [1.1, 2.0, PROF_SEAT.z], 9.6, 166, 8], [d, [1.1, 2.0, PROF_SEAT.z], 9.0, 174, 8]];
    case "s7": return [[0, [0, 2.2, 3.0], 16, 180, 10], [d, [0, 2.2, 3.0], 15, 176, 10]];
    case "s8": {
      if (local < s8B()) return [[0, [0.6, 2.8, -8.6], 13.5, 0, 6], [s8B(), [0.4, 3.2, -8.0], 13, 4, 6]];
      return [[s8B(), [0, 4.8, 6.0], 14.5, 180, 0], [d, [0, 4.4, 2.0], 14.5, 180, 2]];
    }
    case "s9": return [[0, [0, 3.0, -5.6], 13.5, 0, 4], [d, [0, 3.0, -5.6], 12.5, 6, 4]];
    case "s10": return [[0, [0.6, 2.4, -8.8], 15.5, 4, 6], [d, [0.6, 2.4, -8.8], 14.5, 0, 6]];
    case "s11": {
      if (local < s11Out()) return [[0, [0, 2.6, -3.0], 14, 0, 4], [s11Out(), [0, 3.0, 0], 14, 0, 4]];
      if (local < s11Beach()) return [[s11Out(), [1.5, 7.0, CH.z1 + 6], 34, 6, 4], [s11Beach(), [2.5, 9.0, CH.z1 + 10], 34, 10, 4]];
      return [[s11Beach(), [BEACH_X, 2.4, -1], 15, 0, 6], [d, [BEACH_X, 2.4, -1], 14, 4, 6]];
    }
    case "s12": {
      if (local < s12Sky()) return [[0, [0, 2.6, -6.0], 12.5, 0, 4], [s12Sky(), [0, 2.6, -6.0], 11.5, 4, 4]];
      const y = skyY(id, local);
      return [[s12Sky(), [0, y + 3.0, SKY_Z], 30, 14, 2], [d, [0, y + 3.0, SKY_Z], 29, 10, 2]];
    }
    case "s13": {
      const y = skyY(id, local);
      return [[0, [0, y + 3.0, SKY_Z], 29, 10, 2], [d, [0, y + 3.0, SKY_Z], 27, 4, 2]];
    }
  }
  return [[0, [0, 2, 0], 20, 0, 10], [d, [0, 2, 0], 20, 0, 10]];
}
export function cameraAt(frame: number): CamPose {
  const {id, local} = sceneAt(frame);
  const keys = camKeys(id, local, frame);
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
  if (id === "s3") shakeAt(s3Land(), 0.2, 20);
  if (id === "s11") shakeAt(2, 0.35, 26);
  if (id === "s5" && local >= W("s5", 19)) shakeAt(W("s5", 19), 0.15, 20);
  return {pos, target: t, fov: 24};
}

// ---------- âncoras ----------
export function anchorAt(name: string, frame: number): V3 | null {
  if (name === "prof.head") {
    const p = profPose(frame);
    return p ? [p.x, p.y + 4.3, p.z] : [0, 4, 0];
  }
  if (name === "priest") {
    const p = priestPose(frame);
    return p ? [p.x, p.y + 4.0, p.z] : [0, 4, 0];
  }
  if (name === "bride") {
    const p = couplePose(frame, "bride");
    return p ? [p.x, p.y + 4.0, p.z] : [0, 4, 0];
  }
  return null;
}

// ---------- aplica tudo ----------
const tmp = v(0, 0, 0);
function placePerson(o: any, p: Pose | null, mood = "feliz") {
  o.visible = !!p;
  if (!p) return;
  o.position.set(p.x, p.y, p.z);
  o.rotation.set(0, p.rot, 0);
  const P = o.userData.parts;
  P.hips.forEach((h: any) => (h.rotation.x = p.seated ? -1.45 : 0));
  P.face.userData.set(mood);
}
export function applyFrame(refs: any, frame: number) {
  const {id, local} = sceneAt(frame);
  const sky = inSky(id, local), beach = atBeach(id, local);

  // --- Professor ---
  const P = refs.prof.userData.parts;
  const pp = profPose(frame);
  refs.prof.visible = !!pp;
  if (pp) {
    refs.prof.position.set(pp.x, pp.y, pp.z);
    refs.prof.rotation.set(0, pp.rot, 0);
    let mood = "feliz";
    if (id === "s3" && local >= s3Land()) mood = "surpreso";
    if (id === "s5") mood = "surpreso";
    if (id === "s12" && local < s12Sky()) mood = local >= W("s12", 6) ? "surpreso" : "feliz";
    setMood(P, mood);
    setCoat(P, coatAt(frame));
    const walking = id === "s1" && local > s1In() && local < cutById.s1.dur - 10;
    const leg = walking ? Math.sin(local * 0.45) * 0.45 : 0;
    P.hips[0].rotation.x = pp.seated ? -1.45 : pp.fly ? 0.25 : pp.hang ? 0.15 * Math.sin(local * 0.2) : leg;
    P.hips[1].rotation.x = pp.seated ? -1.45 : pp.fly ? -0.15 : pp.hang ? -0.15 * Math.sin(local * 0.2) : -leg;
    if (pp.seated) P.flaps.L.rotation.x = P.flaps.R.rotation.x = -1.35;
    let aL: any = {raise: 0.08, forward: walking ? -leg : 0, bend: walking ? 0.2 : 0};
    let aR: any = {raise: 0.08, forward: walking ? leg : 0, bend: walking ? 0.2 : 0};
    if (pp.fly) aL = aR = {raise: 2.6, forward: 0.2, bend: 0.3}; // segurando as cordas
    if (pp.hang) {
      aL = {raise: 2.95, forward: 0.1, bend: 0.05};
      aR = id === "s4" ? {raise: 0.25, forward: 1.35, bend: 1.15} : {raise: 2.95, forward: 0.1, bend: 0.05}; // selfie
    }
    if (id === "s6" || id === "s7") {
      aR = {raise: 0.2, forward: 0.9, bend: 1.6 + Math.abs(Math.sin(local * 0.5)) * 0.5}; // come pipoca
      aL = {raise: 0.2, forward: 0.7, bend: 0.7};
    }
    if (id === "s8" && local >= s8B()) {
      const k = spr(local, W("s8", 15) - 4);
      aL = aR = {raise: lerp(2.4, 0.6, k), forward: lerp(0.4, 1.6, k), bend: 0.2}; // lança a rede
    }
    if (id === "s10" || id === "s11") aR = {raise: 0.3, forward: 1.1, bend: 0.3};
    if (id === "s12" && local < s12Sky()) aR = {raise: 0.25, forward: lerp(0.2, 1.0, smooth(W("s12", 6), W("s12", 9), local)), bend: 0.4};
    if (id === "s13") {
      const kp = spr(local, W("s13", 5) - 3);
      aR = {raise: lerp(2.6, 2.0, kp), forward: lerp(0.2, 0.9, kp), bend: 0.1, point: kp > 0.3};
    }
    setArm(P.arms[0], aL);
    setArm(P.arms[1], aR);
  }

  // --- paraquedas (Professor e padre) ---
  const chuteOn = pp && (id === "s2" || (id === "s3" && local < s3Door()) || sky);
  refs.parachute.visible = !!chuteOn || (id === "s3" && local >= s3Door());
  if (chuteOn && pp) {
    refs.parachute.position.set(pp.x, pp.y, pp.z);
    refs.parachute.rotation.set(Math.sin(local * 0.06) * 0.06, 0, Math.sin(local * 0.05) * 0.08);
    refs.parachute.scale.set(1, 1, 1);
  } else if (id === "s3") {
    // ficou murcho na porta
    refs.parachute.position.set(0, 0, CH.z1 + 1.8);
    refs.parachute.rotation.set(0, 0, 0);
    refs.parachute.scale.set(1, 0.08, 1);
  }
  const pr = priestPose(frame);
  refs.parachute2.visible = !!pr?.fly;
  if (pr?.fly) {
    refs.parachute2.position.set(pr.x, pr.y, pr.z);
    refs.parachute2.rotation.set(0, 0, Math.sin(local * 0.05 + 1) * 0.08);
  }

  // --- bolo de 14 andares ---
  refs.cake.visible = !(id === "s1") && (!sky || id === "s2") && !beach;
  if (refs.cake.visible) {
    if ((id === "s2" || (id === "s3" && local < s3Land())) && pp) {
      refs.prof.updateMatrixWorld(true);
      const back = v(0, 0.8, -0.75).applyMatrix4(refs.prof.matrixWorld);
      refs.cake.position.copy(back);
      refs.cake.rotation.set(0, pp.rot, 0);
      refs.cake.scale.setScalar(0.85);
    } else if (id === "s3") {
      refs.cake.position.copy(CAKE_SPOT);
      refs.cake.position.y = Math.abs(Math.sin((local - s3Land()) * 0.4)) * 0.4 * Math.exp(-(local - s3Land()) / 8);
      refs.cake.rotation.set(0, 0, 0);
      refs.cake.scale.setScalar(0.85);
    } else {
      refs.cake.position.copy(CAKE_ASIDE);
      refs.cake.rotation.set(0, 0, 0);
      refs.cake.scale.setScalar(0.85);
    }
  }

  // --- noivos, padre, padrinhos ---
  const surprised = (id === "s3" && local >= s3Land()) || id === "s5" || id === "s9" || (id === "s11" && !beach);
  const bp = couplePose(frame, "bride"), gp = couplePose(frame, "groom");
  placePerson(refs.bride, bp, surprised ? "surpreso" : "feliz");
  placePerson(refs.groom, gp, surprised ? "surpreso" : "feliz");
  const B = refs.bride.userData.parts, Gm = refs.groom.userData.parts;
  // véu: some depois que voa (s5)
  const veilGone = after(id, "s5") || (id === "s5" && local >= s5Out() - 2);
  B.veil.visible = !veilGone;
  // buquê: na mão até ser jogado (s8)
  B.bouquet.visible = !(after(id, "s8") || (id === "s8" && local >= W("s8", 4)));
  for (const [Pp, side] of [[B, 1], [Gm, -1]] as const) {
    setBigLimb(Pp.arms[0], {raise: 0.15, forward: 0.5, bend: 0.9});
    setBigLimb(Pp.arms[1], {raise: 0.15, forward: 0.5, bend: 0.9});
  }
  if (id === "s8" && bp) {
    const k = spr(local, W("s8", 2));
    setBigLimb(B.arms[0], {raise: lerp(0.15, 2.8, k), forward: 0, bend: 0.2});
    setBigLimb(B.arms[1], {raise: lerp(0.15, 2.8, k), forward: 0, bend: 0.2});
  }
  if ((id === "s11" && !beach) || (beach && local > W("s11", 11))) {
    for (const Pp of [B, Gm]) {
      setBigLimb(Pp.arms[0], {raise: 2.5, bend: 0.3});
      setBigLimb(Pp.arms[1], {raise: 2.5, bend: 0.3});
    }
  }
  const PR = refs.priest.userData.parts;
  placePerson(refs.priest, pr, surprised ? "surpreso" : "feliz");
  if (pr) {
    PR.bible.visible = !pr.fly;
    setBigLimb(PR.arms[0], {raise: 0.2, forward: 0.9, bend: 0.8});
    setBigLimb(PR.arms[1], {raise: 0.2, forward: 0.9, bend: 0.8});
    if (id === "s3" && local >= s3Land()) setBigLimb(PR.arms[1], {raise: 0.3, forward: 2.2, bend: 2.3}); // ajeita os óculos
    if (pr.fly) {
      setBigLimb(PR.arms[0], {raise: 2.6, bend: 0.3});
      setBigLimb(PR.arms[1], id === "s13" && local > W("s13", 10) ? {raise: 2.2, forward: 0.6, bend: 1.6} : {raise: 2.6, bend: 0.3});
    }
    if (id === "s12" && !pr.fly) setBigLimb(PR.arms[1], {raise: 0.25, forward: lerp(1.0, 0.3, smooth(W("s12", 6), W("s12", 9), local)), bend: 0.3});
    if (id === "s9") refs.priest.rotation.z = Math.sin(local * 0.08) * 0.15;
    else refs.priest.rotation.z = 0;
  }
  const inBag = id === "s9";
  placePerson(refs.bestMan, beach || sky || (id === "s12") || (id === "s1" && local < s1In()) ? null : inBag ? {x: -0.9, y: 1.0, z: -5.3, rot: 0.7} : {x: -2.7, y: 0, z: -8.0, rot: 0.45}, surprised ? "surpreso" : "feliz");
  placePerson(refs.bridesmaid, beach || sky || (id === "s12") || (id === "s1" && local < s1In()) ? null : inBag ? {x: 0.95, y: 0.9, z: -4.7, rot: -0.6} : {x: 2.7, y: 0, z: -8.0, rot: -0.45}, surprised ? "surpreso" : "feliz");
  refs.bestMan.rotation.z = inBag ? 0.5 : 0;
  refs.bridesmaid.rotation.z = inBag ? -0.45 : 0;

  // --- convidados ---
  const guestsOn = !sky && !beach && !(id === "s1" && local < s1In()) && !(id === "s11" && local >= s11Out());
  refs.guests.forEach((g: any, i: number) => {
    g.visible = guestsOn;
    if (!guestsOn) return;
    const Pg = g.userData.parts;
    Pg.face.userData.set(surprised || id === "s7" ? "surpreso" : "feliz");
    Pg.glasses.visible = id === "s7" && local >= W("s7", 9) - 2 + (i % 5) * 2;
    const munch = id === "s7" && local >= W("s7", 9);
    setBigLimb(Pg.arms[0], {raise: 0.15, forward: munch ? 0.9 : 0.6, bend: munch ? 1.4 + Math.abs(Math.sin(local * 0.4 + i)) * 0.4 : 0.8});
    setBigLimb(Pg.arms[1], {raise: 0.15, forward: 0.6, bend: 0.8});
    g.position.y = g.userData.base.y + (id === "s7" ? 0 : 0);
  });

  // --- lustre ---
  const LB = refs.lustre.userData.body;
  LB.rotation.y = id === "s5" ? spinAngle(local) : 0;
  refs.lustre.rotation.z = id === "s4" ? Math.sin(local * 0.12) * 0.05 : 0;
  // celular e flash (s4)
  refs.phone.visible = id === "s4";
  if (id === "s4") {
    refs.prof.updateMatrixWorld(true);
    P.arms[1].userData.grip.getWorldPosition(tmp);
    refs.phone.position.copy(tmp);
    refs.phone.rotation.set(0.15, Math.PI, 0);
    refs.phone.scale.setScalar(1.8);
  }
  // vento no giro
  refs.wind.forEach((w: any) => {
    w.visible = id === "s5" && local < s5Out();
    if (!w.visible) return;
    const a = w.userData.o * Math.PI * 2 + local * 0.35;
    const r = 2.2 + w.userData.o * 2.5;
    w.position.set(Math.cos(a) * r, 3.0 + w.userData.o * 3, LUSTRE.z + Math.sin(a) * r);
    w.rotation.y = -a;
  });
  // véu voando até o sino
  refs.flyVeil.visible = id === "s5" && local >= s5Out() - 2;
  if (refs.flyVeil.visible) {
    const k = prog(local, s5Out() - 2, W("s5", 18) + 4);
    const p0 = v(BRIDE.x, 3.6, BRIDE.z), p1 = v(0, 4.0, CH.z1 + 2), p2 = v(...(TOWER.bell as V3));
    const p = k < 0.5 ? p0.clone().lerp(p1, k / 0.5) : p1.clone().lerp(p2, (k - 0.5) / 0.5);
    if (k < 0.5) p.y += Math.sin((k / 0.5) * Math.PI) * 1.5;
    refs.flyVeil.position.copy(p);
    refs.flyVeil.rotation.set(Math.sin(local * 0.3) * 0.6, local * 0.2, Math.cos(local * 0.25) * 0.5);
  }
  refs.bell.rotation.z = id === "s5" && local >= W("s5", 18) ? Math.sin((local - W("s5", 18)) * 0.35) * 0.5 * Math.exp(-(local - W("s5", 18)) / 40) : 0;

  // --- pipoqueira e mar de pipoca ---
  refs.popcorn.visible = id === "s6" || id === "s7";
  refs.popcorn.position.set(0.3, 0, PROF_SEAT.z - 0.2);
  refs.popcorn.rotation.y = Math.PI / 2;
  refs.popcorn.userData.pops.forEach((p: any) => {
    const t = ((local / 14 + p.userData.o) % 1);
    p.position.y = 1.25 + Math.abs(Math.sin(t * Math.PI)) * 0.75;
  });
  const level = id === "s7" ? smooth(W("s7", 2), W("s7", 7), local) * 0.9 : 0;
  refs.popSea.visible = level > 0.01;
  if (refs.popSea.visible) {
    const m = new THREE.Matrix4();
    refs.popPts.forEach((pt: any, i: number) => {
      m.makeTranslation(pt.x, (pt.y - 1) * 0.5 + level * (0.6 + pt.y * 0.4), pt.z);
      refs.popSea.setMatrixAt(i, m);
    });
    refs.popSea.instanceMatrix.needsUpdate = true;
  }

  // --- buquê e rede ---
  const bq = refs.bouquet;
  bq.visible = (id === "s8" && local >= W("s8", 4)) || id === "s9";
  const net = refs.net;
  net.visible = (id === "s8" && local >= W("s8", 15) - 2) || id === "s9";
  refs.netRope.visible = id === "s9";
  if (id === "s8") {
    const meet = v(0, 5.2, -1.0);
    const kb = prog(local, W("s8", 4), W("s8", 20));
    const b0 = v(BRIDE.x, 3.6, BRIDE.z);
    const pB = b0.clone().lerp(meet, kb);
    pB.y += Math.sin(kb * Math.PI) * 1.8;
    const kn = prog(local, W("s8", 15) - 2, W("s8", 20));
    const n0 = v(0, CORO.y + 2.0, 9.0);
    const caught = local >= W("s8", 20);
    const end = v(0, 3.4, -5.0);
    const kd = prog(local, W("s8", 20), cutById.s8.dur);
    const pN = caught ? meet.clone().lerp(end, kd) : n0.clone().lerp(meet, kn);
    bq.position.copy(caught ? pN : pB);
    bq.rotation.set(local * 0.3, 0, local * 0.2);
    net.position.copy(pN);
    net.scale.setScalar(lerp(0.25, 1, Math.min(1, kn * 1.4)));
    net.rotation.set(0, local * 0.05, 0);
  }
  if (id === "s9") {
    const sw = Math.sin(local * 0.08) * 0.25;
    net.position.set(sw, 3.4, -5.0);
    net.scale.setScalar(1);
    bq.position.set(0.3 + sw, 2.8, -4.4);
    const topY = 3.4 + 2.3;
    refs.netRope.position.set(sw * 0.5, (topY + CH.H - 0.35) / 2, -5.0);
    refs.netRope.scale.set(1, CH.H - 0.35 - topY, 1);
    refs.priest.position.x += sw;
    refs.bestMan.position.x += sw;
    refs.bridesmaid.position.x += sw;
  }

  // --- canhão e arroz ---
  refs.cannon.visible = id === "s10" || (id === "s11" && !beach);
  refs.cannon.position.set(0, 0.3, -10.4);
  refs.cannon.userData.barrel.rotation.x = -0.12 - (id === "s11" ? Math.exp(-local / 6) * 0.3 * (local > 2 ? 1 : 0) : 0);
  const riceOn = id === "s11" && local >= 2 && !beach;
  refs.rice.visible = riceOn;
  if (riceOn) {
    const t = (local - 2) / FPS;
    const m = new THREE.Matrix4();
    refs.riceV.forEach((rv: any, i: number) => {
      const p = v(rv.x * t * 1.5, 1.6 + rv.y * t * 1.2 - 2.0 * t * t, -8.6 + rv.z * t * 0.9);
      p.y = Math.max(0.05, p.y);
      m.makeTranslation(p.x, p.y, p.z);
      refs.rice.setMatrixAt(i, m);
    });
    refs.rice.instanceMatrix.needsUpdate = true;
  }

  // --- convite (s12) ---
  refs.invite.visible = id === "s12" && local < s12Sky() && local >= W("s12", 4);
  if (refs.invite.visible && pr && pp) {
    refs.priest.updateMatrixWorld(true);
    refs.prof.updateMatrixWorld(true);
    const a = v(0, 0, 0), b = v(0, 0, 0);
    PR.arms[1].userData.grip.getWorldPosition(a);
    P.arms[1].userData.grip.getWorldPosition(b);
    refs.invite.position.copy(a.lerp(b, smooth(W("s12", 6), W("s12", 9), local)));
    refs.invite.rotation.set(-0.3, 0, 0);
  }

  // --- câmera do lado do altar: ninguém atrás dela nem colado na lente ---
  const cam = cameraAt(frame);
  const lookingOut = cam.pos.z < cam.target.z - 2;
  for (const o of [refs.bride, refs.groom, refs.priest, refs.bestMan, refs.bridesmaid, refs.cake]) {
    if (!o.visible) continue;
    const near = o.position.distanceTo(cam.pos) < 1.6;
    if (near || (lookingOut && o.position.z < cam.target.z - 1.5)) o.visible = false; // entre a câmera e o alvo
  }
}
