// "Perdeu o controle remoto?": sala (origem), Almofadistão (x = 60), fazenda (x = 120), cozinha (x = −60).
// Interiores com 3 paredes + teto/forro plano (a câmera fica no lado aberto, +z). O celeiro tem telhado de duas
// águas apoiado no topo das paredes laterais, com oitões fechando as pontas.
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, capsule, at, COLORS} from "./professor.js";
import {canvasTex, makePhone} from "./gymcast.js";

export const ROOM = {x: 7, z0: -6, z1: 6, H: 6.2};
export const SOFA = {z: -4.2, seatY: 0.85, seats: [-1.75, 0, 1.75]};
export const TV = {x: 6.2, z: -0.6, y: 1.9};
export const TABLE = {x: 0, z: -1.3, y: 0.72};
export const ALM = 60; // Almofadistão
export const FARM = 120;
export const KIT = -60; // cozinha
export const CLOCK = {x: KIT - 1.8, y: 4.4, z: -5.75};
export const FRIDGE = {x: KIT + 3.6, z: -4.4};

const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const cyl = (rt, rb, h, c, o, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
const slab = (x0, x1, y0, y1, z0, z1, c, o) => at(box(x1 - x0, y1 - y0, z1 - z0, c, o), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const rot = (o, k, val) => ((o.rotation[k] = val), o);
const recv = (o) => (o.traverse((m) => (m.receiveShadow = true)), o);

function label(lines, w, h, {bg = "#ffffff", color = "#1d1d1d", px = 90} = {}) {
  const tex = canvasTex(512, Math.round((512 * h) / w), (c, W, H) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${px}px MontserratLocal, Arial`;
    lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.1));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.6}));
}

// ---------- casca de cômodo: piso, 3 paredes, teto ----------
function roomShell(x0, {floor = "#c8925a", wall = "#f3e6cf", floorTex = null} = {}) {
  const g = new THREE.Group();
  const {x, z0, z1, H} = ROOM;
  const fl = slab(-x, x, -0.2, 0, z0, z1 + 2, floor);
  if (floorTex) fl.material = new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.7});
  g.add(fl);
  g.add(slab(-x, x, 0, H, z0 - 0.3, z0, wall)); // fundo
  g.add(slab(-x - 0.3, -x, 0, H, z0 - 0.3, z1 + 2, wall)); // esquerda
  g.add(slab(x, x + 0.3, 0, H, z0 - 0.3, z1 + 2, wall)); // direita
  g.add(slab(-x - 0.3, x + 0.3, H, H + 0.25, z0 - 0.3, z1 + 2, "#fbf8f2")); // forro
  g.add(slab(-x, x, 0, 0.18, z0, z0 + 0.06, "#ffffff")); // rodapé
  // luminária de teto
  g.add(at(cyl(0.05, 0.05, 0.5, "#9a9a9a"), 0, H - 0.25, -1));
  g.add(at(mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), "#fff6dc", {emissive: "#fff1c0", ei: 0.5}), 0, H - 0.75, -1));
  g.children.forEach((m) => {
    m.receiveShadow = true;
    m.castShadow = false;
  });
  g.position.x = x0;
  return g;
}
function windowOn(g, {x, y, z, w = 2.2, h = 1.8, rotY = 0}) {
  const wg = new THREE.Group();
  wg.add(at(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: "#9fd6ff"})), 0, 0, 0.01));
  wg.add(at(box(w + 0.24, 0.14, 0.12, "#ffffff"), 0, h / 2, 0.05));
  wg.add(at(box(w + 0.24, 0.14, 0.12, "#ffffff"), 0, -h / 2, 0.05));
  wg.add(at(box(0.14, h, 0.12, "#ffffff"), -w / 2, 0, 0.05));
  wg.add(at(box(0.14, h, 0.12, "#ffffff"), w / 2, 0, 0.05));
  wg.add(at(box(0.07, h, 0.08, "#ffffff"), 0, 0, 0.05));
  wg.add(at(box(w + 0.5, 0.1, 0.3, "#ffffff"), 0, -h / 2 - 0.08, 0.12));
  wg.position.set(x, y, z);
  wg.rotation.y = rotY;
  g.add(wg);
  return wg;
}

// ---------- sala ----------
function buildSofa() {
  const g = new THREE.Group();
  const base = "#3f7fb0", cush = "#4f95cc";
  g.add(at(rbox(5.6, 0.42, 1.9, 0.1, base), 0, 0.36, 0));
  g.add(at(rbox(5.8, 1.7, 0.45, 0.16, base), 0, 1.0, -0.78));
  for (const s of [-1, 1]) g.add(at(rbox(0.5, 1.05, 2.0, 0.18, base), s * 2.95, 0.68, -0.02));
  for (const s of [-1, 1]) for (const zz of [-1, 1]) g.add(at(cyl(0.06, 0.05, 0.18, "#5a3a22"), s * 2.7, 0.09, zz * 0.8));
  const cushions = SOFA.seats.map((sx) => {
    const c = at(rbox(1.68, 0.32, 1.55, 0.13, cush), sx, 0.71, 0.12);
    g.add(c);
    g.add(at(rbox(1.66, 1.05, 0.4, 0.17, cush), sx, 1.32, -0.42));
    return c;
  });
  g.position.set(0, 0, SOFA.z);
  g.traverse((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
  });
  g.userData.cushions = cushions;
  return g;
}
function buildTV() {
  const g = new THREE.Group();
  g.add(at(rbox(0.9, 0.75, 3.4, 0.05, "#7a5236"), 0, 0.38, 0));
  for (const zz of [-0.8, 0.8]) g.add(at(box(0.02, 0.5, 1.4, "#694530"), -0.46, 0.4, zz));
  g.add(at(rbox(0.16, 1.62, 2.86, 0.04, "#1a1a1a"), 0.15, TV.y, 0));
  g.add(at(box(0.1, 0.36, 0.1, "#1a1a1a"), 0.15, 0.92, 0));
  const states = {};
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.66, 1.44), new THREE.MeshBasicMaterial({color: "#ffffff"}));
  scr.position.set(0.06, TV.y, 0);
  scr.rotation.y = -Math.PI / 2;
  g.add(scr);
  states.off = canvasTex(256, 140, (c, W, H) => {
    c.fillStyle = "#121417";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,0.08)";
    c.beginPath(); c.moveTo(20, 0); c.lineTo(90, 0); c.lineTo(30, H); c.lineTo(-40, H); c.fill();
  });
  states.novela = canvasTex(512, 280, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "#ff8a3d"); gr.addColorStop(1, "#ffd36b");
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = "#c0392b"; c.fillRect(300, 140, 150, 90);
    c.beginPath(); c.moveTo(290, 142); c.lineTo(375, 105); c.lineTo(460, 142); c.fill();
    c.fillStyle = "#4caf50"; c.fillRect(0, 225, W, 55);
    c.fillStyle = "#ffffff"; c.font = "900 62px MontserratLocal, Arial"; c.textAlign = "center";
    c.strokeStyle = "#5a2a10"; c.lineWidth = 10;
    c.font = "900 54px MontserratLocal, Arial"; c.strokeText("NOVELA DAS 6", 256, 80); c.fillText("NOVELA DAS 6", 256, 80);
  });
  states.cozinha = canvasTex(512, 280, (c, W, H) => {
    c.fillStyle = "#f6efe2"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#e7c27a";
    c.beginPath(); c.moveTo(256, 60); c.lineTo(380, 240); c.lineTo(132, 240); c.closePath(); c.fill();
    c.fillStyle = "#c9762c"; c.fillRect(132, 228, 248, 18);
    c.fillStyle = "#d8402a";
    for (const [x, y] of [[250, 140], [220, 200], [300, 205]]) { c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); }
    c.fillStyle = "#2b1a10"; c.fillRect(215, 112, 82, 12);
    c.fillStyle = "#1d1d1d"; c.font = "900 44px MontserratLocal, Arial"; c.textAlign = "center";
    c.fillText("COZINHA AO VIVO", 256, 42);
  });
  states.bars = canvasTex(256, 140, (c, W, H) => {
    ["#ffffff", "#ffd21f", "#2ad4d4", "#3fbf6e", "#d14fd1", "#e8412c", "#2f4de6"].forEach((col, i) => {
      c.fillStyle = col; c.fillRect((i * W) / 7, 0, W / 7 + 1, H);
    });
  });
  for (const t of Object.values(states)) t.colorSpace = THREE.SRGBColorSpace;
  g.userData = {scr, states};
  g.position.set(TV.x, 0, TV.z);
  g.traverse((m) => (m.castShadow = true));
  return g;
}
function buildLiving() {
  const g = roomShell(0, {floor: "#c48a55", wall: "#f4e4c8"});
  // tábuas do piso
  for (let i = -6; i <= 6; i++) g.add(slab(i * 1.1 - 0.01, i * 1.1 + 0.01, 0, 0.005, ROOM.z0, ROOM.z1 + 2, "#a8723f"));
  // tapete
  const rug = cyl(3.2, 3.2, 0.03, "#e9d7b3", {}, 48);
  rug.scale.z = 0.62;
  rug.position.set(0, 0.02, -1.4);
  g.add(rug);
  const rug2 = cyl(2.6, 2.6, 0.035, "#d36b4f", {}, 48);
  rug2.scale.z = 0.62;
  rug2.position.set(0, 0.025, -1.4);
  g.add(rug2);
  // quadros sobre o sofá
  const art = canvasTex(256, 180, (c, W, H) => {
    c.fillStyle = "#bfe4ff"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffd21f"; c.beginPath(); c.arc(190, 50, 26, 0, 7); c.fill();
    c.fillStyle = "#4caf50"; c.beginPath(); c.moveTo(0, H); c.lineTo(80, 70); c.lineTo(160, H); c.fill();
    c.fillStyle = "#3a9e44"; c.beginPath(); c.moveTo(90, H); c.lineTo(180, 90); c.lineTo(W, H); c.fill();
  });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshStandardMaterial({map: art}));
  pic.position.set(-0.2, 3.9, ROOM.z0 + 0.06);
  g.add(pic);
  g.add(at(box(2.45, 1.75, 0.08, "#6b4128"), -0.2, 3.9, ROOM.z0 + 0.02));
  g.add(at(box(1.0, 1.0, 0.08, "#2f7df6"), 2.4, 3.6, ROOM.z0 + 0.04));
  g.add(at(box(0.8, 0.8, 0.1, "#ffd21f"), 2.4, 3.6, ROOM.z0 + 0.06));
  windowOn(g, {x: -ROOM.x + 0.02, y: 3.2, z: -1.5, rotY: Math.PI / 2, w: 2.6, h: 2.0});
  // abajur de pé e planta
  g.add(at(cyl(0.35, 0.4, 0.08, "#2a2a2a"), -4.4, 0.04, -4.7));
  g.add(at(cyl(0.04, 0.04, 3.0, "#2a2a2a"), -4.4, 1.55, -4.7));
  g.add(at(cyl(0.38, 0.55, 0.7, "#fff1d0", {emissive: "#ffe7a8", ei: 0.35}), -4.4, 3.2, -4.7));
  g.add(at(cyl(0.38, 0.3, 0.75, "#d36b4f"), 4.6, 0.38, -5.0));
  for (let i = 0; i < 7; i++) {
    const lf = sphere(0.42, i % 2 ? "#3fa34d" : "#2f8a3e");
    lf.scale.set(0.6, 1.4, 0.6);
    lf.position.set(4.6 + Math.sin(i * 2.4) * 0.35, 1.3 + (i % 3) * 0.3, -5.0 + Math.cos(i * 2.4) * 0.35);
    lf.rotation.z = Math.sin(i * 2.4) * 0.5;
    g.add(lf);
  }
  // mesinha de centro
  g.add(at(rbox(2.8, 0.14, 1.3, 0.05, "#8a5a36"), TABLE.x, TABLE.y - 0.07, TABLE.z));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(box(0.12, TABLE.y - 0.14, 0.12, "#6b4128"), TABLE.x + sx * 1.25, (TABLE.y - 0.14) / 2, TABLE.z + sz * 0.5));
  g.traverse((m) => {
    if (m.isMesh) m.receiveShadow = true;
  });
  return g;
}

// ---------- controle remoto ----------
export function makeRemote() {
  const g = new THREE.Group();
  g.add(rbox(0.16, 0.06, 0.46, 0.025, "#202226"));
  for (const sy of [1, -1]) {
    g.add(at(cyl(0.025, 0.025, 0.02, "#e53935"), 0, sy * 0.035, 0.17));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) g.add(at(cyl(0.018, 0.018, 0.02, ["#2f7df6", "#3fbf6e", "#ffd21f"][i]), -0.035 + j * 0.07, sy * 0.035, 0.06 - i * 0.07));
  }
  return g;
}

// ---------- Almofadistão ----------
function quiltTex(base, line) {
  const t = canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    c.strokeStyle = line; c.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, H); c.stroke();
      c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke();
    }
    c.fillStyle = line;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(32 + i * 64, 32 + j * 64, 5, 0, 7); c.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
export function makePillowGuard() {
  const g = new THREE.Group();
  const body = rbox(1.1, 1.3, 0.55, 0.25, "#e8708f");
  body.position.y = 1.0;
  g.add(body);
  for (const s of [-1, 1]) {
    g.add(at(sphere(0.16, "#ffffff"), s * 0.22, 1.25, 0.28));
    g.add(at(sphere(0.08, "#1d1d1d"), s * 0.22, 1.25, 0.41));
  }
  g.add(rot(at(capsule(0.03, 0.18, "#1d1d1d"), 0, 0.95, 0.29), "z", Math.PI / 2));
  // quepe
  g.add(at(cyl(0.34, 0.34, 0.18, "#1f3a8a"), 0, 1.78, 0));
  g.add(at(cyl(0.38, 0.38, 0.04, "#1a2f6e"), 0, 1.7, 0.08));
  for (const s of [-1, 1]) g.add(rot(at(capsule(0.08, 0.35, "#d65f7d"), s * 0.62, 0.95, 0.05), "z", s * 0.4));
  for (const s of [-1, 1]) g.add(at(capsule(0.1, 0.25, "#d65f7d"), s * 0.25, 0.25, 0));
  // placa do pedágio
  const sign = label(["PEDÁGIO:", "3 FARELOS"], 1.3, 0.8, {bg: "#ffd21f", px: 74});
  sign.position.set(1.2, 1.45, 0.2);
  g.add(sign);
  g.add(at(box(0.05, 1.3, 0.05, "#6b4128"), 1.2, 0.75, 0.15));
  g.traverse((m) => (m.castShadow = true));
  return g;
}
function buildAlmofadistao() {
  const g = new THREE.Group();
  const groundTex = quiltTex("#e0a33a", "#c4862a");
  groundTex.repeat.set(10, 10);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(80, 0.4, 80), new THREE.MeshStandardMaterial({map: groundTex, roughness: 0.9})), 0, -0.2, 0));
  // "céu": o forro de baixo da almofada, com a fresta de luz
  const skyTex = quiltTex("#4f95cc", "#3f7fb0");
  skyTex.repeat.set(6, 6);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(80, 0.4, 80), new THREE.MeshStandardMaterial({map: skyTex, roughness: 0.9})), 0, 16.2, 0));
  g.add(at(box(14, 0.1, 0.9, "#fff6d8", {emissive: "#fff1c0", ei: 1.2}), 0, 15.98, -2));
  g.children.forEach((m) => (m.userData.noCast = true));
  // morros de almofada
  const hills = [[-10, -14, "#e8708f"], [9, -16, "#3fbf6e"], [-4, -20, "#9b59b6"], [14, -8, "#f0a020"], [-15, -6, "#2ebfa5"]];
  for (const [x, z, c] of hills) {
    const h = rbox(7, 4.2, 5, 1.6, c);
    h.position.set(x, 1.9, z);
    h.rotation.y = x * 0.05;
    g.add(h);
    g.add(at(sphere(0.25, new THREE.Color(c).multiplyScalar(0.8).getStyle()), x, 4.0, z + 2.3));
  }
  // prédios de farelo
  const crumbs = ["#d9a35c", "#c98a43", "#e6b877", "#b9783a"];
  for (let i = 0; i < 12; i++) {
    const w = 1.2 + (i % 3) * 0.5, h = 2 + ((i * 7) % 5) * 0.9;
    const x = -9 + (i % 6) * 3.4 + (i > 5 ? 1.6 : 0), z = -8 - (i > 5 ? 4 : 0);
    const b = rbox(w, h, w, 0.25, crumbs[i % 4]);
    b.position.set(x, h / 2, z);
    b.rotation.y = i * 0.7;
    g.add(b);
    for (let k = 0; k < Math.floor(h / 0.9); k++) g.add(rot(at(box(0.28, 0.32, 0.05, "#5a3a1a"), x, 0.6 + k * 0.85, z + w / 2 + 0.02), "y", 0));
  }
  // cabine do pedágio com telhado de duas águas e cancela
  const booth = new THREE.Group();
  booth.add(at(box(2.0, 2.4, 1.8, "#f4e4c8"), 0, 1.2, 0));
  booth.add(at(box(1.2, 0.9, 0.05, "#9fd6ff"), 0, 1.6, 0.92));
  const roofL = 1.3, pitch = 0.55;
  for (const s of [-1, 1]) {
    const r = at(box(roofL, 0.12, 2.2, "#d1493b"), s * 0.55, 2.4 + 0.33, 0);
    r.rotation.z = -s * pitch;
    booth.add(r);
  }
  const gable = new THREE.Shape();
  gable.moveTo(-1.0, 0); gable.lineTo(1.0, 0); gable.lineTo(0, 0.62); gable.closePath();
  for (const zz of [0.9, -0.9]) {
    const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, {depth: 0.04, bevelEnabled: false}), mat("#f4e4c8"));
    gm.position.set(0, 2.4, zz - 0.02);
    booth.add(gm);
  }
  const plate = label(["PEDÁGIO"], 1.6, 0.4, {bg: "#1f3a8a", color: "#ffd21f", px: 100});
  plate.position.set(0, 2.15, 0.93);
  booth.add(plate);
  booth.position.set(-2.2, 0, -2);
  g.add(booth);
  g.add(at(box(0.3, 1.1, 0.3, "#d1493b"), -0.9, 0.55, -1.2));
  const bar = new THREE.Group();
  for (let i = 0; i < 6; i++) bar.add(at(box(0.6, 0.16, 0.16, i % 2 ? "#ffffff" : "#d1493b"), 0.3 + i * 0.6, 0, 0));
  bar.position.set(-0.9, 1.05, -1.2);
  g.add(bar);
  g.userData.bar = bar;
  g.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = !m.userData.noCast;
      m.receiveShadow = true;
    }
  });
  g.position.x = ALM;
  return g;
}
export function makeGiantArm() {
  const g = new THREE.Group();
  const sleeve = cyl(1.1, 1.1, 14, COLORS.coat, {}, 32);
  sleeve.position.y = 7.6;
  g.add(sleeve);
  g.add(at(cyl(1.16, 1.16, 0.4, COLORS.coatShade, {}, 32), 0, 0.8, 0));
  const hand = sphere(1.15, COLORS.skin);
  hand.scale.set(1, 1.15, 0.8);
  hand.position.y = -0.4;
  g.add(hand);
  for (let i = 0; i < 4; i++) g.add(at(capsule(0.26, 0.9, COLORS.skin), -0.75 + i * 0.5, -1.6, 0.1));
  g.add(rot(at(capsule(0.28, 0.7, COLORS.skin), 1.2, -0.6, 0.3), "z", 0.7));
  return g;
}

// ---------- fazenda ----------
function buildFarm() {
  const g = new THREE.Group();
  g.add(at(box(120, 0.4, 120, "#7cc35a"), 0, -0.2, 0));
  // celeiro: paredes vermelhas, oitões e telhado de duas águas (cumeeira ao longo de z)
  const B = {w: 7, d: 8, H: 4.2, rise: 2.6};
  const barn = new THREE.Group();
  barn.add(at(box(0.3, B.H, B.d, "#c0392b"), -B.w / 2, B.H / 2, 0));
  barn.add(at(box(0.3, B.H, B.d, "#c0392b"), B.w / 2, B.H / 2, 0));
  const end = new THREE.Shape();
  end.moveTo(-B.w / 2 - 0.15, 0); end.lineTo(B.w / 2 + 0.15, 0); end.lineTo(B.w / 2 + 0.15, B.H); end.lineTo(0, B.H + B.rise); end.lineTo(-B.w / 2 - 0.15, B.H); end.closePath();
  const door = new THREE.Path();
  door.moveTo(-1.4, 0); door.lineTo(1.4, 0); door.lineTo(1.4, 3.2); door.lineTo(-1.4, 3.2); door.lineTo(-1.4, 0);
  end.holes.push(door);
  for (const zz of [B.d / 2, -B.d / 2 - 0.3]) {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(end, {depth: 0.3, bevelEnabled: false}), mat("#c0392b"));
    m.position.z = zz;
    barn.add(m);
  }
  // portas de celeiro abertas com X branco
  for (const s of [-1, 1]) {
    const dg = new THREE.Group();
    dg.add(at(box(1.4, 3.2, 0.12, "#a93226"), s * 0.7, 1.6, 0));
    for (const r of [0.98, -0.98]) {
      const xb = at(box(0.14, 3.4, 0.05, "#ffffff"), s * 0.7, 1.6, 0.08);
      xb.rotation.z = r * 0.4;
      dg.add(xb);
    }
    dg.position.set(s * 1.4, 0, B.d / 2 + 0.35);
    dg.rotation.y = s * 1.2;
    barn.add(dg);
  }
  barn.add(at(box(B.w + 0.4, 0.2, 0.32, "#ffffff"), 0, B.H, B.d / 2 + 0.16));
  const half = Math.hypot(B.w / 2 + 0.5, B.rise + 0.3);
  const ang = Math.atan2(B.rise, B.w / 2);
  for (const s of [-1, 1]) {
    const r = at(box(half, 0.2, B.d + 1.0, "#5a5f66"), (s * (B.w / 2 + 0.5)) / 2, B.H + B.rise / 2 + 0.05, 0);
    r.rotation.z = -s * ang;
    barn.add(r);
  }
  barn.add(at(box(0.3, 0.3, B.d + 1.1, "#4a4f56"), 0, B.H + B.rise + 0.05, 0));
  barn.position.set(-4.5, 0, -9);
  barn.rotation.y = 0.35;
  g.add(barn);
  // cerca
  for (let i = 0; i < 14; i++) g.add(at(box(0.18, 1.3, 0.18, "#f4efe6"), -12 + i * 1.8, 0.65, -3.5));
  for (const y of [0.55, 1.05]) g.add(at(box(24, 0.14, 0.08, "#f4efe6"), -0.3, y, -3.5));
  // fardos de feno
  for (const [x, z] of [[5, -6], [6.6, -6.4], [5.8, -6.2]]) {
    const h = cyl(0.7, 0.7, 1.3, "#e6c35c", {}, 24);
    h.rotation.z = Math.PI / 2;
    h.position.set(x, z === -6.2 ? 2.0 : 0.7, z);
    g.add(h);
  }
  // sol de fim de tarde e morros
  g.add(at(mesh(new THREE.SphereGeometry(3.2, 32, 16), "#fff0a8", {emissive: "#ffd36b", ei: 1.0}), 10, 12, -60));
  for (const [x, c] of [[-30, "#5fae46"], [0, "#6ab84f"], [32, "#58a540"]]) {
    const hl = sphere(18, c);
    hl.scale.set(1.6, 0.5, 1);
    hl.position.set(x, -3, -55);
    g.add(hl);
  }
  g.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  g.position.x = FARM;
  return g;
}
export function makeStrawHat() {
  const g = new THREE.Group();
  g.add(cyl(0.95, 0.95, 0.05, "#e8c86a", {}, 32));
  g.add(at(cyl(0.48, 0.55, 0.45, "#e8c86a", {}, 32), 0, 0.24, 0));
  g.add(at(cyl(0.56, 0.56, 0.1, "#c0392b", {}, 32), 0, 0.1, 0));
  return g;
}
export function makeEvilTwin() {
  const t = makeProfessor({mood: "bravo"});
  const hex = (c) => new THREE.Color(c).getHex();
  const coat = [hex(COLORS.coat), hex(COLORS.coatShade)], hair = [hex(COLORS.hair), hex(COLORS.hairShade), hex(COLORS.brow)];
  const dark = new THREE.MeshStandardMaterial({color: "#26242e", roughness: 0.6});
  const black = new THREE.MeshStandardMaterial({color: "#17161c", roughness: 0.5});
  t.traverse((m) => {
    if (m.isMesh && m.material?.color) {
      const h = m.material.color.getHex();
      if (coat.includes(h)) m.material = dark;
      else if (hair.includes(h)) m.material = black; // cabelo, bigode e sobrancelhas pretos
    }
  });
  const P = t.userData.parts ?? t.userData;
  const head = P.head;
  // cartola
  const hat = new THREE.Group();
  hat.add(cyl(0.7, 0.7, 0.05, "#141414", {}, 32));
  hat.add(at(cyl(0.48, 0.48, 0.85, "#141414", {}, 32), 0, 0.44, 0));
  hat.add(at(cyl(0.49, 0.49, 0.14, "#8e1b1b", {}, 32), 0, 0.12, 0));
  hat.position.set(0, 0.62, -0.02);
  hat.rotation.z = 0.12;
  head.add(hat);
  return t;
}

// ---------- cozinha ----------
function buildKitchen() {
  const tiles = canvasTex(256, 256, (c, W, H) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.fillStyle = (i + j) % 2 ? "#f2f2f2" : "#e05a47";
      c.fillRect(i * 64, j * 64, 64, 64);
    }
  });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping;
  tiles.repeat.set(7, 7);
  const g = roomShell(0, {wall: "#d8f0e6", floorTex: tiles});
  // azulejos na parede atrás da bancada
  g.add(slab(-6.6, 1.6, 1.0, 2.8, ROOM.z0, ROOM.z0 + 0.03, "#ffffff"));
  for (let i = 0; i < 16; i++) g.add(slab(-6.6 + i * 0.52, -6.6 + i * 0.52 + 0.02, 1.0, 2.8, ROOM.z0, ROOM.z0 + 0.04, "#cfe6e0"));
  // bancada com armários
  g.add(at(box(8.2, 1.0, 1.3, "#ffffff"), -2.5, 0.5, ROOM.z0 + 0.65));
  g.add(at(box(8.4, 0.12, 1.4, "#3a3d45"), -2.5, 1.06, ROOM.z0 + 0.7));
  for (let i = 0; i < 5; i++) {
    g.add(at(box(0.04, 0.9, 0.02, "#d0d4d8"), -6.1 + i * 1.64, 0.5, ROOM.z0 + 1.31));
    g.add(at(box(0.3, 0.05, 0.05, "#9aa0a6"), -5.75 + i * 1.64, 0.85, ROOM.z0 + 1.34));
  }
  // armários de cima e janela
  g.add(at(box(3.0, 1.2, 0.7, "#ffffff"), -5.0, 4.4, ROOM.z0 + 0.35));
  const win = windowOn(g, {x: 0.6, y: 3.3, z: ROOM.z0 + 0.02, w: 2.4, h: 1.7});
  g.userData.win = win;
  // pássaro lá fora (congela no tempo parado)
  const bird = new THREE.Group();
  bird.add(sphere(0.16, "#2f7df6"));
  bird.add(at(sphere(0.06, "#ffd21f"), 0.17, 0, 0));
  const wingL = at(box(0.3, 0.03, 0.14, "#2a6ad9"), 0, 0.06, 0.1);
  const wingR = at(box(0.3, 0.03, 0.14, "#2a6ad9"), 0, 0.06, -0.1);
  bird.add(wingL, wingR);
  bird.userData = {wingL, wingR};
  bird.position.set(0.3, 3.4, ROOM.z0 - 0.35);
  g.add(bird);
  g.userData.bird = bird;
  // mesa com café
  g.add(at(cyl(1.1, 1.1, 0.1, "#b5804f", {}, 32), -1.2, 1.5, 0.6));
  g.add(at(cyl(0.12, 0.2, 1.45, "#7a5236"), -1.2, 0.72, 0.6));
  g.add(at(cyl(0.5, 0.5, 0.05, "#7a5236"), -1.2, 0.03, 0.6));
  const mug = new THREE.Group();
  mug.add(at(cyl(0.17, 0.15, 0.32, "#ffffff"), 0, 0.16, 0));
  mug.add(at(cyl(0.15, 0.15, 0.02, "#4a2a12"), 0, 0.3, 0));
  const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 16), mat("#ffffff"));
  hdl.position.set(0.19, 0.17, 0);
  mug.add(hdl);
  mug.position.set(-1.0, 1.55, 0.9);
  g.add(mug);
  const steam = [];
  for (let i = 0; i < 6; i++) {
    const s = sphere(0.11, "#ffffff");
    s.material = new THREE.MeshStandardMaterial({color: "#b9c6d3", transparent: true, opacity: 0.85, roughness: 1});
    s.userData.o = i / 6;
    g.add(s);
    steam.push(s);
  }
  g.userData.steam = steam;
  g.userData.mugPos = new THREE.Vector3(-1.0, 1.87, 0.9); // local (a cozinha está em x = KIT)
  // relógio de parede
  const clock = new THREE.Group();
  clock.add(rot(at(cyl(0.95, 0.95, 0.14, "#e05a47", {}, 48), 0, 0, 0), "x", Math.PI / 2));
  const face = canvasTex(256, 256, (c, W) => {
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill();
    c.fillStyle = "#1d1d1d"; c.font = "900 34px MontserratLocal, Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      c.fillText(String(h), W / 2 + Math.sin(a) * 98, W / 2 - Math.cos(a) * 98);
    }
  });
  const fm = new THREE.Mesh(new THREE.CircleGeometry(0.82, 48), new THREE.MeshBasicMaterial({map: face}));
  fm.position.z = 0.08;
  clock.add(fm);
  const hourH = new THREE.Group(), minH = new THREE.Group();
  hourH.add(at(box(0.07, 0.42, 0.02, "#1d1d1d"), 0, 0.19, 0));
  minH.add(at(box(0.05, 0.64, 0.02, "#1d1d1d"), 0, 0.3, 0));
  hourH.position.z = 0.1;
  minH.position.z = 0.12;
  clock.add(hourH, minH);
  clock.add(rot(at(cyl(0.05, 0.05, 0.05, "#1d1d1d"), 0, 0, 0.13), "x", Math.PI / 2));
  clock.position.set(CLOCK.x - KIT, CLOCK.y, CLOCK.z + 0.1);
  g.add(clock);
  g.userData.clock = {hourH, minH};
  g.traverse((m) => {
    if (m.isMesh) m.receiveShadow = true;
  });
  g.position.x = KIT;
  return g;
}
export function makeFridge() {
  const g = new THREE.Group();
  const bodyM = new THREE.MeshStandardMaterial({color: "#f4f6f8", roughness: 0.35, metalness: 0.1});
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.0, 1.6), bodyM);
  body.position.y = 2.0;
  g.add(body);
  // interior (visível com a porta aberta)
  g.add(at(box(1.8, 2.5, 0.05, "#d6f0ff"), 0, 1.45, 0.81));
  const glow = at(box(1.7, 2.4, 0.04, "#e8f7ff", {emissive: "#cfefff", ei: 0.8}), 0, 1.45, 0.78);
  g.add(glow);
  // portas: articuladas no lado direito (x = +1.0), abrem para a direita, longe do caminho da pizza
  const mkDoor = (h, y) => {
    const pivot = new THREE.Group();
    pivot.position.set(1.0, y, 0.82);
    const d = new THREE.Mesh(new THREE.BoxGeometry(2.0, h, 0.14), bodyM);
    d.position.set(-1.0, 0, 0.07);
    pivot.add(d);
    const hd = at(rbox(0.1, h * 0.5, 0.1, 0.04, "#9aa0a6", {metal: 0.8}), -1.8, 0, 0.2);
    pivot.add(hd);
    g.add(pivot);
    return pivot;
  };
  const top = mkDoor(1.25, 3.33), bottom = mkDoor(2.55, 1.35);
  // gelo (vira freezer)
  const ice = new THREE.Group();
  const iceM = new THREE.MeshStandardMaterial({color: "#bfe8ff", transparent: true, opacity: 0.85, roughness: 0.1});
  for (let i = 0; i < 9; i++) {
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5 + (i % 3) * 0.2, 8), iceM);
    sp.rotation.x = Math.PI;
    sp.position.set(-0.9 + i * 0.22, 3.75 - (i % 3) * 0.05, 1.0);
    ice.add(sp);
  }
  ice.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 1.7), iceM), 0, 4.08, 0));
  g.add(ice);
  g.userData = {bodyM, top, bottom, ice, glow};
  g.traverse((m) => (m.castShadow = true));
  return g;
}
export function makePizza() {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const tri = new THREE.Shape();
  tri.moveTo(-0.75, 1.6); tri.lineTo(0.75, 1.6); tri.lineTo(0, -0.1); tri.closePath();
  const slice = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, {depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2}), mat("#f2c14e"));
  slice.position.set(0, 0.55, -0.11);
  body.add(slice);
  body.add(at(rbox(1.75, 0.34, 0.36, 0.15, "#c9762c"), 0, 2.2, 0));
  for (const [x, y] of [[-0.35, 1.75], [0.3, 1.55], [0, 1.15], [0.2, 0.85]]) body.add(rot(at(cyl(0.13, 0.13, 0.06, "#d8402a"), x, y, 0.17), "x", Math.PI / 2));
  for (const s of [-1, 1]) {
    body.add(at(sphere(0.12, "#ffffff"), s * 0.2, 1.9, 0.18));
    body.add(at(sphere(0.06, "#1d1d1d"), s * 0.2, 1.9, 0.28));
  }
  // bigodão
  for (const s of [-1, 1]) body.add(rot(at(capsule(0.07, 0.3, "#3a2010"), s * 0.2, 1.62, 0.2), "z", Math.PI / 2 - s * 0.35));
  // pernas e braços
  const legs = [-1, 1].map((s) => {
    const l = new THREE.Group();
    l.position.set(s * 0.18, 0.55, 0);
    l.add(at(capsule(0.06, 0.35, "#f2c14e"), 0, -0.25, 0));
    l.add(at(rbox(0.18, 0.1, 0.28, 0.04, "#1d1d1d"), 0, -0.5, 0.05));
    g.add(l);
    return l;
  });
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group();
    a.position.set(s * 0.6, 1.3, 0.05);
    a.add(at(capsule(0.05, 0.4, "#f2c14e"), 0, -0.22, 0));
    a.rotation.z = s * 0.5;
    body.add(a);
    return a;
  });
  // título de eleitor
  const card = label(["TÍTULO DE", "ELEITOR"], 0.62, 0.42, {bg: "#2e9d55", color: "#ffffff", px: 78});
  card.position.set(0.85, 1.05, 0.25);
  body.add(card);
  g.userData = {legs, arms, body, card};
  g.traverse((m) => (m.castShadow = true));
  return g;
}

// ---------- meia sem par ----------
export function makeSock() {
  const g = new THREE.Group();
  const tex = canvasTex(64, 256, (c, W, H) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ["#9b59b6", "#ffd21f", "#2ebfa5", "#e8708f"][i % 4];
      c.fillRect(0, (i * H) / 8, W, H / 8 + 1);
    }
  });
  const sm = new THREE.MeshStandardMaterial({map: tex, roughness: 0.9});
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 1.1, 8, 24), sm);
  leg.position.y = 1.05;
  g.add(leg);
  const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.25, 8, 24), sm);
  foot.rotation.x = Math.PI / 2;
  foot.position.set(0, 0.33, 0.18);
  g.add(foot);
  g.add(at(cyl(0.38, 0.38, 0.22, "#ffffff"), 0, 1.92, 0));
  for (const s of [-1, 1]) {
    g.add(at(sphere(0.12, "#ffffff"), s * 0.14, 1.45, 0.31));
    g.add(at(sphere(0.06, "#1d1d1d"), s * 0.14, 1.45, 0.42));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 20), mat("#1d1d1d"));
    rim.position.set(s * 0.14, 1.45, 0.4);
    g.add(rim);
  }
  g.add(at(box(0.08, 0.02, 0.02, "#1d1d1d"), 0, 1.45, 0.42));
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 16, Math.PI), mat("#1d1d1d"));
  smile.rotation.z = Math.PI;
  smile.position.set(0, 1.25, 0.34);
  g.add(smile);
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group();
    a.position.set(s * 0.36, 1.15, 0);
    a.add(at(capsule(0.06, 0.38, "#9b59b6"), 0, -0.22, 0));
    a.add(at(sphere(0.09, "#ffffff"), 0, -0.48, 0));
    a.rotation.z = s * 0.35;
    g.add(a);
    const grip = new THREE.Group();
    grip.position.y = -0.5;
    a.add(grip);
    a.userData.grip = grip;
    return a;
  });
  g.userData = {arms, foot};
  g.traverse((m) => (m.castShadow = true));
  return g;
}
function makeDesk() {
  const g = new THREE.Group();
  g.add(at(rbox(1.5, 0.55, 0.7, 0.04, "#6b4128"), 0, 0.28, 0));
  const plate = label(["CÔNSUL DAS", "MEIAS PERDIDAS"], 1.3, 0.36, {bg: "#ffd21f", px: 62});
  plate.position.set(0, 0.3, 0.36);
  g.add(plate);
  g.add(at(cyl(0.02, 0.02, 0.5, "#9aa0a6"), 0.55, 0.8, -0.1));
  const flag = label(["M"], 0.3, 0.2, {bg: "#2f7df6", color: "#ffffff", px: 150});
  flag.position.set(0.71, 0.95, -0.1);
  g.add(flag);
  // botão VOLTAR
  const btn = new THREE.Group();
  btn.add(cyl(0.2, 0.22, 0.08, "#2a2a2a"));
  const cap = at(cyl(0.16, 0.16, 0.1, "#e53935", {emissive: "#e53935", ei: 0.2}), 0, 0.08, 0);
  btn.add(cap);
  const bl = label(["VOLTAR"], 0.5, 0.14, {bg: "#ffffff", px: 90});
  bl.position.set(0, 0.05, 0.24);
  btn.add(bl);
  btn.position.set(-0.45, 0.6, 0.15);
  g.add(btn);
  g.userData = {btn, cap};
  return g;
}
export function makeDignityBox() {
  const g = new THREE.Group();
  g.add(rbox(0.5, 0.4, 0.4, 0.04, "#ffffff"));
  g.add(at(box(0.52, 0.42, 0.08, "#e53935"), 0, 0, 0));
  g.add(at(box(0.08, 0.42, 0.42, "#e53935"), 0, 0, 0));
  const t = label(["DIGNIDADE"], 0.48, 0.12, {bg: "#ffffff", px: 80});
  t.position.set(0, 0.07, 0.21);
  g.add(t);
  return g;
}
function makeBattery() {
  const g = new THREE.Group();
  g.add(cyl(0.08, 0.08, 0.36, "#1d1d1d"));
  g.add(at(cyl(0.081, 0.081, 0.16, "#d4a537", {metal: 0.6}), 0, 0.1, 0));
  g.add(at(cyl(0.03, 0.03, 0.03, "#bfc5cc"), 0, 0.195, 0));
  return g;
}

export function buildWorld() {
  const world = new THREE.Group();
  const refs = {};
  world.add(buildLiving());
  refs.sofa = buildSofa();
  world.add(refs.sofa);
  refs.tv = buildTV();
  world.add(refs.tv);
  const alm = buildAlmofadistao();
  world.add(alm);
  refs.almBar = alm.userData.bar;
  refs.guard = makePillowGuard();
  refs.guard.position.set(ALM + 0.4, 0, 0.2);
  world.add(refs.guard);
  refs.giantArm = makeGiantArm();
  world.add(refs.giantArm);
  refs.crumbs = Array.from({length: 3}, (_, i) => {
    const c = rbox(0.5, 0.35, 0.45, 0.12, ["#d9a35c", "#c98a43", "#e6b877"][i]);
    world.add(c);
    return c;
  });
  world.add(buildFarm());
  const kit = buildKitchen();
  world.add(kit);
  refs.clock = kit.userData.clock;
  refs.steam = kit.userData.steam;
  refs.mugPos = kit.userData.mugPos;
  refs.bird = kit.userData.bird;
  refs.fridge = makeFridge();
  refs.fridge.position.set(FRIDGE.x, 0, FRIDGE.z);
  world.add(refs.fridge);
  refs.pizza = makePizza();
  world.add(refs.pizza);
  refs.batteries = [makeBattery(), makeBattery()];
  refs.batteries.forEach((b) => world.add(b));

  refs.prof = makeProfessor({mood: "feliz"});
  refs.prof.traverse((m) => (m.castShadow = true));
  world.add(refs.prof);
  refs.remote = makeRemote();
  world.add(refs.remote);
  refs.phone = makePhone();
  world.add(refs.phone);
  refs.hat = makeStrawHat();
  world.add(refs.hat);
  refs.twin = makeEvilTwin();
  refs.twin.traverse((m) => (m.castShadow = true));
  world.add(refs.twin);

  refs.sock = makeSock();
  world.add(refs.sock);
  refs.desk = makeDesk();
  refs.desk.position.set(TABLE.x + 0.55, TABLE.y, TABLE.z + 0.05);
  world.add(refs.desk);
  refs.dignity = makeDignityBox();
  world.add(refs.dignity);
  refs.sockPhone = makePhone();
  world.add(refs.sockPhone);
  return {world, refs};
}
