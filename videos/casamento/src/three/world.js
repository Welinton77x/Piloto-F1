// Igreja (frente para +z): nave x ∈ [−6, 6], z ∈ [−14, 12]; altar no fundo (z < −9); coro sobre a entrada.
// Telhado de duas águas com a cumeeira ao longo de z, apoiado no topo das paredes laterais; as paredes da
// frente e do fundo sobem em triângulo (oitão) até a cumeeira. Por dentro: forro de madeira em "V" + tesouras.
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, at} from "./professor.js";
import {canvasTex, makePhone} from "./gymcast.js";
import {makePerson, HAIRS, HAIR_COLORS, SHIRTS, SKINS} from "./people.js";
import {makeBride, makeGroom, makePriest, makeBestMan, makeBridesmaid, add3DGlasses, makeParachute, makeCake, makeChandelier, makePopcornCart, makeCannon, makeNetBag, makeBell, makeInvite, makeBouquet} from "./wedcast.js";

export const CH = {x: 6.0, z0: -14, z1: 12, H: 8, rise: 4.5, T: 0.4};
export const DOOR = {w: 3.6, h: 4.0};
export const CORO = {z0: 8.8, z1: 11.9, y: 4.2};
export const TOWER = {x0: 6.4, x1: 9.8, z0: 9.0, z1: 12.6, h: 12, bell: [8.1, 14.4, 10.8]};
export const ALTAR = {z: -12.6, step1: -9, step2: -11};
export const BEACH_X = 300;
export const LUSTRE = {x: 0, z: 0, top: CH.H - 0.2};
export const PEW_ROWS = 10;
export const pewZ = (r) => 8.0 - r * 1.6;
export const PROF_SEAT = {x: 1.95, z: pewZ(7)}; // 1ª fileira (mais perto do altar): ninguém na frente dele

const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const slab = (x0, x1, y0, y1, z0, z1, c, o) => at(box(x1 - x0, y1 - y0, z1 - z0, c, o), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const noShadowCast = (o) => o.traverse((m) => (m.castShadow = false));

function endWall(holes, color) {
  const {x, H, rise} = CH;
  const s = new THREE.Shape();
  s.moveTo(-x - 0.2, 0); s.lineTo(x + 0.2, 0); s.lineTo(x + 0.2, H); s.lineTo(0, H + rise + 0.15); s.lineTo(-x - 0.2, H); s.closePath();
  if (holes) {
    const d = new THREE.Path();
    const r = DOOR.w / 2, yb = DOOR.h - r;
    d.moveTo(-r, 0); d.lineTo(r, 0); d.lineTo(r, yb); d.absarc(0, yb, r, 0, Math.PI, false); d.lineTo(-r, 0);
    s.holes.push(d);
    const rose = new THREE.Path();
    rose.absarc(0, 7.2, 1.2, 0, Math.PI * 2, true);
    s.holes.push(rose);
  }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: CH.T, bevelEnabled: false}), mat(color));
  m.receiveShadow = true;
  return m;
}
function sideWall(color) {
  const {z0, z1, H} = CH;
  const s = new THREE.Shape();
  s.moveTo(z0 - 0.4, 0); s.lineTo(z1 + 0.4, 0); s.lineTo(z1 + 0.4, H); s.lineTo(z0 - 0.4, H); s.closePath();
  for (const wz of [-10, -5, 0, 5]) {
    const p = new THREE.Path();
    p.moveTo(wz - 0.7, 2.6); p.lineTo(wz + 0.7, 2.6); p.lineTo(wz + 0.7, 5.6); p.quadraticCurveTo(wz + 0.7, 6.3, wz, 6.6); p.quadraticCurveTo(wz - 0.7, 6.3, wz - 0.7, 5.6); p.lineTo(wz - 0.7, 2.6);
    s.holes.push(p);
  }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: CH.T, bevelEnabled: false}), mat(color));
  m.receiveShadow = true;
  return m;
}
function stainedGlass(seed) {
  const tex = canvasTex(128, 320, (c) => {
    const cols = ["#e8412c", "#2f7df6", "#ffd21f", "#7be07b", "#9b5de5", "#ff9f1c"];
    for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) {
      c.fillStyle = cols[(i + j * 2 + seed) % cols.length];
      c.fillRect(i * 43, j * 40, 43, 40);
    }
    c.strokeStyle = "#2a2a2a";
    c.lineWidth = 5;
    for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(0, j * 40); c.lineTo(128, j * 40); c.stroke(); }
    for (let i = 0; i <= 3; i++) { c.beginPath(); c.moveTo(i * 43, 0); c.lineTo(i * 43, 320); c.stroke(); }
  });
  return new THREE.MeshStandardMaterial({map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.55, side: THREE.DoubleSide});
}

function buildChurch(world, refs) {
  const G = new THREE.Group();
  world.add(G);
  const {x, z0, z1, H, rise, T} = CH;
  const wallC = "#f6efe2";
  // piso de pedra + tapete vermelho
  const floorTex = canvasTex(256, 256, (c) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.fillStyle = (i + j) % 2 ? "#d9d2c3" : "#cbc2b0";
      c.fillRect(i * 64, j * 64, 64, 64);
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(6, 13);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2 * x + 0.8, 0.2, z1 - z0 + 0.8), new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.8}));
  floor.position.set(0, -0.1, (z0 + z1) / 2);
  floor.receiveShadow = true;
  G.add(floor);
  G.add(slab(-0.95, 0.95, 0, 0.03, ALTAR.step1, z1, "#b3122b"));
  for (const s of [-1, 1]) G.add(slab(s * 0.95 - 0.05, s * 0.95 + 0.05, 0, 0.035, ALTAR.step1, z1, "#d4a537"));
  // paredes
  const front = endWall(true, wallC);
  front.position.z = z1;
  G.add(front);
  const back = endWall(false, wallC);
  back.position.z = z0 - T;
  G.add(back);
  for (const s of [-1, 1]) {
    const w = sideWall(wallC);
    w.rotation.y = -Math.PI / 2;
    w.position.x = s > 0 ? x + T : -x;
    G.add(w);
    for (const wz of [-10, -5, 0, 5]) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.0), stainedGlass(wz + 11 + s));
      g.position.set(s * (x + T / 2), 4.6, wz);
      g.rotation.y = Math.PI / 2;
      G.add(g);
    }
  }
  const rose = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), stainedGlass(3));
  rose.position.set(0, 7.2, z1 + T / 2);
  G.add(rose);
  // rodapé e cornija internos
  for (const s of [-1, 1]) G.add(slab(s * x - 0.05, s * x + 0.05, 0, 0.6, z0, z1, "#c9a46a"));
  // telhado de duas águas (cumeeira em z): telha por fora, forro de madeira por dentro
  const half = x + T, slope = Math.atan2(rise, half), sl = Math.hypot(rise, half) + 0.9, len = z1 - z0 + 1.4;
  const roofG = new THREE.Group();
  roofG.position.set(0, H, (z0 + z1) / 2);
  G.add(roofG);
  for (const s of [-1, 1]) {
    for (const [th, off, col] of [[0.24, 0.12, "#b0412a"], [0.1, -0.06, "#8a5a3a"]]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(sl, th, len), mat(col));
      r.rotation.z = -s * slope;
      // meio da água + deslocamento na normal (telha para fora, forro para dentro) + metade do beiral
      r.position.set(s * (half / 2 + off * Math.sin(slope) + 0.45 * Math.cos(slope)), rise / 2 + off * Math.cos(slope) - 0.45 * Math.sin(slope), 0);
      r.receiveShadow = true;
      roofG.add(r);
    }
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, len + 0.1, 12), mat("#8e3320"));
  ridge.rotation.x = Math.PI / 2;
  ridge.position.y = rise + 0.3;
  roofG.add(ridge);
  noShadowCast(roofG);
  for (const s of [-1, 1]) G.add(slab(s > 0 ? x - 0.1 : -x - T, s > 0 ? x + T : -x + 0.1, H, H + 0.4, z0 - T, z1 + T, "#6b4128")); // frechal: fecha a fresta entre parede e telhado
  // tesouras de madeira: linha (viga) + pendural, a cada 5 m
  for (const bz of [-10, -5, 0, 5]) {
    G.add(slab(-x, x, H - 0.35, H, bz - 0.18, bz + 0.18, "#6b4128"));
    G.add(slab(-0.15, 0.15, H, H + rise - 0.2, bz - 0.15, bz + 0.15, "#6b4128"));
  }
  // altar: degraus, mesa, cruz, velas, flores
  G.add(slab(-x, x, 0, 0.3, z0, ALTAR.step1, "#e9e1d0"));
  G.add(slab(-x, x, 0.3, 0.6, z0, ALTAR.step2, "#e2d8c4"));
  G.add(slab(-1.6, 1.6, 0.6, 1.65, ALTAR.z - 0.6, ALTAR.z + 0.6, "#ffffff"));
  G.add(slab(-1.65, 1.65, 1.62, 1.7, ALTAR.z - 0.65, ALTAR.z + 0.65, "#d4a537", {metal: 0.8}));
  G.add(slab(-0.18, 0.18, 3.6, 7.4, z0 + 0.02, z0 + 0.2, "#d4a537", {metal: 0.8}));
  G.add(slab(-1.2, 1.2, 6.0, 6.36, z0 + 0.02, z0 + 0.2, "#d4a537", {metal: 0.8}));
  for (const s of [-1, 1]) {
    G.add(at(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 12), "#fffaf2"), s * 1.2, 2.05, ALTAR.z));
    G.add(at(sphere(0.07, "#ffd27a", {emissive: "#ffb02e", ei: 1.5}), s * 1.2, 2.47, ALTAR.z));
    const vase = new THREE.Group();
    vase.position.set(s * 3.6, 0.6, -10.6);
    vase.add(at(mesh(new THREE.CylinderGeometry(0.35, 0.25, 1.0, 16), "#d4a537", {metal: 0.8}), 0, 0.5, 0));
    for (let i = 0; i < 9; i++) vase.add(at(sphere(0.22, ["#ffffff", "#ff9fb8", "#ffd1dc"][i % 3]), Math.cos(i) * 0.35, 1.25 + (i % 3) * 0.2, Math.sin(i) * 0.35));
    G.add(vase);
  }
  // bancos
  for (let r = 0; r < PEW_ROWS; r++) for (const s of [-1, 1]) {
    const pz = pewZ(r), x0 = s > 0 ? 1.25 : -5.55, x1 = s > 0 ? 5.55 : -1.25;
    G.add(slab(x0, x1, 0.68, 0.8, pz - 0.28, pz + 0.28, "#8a5a3a"));
    G.add(slab(x0, x1, 0.8, 1.75, pz + 0.3, pz + 0.42, "#7a4c30"));
    for (const ex of [x0, x1]) G.add(slab(ex - 0.06, ex + 0.06, 0, 1.75, pz - 0.3, pz + 0.42, "#6b4128"));
  }
  // coro (mezanino sobre a entrada) com guarda-corpo, colunas e órgão
  G.add(slab(-x, x, CORO.y - 0.3, CORO.y, CORO.z0, CORO.z1, "#8a5a3a"));
  G.add(slab(-x, x, CORO.y + 0.95, CORO.y + 1.05, CORO.z0, CORO.z0 + 0.12, "#6b4128"));
  for (let i = 0; i <= 12; i++) G.add(slab(-x + i * 1.0 - 0.04, -x + i * 1.0 + 0.04, CORO.y, CORO.y + 0.95, CORO.z0, CORO.z0 + 0.08, "#6b4128"));
  for (const sx of [-3.2, 3.2]) G.add(at(mesh(new THREE.CylinderGeometry(0.22, 0.25, CORO.y - 0.3, 16), "#e9e1d0"), sx, (CORO.y - 0.3) / 2, CORO.z0 + 0.2));
  for (let i = 0; i < 10; i++) {
    const side = i < 5 ? -1 : 1, k = i % 5;
    const hgt = 1.2 + (4 - k) * 0.35;
    G.add(at(mesh(new THREE.CylinderGeometry(0.13, 0.13, hgt, 14), "#d4a537", {metal: 0.85, rough: 0.25}), side * (2.0 + k * 0.38), CORO.y + hgt / 2, CORO.z1 - 0.35));
  }
  noShadowCast(G);
  // torre do sino (ao lado da fachada)
  const Tw = TOWER;
  const tw = new THREE.Group();
  world.add(tw);
  tw.add(slab(Tw.x0, Tw.x1, 0, Tw.h, Tw.z0, Tw.z1, wallC));
  tw.add(slab(Tw.x0 - 0.1, Tw.x1 + 0.1, Tw.h - 0.2, Tw.h, Tw.z0 - 0.1, Tw.z1 + 0.1, "#d9c9b0"));
  for (const [px, pz] of [[Tw.x0, Tw.z0], [Tw.x1 - 0.5, Tw.z0], [Tw.x0, Tw.z1 - 0.5], [Tw.x1 - 0.5, Tw.z1 - 0.5]]) tw.add(slab(px, px + 0.5, Tw.h, Tw.h + 2.6, pz, pz + 0.5, wallC));
  tw.add(slab(Tw.x0 - 0.15, Tw.x1 + 0.15, Tw.h + 2.6, Tw.h + 3.0, Tw.z0 - 0.15, Tw.z1 + 0.15, "#d9c9b0"));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(((Tw.x1 - Tw.x0) / 2 + 0.25) * Math.SQRT2, 3.6, 4), mat("#b0412a"));
  cone.rotation.y = Math.PI / 4;
  cone.position.set((Tw.x0 + Tw.x1) / 2, Tw.h + 3.0 + 1.8, (Tw.z0 + Tw.z1) / 2);
  tw.add(cone);
  const cx = (Tw.x0 + Tw.x1) / 2, cz = (Tw.z0 + Tw.z1) / 2, cy = Tw.h + 6.6;
  tw.add(slab(cx - 0.08, cx + 0.08, cy, cy + 1.4, cz - 0.08, cz + 0.08, "#d4a537", {metal: 0.8}));
  tw.add(slab(cx - 0.45, cx + 0.45, cy + 0.85, cy + 1.0, cz - 0.08, cz + 0.08, "#d4a537", {metal: 0.8}));
  for (const wy of [3.5, 7.5]) tw.add(slab(cx - 0.5, cx + 0.5, wy, wy + 1.6, Tw.z1, Tw.z1 + 0.05, "#5a4a3a"));
  refs.bell = makeBell();
  refs.bell.position.set(...Tw.bell);
  tw.add(refs.bell);
  noShadowCast(tw);
  // portas de madeira (abertas para fora)
  refs.doors = [-1, 1].map((s) => {
    const pv = new THREE.Group();
    pv.position.set(s * DOOR.w / 2, 0, z1 + T);
    pv.add(at(rbox(DOOR.w / 2, 3.2, 0.12, 0.04, "#6b4128"), -s * DOOR.w / 4, 1.6, 0));
    pv.rotation.y = s * 1.3;
    world.add(pv);
    return pv;
  });
  // praça
  world.add(slab(-40, 40, -0.12, 0, z1 + T, 45, "#d9d2c3"));
  world.add(slab(-60, 60, -0.14, -0.02, -40, 80, "#7cc46a"));
  world.add(slab(-DOOR.w / 2 - 0.6, DOOR.w / 2 + 0.6, 0, 0.18, z1 + T, z1 + T + 1.4, "#e9e1d0"));
  for (const tx of [-14, 14]) {
    world.add(at(mesh(new THREE.CylinderGeometry(0.25, 0.3, 2.6, 10), "#7a4c30"), tx, 1.3, 20));
    world.add(at(sphere(1.8, "#4f9a4a"), tx, 3.6, 20));
  }
}

function buildBeach(world, refs) {
  const B = new THREE.Group();
  B.position.x = BEACH_X;
  world.add(B);
  B.add(slab(-30, 30, -0.2, 0, -10, 6, "#f2dca0"));
  const sea = new THREE.Mesh(new THREE.BoxGeometry(80, 0.2, 40), new THREE.MeshStandardMaterial({color: "#2fa8e0", roughness: 0.2, metalness: 0.1}));
  sea.position.set(0, -0.25, -28);
  B.add(sea);
  refs.palms = [-3.2, 3.2].map((px) => {
    const p = new THREE.Group();
    p.position.set(px, 0, -1);
    for (let i = 0; i < 8; i++) p.add(at(mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.7, 10), i % 2 ? "#8a5a3a" : "#a0703a"), Math.sin(i * 0.25) * 0.3 * (px > 0 ? -1 : 1), 0.35 + i * 0.68, 0));
    for (let k = 0; k < 6; k++) {
      const leaf = at(mesh(new THREE.BoxGeometry(2.4, 0.06, 0.6), "#4f9a4a"), Math.cos(k) * 1.0, 5.6, Math.sin(k) * 1.0);
      leaf.rotation.set(0, -k, -0.45);
      p.add(leaf);
    }
    B.add(p);
    return p;
  });
  // rede de dormir (curva entre as palmeiras)
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push(new THREE.Vector3(-2.9 + t * 5.8, 2.6 - Math.sin(Math.PI * t) * 1.3, -1));
  }
  const ham = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.7, 12), new THREE.MeshStandardMaterial({color: "#ff7aa8", side: THREE.DoubleSide}));
  ham.scale.z = 0.35;
  ham.position.z = -0.65;
  B.add(ham);
  const sun = at(sphere(2.2, "#fff2a0", {emissive: "#ffe27a", ei: 1.2}), 10, 12, -40);
  B.add(sun);
}

export function buildWorld() {
  const world = new THREE.Group();
  const refs = {};
  buildChurch(world, refs);
  buildBeach(world, refs);
  // personagens
  refs.prof = makeProfessor({pose: "idle", mood: "feliz"});
  world.add(refs.prof);
  refs.bride = makeBride();
  refs.groom = makeGroom();
  refs.priest = makePriest();
  refs.bestMan = makeBestMan();
  refs.bridesmaid = makeBridesmaid();
  for (const c of [refs.bride, refs.groom, refs.priest, refs.bestMan, refs.bridesmaid]) world.add(c);
  // convidados sentados (2 por lado, fileiras 1..7; fica um lugar livre para o Professor na fileira 3)
  refs.guests = [];
  let n = 0;
  for (let r = 1; r <= 7; r++) for (const sx of [-3.9, -1.95, 1.95, 3.9]) {
    if (r === 7 && sx === 1.95) continue; // lugar do Professor
    const g = makePerson({shirt: SHIRTS[n % 8], skin: SKINS[(n * 3) % 8], hairStyle: HAIRS[(n * 5) % 8], hairC: HAIR_COLORS[(n * 5) % 8], hoodie: n % 7 === 3});
    add3DGlasses(g);
    const P = g.userData.parts;
    P.hips.forEach((h) => (h.rotation.x = -1.45));
    g.position.set(sx, -0.2, pewZ(r) + 0.05);
    g.rotation.y = Math.PI; // olham para o altar (−z)
    g.userData.base = g.position.clone();
    world.add(g);
    refs.guests.push(g);
    n++;
  }
  // objetos
  refs.parachute = makeParachute();
  world.add(refs.parachute);
  refs.parachute2 = makeParachute(["#ffffff", "#d4a537", "#ffffff", "#d4a537", "#ffffff", "#d4a537", "#ffffff", "#d4a537", "#ffffff"]);
  world.add(refs.parachute2);
  refs.cake = makeCake(14);
  world.add(refs.cake);
  refs.lustre = makeChandelier();
  refs.lustre.position.set(LUSTRE.x, LUSTRE.top, LUSTRE.z);
  world.add(refs.lustre);
  refs.phone = makePhone();
  world.add(refs.phone);
  refs.popcorn = makePopcornCart();
  world.add(refs.popcorn);
  // mar de pipoca (instâncias)
  const N = 1600;
  refs.popSea = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({color: "#fff3c4", roughness: 0.9}), N);
  refs.popPts = [];
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) refs.popPts.push(new THREE.Vector3((rnd() - 0.5) * 11.6, rnd(), -8.5 + rnd() * 20));
  world.add(refs.popSea);
  refs.net = makeNetBag(2.3);
  world.add(refs.net);
  refs.netRope = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), "#8a5a3a");
  world.add(refs.netRope);
  refs.bouquet = makeBouquet();
  world.add(refs.bouquet);
  refs.cannon = makeCannon();
  world.add(refs.cannon);
  refs.rice = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.03, 0.08, 2, 4), new THREE.MeshStandardMaterial({color: "#ffffff"}), 500);
  refs.riceV = [];
  for (let i = 0; i < 500; i++) refs.riceV.push(new THREE.Vector3((rnd() - 0.5) * 3, 1 + rnd() * 3, 6 + rnd() * 10));
  world.add(refs.rice);
  // véu voando (cópia do véu da noiva)
  const vm = new THREE.MeshStandardMaterial({color: "#ffffff", transparent: true, opacity: 0.7, side: THREE.DoubleSide});
  refs.flyVeil = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 24, 1, true), vm);
  world.add(refs.flyVeil);
  refs.invite = makeInvite();
  world.add(refs.invite);
  refs.wind = Array.from({length: 14}, (_, i) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.03, 0.03), new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.7}));
    w.userData.o = i / 14;
    world.add(w);
    return w;
  });
  return {world, refs};
}
