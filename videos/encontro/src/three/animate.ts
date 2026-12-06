// "Vai sair com a namorada pela primeira vez?" (v4, 1:30): estado de cada frame (determinístico).
import * as THREE from "three";
import {spring} from "remotion";
// @ts-ignore módulo JS
import {setMood, setArm, CoatPhysics, setCoat} from "./professor.js";
// @ts-ignore módulo JS
import {setLimb as setBarberLimb} from "./characters.js";
// @ts-ignore módulo JS
import {setLimb} from "./cast.js";
// @ts-ignore módulo JS
import {REST_X, PROF_X} from "./world.js";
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
const ORDER = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12", "s13", "s14"];
const idx = (id: string) => ORDER.indexOf(id);
const STREET = (id: string) => ["s1", "s2", "s3", "s4", "s5", "s10", "s11", "s12"].includes(id);
const REST = (id: string) => ["s6", "s7", "s8", "s9"].includes(id);
const PROFST = (id: string) => id === "s13" || id === "s14";
const NIGHT = (id: string) => ["s10", "s11", "s12"].includes(id);

export type Pose = {x: number; y: number; z: number; rot: number};
const EXC = {x: 8.0, z: 3.2, scale: 1.9};
const PINK = {x: PROF_X + 8.5, z: 3.2, scale: 2.3};
const CAB_LOCAL = new THREE.Vector3(0.65, 2.25, 0.25); // assento da cabine (local, antes da escala)

function excavatorX(frame: number) {
  const {id, local} = sceneAt(frame);
  if (id === "s2") return lerp(22, EXC.x, 1 - Math.pow(1 - clamp01((local - 5) / 80), 2));
  return EXC.x;
}
function pinkX(frame: number) {
  const {id, local} = sceneAt(frame);
  if (id === "s13") return lerp(PROF_X + 24, PINK.x, 1 - Math.pow(1 - clamp01((local - W("s13", 8) + 6) / 70), 2));
  return PINK.x;
}
function cabSeat(x: number, z: number, scale: number) {
  // escavadeira espelhada em x (escala −S): a frente aponta para −x e os vidros continuam virados para a câmera (+z)
  return new THREE.Vector3(x - CAB_LOCAL.x * scale, CAB_LOCAL.y * scale, z + CAB_LOCAL.z * scale);
}

// ---------- professor ----------
export function profPose(frame: number): Pose & {seated: boolean; scale: number; hidden?: boolean} {
  const {id} = sceneAt(frame);
  if (id === "s1") return {x: 2.4, y: 0, z: 1.8, rot: -0.35, seated: false, scale: 1};
  if (id === "s2" || id === "s3") {
    const seat = cabSeat(excavatorX(frame), EXC.z, EXC.scale);
    return {x: seat.x, y: seat.y - 0.95, z: seat.z, rot: -0.5, seated: true, scale: 0.7};
  }
  if (id === "s4" || id === "s5") return {x: 2.6, y: 0, z: 1.9, rot: -0.6, seated: false, scale: 1};
  if (REST(id)) return {x: REST_X - 2.1, y: -0.1, z: 0, rot: Math.PI / 2, seated: true, scale: 1};
  if (NIGHT(id)) return {x: 1.9, y: 0, z: 0.9, rot: -Math.PI / 2 + 0.45, seated: false, scale: 1};
  return {x: PROF_X + 0.9, y: 0, z: -0.3, rot: 0.25, seated: false, scale: 1};
}
export function gfPose(frame: number): (Pose & {seated: boolean; scale: number}) | null {
  const {id} = sceneAt(frame);
  if (id === "s1" || id === "s2") return null;
  if (id === "s3" || id === "s4" || id === "s5") return {x: 0.9, y: 0, z: -0.35, rot: 0.2, seated: false, scale: 1};
  if (REST(id)) return {x: REST_X + 2.1, y: -0.05, z: 0, rot: -Math.PI / 2, seated: true, scale: 1};
  if (NIGHT(id)) return {x: 0.2, y: 0, z: 0.7, rot: Math.PI / 2 - 0.45, seated: false, scale: 1};
  const seat = cabSeat(pinkX(frame), PINK.z, PINK.scale);
  return {x: seat.x + 0.3, y: seat.y - 0.9, z: seat.z, rot: -0.45, seated: true, scale: 0.75};
}

const coatCache: any[] = [];
let phys: any = null;
function coatAt(frame: number) {
  if (!phys) phys = new CoatPhysics();
  while (coatCache.length <= frame) {
    let out = null;
    for (let i = 0; i < 4; i++) out = phys.step(1 / FPS / 4, {vel: 0, acc: 0, lift: 0, legL: 0, legR: 0});
    coatCache.push(out);
  }
  return coatCache[frame];
}

// ---------- efeitos de tela, fundo e luz ----------
export function screenFx(_frame: number) {
  return {red: 0, white: 0, vhs: 0, sepia: 0};
}
export function background(frame: number) {
  const {id} = sceneAt(frame);
  return NIGHT(id) ? "#1b2550" : REST(id) ? "#2a1a24" : "#cfe3f5";
}
export function keyLight(frame: number) {
  const {id, local} = sceneAt(frame);
  if (id === "s9") return 1 - 0.4 * smooth(L("s9", 20), L("s9", 120), local);
  if (NIGHT(id)) return 0.7;
  if (REST(id)) return 0.85;
  return 1;
}

// ---------- câmera ----------
export type CamPose = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
type Key = [number, V3, number, number, number];
function camKeys(id: string): Key[] {
  const d = cutById[id].dur;
  switch (id) {
    case "s1": return [[0, [0.8, 3.0, 0.6], 22, -8, 10], [d, [1.6, 3.1, 1.2], 12, 6, 8]];
    case "s2": return [[0, [5, 4.5, 1.5], 40, 14, 12], [d, [4.5, 4.8, 1.5], 36, -2, 12]];
    case "s3": return [[0, [2.6, 4.0, 0.6], 22, -10, 10], [d, [2.6, 4.2, 0.6], 24, -4, 12]];
    case "s4": return [[0, [0.5, 6.0, 1.0], 30, -10, 6], [d, [0.5, 5.6, 1.0], 26, 8, 8]];
    case "s5": return [[0, [-9.0, 3.4, 0.2], 17, -6, 8], [d, [-9.2, 3.6, 0.2], 15.5, -14, 8]];
    case "s6": return [[0, [REST_X, 2.8, 0], 17, 6, 12], [d, [REST_X, 3.0, 0], 14, -6, 12]];
    case "s7": return [[0, [REST_X + 0.4, 3.0, 0.2], 11, -4, 8], [d, [REST_X + 0.6, 3.2, 0.2], 12.5, 8, 8]];
    case "s8": return [[0, [REST_X, 2.6, 0], 12, -8, 18], [d, [REST_X, 2.6, 0], 10, 6, 16]];
    case "s9": return [[0, [REST_X, 3.0, -0.6], 18, 0, 14], [d, [REST_X, 3.2, -0.6], 20, 8, 14]];
    case "s10": return [[0, [1.1, 3.0, 0.9], 12, 0, 6], [d, [1.1, 2.6, 1.2], 13, 8, 10]];
    case "s11": return [[0, [1.1, 3.0, 0.9], 10, 6, 6], [d, [1.1, 3.0, 0.9], 9, -2, 6]];
    case "s12": return [[0, [1.1, 2.8, 0.9], 13, -6, 8], [d, [1.1, 2.8, 0.9], 15, 6, 10]];
    case "s13": return [[0, [PROF_X + 4.5, 4.6, 1.5], 42, -8, 12], [d, [PROF_X + 4, 4.8, 1.5], 38, 6, 12]];
    case "s14": {
      const seat = cabSeat(PINK.x, PINK.z, PINK.scale);
      const T: V3 = [seat.x - 0.5, seat.y + 0.6, seat.z + 0.3];
      return [[0, T, 14, 14, 8], [d, T, 11.5, 6, 8]];
    }
  }
  return [[0, [0, 2, 0], 20, 0, 10], [d, [0, 2, 0], 20, 0, 10]];
}
export function cameraAt(frame: number): CamPose {
  const {id, local} = sceneAt(frame);
  const keys = camKeys(id);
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
  if (id === "s2") {
    shakeAt(L("s2", 130), 0.15);
    shakeAt(W("s2", 17), 0.25, 30);
  }
  if (id === "s6") shakeAt(L("s6", 130), 0.12);
  if (id === "s13") shakeAt(W("s13", 18), 0.3, 30);
  return {pos, target: t, fov: 24};
}

// ---------- âncoras ----------
export function anchorAt(name: string, frame: number): V3 | null {
  const p = profPose(frame), g = gfPose(frame);
  switch (name) {
    case "prof.head": return [p.x, p.y + 4.3 * p.scale, p.z];
    case "gf.head": return g ? [g.x, g.y + 4.0, g.z] : [0, 4, 0];
    case "neighbor": return [-9.3, 4.4, -1.2];
    case "roberto": return [REST_X, 3.6, 0];
    case "waiter.head": return [REST_X + 0.2, 4.3, -1.6];
  }
  return null;
}

// ---------- aplica tudo ----------
export function applyFrame(refs: any, frame: number) {
  const {id, local} = sceneAt(frame);
  const P = refs.prof.userData.parts;
  const G = refs.gf.userData.parts;

  refs.skyMat.color.set(NIGHT(id) ? "#22306a" : "#9ccaf2");

  // --- professor ---
  const pp = profPose(frame);
  refs.prof.position.set(pp.x, pp.y, pp.z);
  refs.prof.rotation.y = pp.rot;
  refs.prof.scale.setScalar(pp.scale);
  P.hips[0].rotation.x = P.hips[1].rotation.x = pp.seated ? -1.45 : 0;
  if (id === "s1") P.hips[1].rotation.x = Math.max(0, Math.sin(local * 0.5)) * -0.25;
  const pm = planById[id].moods.prof;
  let mood = pm[0].mood;
  for (const k of pm) if (local >= L(id, k.f)) mood = k.mood;
  setMood(P, mood);
  setCoat(P, coatAt(frame));
  if (pp.seated) P.flaps.L.rotation.x = P.flaps.R.rotation.x = -1.35;
  let armL: any = {raise: 0.08}, armR: any = {raise: 0.08};
  if (id === "s1") armR = {raise: 0.3, forward: 0.6, bend: 1.9 + Math.sin(local * 0.4) * 0.1}; // ajeitando a gravata
  if (pp.seated && (id === "s2" || id === "s3")) armL = armR = {raise: 0.2, forward: 0.9, bend: 0.5};
  if (REST(id)) armL = armR = {raise: 0.15, forward: 0.6, bend: 0.7};
  if (id === "s10") {
    const k = spr(local, W("s10", 9) - 4);
    armR = {raise: 0.2, forward: lerp(0, 1.3, k), bend: 0.15};
  }
  if (id === "s11" || id === "s12") armR = {raise: 0.2, forward: 0.4, bend: 0.2};
  setArm(P.arms[0], armL);
  setArm(P.arms[1], armR);

  // --- namorada ---
  const gp = gfPose(frame);
  refs.gf.visible = !!gp;
  if (gp) {
    refs.gf.position.set(gp.x, gp.y, gp.z);
    refs.gf.rotation.y = gp.rot;
    refs.gf.scale.setScalar(gp.scale);
    G.hips[0].rotation.x = G.hips[1].rotation.x = gp.seated ? -1.45 : 0;
    const gm = planById[id].moods.gf ?? [{f: 0, mood: "feliz"}];
    let m = gm[0].mood;
    for (const k of gm) if (local >= L(id, k.f)) m = k.mood;
    G.face.userData.set(m);
    G.lanyard.visible = id === "s11" && local >= L(id, 60) || id === "s12";
    let aL: any = {raise: 0.12}, aR: any = {raise: 0.12};
    if (gp.seated && !PROFST(id)) aL = aR = {raise: 0.15, forward: 0.6, bend: 0.7};
    if (m === "bravo" && !gp.seated) aL = aR = {raise: 0.45, forward: 0.8, bend: 2.0}; // braços cruzados
    if (id === "s4" || id === "s5") G.hairBack.rotation.x = -0.35 + Math.sin(local * 0.8) * 0.12; // vento do rotor
    else G.hairBack.rotation.x = 0;
    if (PROFST(id)) aR = {raise: 2.2 + Math.sin(local * 0.3) * 0.2, forward: 0, bend: 0.3};
    setLimb(G.arms[0], aL);
    setLimb(G.arms[1], aR);
  }

  // --- portas ---
  refs.herDoor.rotation.y = STREET(id) && idx(id) >= idx("s3") ? -1.2 : 0;
  refs.profDoor.rotation.y = id === "s14" || (id === "s13" && local >= W("s13", 18) + 6) ? -1.2 * (id === "s13" ? spr(local, W("s13", 18) + 6) : 1) : 0;

  // --- escavadeira amarela ---
  const exOn = id === "s2" || id === "s3"; // depois da terraplanagem ela vai embora (não tapa as outras cenas)
  refs.excavator.visible = exOn;
  const E = refs.excavator.userData;
  refs.excavator.position.set(excavatorX(frame), 0, EXC.z);
  refs.excavator.rotation.y = 0;
  refs.excavator.scale.set(-EXC.scale, EXC.scale, EXC.scale);
  E.tracks.children.forEach((c: any) => c.geometry.type === "CylinderGeometry" && (c.rotation.y = -frame * 0.3 * (id === "s2" && local < 90 ? 1 : 0)));
  let boom = -0.7, stick = -1.3;
  if (id === "s2") {
    const k = spr(local, L("s2", 115), 9);
    boom = lerp(-0.7, -1.05, k);
    stick = lerp(-1.3, -0.6, k);
  }
  if (id === "s3") {
    const k = spr(local, 10);
    boom = lerp(-1.05, -0.4, k);
    stick = lerp(-0.6, -1.6, k);
  }
  E.boom.rotation.z = boom;
  E.stick.rotation.z = stick;
  const smash = idx(id) > idx("s2") || (id === "s2" && local >= L("s2", 128));
  refs.mailbox.scale.set(1, smash ? 0.3 : 1, smash ? 1.3 : 1);
  refs.mailbox.position.y = smash ? 1.0 : 1.3;
  // coração de terra na pá (s3)
  refs.dirtHeart.visible = id === "s3";
  if (id === "s3") {
    refs.excavator.updateMatrixWorld(true);
    const hp = new THREE.Vector3();
    E.bucket.getWorldPosition(hp);
    refs.dirtHeart.position.set(hp.x, hp.y + 1.0, hp.z + 0.6);
    refs.dirtHeart.scale.setScalar(spr(local, L("s3", 15)) * 1.6);
    refs.dirtHeart.rotation.y = Math.sin(local * 0.1) * 0.3;
  }

  // --- helicóptero, rosas e notas (s4–s5) ---
  const heliOn = id === "s4" || id === "s5";
  refs.heli.visible = heliOn;
  if (heliOn) {
    const k = id === "s4" ? 1 - Math.pow(1 - clamp01((local - 10) / 70), 2) : 1;
    refs.heli.position.set(-0.8, lerp(20, 10.5, k) + Math.sin(frame * 0.08) * 0.15, 2.2);
    refs.heli.rotation.set(0, 0.25, Math.sin(frame * 0.05) * 0.04);
    refs.heli.userData.rotor.rotation.y = frame * 0.9;
    refs.heli.userData.tailRotor.rotation.x = frame * 1.2;
  }
  refs.roses.forEach((r2: any) => {
    const u = r2.userData;
    const on = id === "s4" && local >= W("s4", 9) || id === "s5";
    r2.visible = on;
    if (!on) return;
    const t = ((frame / 70 + u.o) % 1);
    r2.position.set(-0.8 + u.x, lerp(7.5, 0.2, t), u.z);
    r2.rotation.set(t * 6 + u.s, t * 4, 0);
  });
  refs.notes.forEach((n: any, i: number) => {
    n.visible = id === "s4" && local >= W("s4", 15) - 4;
    if (!n.visible) return;
    const t = ((local / 40 + i / 6) % 1);
    n.position.set(0.6 + Math.sin(t * 6 + i) * 0.5, 10.6 + t * 2.5, 3.6);
    n.lookAt(cameraAt(frame).pos);
  });

  // --- varais e peruca (s5) ---
  const wind = id === "s5" ? clamp01((local - W("s5", 1) + 2) / 1) : 0;
  refs.lines.forEach((Lg: any, li: number) => {
    Lg.userData.clothes.forEach((c: any) => {
      const t0 = W("s5", 1) + li * 4;
      const t = id === "s5" ? Math.max(0, (local - t0) / FPS) : 0;
      const h = c.userData.home, v = c.userData.v;
      c.position.set(h.x + v.x * t * 2.2, h.y + v.y * t - 0.6 * t * t, h.z + v.z * t);
      c.rotation.set(t * 3 + c.userData.s, t * 5, t * 2);
      c.visible = !(idx(id) > idx("s5") && STREET(id)) || false;
      if (idx(id) > idx("s5")) c.visible = false;
    });
  });
  refs.neighbor.visible = id === "s5";
  const N = refs.neighbor.userData;
  const wigOff = id === "s5" && local >= W("s5", 8) - 2;
  N.wig.visible = !wigOff;
  N.face.userData.set(wigOff ? "surpreso" : "feliz");
  refs.flyingWig.visible = wigOff;
  if (wigOff) {
    const t = (local - (W("s5", 8) - 2)) / FPS;
    refs.flyingWig.position.set(-9.3 - 3.0 * t, 3.2 + 2.2 * t - 0.8 * t * t, -1.0 + 0.8 * t);
    refs.flyingWig.rotation.set(t * 4, t * 6, 0);
  }

  // --- restaurante: garçom, Roberto, tablet, moedas, relógio, cadeiras ---
  const Wt = refs.waiter.userData.parts;
  const wOn = REST(id);
  refs.waiter.visible = wOn;
  let wx = REST_X + 0.2, wz = -1.6;
  if (id === "s6" && local < L("s6", 130)) {
    const k = clamp01(local / L("s6", 130));
    wx = lerp(REST_X + 6, REST_X + 0.9, k);
  }
  refs.waiter.position.set(wx, 0, wz);
  refs.waiter.rotation.y = 0;
  Wt.setMood(id === "s9" ? "surpreso" : id === "s8" ? "panico" : "feliz", local);
  Wt.pivot.rotation.x = 0;
  const counting = id === "s8" && local >= L("s8", 160);
  setBarberLimb(Wt.arms[0], {raise: 0.12, forward: id === "s6" && local < L("s6", 130) ? 1.2 : 0, bend: 0.2});
  setBarberLimb(Wt.arms[1], {raise: 0.12, forward: counting ? 0.9 + 0.3 * Math.sin(local * 0.9) : id === "s9" && local > L("s9", 100) ? 1.3 : id === "s6" && local < L("s6", 130) ? 1.2 : 0, bend: counting ? 0.6 : 0.2});
  const lob = refs.lobster.userData.parts;
  const lobOn = (REST(id) && (id !== "s6" || local >= L("s6", 40))) || id === "s14";
  refs.lobster.visible = lobOn;
  if (REST(id)) {
    let lx = REST_X, ly = 1.62;
    if (id === "s6") {
      const k = clamp01((local - L("s6", 40)) / (L("s6", 130) - L("s6", 40)));
      lx = lerp(REST_X + 5.2, REST_X, k);
      ly = lerp(2.2, 1.62, spr(local, L("s6", 130)));
    }
    refs.lobster.position.set(lx, ly, 0);
    refs.lobster.rotation.y = Math.PI / 2;
    refs.lobster.scale.setScalar(0.62);
    lob.tux.visible = false;
    lob.badge.visible = true;
  } else if (id === "s14") {
    const seat = cabSeat(PINK.x, PINK.z, PINK.scale);
    refs.lobster.position.set(seat.x - 1.1, seat.y + 0.7, seat.z + 0.7);
    refs.lobster.rotation.y = 0.35;
    refs.lobster.scale.setScalar(0.55);
    lob.tux.visible = true;
    lob.badge.visible = false;
  }
  lob.claws.forEach((c: any, i: number) => {
    const open = (id === "s6" && local > L("s6", 140)) || id === "s14" ? Math.abs(Math.sin(local * 0.25 + i)) * 0.5 : 0.15;
    c.userData.pivotB.rotation.x = open;
    c.rotation.y = id === "s14" && i === 1 ? Math.sin(local * 0.35) * 0.5 : 0;
    c.rotation.x = id === "s14" && i === 1 ? -0.9 : id === "s7" && i === 0 ? -0.5 : 0;
  });
  lob.head.rotation.y = id === "s6" ? 0.3 * Math.sin(local * 0.15) : 0;
  // tablet (s7)
  refs.tablet.visible = id === "s7";
  if (id === "s7") {
    refs.tablet.position.set(REST_X + 0.5, 2.25, 1.0);
    refs.tablet.rotation.set(-0.2, -0.2, 0);
    refs.setPhoto(Math.floor(local / 12));
  }
  // relógio de parede
  const spin = id === "s7" ? smooth(0, cutById.s7.dur, local) * 2 : id === "s9" ? smooth(L("s9", 10), L("s9", 120), local) * 3.5 : 0;
  refs.clockHands[0].rotation.z = -1.0 - spin * Math.PI * 2 * 12;
  refs.clockHands[1].rotation.z = -2.4 - spin * Math.PI * 2;
  refs.candleFlame.visible = !(id === "s9" && local > L("s9", 60));
  refs.otherChairs.forEach((c: any, i: number) => {
    const k = id === "s9" ? spr(local, L("s9", 40) + i * 10) : 0;
    c.position.copy(c.userData.floor.clone().lerp(c.userData.up, k));
    c.rotation.x = Math.PI * k;
  });
  // moedas (s8–s9)
  const coinsOn = id === "s8" && local >= L("s8", 60) || id === "s9";
  refs.coins.visible = coinsOn;
  if (coinsOn) {
    const n = id === "s9" ? 420 : Math.round(420 * clamp01((local - L("s8", 60)) / 80));
    const m = new THREE.Matrix4();
    for (let i = 0; i < 420; i++) {
      const rp = refs.coinRest[i];
      const vis = i < n;
      m.makeTranslation(REST_X - 0.2 + rp.x, vis ? 1.62 + rp.y : -50, rp.z);
      refs.coins.setMatrixAt(i, m);
    }
    refs.coins.instanceMatrix.needsUpdate = true;
  }

  // --- despedida: cartão, contrato, coffee break (s10–s12) ---
  refs.prof.updateMatrixWorld(true);
  const hand = new THREE.Vector3();
  P.arms[1].userData.grip.getWorldPosition(hand);
  refs.card.visible = id === "s10" && local >= W("s10", 13) - 4 && local < W("s10", 18) - 4;
  if (refs.card.visible) {
    refs.card.position.set(hand.x - 0.2, hand.y + 0.15, hand.z + 0.2);
    refs.card.rotation.set(0, 0.3, 0);
    refs.card.scale.setScalar(spr(local, W("s10", 13) - 4));
  }
  const unfold = id === "s10" ? clamp01((local - (W("s10", 18) - 4)) / 50) * 17 : id === "s11" || id === "s12" ? 17 : 0;
  refs.pages.forEach((pg: any, i: number) => {
    pg.visible = NIGHT(id) && i < unfold;
    if (!pg.visible) return;
    const y = Math.max(0.33, hand.y - 0.1 - i * 0.18);
    const onFloor = hand.y - 0.1 - i * 0.18 < 0.33;
    pg.position.set(hand.x - 0.25 + (onFloor ? (i - 10) * 0.35 : 0), onFloor ? 0.05 : y, hand.z + 0.35 + (onFloor ? 0.6 : 0));
    pg.rotation.set(onFloor ? -Math.PI / 2 : (i % 2 ? 0.5 : -0.5), 0.3, 0);
  });
  refs.coffee.visible = id === "s11" && local >= L("s11", 80) || id === "s12";
  refs.coffee.position.set(2.6, 1.15 + (id === "s11" ? (1 - spr(local, L("s11", 80))) * 2 : 0), 2.4);

  // --- escavadeira rosa (s13–s14) ---
  refs.pinkExcavator.visible = PROFST(id);
  if (PROFST(id)) {
    refs.pinkExcavator.position.set(pinkX(frame), 0, PINK.z);
    refs.pinkExcavator.rotation.y = 0;
    refs.pinkExcavator.scale.set(-PINK.scale, PINK.scale, PINK.scale);
    const Pk = refs.pinkExcavator.userData;
    Pk.boom.rotation.z = -0.7;
    Pk.stick.rotation.z = -1.3;
  }
}
