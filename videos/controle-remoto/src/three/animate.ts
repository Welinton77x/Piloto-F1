// "Perdeu o controle remoto?": estado de cada frame (determinístico). Ações presas às palavras da voz.
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm, CoatPhysics, setCoat} from "./professor.js";
// @ts-ignore módulo JS
import {SOFA, TV, TABLE, ALM, FARM, KIT, CLOCK, FRIDGE} from "./world.js";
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

const SEAT_X = SOFA.seats[2];
const SEAT_Z = SOFA.z + 0.2;
const STAND = {x: SEAT_X, z: -2.2};

type Pose = {x: number; y: number; z: number; rot: number; seated?: boolean};
const s5Farm = () => W("s5", 17);
const s7Mug = () => W("s7", 13);
const s12Zoom = () => W("s12", 2);
const setOf = (id: string, local: number) => {
  if (id === "s3") return "alm";
  if (id === "s5" && local >= s5Farm()) return "farm";
  if (["s6", "s7", "s8", "s9"].includes(id)) return "kit";
  return "sala";
};

// ---------- Professor ----------
export function profPose(frame: number): Pose | null {
  const {id, local} = sceneAt(frame);
  switch (id) {
    case "s1":
    case "s2":
    case "s13":
      return {x: SEAT_X, y: -0.2, z: SEAT_Z, rot: 0, seated: true};
    case "s3": return null;
    case "s4": {
      const k = spr(local, 0, 14);
      return {x: SEAT_X, y: lerp(-0.2, 0, k), z: lerp(SEAT_Z, STAND.z, k), rot: 0, seated: k < 0.5};
    }
    case "s5": return local < s5Farm() ? {x: STAND.x, y: 0, z: STAND.z, rot: 0.9} : {x: FARM + 1.3, y: 0, z: 0.2, rot: -0.35};
    case "s6":
    case "s7": return {x: CLOCK.x + 1.3, y: 0, z: -3.3, rot: 0.2};
    case "s8":
    case "s9": return {x: KIT + 0.9, y: 0, z: -1.2, rot: Math.PI / 2 - 0.55};
    case "s10":
    case "s11":
    case "s12": return {x: -1.2, y: 0, z: -0.35, rot: 0.75};
  }
  return null;
}

// ---------- jaleco (parado: só balança de leve) ----------
const coatCache: any[] = [];
let phys: any = null;
function coatAt(frame: number) {
  if (!phys) phys = new CoatPhysics();
  while (coatCache.length <= frame) {
    const {id, local} = sceneAt(coatCache.length);
    let m = {vel: 0, acc: 0, lift: 0, legL: 0, legR: 0};
    if (id === "s5" && local >= s5Farm()) m = {vel: 0.6, acc: 0, lift: 0.2, legL: 0, legR: 0}; // vento da fazenda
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
  if (id === "s5") {
    const s = local - s5Farm();
    if (s >= 0 && s < 8) white = 0.7 * (1 - s / 8);
  }
  return {red: 0, white, vhs: 0, sepia: 0};
}
export function background(frame: number) {
  const {id, local} = sceneAt(frame);
  const s = setOf(id, local);
  return s === "alm" ? "#4f95cc" : s === "farm" ? "#ffb36b" : s === "kit" ? "#d8f0e6" : "#f4e4c8";
}
export function keyLight(frame: number) {
  const {id, local} = sceneAt(frame);
  return setOf(id, local) === "alm" ? 0.85 : 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
function camKeys(id: string, local: number): Key[] {
  const d = cutById[id].dur;
  const sofa: V3 = [SEAT_X - 0.5, 2.4, SEAT_Z + 0.6];
  switch (id) {
    case "s1": return [[0, [0.6, 2.6, -2.8], 17, 8, 7], [d, sofa, 12.5, -4, 6]];
    case "s2": {
      const a = W("s2", 9);
      if (local < a) return [[0, sofa, 12.5, -4, 6], [a, sofa, 12, -8, 6]];
      return [[a, [SEAT_X - 0.9, 1.8, SEAT_Z + 0.4], 9.5, -12, 8], [d, [SEAT_X - 0.9, 1.6, SEAT_Z + 0.4], 8.5, -16, 9]];
    }
    case "s3": return [[0, [ALM + 0.4, 4.6, -1.0], 21, -6, 4], [d, [ALM + 0.4, 4.0, -1.0], 18.5, 6, 6]];
    case "s4": return [[0, [STAND.x - 0.2, 2.7, STAND.z], 13, 0, 5], [d, [STAND.x - 0.2, 2.8, STAND.z], 11, -6, 5]];
    case "s5": {
      const a = W("s5", 2);
      if (local < a) return [[0, [STAND.x - 0.2, 2.8, STAND.z], 11, -6, 5], [a, [STAND.x - 0.2, 2.8, STAND.z], 11, -6, 5]];
      if (local < s5Farm()) return [[a, [TV.x - 0.2, TV.y - 0.1, TV.z - 0.35], 12.5, -62, 3], [s5Farm(), [TV.x - 0.2, TV.y - 0.1, TV.z - 0.35], 11.5, -58, 3]];
      return [[s5Farm(), [FARM, 2.8, 0], 16, 2, 5], [d, [FARM, 2.6, 0], 14, -6, 5]];
    }
    case "s6": return [[0, [CLOCK.x + 0.7, 3.2, -4.3], 15, 14, 5], [d, [CLOCK.x + 0.7, 3.3, -4.3], 13.5, 8, 5]];
    case "s7": {
      if (local < s7Mug()) return [[0, [CLOCK.x + 0.7, 3.2, -4.0], 14, 6, 5], [s7Mug(), [CLOCK.x + 0.7, 3.0, -4.0], 13, 0, 5]];
      return [[s7Mug(), [KIT - 1.0, 2.3, 0.9], 5.6, 10, 8], [d, [KIT - 1.0, 2.4, 0.9], 5.0, 4, 8]];
    }
    case "s8": return [[0, [KIT + 2.4, 2.4, -2.4], 18.5, 6, 6], [d, [KIT + 2.4, 2.4, -2.4], 17, 0, 6]];
    case "s9": return [[0, [KIT + 2.4, 2.4, -2.4], 17, 0, 6], [d, [KIT + 2.5, 2.3, -2.2], 15.5, -6, 6]];
    case "s10": return [[0, [-0.2, 2.4, -0.9], 13.5, 6, 6], [d, [-0.2, 2.4, -0.9], 12.5, 2, 6]];
    case "s11": return [[0, [-0.2, 2.3, -0.9], 12.5, 2, 6], [d, [-0.2, 2.3, -0.9], 11.5, -4, 6]];
    case "s12": {
      if (local < s12Zoom()) return [[0, [-0.6, 2.4, -0.6], 12, 0, 6], [s12Zoom(), [-0.6, 2.4, -0.6], 11.5, 0, 6]];
      return [[s12Zoom(), [-0.7, 3.1, -0.35], 7.5, 36, 4], [d, [-0.7, 3.2, -0.35], 6.8, 42, 4]];
    }
    case "s13": return [[0, [SEAT_X - 1.0, 2.5, SEAT_Z + 0.6], 13, 0, 6], [d, [SEAT_X - 1.0, 2.5, SEAT_Z + 0.6], 12, 4, 6]];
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
  if (id === "s4") shakeAt(W("s4", 9), 0.12, 18);
  if (id === "s9") shakeAt(W("s9", 4), 0.1, 16);
  return {pos, target: t, fov: 24};
}

// ---------- âncoras ----------
const sockPose = (): V3 => [TABLE.x + 0.55, TABLE.y, TABLE.z - 0.42];
export function anchorAt(name: string, frame: number): V3 | null {
  if (name === "prof.head") {
    const p = profPose(frame);
    if (!p) return [ALM + 0.4, 4.0, 0.2];
    return [p.x, p.y + (p.seated ? 3.9 : 4.3), p.z];
  }
  if (name === "sock") {
    const s = sockPose();
    return [s[0], s[1] + 2.1, s[2]];
  }
  return null;
}

// ---------- aplica tudo ----------
const tmp = v(0, 0, 0);
const q = new THREE.Quaternion();
function holdIn(obj: any, arm: any, root: any, flip = Math.PI / 2) {
  root.updateMatrixWorld(true);
  arm.userData.grip.getWorldPosition(tmp);
  arm.userData.grip.getWorldQuaternion(q);
  obj.position.copy(tmp);
  obj.quaternion.copy(q);
  obj.rotateX(flip);
}
export function applyFrame(refs: any, frame: number) {
  const {id, local} = sceneAt(frame);
  const where = setOf(id, local);

  // --- Professor ---
  const P = refs.prof.userData.parts;
  const pp = profPose(frame);
  refs.prof.visible = !!pp;
  P.body.rotation.set(0, 0, 0);
  if (pp) {
    refs.prof.position.set(pp.x, pp.y, pp.z);
    refs.prof.rotation.set(0, pp.rot, 0);
    let mood = "feliz";
    if (id === "s1") mood = local < W("s1", 7) ? "surpreso" : "feliz";
    if (id === "s2" && local >= W("s2", 13)) mood = "surpreso";
    if (id === "s4" && local >= W("s4", 9)) mood = "surpreso";
    if (id === "s5") mood = "surpreso";
    if (id === "s7" || id === "s9") mood = "surpreso";
    if (id === "s11" && local >= W("s11", 9)) mood = "surpreso";
    if (id === "s12") mood = local >= W("s12", 6) ? "surpreso" : "feliz";
    setMood(P, mood);
    setCoat(P, coatAt(frame));
    P.hips[0].rotation.x = P.hips[1].rotation.x = pp.seated ? -1.45 : 0;
    P.flaps.L.rotation.x = P.flaps.R.rotation.x = pp.seated ? -1.35 : 0;
    // braço esquerdo (arms[0]) sempre segura o controle; o direito (arms[1]) faz as ações
    let aL: any = pp.seated ? {raise: 0.15, forward: 0.9, bend: 0.5} : {raise: 0.12, forward: 0.5, bend: 0.9};
    let aR: any = pp.seated ? {raise: 0.15, forward: 0.9, bend: 0.5} : {raise: 0.1, forward: 0.1, bend: 0.2};
    if (id === "s1" && local < W("s1", 7)) aR = {raise: 0.9, forward: 0.4, bend: 1.0}; // procurando
    if (id === "s2" && local >= W("s2", 11) - 4) {
      const k = smooth(W("s2", 11) - 4, W("s2", 17), local);
      P.body.rotation.z = lerp(0, 0.42, k); // inclina para o lado da fresta
      P.body.position.y = 0;
      aR = {raise: lerp(0.15, 0.55, k), forward: lerp(0.9, 0.15, k), bend: 0};
    }
    if (id === "s4" && local >= W("s4", 9) - 3) {
      const k = spr(local, W("s4", 9) - 3);
      aL = {raise: 0.3, forward: lerp(0.5, 1.5, k), bend: lerp(0.9, 2.1, k)};
      aR = {raise: 0.3, forward: lerp(0.1, 1.5, k), bend: lerp(0.2, 2.1, k)}; // mãos em concha na boca
    }
    if (id === "s5" && local < s5Farm()) aR = {raise: 0.3, forward: 1.3, bend: 0.2, point: true};
    if (id === "s5" && local >= s5Farm()) aR = {raise: 0.6, forward: 0.3, bend: 0.4};
    if (id === "s6") {
      const k = smooth(W("s6", 7), W("s6", 10), local);
      aR = {raise: lerp(0.1, 2.5, k), forward: lerp(0.1, -0.3, k), bend: lerp(0.2, 0.3, k)}; // estica o braço até o relógio
    }
    if (id === "s7") aR = {raise: 0.2, forward: 1.1, bend: 1.1}; // olha as pilhas na mão
    if (id === "s8" || id === "s9") aR = {raise: 0.15, forward: lerp(0.3, 1.5, smooth(W("s8", 9), W("s8", 11), id === "s8" ? local : 999)), bend: 0.1};
    if (id === "s11") {
      const give = smooth(W("s11", 6), W("s11", 8), local) * (1 - smooth(W("s11", 9), W("s11", 10), local));
      aR = {raise: 0.15, forward: lerp(0.3, 1.4, give), bend: lerp(0.4, 0.2, give)};
      if (local >= W("s11", 13)) {
        const press = Math.abs(Math.sin((local - W("s11", 13)) * 0.35));
        aR = {raise: 0.1, forward: 1.15 + press * 0.25, bend: 0.6};
      }
    }
    if (id === "s12" && local >= W("s12", 3) - 4) {
      const k = spr(local, W("s12", 3) - 4);
      aL = {raise: 0.2, forward: lerp(0.5, 1.8, k), bend: lerp(0.9, 1.3, k)}; // mostra o controle
    }
    if (id === "s13") {
      const kp = spr(local, W("s13", 5) - 3);
      aR = {raise: lerp(0.15, 2.0, kp), forward: lerp(0.9, 0.9, kp), bend: 0.1, point: kp > 0.3};
    }
    setArm(P.arms[0], aL);
    setArm(P.arms[1], aR);
  }

  // --- controle remoto na mão esquerda (o tempo todo) ---
  refs.remote.visible = !!pp;
  if (pp) holdIn(refs.remote, P.arms[0], refs.prof);
  refs.remote.scale.setScalar(1.3);
  // --- celular (s8–s9) ---
  refs.phone.visible = !!pp && (id === "s8" || id === "s9");
  if (refs.phone.visible) holdIn(refs.phone, P.arms[1], refs.prof, 0);
  // --- chapéu de palha (fazenda) ---
  refs.hat.visible = where === "farm";
  if (refs.hat.visible) {
    refs.prof.updateMatrixWorld(true);
    P.head.getWorldPosition(tmp);
    refs.hat.position.copy(tmp).add(v(0, 0.55, 0));
    refs.hat.rotation.set(0, pp ? pp.rot : 0, 0.08);
  }

  // --- gêmeo malvado ---
  refs.twin.visible = where === "farm";
  if (refs.twin.visible) {
    const TP = refs.twin.userData.parts;
    const k = spr(local, W("s5", 24) - 6);
    refs.twin.position.set(FARM - 1.5, 0, lerp(-3.0, -0.6, k));
    refs.twin.rotation.set(0, 0.45, 0);
    setMood(TP, "bravo");
    setArm(TP.arms[0], {raise: 0.2, forward: 0.4, bend: 1.4});
    const tw = local >= W("s5", 25) ? Math.sin((local - W("s5", 25)) * 0.5) * 0.15 : 0;
    setArm(TP.arms[1], {raise: 0.25, forward: lerp(0.1, 2.0, k), bend: lerp(0.2, 2.25 + tw, k)}); // enrola o bigode
  }

  // --- TV ---
  const TVU = refs.tv.userData;
  let st = "off";
  if (id === "s5" && local >= W("s5", 2)) st = local < W("s5", 7) ? "bars" : "novela";
  if (id === "s12" || id === "s13") st = "cozinha";
  if (id === "s10" || id === "s11") st = "novela";
  TVU.scr.material.map = TVU.states[st];
  TVU.scr.material.needsUpdate = true;

  // --- Almofadistão ---
  const arm = refs.giantArm;
  arm.visible = id === "s3";
  if (arm.visible) {
    const k = smooth(0, W("s3", 4), local);
    arm.position.set(ALM + 2.6, lerp(17, 6.2, k) + Math.sin(local * 0.15) * 0.15, -2);
    arm.rotation.set(0, 0, Math.sin(local * 0.1) * 0.05);
  }
  refs.guard.visible = id === "s3";
  if (id === "s3") {
    const k = spr(local, W("s3", 11) - 3);
    refs.guard.position.set(ALM + 0.4, Math.abs(Math.sin(local * 0.25)) * 0.12 * (local < W("s3", 11) ? 0 : 1), 0.2);
    refs.guard.rotation.set(0, lerp(0.5, 0.15, k), 0);
    refs.almBar.rotation.z = local >= W("s3", 16) ? lerp(0, 1.3, spr(local, W("s3", 16))) : 0;
  }
  refs.crumbs.forEach((c: any, i: number) => {
    const f0 = W("s3", 14) + i * 5;
    c.visible = id === "s3" && local >= f0;
    if (!c.visible) return;
    const t = (local - f0) / FPS;
    c.position.set(ALM + 2.0 - i * 0.55, Math.max(0.18, 4.4 - 9 * t * t), 0.9 + i * 0.1);
    c.rotation.set(t * 4 + i, i, 0);
  });

  // --- relógio, pilhas, pássaro, vapor (cozinha) ---
  const frozen = id === "s7" || id === "s8" || id === "s9";
  let minutes = 2 * 60 + 58.5 + (id === "s6" ? local / FPS / 6 : 0);
  if (id === "s6" && local >= W("s6", 13)) minutes = 2 * 60 + 58.5 + W("s6", 13) / FPS / 6;
  if (id === "s7") minutes = local < W("s7", 2) ? 2 * 60 + 59.4 + smooth(0, W("s7", 2), local) * 0.6 : 180;
  if (frozen && id !== "s7") minutes = 180;
  refs.clock.minH.rotation.z = -((minutes % 60) / 60) * Math.PI * 2;
  refs.clock.hourH.rotation.z = -((minutes / 60) / 12) * Math.PI * 2;
  refs.batteries.forEach((b: any, i: number) => {
    const f0 = W("s6", 9) + i * 4;
    b.visible = (id === "s6" && local >= f0) || id === "s7";
    if (!b.visible || !pp) return;
    refs.prof.updateMatrixWorld(true);
    P.arms[1].userData.grip.getWorldPosition(tmp);
    const hand = tmp.clone().add(v(i * 0.18 - 0.09, 0, 0));
    const from = v(CLOCK.x + i * 0.2 - 0.1, CLOCK.y - 0.2, CLOCK.z + 0.4);
    const k = id === "s7" ? 1 : prog(local, f0, f0 + 14);
    b.position.copy(from.clone().lerp(hand, k));
    b.position.y += Math.sin(k * Math.PI) * 0.8;
    b.rotation.set(k * 6 + i, 0, k * 3);
  });
  const timeStop = (id === "s7" && local >= W("s7", 2)) || id === "s8" || id === "s9";
  const tb = timeStop ? (id === "s7" ? W("s7", 2) : 0) : local;
  refs.bird.position.x = 0.3 + (((tb * 0.03) % 3) - 1.5); // local da cozinha
  refs.bird.position.y = 3.4 + Math.sin(tb * 0.2) * 0.15;
  const wing = timeStop ? 0.5 : Math.sin(local * 0.9) * 0.8;
  refs.bird.userData.wingL.rotation.x = wing;
  refs.bird.userData.wingR.rotation.x = -wing;
  refs.steam.forEach((s: any) => {
    s.visible = where === "kit";
    const t = ((tb / 40 + s.userData.o) % 1);
    s.position.set(refs.mugPos.x + Math.sin(t * 9 + s.userData.o * 6) * 0.08, refs.mugPos.y + t * 0.9, refs.mugPos.z);
    s.scale.setScalar(0.6 + t * 0.9);
    s.material.opacity = 0.75 * (1 - t * 0.7);
  });

  // --- geladeira e pizza ---
  const FU = refs.fridge.userData;
  const ch = id === "s9" ? local : -1;
  const iceK = id === "s9" ? spr(local, W("s9", 4)) : 0;
  let col = "#f4f6f8";
  if (ch >= W("s9", 1) && ch < W("s9", 4)) col = ["#ff6b6b", "#6be07b", "#9b8cff", "#ffd21f"][Math.floor((ch - W("s9", 1)) / 4) % 4];
  if (iceK > 0) col = "#bfe6ff";
  FU.bodyM.color.set(col);
  FU.ice.visible = iceK > 0.02;
  FU.ice.scale.set(1, iceK, 1);
  const open = id === "s9" ? spr(local, W("s9", 8) - 4, 14) : 0;
  FU.bottom.rotation.y = open * 1.9;
  FU.glow.visible = open > 0.05;
  const pz = refs.pizza;
  pz.visible = id === "s9" && local >= W("s9", 8);
  if (pz.visible) {
    const k = prog(local, W("s9", 8), W("s9", 21));
    pz.position.set(FRIDGE.x - 0.3 - k * 0.5, 0, lerp(-4.0, -1.5, k));
    pz.rotation.set(0, -0.35, 0);
    pz.scale.setScalar(1.2);
    const walking = k > 0 && k < 1;
    pz.userData.legs[0].rotation.x = walking ? Math.sin(local * 0.6) * 0.6 : 0;
    pz.userData.legs[1].rotation.x = walking ? -Math.sin(local * 0.6) * 0.6 : 0;
    pz.userData.body.position.y = walking ? Math.abs(Math.sin(local * 0.6)) * 0.08 : 0;
    const up = spr(local, W("s9", 25) - 3);
    pz.userData.card.position.set(0.85, lerp(1.05, 1.9, up), 0.25 + up * 0.1);
    pz.userData.arms[1].rotation.z = lerp(0.5, 2.2, up);
    pz.userData.arms[0].rotation.z = -0.5 - Math.sin(local * 0.3) * 0.2 * (k >= 1 ? 1 : 0);
  }

  // --- meia sem par, mesinha, dignidade ---
  const sockOn = id === "s10" || id === "s11" || id === "s13";
  const ks = id === "s10" ? spr(local, W("s10", 12) - 3) : 1;
  refs.sock.visible = sockOn && ks > 0.01;
  refs.sock.userData.foot.visible = id !== "s13"; // sentada no sofá: pé escondido na almofada
  refs.desk.visible = (id === "s10" || id === "s11") && ks > 0.01;
  const SA = refs.sock.userData.arms;
  SA[0].rotation.set(0, 0, -0.35);
  SA[1].rotation.set(0, 0, 0.35);
  if (refs.sock.visible) {
    if (id === "s13") {
      refs.sock.position.set(SEAT_X - 1.9, SOFA.seatY - 0.05, SOFA.z + 0.25);
      refs.sock.rotation.set(0, 0.1, 0);
      refs.sock.scale.setScalar(1.0);
      SA[1].rotation.set(-1.2, 0, 0.2); // segura o celular
    } else {
      const s = sockPose();
      refs.sock.position.set(s[0], s[1], s[2]);
      refs.sock.rotation.set(0, -0.35, 0);
      refs.sock.scale.setScalar(0.95 * ks);
      if (id === "s11" && local < W("s11", 5)) SA[0].rotation.set(0, 0, -0.35 - 1.6 - Math.sin(local * 0.3) * 0.5); // aponta para tudo
      if (id === "s11" && local >= W("s11", 8)) SA[1].rotation.set(-0.9, 0, 0.3); // recebe a caixa
    }
  }
  refs.desk.scale.setScalar(Math.max(0.01, ks));
  const DU = refs.desk.userData;
  const btnK = id === "s11" ? spr(local, W("s11", 12)) : 0;
  DU.btn.visible = btnK > 0.02;
  DU.btn.scale.setScalar(Math.max(0.01, btnK));
  DU.cap.position.y = id === "s11" && local >= W("s11", 14) ? 0.08 - Math.abs(Math.sin((local - W("s11", 14)) * 0.35)) * 0.05 : 0.08;
  const dg = refs.dignity;
  dg.visible = id === "s11" && local >= W("s11", 6) - 2 && local < W("s11", 12) + 4;
  if (dg.visible && pp) {
    refs.prof.updateMatrixWorld(true);
    refs.sock.updateMatrixWorld(true);
    P.arms[1].userData.grip.getWorldPosition(tmp);
    const a = tmp.clone();
    SA[1].userData.grip.getWorldPosition(tmp);
    const b = tmp.clone();
    const k = smooth(W("s11", 8), W("s11", 9), local);
    const p = a.clone().lerp(b, k);
    p.y += Math.sin(k * Math.PI) * 0.6;
    const drop = prog(local, W("s11", 10), W("s11", 12));
    p.y -= drop * 1.1;
    dg.position.copy(p);
    dg.rotation.set(0, 0.6, 0);
    dg.scale.setScalar(1 - drop * 0.3);
  }
  refs.sockPhone.visible = id === "s13";
  if (id === "s13") holdIn(refs.sockPhone, SA[1], refs.sock, 0);
}
