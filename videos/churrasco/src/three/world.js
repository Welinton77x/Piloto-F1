// Quintal da casa do Professor (origem), rua na frente (z ≈ 9), casas vizinhas e o espaço (x = SPACE_X).
// Telhados: toda construção tem telhado de duas águas apoiado no topo das paredes (oitão fechando as pontas,
// águas com beiral, cumeeira no alto) — ver gableRoof().
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, at} from "./professor.js";
import {makeBaker, textTexture} from "./props.js";
import {makeValdemar, canvasTex} from "./gymcast.js";
import {makePerson, HAIRS, HAIR_COLORS, SHIRTS, SKINS} from "./people.js";
import {makeDragon, makeUncle, makeFireTruck, makeGrill, makePicanha, makeCrane, makeLimo, makeEarth, makeMusician} from "./churrascast.js";

export const SPACE_X = 400;
export const GRILL = {x: 1.0, z: -5.0, top: 1.18};
export const GARAGE = {x0: 3.4, x1: 9.4, z0: -13, z1: -7.4, h: 3.8, door0: 4.4, door1: 8.4, doorH: 3.0};
export const HOUSE = {x0: -8, x1: 1.6, z0: -14, z1: -8, h: 4.6, door: -2.4};
export const STREET_Z = 8.8;
export const TABLE = {x0: -7.0, x1: -3.2, z0: -3.4, z1: -1.9, h: 1.15};
export const STREET_GRILLS = [2.2, -1.8, -5.8, -9.8, -13.8, -17.8];
export const SAUSAGE_Y = 1.32;
export const TRUCK = {x: 3.0, z: 10.9};
export const CRANE = {x: -9, z: 11.0, yaw: 0.31, pitch: 1.148};
export const LIMO_Z = 9.6;

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const slab = (x0, x1, y0, y1, z0, z1, c, o) => at(box(x1 - x0, y1 - y0, z1 - z0, c, o), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** caixa com material próprio (para mudar de cor sem afetar o resto) */
function ownSlab(x0, x1, y0, y1, z0, z1, c) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.MeshPhysicalMaterial({color: c, roughness: 0.6, clearcoat: 0.3}));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/**
 * Telhado de duas águas com a cumeeira ao longo do x local: oitão (triângulo, cor da parede) nas pontas,
 * duas águas inclinadas com beiral apoiadas no topo das paredes. y = 0 é o topo das paredes.
 * span = largura perpendicular à cumeeira; len = comprimento ao longo da cumeeira.
 */
function gableRoof(span, len, rise, wallC, roofC, own = false) {
  const g = new THREE.Group();
  const half = span / 2;
  const tri = new THREE.Shape();
  tri.moveTo(-half, 0); tri.lineTo(half, 0); tri.lineTo(0, rise); tri.closePath();
  const gm = own ? new THREE.MeshPhysicalMaterial({color: wallC, roughness: 0.6}) : mat(wallC);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, {depth: len, bevelEnabled: false}), gm);
  gable.rotation.y = Math.PI / 2; // extrusão passa a correr em +x
  gable.position.x = -len / 2;
  gable.castShadow = gable.receiveShadow = true;
  g.add(gable);
  const slope = Math.atan2(rise, half), sl = Math.hypot(rise, half) + 0.55, T = 0.22;
  const rm = own ? new THREE.MeshPhysicalMaterial({color: roofC, roughness: 0.6}) : mat(roofC);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(len + 0.7, T, sl), rm);
    r.rotation.x = s * slope;
    // meio da água + metade da espessura para fora + metade do beiral para baixo/fora
    r.position.set(0, rise / 2 + (T / 2) * Math.cos(slope) - 0.275 * Math.sin(slope), s * (half / 2 + (T / 2) * Math.sin(slope) + 0.275 * Math.cos(slope)));
    r.castShadow = r.receiveShadow = true;
    g.add(r);
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, len + 0.8, 12), rm);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = rise + T * 0.75;
  g.add(ridge);
  g.userData = {gm, rm};
  return g;
}
/** casa simples: 4 paredes + telhado (cumeeira em x), porta e janelas na fachada +z */
function makeHouse({x0, x1, z0, z1, h, wall, roof, door, trim = "#ffffff", windows = []}) {
  const g = new THREE.Group();
  g.add(slab(x0, x1, 0, h, z0, z1, wall));
  const roofG = gableRoof(z1 - z0, x1 - x0, 2.3, wall, roof);
  roofG.position.set((x0 + x1) / 2, h, (z0 + z1) / 2);
  g.add(roofG);
  for (const wx of windows) {
    g.add(slab(wx - 0.85, wx + 0.85, 1.6, 3.2, z1, z1 + 0.06, "#9fd0f2", {coat: 1}));
    g.add(slab(wx - 0.95, wx + 0.95, 1.5, 1.6, z1, z1 + 0.14, trim));
    g.add(slab(wx - 0.03, wx + 0.03, 1.6, 3.2, z1, z1 + 0.08, trim));
  }
  let pivot = null;
  if (door !== undefined) {
    pivot = new THREE.Group();
    pivot.position.set(door - 0.6, 0, z1 + 0.02);
    pivot.add(at(rbox(1.2, 2.5, 0.1, 0.03, "#8a4a2a"), 0.6, 1.25, 0.05));
    pivot.add(at(sphere(0.07, "#d4a537", {metal: 0.7}), 1.0, 1.2, 0.14));
    g.add(pivot);
    g.add(slab(door - 0.75, door + 0.75, 0, 0.12, z1, z1 + 0.5, "#cfcfcf"));
  }
  g.userData.door = pivot;
  return g;
}

function buildYard(world, refs) {
  const Y = new THREE.Group();
  world.add(Y);
  // gramado, calçada, rua, calçada de lá
  Y.add(slab(-30, 30, -0.1, 0.02, -16, 3.2, "#7cc46a"));
  Y.add(slab(-30, 30, -0.1, 0.12, 3.2, 5.6, "#d9d6cf"));
  Y.add(slab(-30, 30, -0.1, 0.04, 5.6, 12.2, "#4a4d55"));
  for (let i = 0; i < 12; i++) Y.add(slab(-27 + i * 5, -25 + i * 5, 0.04, 0.06, 8.85, 9.05, "#ffd21f"));
  Y.add(slab(-30, 30, -0.1, 0.12, 12.2, 14, "#d9d6cf"));
  Y.add(slab(-30, 30, -0.1, 0.02, 14, 40, "#7cc46a"));
  // muro baixo com portão aberto
  Y.add(slab(-12, -1.6, 0, 1.0, 3.0, 3.3, "#e9e3d6"));
  Y.add(slab(1.6, 12, 0, 1.0, 3.0, 3.3, "#e9e3d6"));
  for (const x of [-1.75, 1.75]) Y.add(slab(x - 0.2, x + 0.2, 0, 1.4, 2.95, 3.35, "#cdbfa6"));
  // casa do Professor
  const house = makeHouse({...HOUSE, wall: "#bfe0ff", roof: "#2f6fb5", windows: [-6.2, 0.2]});
  Y.add(house);
  refs.backDoor = house.userData.door;
  // garagem (cumeeira em z: o oitão fica de frente), com material próprio para tostar
  const G = GARAGE, gw = "#ffe3c2";
  const gar = new THREE.Group();
  Y.add(gar);
  const parts = [
    ownSlab(G.x0, G.x1, 0, G.h, G.z0, G.z0 + 0.3, gw),
    ownSlab(G.x0, G.x0 + 0.3, 0, G.h, G.z0, G.z1, gw),
    ownSlab(G.x1 - 0.3, G.x1, 0, G.h, G.z0, G.z1, gw),
    ownSlab(G.x0, G.door0, 0, G.h, G.z1 - 0.3, G.z1, gw),
    ownSlab(G.door1, G.x1, 0, G.h, G.z1 - 0.3, G.z1, gw),
    ownSlab(G.door0, G.door1, G.doorH, G.h, G.z1 - 0.3, G.z1, gw),
  ];
  parts.forEach((p) => gar.add(p));
  gar.add(slab(G.x0 + 0.3, G.x1 - 0.3, 0, G.h, G.z0 + 0.3, G.z0 + 0.35, "#2a2420")); // fundo escuro
  gar.add(slab(G.x0 + 0.3, G.x1 - 0.3, G.h - 0.05, G.h, G.z0 + 0.3, G.z1 - 0.3, "#3a332c")); // forro
  const groof = gableRoof(G.x1 - G.x0, G.z1 - G.z0, 1.8, gw, "#b0412a", true);
  groof.rotation.y = Math.PI / 2; // cumeeira em z
  groof.position.set((G.x0 + G.x1) / 2, G.h, (G.z0 + G.z1) / 2);
  gar.add(groof);
  const gdoor = ownSlab(G.door0, G.door1, 0, G.doorH, G.z1 - 0.05, G.z1 + 0.02, "#d9dde3");
  gar.add(gdoor);
  refs.garageDoor = gdoor;
  refs.garageMats = [...parts.map((p) => p.material), groof.userData.gm, groof.userData.rm, gdoor.material];
  refs.garageBase = refs.garageMats.map((m) => m.color.clone());
  // churrasqueira de alvenaria (frente para +z): base com portinhas do carvão + tampo de granito,
  // caixa da grelha (fundo + laterais, aberta na frente) com braseiro e grelha, coifa em trapézio apoiada
  // no topo das paredes e afunilando até a chaminé, chaminé reta com chapéu.
  const brickTex = (rx, ry) => {
    const t = canvasTex(256, 128, (c) => {
      c.fillStyle = "#b5543a";
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = "#e9d8c4";
      c.lineWidth = 4;
      for (let r = 0; r < 4; r++) {
        c.beginPath(); c.moveTo(0, r * 32); c.lineTo(256, r * 32); c.stroke();
        for (let k = 0; k < 5; k++) {
          const x = k * 64 + (r % 2) * 32;
          c.beginPath(); c.moveTo(x, r * 32); c.lineTo(x, r * 32 + 32); c.stroke();
        }
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({map: t, roughness: 0.9});
  };
  const C = new THREE.Group();
  C.position.set(GRILL.x, 0, GRILL.z);
  Y.add(C);
  const bx = (w, h, d, m, x, y, z) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    C.add(o);
    return o;
  };
  const W = 3.0, D = 1.4, baseH = 0.95, topY = 1.03, boxTop = 2.45;
  // base de tijolo + portinhas escuras do carvão
  bx(W, baseH, D, brickTex(3, 1), 0, baseH / 2, 0);
  for (const x of [-0.75, 0.75]) {
    bx(1.0, 0.6, 0.04, mat("#3a3f47", {metal: 0.5, rough: 0.4}), x, 0.45, D / 2 + 0.02);
    bx(0.25, 0.05, 0.06, mat("#c9ced6", {metal: 0.8}), x, 0.62, D / 2 + 0.05);
  }
  // tampo de granito (um pouco maior que a base)
  bx(W + 0.2, topY - baseH, D + 0.15, mat("#3a3a40", {coat: 0.9, rough: 0.2}), 0, (baseH + topY) / 2, 0.03);
  // caixa da grelha: fundo + duas laterais (tijolo), aberta na frente
  const wallT = 0.22, inW = W - 2 * wallT;
  bx(W, boxTop - topY, wallT, brickTex(3, 1.5), 0, (topY + boxTop) / 2, -D / 2 + wallT / 2);
  for (const s of [-1, 1]) bx(wallT, boxTop - topY, D, brickTex(1.2, 1.5), s * (W / 2 - wallT / 2), (topY + boxTop) / 2, 0);
  // braseiro (acende no s3) e grelha por cima
  refs.coals = bx(inW - 0.1, 0.06, D - wallT - 0.15, mat("#3a2a20").clone(), 0, topY + 0.04, wallT / 2 - 0.05);
  for (let i = 0; i < 14; i++) bx(0.035, 0.035, D - wallT - 0.1, mat("#c9ced6", {metal: 0.8}), -inW / 2 + 0.12 + i * ((inW - 0.24) / 13), GRILL.top - 0.03, wallT / 2 - 0.03);
  for (const z of [-0.35, 0.35]) bx(inW - 0.1, 0.035, 0.035, mat("#c9ced6", {metal: 0.8}), 0, GRILL.top - 0.03, z);
  // dois espetos de linguiça apoiados nas laterais
  for (const z of [0.2, 0.42]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, W - 0.1, 6), mat("#c9ced6", {metal: 0.8}));
    sp.rotation.z = Math.PI / 2;
    sp.position.set(0, GRILL.top + 0.45, z);
    C.add(sp);
    for (let k = 0; k < 4; k++) {
      const lg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 4, 10), mat("#9c4a2a", {coat: 0.6}));
      lg.rotation.z = Math.PI / 2;
      lg.position.set(-0.75 + k * 0.5, GRILL.top + 0.45, z);
      lg.castShadow = true;
      C.add(lg);
    }
  }
  // coifa: tronco de pirâmide (base do tamanho da caixa, topo do tamanho da chaminé) apoiado no topo das paredes
  const chW = 0.75, chD = 0.65, hoodH = 1.15, chZ = -D / 2 + chD / 2 + 0.05;
  const frustum = (bw, bd, tw, td, h, tz) => {
    const v = [[-bw / 2, 0, -bd / 2], [bw / 2, 0, -bd / 2], [bw / 2, 0, bd / 2], [-bw / 2, 0, bd / 2], [-tw / 2, h, tz - td / 2], [tw / 2, h, tz - td / 2], [tw / 2, h, tz + td / 2], [-tw / 2, h, tz + td / 2]];
    const f = [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [1, 5, 6], [1, 6, 2], [2, 6, 7], [2, 7, 3], [3, 7, 4], [3, 4, 0]];
    const pos = [];
    for (const t of f) for (const k of t) pos.push(...v[k]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  };
  const plaster = mat("#f1e4cf", {rough: 0.8});
  const hood = new THREE.Mesh(frustum(W + 0.1, D + 0.1, chW, chD, hoodH, chZ), plaster);
  hood.position.y = boxTop;
  hood.castShadow = hood.receiveShadow = true;
  C.add(hood);
  bx(W + 0.16, 0.14, D + 0.16, mat("#d9c9b0"), 0, boxTop + 0.02, 0); // friso na base da coifa
  // chaminé reta + chapéu
  const chH = 1.6;
  bx(chW, chH, chD, plaster, 0, boxTop + hoodH + chH / 2, chZ);
  bx(chW + 0.3, 0.1, chD + 0.3, mat("#5a5a5a"), 0, boxTop + hoodH + chH + 0.25, chZ);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(0.08, 0.2, 0.08, mat("#5a5a5a"), sx * (chW / 2 - 0.04), boxTop + hoodH + chH + 0.1, chZ + sz * (chD / 2 - 0.04));
  // mesa com toalha xadrez (até o chão) + comida
  const check = canvasTex(256, 256, (c) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      c.fillStyle = (i + j) % 2 ? "#ffffff" : "#e8412c";
      c.fillRect(i * 32, j * 32, 32, 32);
    }
  });
  const T = TABLE;
  const tab = new THREE.Mesh(new THREE.BoxGeometry(T.x1 - T.x0, T.h, T.z1 - T.z0), new THREE.MeshStandardMaterial({map: check, roughness: 0.9}));
  tab.position.set((T.x0 + T.x1) / 2, T.h / 2, (T.z0 + T.z1) / 2);
  tab.castShadow = tab.receiveShadow = true;
  Y.add(tab);
  const bowl = (x, c) => {
    const b = new THREE.Group();
    b.position.set(x, T.h, (T.z0 + T.z1) / 2 + 0.15);
    b.add(at(mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.2, 20), "#ffffff"), 0, 0.1, 0));
    b.add(at(mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 20), c), 0, 0.19, 0));
    Y.add(b);
  };
  bowl(-6.3, "#e8c15a");
  bowl(-3.9, "#e8412c");
  const plate = makePicanha();
  plate.position.set(-5.1, T.h + 0.17, (T.z0 + T.z1) / 2 + 0.15);
  plate.userData.setCook(1);
  Y.add(plate);
  // cadeira de praia (domingo)
  const chair = new THREE.Group();
  chair.position.set(-2.2, 0, -1.25);
  const stripe = canvasTex(64, 256, (c) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ["#ffd21f", "#2f7df6", "#ffffff", "#e8412c"][i % 4];
      c.fillRect(0, i * 32, 64, 32);
    }
  });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 1.1), new THREE.MeshStandardMaterial({map: stripe}));
  seat.position.y = 0.55;
  chair.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 0.08), new THREE.MeshStandardMaterial({map: stripe}));
  back.position.set(0, 1.2, -0.7);
  back.rotation.x = -0.35;
  chair.add(back);
  for (const sx of [-1, 1]) {
    chair.add(at(box(0.06, 0.06, 1.4, "#c9ced6", {metal: 0.8}), sx * 0.66, 0.3, -0.1)).children.at(-1).rotation.x = 0.4;
    chair.add(at(box(0.06, 1.6, 0.06, "#c9ced6", {metal: 0.8}), sx * 0.66, 0.8, -0.5)).children.at(-1).rotation.x = -0.35;
  }
  Y.add(chair);
  refs.chair = chair;
  // arquibancada da orquestra (4 degraus) + 32 músicos
  const stands = new THREE.Group();
  Y.add(stands);
  for (let r = 0; r < 4; r++) stands.add(slab(3.6, 10.2, 0, 0.35 + r * 0.6, -1.7 - r * 1.05, -0.65 - r * 1.05, r % 2 ? "#8a5a3a" : "#a0703a"));
  const shirts = ["#e8412c", "#2f7df6", "#ffd21f", "#7be07b", "#ff7aa8", "#9b5de5", "#ff9f1c", "#2ec4b6"];
  const skins = ["#d9956b", "#f2b48f", "#a86b45", "#e9b08a", "#c98258", "#f2c29f", "#8d5a3b", "#e0a27a"];
  refs.musicians = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
    const m = makeMusician(SHIRTS[(i + r * 3) % 8], SKINS[(i * 3 + r) % 8], HAIR_COLORS[(i + r) % 8]);
    m.scale.setScalar(0.56);
    m.userData.home = new THREE.Vector3(4.1 + i * 0.78 + (r % 2) * 0.18, 0.35 + r * 0.6, -1.15 - r * 1.05);
    m.position.copy(m.userData.home);
    m.rotation.y = -0.35;
    stands.add(m);
    refs.musicians.push(m);
  }
  refs.stands = stands;
  return Y;
}

function buildNeighborhood(world) {
  const N = new THREE.Group();
  world.add(N);
  N.add(makeHouse({x0: -24, x1: -14, z0: -13, z1: -6, h: 4.4, wall: "#ffe3c2", roof: "#c0392b", door: -19, windows: [-22, -16]}));
  N.add(makeHouse({x0: 14, x1: 24, z0: -13, z1: -6, h: 4.4, wall: "#d9f2d0", roof: "#6a8f3a", door: 19, windows: [16, 22]}));
  for (const x of [-11, 12.5]) {
    N.add(at(mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.2, 10), "#7a4c30"), x, 1.1, -3));
    N.add(at(sphere(1.5, "#4f9a4a"), x, 3.2, -3));
  }
}

export function buildWorld() {
  const world = new THREE.Group();
  const refs = {};
  buildYard(world, refs);
  buildNeighborhood(world);
  // personagens
  refs.prof = makeProfessor({pose: "idle", mood: "feliz"});
  const P = refs.prof.userData.parts;
  // sem avental (pedido do usuário): o Professor fica de jaleco, como nos outros vídeos
  const soot = new THREE.Group();
  for (const [x, y] of [[-0.3, 0.2], [0.25, -0.25], [0.35, 0.3], [-0.2, -0.35], [0.0, 0.45]]) {
    const d = at(sphere(0.045, "#5a5a5a", {coat: 0}), x * 0.9, y * 0.9, 0.6);
    d.scale.set(1.6, 0.8, 0.3);
    soot.add(d);
  }
  P.head.add(soot);
  refs.soot = soot;
  world.add(refs.prof);
  refs.cleiton = makeDragon();
  world.add(refs.cleiton);
  refs.uncle = makeUncle();
  refs.baker = makeBaker();
  const cap = new THREE.Group();
  cap.position.set(0, 1.25, 0);
  cap.add(mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.22, 20), "#1d1d1d"));
  cap.add(at(rbox(0.6, 0.05, 0.3, 0.02, "#1d1d1d"), 0, -0.08, 0.38));
  refs.baker.userData.parts.head.add(cap);
  refs.chauffeurCap = cap;
  const napkin = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 3), mat("#ffffff"));
  napkin.rotation.set(Math.PI, 0, 0);
  napkin.scale.z = 0.15;
  napkin.position.set(0, 2.15, 0.42);
  refs.baker.userData.parts.body.add(napkin);
  refs.napkin = napkin;
  world.add(refs.baker);
  refs.valdemar = makeValdemar();
  refs.valdemar.userData.pack.visible = false;
  const vin = new THREE.Group();
  vin.position.set(0, 1.4, 0);
  vin.add(at(mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.34, 24), "#ffffff"), 0, 0.17, 0));
  vin.add(at(mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 24), "#e8412c"), 0, 0.33, 0));
  for (let i = 0; i < 6; i++) vin.add(at(sphere(0.07, i % 2 ? "#4fb34a" : "#fff1c9"), Math.cos(i) * 0.25, 0.37, Math.sin(i) * 0.25));
  refs.valdemar.add(vin);
  world.add(refs.valdemar);
  // vizinhos com travessas de farofa
  refs.neighbors = [0, 1, 2, 3, 4].map((i) => {
    const n = makePerson({shirt: SHIRTS[(i * 3 + 1) % 8], skin: SKINS[(i * 2 + 1) % 8], hairStyle: HAIRS[[1, 2, 3, 4, 7][i]], hairC: HAIR_COLORS[[1, 2, 3, 4, 7][i]], hoodie: i === 2});
    const tray = new THREE.Group();
    tray.position.set(0, 1.75, 0.8);
    tray.add(rbox(0.9, 0.12, 0.6, 0.04, "#c9ced6", {metal: 0.6}));
    tray.add(at(rbox(0.8, 0.12, 0.5, 0.05, "#e8c15a"), 0, 0.1, 0));
    n.userData.parts.body.add(tray);
    world.add(n);
    return n;
  });
  // rua: caminhão, linguiça, grelhas, guindaste, picanha, limusine
  refs.truck = makeFireTruck();
  world.add(refs.truck);
  refs.grills = STREET_GRILLS.map(() => {
    const g = makeGrill();
    world.add(g);
    return g;
  });
  refs.crane = makeCrane();
  world.add(refs.crane);
  refs.crane.userData.cab.add(refs.uncle);
  refs.uncle.scale.setScalar(0.5);
  refs.uncle.position.set(0, -0.1, -0.05);
  refs.picanha = makePicanha();
  world.add(refs.picanha);
  refs.trail = Array.from({length: 10}, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), new THREE.MeshBasicMaterial({color: "#ff9f1c", transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending}));
    world.add(m);
    return m;
  });
  refs.limo = makeLimo();
  world.add(refs.limo);
  // linguiça estendida na rua (desenrola com drawRange)
  const pts = [new THREE.Vector3(TRUCK.x + 1.3, 3.0, TRUCK.z - 0.6), new THREE.Vector3(TRUCK.x + 0.5, 2.0, STREET_Z + 0.5), new THREE.Vector3(3.2, SAUSAGE_Y, STREET_Z - 0.1)];
  for (let x = 2.2; x >= -20; x -= 2) pts.push(new THREE.Vector3(x, SAUSAGE_Y + (Math.abs(Math.round(x)) % 4 === 0 ? 0.02 : 0.0), STREET_Z - 0.1 + Math.sin(x * 0.5) * 0.12));
  const sgeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.2, 10);
  refs.sausage = new THREE.Mesh(sgeo, mat("#b5543a", {coat: 0.7, rough: 0.4}));
  refs.sausage.castShadow = true;
  refs.sausageCount = sgeo.index.count;
  world.add(refs.sausage);
  // fumaça (garagem tostada) e fogos
  refs.smoke = Array.from({length: 10}, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 10), new THREE.MeshStandardMaterial({color: "#5a5a5a", transparent: true, opacity: 0.5, depthWrite: false}));
    m.userData.o = i / 10;
    world.add(m);
    return m;
  });
  // espetinho (batuta do maestro Cleiton) e picanha na churrasqueira
  refs.baton = new THREE.Group();
  const stick = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 8), "#c9a46a");
  refs.baton.add(stick);
  for (let i = 0; i < 4; i++) refs.baton.add(at(rbox(0.16, 0.16, 0.16, 0.04, i % 2 ? "#7a3e1d" : "#e8412c"), 0, 0.15 + i * 0.17, 0));
  world.add(refs.baton);
  refs.grillMeat = makePicanha();
  refs.grillMeat.position.set(GRILL.x - 0.4, GRILL.top + 0.17, GRILL.z);
  world.add(refs.grillMeat);
  // espaço
  refs.space = makeEarth(3.0);
  refs.space.position.set(SPACE_X, 0, 0);
  world.add(refs.space);
  return {world, refs};
}
