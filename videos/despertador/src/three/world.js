// "O despertador não tocou?": quarto (x = 0), banheiro (x = −60), cozinha (x = −120), rua (x = 60), escritório (x = 120).
// Interiores com 3 paredes + forro plano (a câmera fica no lado aberto, +z). As casas da rua têm telhado de duas
// águas com a cumeeira ao longo de x, oitões fechando as pontas e beiral apoiado no topo das paredes.
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, capsule, at, COLORS} from "./professor.js";
import {canvasTex, makePhone} from "./gymcast.js";
import {makePerson, HAIRS, HAIR_COLORS, SHIRTS, SKINS} from "./people.js";

export const ROOM = {x: 7, z0: -6, z1: 6, H: 6.2};
export const BATH = -60, KIT = -120, STREET = 60, OFFICE = 120;
export const BED = {x0: -3.4, x1: 0.2, z0: -5.8, z1: -1.0, top: 1.1};
export const STAND = {x: 1.4, z: -5.0, top: 1.45};
export const HOUSE = {x0: -9, x1: -1, z0: -8, z1: -2, h: 4.4, door: -5, win: -2.6};
export const NEIGH = {x0: 3.5, x1: 11, z0: -8, z1: -2, h: 4.4, door: 7.2, win: 9.6};
export const STREET_Z = 6;
export const MEET = {x: 0, z0: -4.2, z1: 0.6, top: 1.35};

const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const cyl = (rt, rb, h, c, o, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
const slab = (x0, x1, y0, y1, z0, z1, c, o) => at(box(x1 - x0, y1 - y0, z1 - z0, c, o), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const rot = (o, k, val) => ((o.rotation[k] = val), o);

function label(lines, w, h, {bg = "#ffffff", color = "#1d1d1d", px = 90} = {}) {
  const tex = canvasTex(512, Math.round((512 * h) / w), (c, W, H) => {
    if (bg) {
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
    }
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${px}px MontserratLocal, Arial`;
    lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.1));
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.6, transparent: !bg}));
}

// ---------- cômodo: piso, 3 paredes, forro (com um painel que pode sair voando) ----------
function roomShell(x0, {floor = "#c8925a", wall = "#f3e6cf", floorTex = null, wallTex = null, hole = null} = {}) {
  const g = new THREE.Group();
  const {x, z0, z1, H} = ROOM;
  const fl = slab(-x, x, -0.2, 0, z0, z1 + 2, floor);
  if (floorTex) fl.material = new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.7});
  g.add(fl);
  const walls = [slab(-x, x, 0, H, z0 - 0.3, z0, wall), slab(-x - 0.3, -x, 0, H, z0 - 0.3, z1 + 2, wall), slab(x, x + 0.3, 0, H, z0 - 0.3, z1 + 2, wall)];
  if (wallTex) walls.forEach((w) => (w.material = new THREE.MeshStandardMaterial({map: wallTex, roughness: 0.5})));
  walls.forEach((w) => g.add(w));
  // forro: se houver "hole" [hx0, hx1, hz0, hz1], o forro é feito em volta e o painel do meio fica solto
  const cy0 = H, cy1 = H + 0.25, cc = "#fbf8f2";
  let panel = null;
  if (hole) {
    const [hx0, hx1, hz0, hz1] = hole;
    g.add(slab(-x - 0.3, hx0, cy0, cy1, z0 - 0.3, z1 + 2, cc));
    g.add(slab(hx1, x + 0.3, cy0, cy1, z0 - 0.3, z1 + 2, cc));
    g.add(slab(hx0, hx1, cy0, cy1, z0 - 0.3, hz0, cc));
    g.add(slab(hx0, hx1, cy0, cy1, hz1, z1 + 2, cc));
    panel = slab(hx0, hx1, cy0, cy1, hz0, hz1, cc);
    g.add(panel);
  } else g.add(slab(-x - 0.3, x + 0.3, cy0, cy1, z0 - 0.3, z1 + 2, cc));
  g.add(slab(-x, x, 0, 0.18, z0, z0 + 0.06, "#ffffff"));
  g.children.forEach((m) => {
    m.receiveShadow = true;
    m.castShadow = false;
  });
  g.position.x = x0;
  g.userData.panel = panel;
  return g;
}
function windowOn(g, {x, y, z, w = 2.2, h = 1.8, rotY = 0, glass = "#9fd6ff"}) {
  const wg = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: glass}));
  gl.position.z = 0.01;
  wg.add(gl);
  wg.add(at(box(w + 0.24, 0.14, 0.12, "#ffffff"), 0, h / 2, 0.05));
  wg.add(at(box(w + 0.24, 0.14, 0.12, "#ffffff"), 0, -h / 2, 0.05));
  wg.add(at(box(0.14, h, 0.12, "#ffffff"), -w / 2, 0, 0.05));
  wg.add(at(box(0.14, h, 0.12, "#ffffff"), w / 2, 0, 0.05));
  wg.add(at(box(0.07, h, 0.08, "#ffffff"), 0, 0, 0.05));
  wg.add(at(box(w + 0.5, 0.1, 0.3, "#ffffff"), 0, -h / 2 - 0.08, 0.12));
  wg.position.set(x, y, z);
  wg.rotation.y = rotY;
  wg.userData.glass = gl;
  g.add(wg);
  return wg;
}
function lamp(g) {
  g.add(at(cyl(0.05, 0.05, 0.5, "#9a9a9a"), 0, ROOM.H - 0.25, -1));
  g.add(at(mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), "#fff6dc", {emissive: "#fff1c0", ei: 0.5}), 0, ROOM.H - 0.75, -1));
}
function stripes(colors, w = 64, h = 64, vertical = false) {
  const t = canvasTex(w, h, (c, W, H) => {
    const n = colors.length * 2;
    for (let i = 0; i < n; i++) {
      c.fillStyle = colors[i % colors.length];
      if (vertical) c.fillRect((i * W) / n, 0, W / n + 1, H);
      else c.fillRect(0, (i * H) / n, W, H / n + 1);
    }
  });
  return t;
}
function tilesTex(a, b, n = 4) {
  const t = canvasTex(256, 256, (c, W) => {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      c.fillStyle = (i + j) % 2 ? a : b;
      c.fillRect((i * W) / n, (j * W) / n, W / n, W / n);
    }
    c.strokeStyle = "rgba(255,255,255,0.7)";
    c.lineWidth = 4;
    for (let i = 0; i <= n; i++) {
      c.beginPath(); c.moveTo((i * W) / n, 0); c.lineTo((i * W) / n, W); c.stroke();
      c.beginPath(); c.moveTo(0, (i * W) / n); c.lineTo(W, (i * W) / n); c.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------- quarto ----------
function buildBedroom() {
  const g = roomShell(0, {floor: "#b98250", wall: "#dfe9f7"});
  lamp(g);
  for (let i = -6; i <= 6; i++) g.add(slab(i * 1.1 - 0.01, i * 1.1 + 0.01, 0, 0.005, ROOM.z0, ROOM.z1 + 2, "#9c6a3d"));
  const B = BED, cx = (B.x0 + B.x1) / 2;
  // cama: estrado, colchão, cabeceira, travesseiro
  g.add(slab(B.x0, B.x1, 0.2, 0.62, B.z0, B.z1, "#8a5a36"));
  for (const sx of [B.x0 + 0.15, B.x1 - 0.15]) for (const sz of [B.z0 + 0.15, B.z1 - 0.15]) g.add(at(box(0.2, 0.2, 0.2, "#6b4128"), sx, 0.1, sz));
  g.add(at(rbox(B.x1 - B.x0 - 0.1, 0.5, B.z1 - B.z0 - 0.1, 0.15, "#ffffff"), cx, 0.85, (B.z0 + B.z1) / 2));
  g.add(at(rbox(B.x1 - B.x0 + 0.2, 2.6, 0.3, 0.12, "#8a5a36"), cx, 1.3, B.z0 - 0.1));
  g.add(at(rbox(1.4, 0.4, 0.8, 0.18, "#ffffff"), cx - 0.85, 1.25, B.z0 + 0.6));
  g.add(at(rbox(1.4, 0.4, 0.8, 0.18, "#ffffff"), cx + 0.85, 1.25, B.z0 + 0.6));
  // criado-mudo
  g.add(at(rbox(1.2, STAND.top, 1.0, 0.06, "#a36a3e"), STAND.x, STAND.top / 2, STAND.z));
  g.add(at(box(0.3, 0.05, 0.05, "#d4a537"), STAND.x, STAND.top * 0.6, STAND.z + 0.52));
  // abajur no criado-mudo
  g.add(at(cyl(0.12, 0.16, 0.06, "#2a2a2a"), STAND.x + 0.35, STAND.top + 0.03, STAND.z - 0.2));
  g.add(at(cyl(0.03, 0.03, 0.5, "#2a2a2a"), STAND.x + 0.35, STAND.top + 0.28, STAND.z - 0.2));
  g.add(at(cyl(0.2, 0.3, 0.35, "#ffe9b0", {emissive: "#ffe7a8", ei: 0.4}), STAND.x + 0.35, STAND.top + 0.6, STAND.z - 0.2));
  // guarda-roupa, quadro, tapete, janela
  g.add(at(rbox(2.6, 4.6, 1.2, 0.08, "#f2e3c9"), 4.8, 2.3, -5.3));
  g.add(at(box(0.04, 4.2, 0.02, "#c9b89a"), 4.8, 2.3, -4.69));
  for (const s of [-1, 1]) g.add(at(box(0.08, 0.5, 0.06, "#8a6a4a"), 4.8 + s * 0.2, 2.4, -4.66));
  const art = canvasTex(256, 180, (c, W, H) => {
    c.fillStyle = "#16224a"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffe9a0"; c.beginPath(); c.arc(180, 60, 30, 0, 7); c.fill();
    c.fillStyle = "#16224a"; c.beginPath(); c.arc(195, 50, 28, 0, 7); c.fill();
    c.fillStyle = "#ffffff"; for (const [x, y] of [[40, 40], [90, 80], [60, 130], [140, 30], [220, 140]]) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshStandardMaterial({map: art}));
  pic.position.set(cx, 4.0, ROOM.z0 + 0.06);
  g.add(pic);
  g.add(at(box(2.0, 1.4, 0.06, "#ffffff"), cx, 4.0, ROOM.z0 + 0.02));
  const rug = cyl(2.2, 2.2, 0.03, "#7fb3e6", {}, 40);
  rug.scale.z = 0.6;
  rug.position.set(1.4, 0.02, -0.4);
  g.add(rug);
  const win = windowOn(g, {x: -ROOM.x + 0.02, y: 3.2, z: -2.2, rotY: Math.PI / 2, w: 2.4, h: 2.0});
  g.userData.win = win;
  return g;
}

// ---------- banheiro ----------
function buildBathroom() {
  const wall = tilesTex("#bfe3f2", "#d7eef8");
  wall.repeat.set(6, 3);
  const floor = tilesTex("#ffffff", "#9cc9de");
  floor.repeat.set(8, 8);
  const g = roomShell(0, {wallTex: wall, floorTex: floor, hole: [-0.4, 2.0, -4.6, -2.4]});
  lamp(g);
  // pia de coluna, espelho, armário, toalha, box
  g.add(at(cyl(0.3, 0.4, 2.0, "#ffffff"), -2.4, 1.0, -5.3));
  g.add(at(rbox(1.8, 0.35, 1.1, 0.15, "#ffffff"), -2.4, 2.1, -5.25));
  g.add(at(cyl(0.45, 0.4, 0.1, "#cfe3ee"), -2.4, 2.26, -5.2));
  g.add(at(cyl(0.05, 0.05, 0.4, "#c0c6cc", {metal: 0.8}), -2.4, 2.5, -5.65));
  g.add(at(rbox(0.1, 0.06, 0.4, 0.02, "#c0c6cc", {metal: 0.8}), -2.4, 2.7, -5.48));
  g.add(at(rbox(1.7, 2.0, 0.12, 0.05, "#ffffff"), -2.4, 4.0, -5.92));
  g.add(at(box(1.5, 1.8, 0.02, "#d7f0ff", {metal: 0.6, rough: 0.05}), -2.4, 4.0, -5.85));
  g.add(at(cyl(0.04, 0.04, 1.4, "#c0c6cc", {metal: 0.8}), 2.6, 3.6, -5.85)).children;
  const towel = at(rbox(1.0, 1.3, 0.08, 0.04, "#ff8a65"), 2.6, 2.95, -5.8);
  g.add(towel);
  g.add(at(box(0.9, 0.06, 0.1, "#ffffff"), 2.6, 2.6, -5.75));
  // box de vidro e chuveiro
  g.add(at(box(0.06, 4.0, 3.2, "#cfe9f7", {metal: 0.3, rough: 0.05}), 4.3, 2.0, -4.4));
  g.add(at(cyl(0.3, 0.3, 0.08, "#c0c6cc", {metal: 0.8}), 5.6, 4.8, -5.4));
  g.add(at(cyl(0.04, 0.04, 1.2, "#c0c6cc", {metal: 0.8}), 5.6, 5.3, -5.8));
  g.position.x = BATH;
  return g;
}

// ---------- cozinha ----------
function buildKitchen() {
  const floor = tilesTex("#f2f2f2", "#e05a47");
  floor.repeat.set(7, 7);
  const g = roomShell(0, {wall: "#fff2d6", floorTex: floor});
  lamp(g);
  g.add(slab(-6.6, 3.0, 1.0, 2.8, ROOM.z0, ROOM.z0 + 0.03, "#ffffff"));
  for (let i = 0; i < 19; i++) g.add(slab(-6.6 + i * 0.52, -6.6 + i * 0.52 + 0.02, 1.0, 2.8, ROOM.z0, ROOM.z0 + 0.04, "#f0e2c2"));
  g.add(at(box(9.6, 1.0, 1.3, "#2f7d6b"), -1.8, 0.5, ROOM.z0 + 0.65));
  g.add(at(box(9.8, 0.12, 1.4, "#f2efe8"), -1.8, 1.06, ROOM.z0 + 0.7));
  for (let i = 0; i < 6; i++) g.add(at(box(0.3, 0.05, 0.05, "#d4a537"), -6.0 + i * 1.62, 0.85, ROOM.z0 + 1.34));
  g.add(at(box(3.0, 1.2, 0.7, "#2f7d6b"), -5.0, 4.4, ROOM.z0 + 0.35));
  windowOn(g, {x: 1.0, y: 3.4, z: ROOM.z0 + 0.02, w: 2.4, h: 1.7});
  // fruteira e torradeira
  g.add(at(cyl(0.45, 0.3, 0.2, "#ffffff"), -4.2, 1.22, -5.1));
  for (const [dx, c] of [[-0.15, "#e74c3c"], [0.15, "#f2c84b"], [0, "#6ab84f"]]) g.add(at(sphere(0.16, c), -4.2 + dx, 1.42, -5.1 + (dx === 0 ? 0.1 : 0)));
  g.add(at(rbox(0.8, 0.55, 0.5, 0.1, "#c9ced6", {metal: 0.6}), 2.2, 1.4, -5.2));
  g.position.x = KIT;
  return g;
}
export function makeCoffeeMaker() {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  body.add(at(rbox(0.9, 0.18, 0.9, 0.06, "#1d1d1d"), 0, 0.09, 0));
  body.add(at(rbox(0.9, 1.5, 0.35, 0.08, "#1d1d1d"), 0, 0.85, -0.3));
  body.add(at(rbox(0.95, 0.3, 0.95, 0.1, "#1d1d1d"), 0, 1.6, 0.02));
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.36, 0.75, 24), new THREE.MeshPhysicalMaterial({color: "#ffffff", transparent: true, opacity: 0.35, roughness: 0.05}));
  jug.position.set(0, 0.58, 0.1);
  body.add(jug);
  body.add(at(cyl(0.31, 0.34, 0.45, "#4a2412"), 0, 0.45, 0.1));
  body.add(at(rbox(0.12, 0.45, 0.1, 0.04, "#1d1d1d"), 0.42, 0.62, 0.1));
  // rosto no painel
  for (const s of [-1, 1]) {
    body.add(at(sphere(0.08, "#ffffff"), s * 0.18, 1.2, -0.11));
    body.add(at(sphere(0.04, "#1d1d1d"), s * 0.18, 1.2, -0.05));
  }
  body.add(at(cyl(0.03, 0.03, 0.02, "#e53935", {emissive: "#e53935", ei: 0.8}), 0.32, 1.0, -0.12)).rotation.x = 0;
  // kit de corrida (aparece na transformação)
  const race = new THREE.Group();
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = new THREE.Group();
    w.add(rot(cyl(0.22, 0.22, 0.16, "#1d1d1d", {}, 20), "z", Math.PI / 2));
    w.add(rot(cyl(0.1, 0.1, 0.17, "#c0c6cc", {metal: 0.8}, 16), "z", Math.PI / 2));
    w.position.set(sx * 0.55, 0.12, sz * 0.38);
    race.add(w);
    wheels.push(w);
  }
  race.add(at(box(1.3, 0.06, 0.3, "#e53935"), 0, 2.05, -0.45));
  for (const s of [-1, 1]) race.add(at(box(0.06, 0.35, 0.06, "#e53935"), s * 0.5, 1.88, -0.45));
  for (const s of [-1, 1]) race.add(at(rot(cyl(0.07, 0.09, 0.45, "#c0c6cc", {metal: 0.8}), "x", Math.PI / 2), s * 0.25, 0.25, -0.75));
  const flames = [-1, 1].map((s) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.5, 12), new THREE.MeshBasicMaterial({color: "#ff8a1f"}));
    f.rotation.x = -Math.PI / 2;
    f.position.set(s * 0.25, 0.25, -1.1);
    race.add(f);
    return f;
  });
  race.add(at(box(0.92, 0.12, 0.02, "#ffd21f"), 0, 0.9, -0.13));
  race.add(at(box(0.92, 0.12, 0.02, "#ffd21f"), 0, 0.72, -0.13));
  g.add(race);
  g.userData = {body, race, wheels, flames};
  g.traverse((m) => (m.castShadow = true));
  return g;
}

// ---------- rua com as duas casas ----------
function gableRoof(span, len, rise, wallC, roofC) {
  const g = new THREE.Group();
  const half = span / 2;
  const tri = new THREE.Shape();
  tri.moveTo(-half, 0); tri.lineTo(half, 0); tri.lineTo(0, rise); tri.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, {depth: len, bevelEnabled: false}), mat(wallC));
  gable.rotation.y = Math.PI / 2;
  gable.position.x = -len / 2;
  gable.castShadow = gable.receiveShadow = true;
  g.add(gable);
  const slope = Math.atan2(rise, half), sl = Math.hypot(rise, half) + 0.55, T = 0.22;
  const slabs = [];
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(len + 0.7, T, sl), mat(roofC));
    r.rotation.x = s * slope;
    r.position.set(0, rise / 2 + (T / 2) * Math.cos(slope) - 0.275 * Math.sin(slope), s * (half / 2 + (T / 2) * Math.sin(slope) + 0.275 * Math.cos(slope)));
    r.castShadow = r.receiveShadow = true;
    g.add(r);
    slabs.push(r);
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, len + 0.8, 12), mat(roofC));
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = rise + T * 0.75;
  g.add(ridge);
  g.userData = {slope, half, rise, slabs};
  return g;
}
function makeHouse({x0, x1, z0, z1, h, wall, roof, door, win, winGlass = "#9fd6ff"}) {
  const g = new THREE.Group();
  g.add(slab(x0, x1, 0, h, z0, z1, wall));
  const roofG = gableRoof(z1 - z0, x1 - x0, 2.3, wall, roof);
  roofG.position.set((x0 + x1) / 2, h, (z0 + z1) / 2);
  g.add(roofG);
  const w = windowOn(g, {x: win, y: 2.4, z: z1 + 0.01, w: 1.8, h: 1.6, glass: winGlass});
  g.add(slab(door - 0.7, door + 0.7, 0, 2.6, z1, z1 + 0.04, "#1d1d1d")); // vão escuro atrás da porta
  const pivot = new THREE.Group();
  pivot.position.set(door - 0.6, 0, z1 + 0.04);
  pivot.add(at(rbox(1.2, 2.5, 0.1, 0.03, "#8a4a2a"), 0.6, 1.25, 0.05));
  pivot.add(at(sphere(0.07, "#d4a537", {metal: 0.7}), 1.0, 1.2, 0.14));
  g.add(pivot);
  g.add(slab(door - 0.75, door + 0.75, 0, 0.12, z1, z1 + 0.5, "#cfcfcf"));
  g.userData = {door: pivot, win: w, roof: roofG};
  return g;
}
function buildStreet() {
  const g = new THREE.Group();
  g.add(at(box(160, 0.4, 60, "#7cc35a"), 0, -0.2, -10));
  g.add(slab(-80, 80, 0, 0.02, STREET_Z - 1.6, STREET_Z + 3.4, "#55595f"));
  for (let i = -20; i < 20; i++) g.add(slab(i * 4, i * 4 + 2, 0.02, 0.03, STREET_Z + 0.85, STREET_Z + 0.95, "#ffffff"));
  g.add(slab(-80, 80, 0, 0.18, STREET_Z - 3.0, STREET_Z - 1.6, "#d6d2c8"));
  g.add(slab(-80, 80, 0, 0.18, STREET_Z + 3.4, STREET_Z + 4.8, "#d6d2c8"));
  const mine = makeHouse({...HOUSE, wall: "#f6d9a8", roof: "#c8553d"});
  const nb = makeHouse({...NEIGH, wall: "#bfe0c8", roof: "#4a6fa5"});
  g.add(mine, nb);
  // caminho da porta até a calçada
  g.add(slab(HOUSE.door - 0.6, HOUSE.door + 0.6, 0, 0.04, HOUSE.z1 + 0.5, STREET_Z - 3.0, "#d6d2c8"));
  g.add(slab(NEIGH.door - 0.6, NEIGH.door + 0.6, 0, 0.04, NEIGH.z1 + 0.5, STREET_Z - 3.0, "#d6d2c8"));
  // cerca baixa entre as casas e árvores
  for (let i = 0; i < 8; i++) g.add(at(box(0.15, 1.1, 0.15, "#ffffff"), 1.3, 0.55, -7.6 + i * 1.05));
  for (const y of [0.45, 0.9]) g.add(slab(1.24, 1.36, y, y + 0.1, -7.6, -0.25, "#ffffff"));
  for (const [x, z] of [[-13, -4], [15, -5], [-16, -12], [20, -12]]) {
    g.add(at(cyl(0.25, 0.32, 2.4, "#8a5a36"), x, 1.2, z));
    g.add(at(sphere(1.6, "#4caf50"), x, 3.4, z));
    g.add(at(sphere(1.1, "#5fbf5f"), x + 0.7, 4.2, z + 0.3));
  }
  // casas do fundo
  for (const [x, c, r] of [[-22, "#f2c6c6", "#8e5a9b"], [24, "#f6e7a8", "#c8553d"]]) {
    const hb = makeHouse({x0: x - 4, x1: x + 4, z0: -10, z1: -4, h: 4.2, wall: c, roof: r, door: x - 1.5, win: x + 1.8});
    g.add(hb);
  }
  // ---------- cidadezinha ao fundo ----------
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.add(at(box(260, 0.4, 70, "#78bd57"), 0, -0.22, -60));
  const townGlass = new THREE.MeshStandardMaterial({color: "#9fd6ff", roughness: 0.3});
  const tree = (x, z, k = 1) => {
    g.add(at(cyl(0.22 * k, 0.3 * k, 2.2 * k, "#8a5a36"), x, 1.1 * k, z));
    g.add(at(sphere(1.4 * k, rnd() > 0.5 ? "#4caf50" : "#3f9d48"), x, 3.0 * k, z));
    g.add(at(sphere(1.0 * k, "#62c05f"), x + 0.6 * k, 3.8 * k, z + 0.3 * k));
  };
  const pine = (x, z, k = 1) => {
    g.add(at(cyl(0.18 * k, 0.24 * k, 1.2 * k, "#7a4b2c"), x, 0.6 * k, z));
    for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry((1.5 - i * 0.35) * k, 1.8 * k, 10), mat("#2f8a4a"));
      c.position.set(x, (1.6 + i * 1.0) * k, z);
      g.add(c);
    }
  };
  const winRow = (x0, x1, y, z) => {
    for (let x = x0 + 1; x <= x1 - 1; x += 1.8) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), townGlass);
      w.position.set(x, y, z + 0.02);
      g.add(w);
    }
  };
  // 2ª fileira: casinhas
  const pal = [["#f7c9a8", "#b5473a"], ["#cfe3f7", "#3e6aa8"], ["#f8efb0", "#c8553d"], ["#e6d0f2", "#7b4f9e"], ["#c9eed6", "#2f7d5b"], ["#ffd9e0", "#a8433f"]];
  for (let i = 0; i < 12; i++) {
    const x = -60 + i * 10.5 + (rnd() - 0.5) * 1.5;
    const [wall, roof] = pal[i % pal.length];
    g.add(makeHouse({x0: x - 3.4, x1: x + 3.4, z0: -22, z1: -16.5, h: 3.6 + rnd() * 0.8, wall, roof, door: x - 1.4, win: x + 1.5}));
    tree(x + 5.2, -15 + rnd(), 0.8 + rnd() * 0.25);
  }
  // 3ª fileira: prédios baixos, igreja e caixa d'água
  for (let i = 0; i < 10; i++) {
    const x = -58 + i * 13;
    if (i === 4) {
      // igrejinha
      g.add(slab(x - 3, x + 3, 0, 6, -36, -29, "#fbf6ec"));
      const rf = gableRoof(7, 6, 2.4, "#fbf6ec", "#c8553d");
      rf.position.set(x, 6, -32.5);
      g.add(rf);
      g.add(slab(x - 1.2, x + 1.2, 0, 11, -31, -28.6, "#fbf6ec"));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3, 4), mat("#c8553d"));
      tip.position.set(x, 12.5, -29.8);
      tip.rotation.y = Math.PI / 4;
      g.add(tip);
      g.add(at(cyl(0.6, 0.6, 0.12, "#ffffff"), x, 9, -28.5).rotateX(Math.PI / 2));
      g.add(slab(x - 0.7, x + 0.7, 0, 2.6, -28.6, -28.5, "#6b3b22"));
      continue;
    }
    if (i === 7) {
      // caixa d'água
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(at(cyl(0.12, 0.12, 7, "#9aa0a6"), x + dx, 3.5, -32 + dz));
      g.add(at(cyl(2, 2, 2.6, "#e9edf0"), x, 8.2, -32));
      g.add(at(new THREE.Mesh(new THREE.ConeGeometry(2.2, 1, 16), mat("#5b8fb8")), x, 10, -32));
      continue;
    }
    const h = 6 + Math.floor(rnd() * 3) * 2.2;
    const c = ["#e8b796", "#b9cfe0", "#f1e3c2", "#d8c4e6"][i % 4];
    g.add(slab(x - 4, x + 4, 0, h, -36, -29, c));
    g.add(slab(x - 4.2, x + 4.2, h, h + 0.3, -36.2, -28.8, "#8d8d8d"));
    for (let y = 2.2; y < h - 0.5; y += 2.2) winRow(x - 4, x + 4, y, -29);
  }
  for (let i = 0; i < 16; i++) pine(-62 + i * 8.3 + rnd() * 2, -40 - rnd() * 3, 1.1 + rnd() * 0.5);
  // morros ao longe
  for (let i = 0; i < 7; i++) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(16 + rnd() * 6, 24, 12), mat(i % 2 ? "#5aa548" : "#4c9440"));
    hl.scale.set(1.6, 0.5, 0.8);
    hl.position.set(-80 + i * 27, -2, -70 - rnd() * 6);
    g.add(hl);
  }
  // árvores extras na frente das casas e postes na calçada
  for (const [x, z] of [[-30, -3], [-38, -6], [32, -3], [40, -6], [-48, -5], [50, -4]]) tree(x, z, 1.05);
  for (const [x, z, k] of [[2.3, -10.5, 1.7], [-11.2, -9.5, 1.45], [13, -9.5, 1.55], [-4.5, -12, 1.6], [7.5, -12.5, 1.5]]) tree(x, z, k);
  for (const x of [-34, -18, 2.4, 17, 34, 50]) {
    g.add(at(cyl(0.08, 0.1, 4.2, "#4a4f57"), x, 2.1, STREET_Z - 2.7));
    g.add(at(box(0.9, 0.12, 0.25, "#4a4f57"), x + 0.4, 4.2, STREET_Z - 2.7));
    g.add(at(sphere(0.2, "#fff4c8", {emissive: "#ffe9a0", ei: 0.6}), x + 0.8, 4.05, STREET_Z - 2.7));
  }
  // lua (só à noite)
  const moon = at(mesh(new THREE.SphereGeometry(2.2, 32, 16), "#fff6d0", {emissive: "#fff3c0", ei: 1.2}), 14, 20, -45);
  g.add(moon);
  g.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  g.position.x = STREET;
  g.userData = {mine, nb, moon, townGlass};
  return g;
}

// ---------- escritório com mesa de reunião ----------
function buildOffice() {
  const g = roomShell(0, {floor: "#9aa3ad", wall: "#eef1f4"});
  lamp(g);
  for (let i = -3; i <= 3; i++) g.add(slab(i * 2 - 0.01, i * 2 + 0.01, 0, 0.005, ROOM.z0, ROOM.z1 + 2, "#8a939c"));
  windowOn(g, {x: -3.6, y: 3.4, z: ROOM.z0 + 0.02, w: 3.0, h: 2.2});
  windowOn(g, {x: 3.6, y: 3.4, z: ROOM.z0 + 0.02, w: 3.0, h: 2.2});
  // quadro branco com gráfico
  const chart = canvasTex(256, 160, (c, W, H) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#e53935"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(20, 130); c.lineTo(80, 90); c.lineTo(130, 110); c.lineTo(220, 30); c.stroke();
  });
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshStandardMaterial({map: chart}));
  wb.position.set(0, 3.6, ROOM.z0 + 0.06);
  g.add(wb);
  g.add(at(box(1.95, 1.25, 0.05, "#9aa0a6"), 0, 3.6, ROOM.z0 + 0.03));
  // mesa de reunião (ao longo de z) e cadeiras
  const M = MEET;
  g.add(at(rbox(2.4, 0.14, M.z1 - M.z0, 0.06, "#6b4128"), M.x, M.top - 0.07, (M.z0 + M.z1) / 2));
  for (const sz of [M.z0 + 0.5, M.z1 - 0.5]) g.add(at(cyl(0.12, 0.2, M.top - 0.14, "#3a3d45"), M.x, (M.top - 0.14) / 2, sz));
  const chair = (x, z, ry) => {
    const c = new THREE.Group();
    c.add(at(rbox(1.0, 0.16, 1.0, 0.06, "#2f4de6"), 0, 0.78, 0));
    c.add(at(rbox(1.0, 1.4, 0.16, 0.06, "#2f4de6"), 0, 1.5, -0.45));
    c.add(at(cyl(0.06, 0.06, 0.7, "#3a3d45"), 0, 0.38, 0));
    c.add(at(cyl(0.4, 0.4, 0.05, "#3a3d45"), 0, 0.03, 0));
    c.position.set(x, 0, z);
    c.rotation.y = ry;
    g.add(c);
    return c;
  };
  for (const z of [-2.9, -0.9]) {
    chair(M.x - 1.9, z, Math.PI / 2);
    chair(M.x + 1.9, z, -Math.PI / 2);
  }
  const head = chair(M.x, M.z0 - 0.9, 0);
  head.scale.set(1.2, 1.4, 1.2); // cadeira do chefe
  // papéis e canecas
  for (const [x, z] of [[-0.6, -2.9], [0.6, -0.9], [0.6, -2.9], [-0.6, -0.9]]) g.add(at(box(0.5, 0.02, 0.65, "#ffffff"), M.x + x, M.top + 0.01, z));
  g.add(at(cyl(0.6, 0.45, 0.8, "#d36b4f"), 5.6, 0.4, -4.8));
  for (let i = 0; i < 6; i++) g.add(at(sphere(0.45, i % 2 ? "#3fa34d" : "#2f8a3e"), 5.6 + Math.sin(i * 2) * 0.3, 1.3 + (i % 3) * 0.3, -4.8 + Math.cos(i * 2) * 0.3));
  g.position.x = OFFICE;
  return g;
}

// ---------- personagens e objetos ----------
export function makeAlarmClock() {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  body.add(at(rot(cyl(0.5, 0.5, 0.36, "#e53935", {}, 40), "x", Math.PI / 2), 0, 0.75, 0));
  const face = canvasTex(256, 256, (c, W) => {
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill();
    c.fillStyle = "#1d1d1d";
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      c.beginPath(); c.arc(W / 2 + Math.sin(a) * 100, W / 2 - Math.cos(a) * 100, h % 3 ? 5 : 9, 0, 7); c.fill();
    }
  });
  const fm = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({map: face}));
  fm.position.set(0, 0.75, 0.185);
  body.add(fm);
  const hands = new THREE.Group();
  hands.add(at(box(0.04, 0.22, 0.01, "#1d1d1d"), 0, 0.1, 0));
  hands.add(rot(at(box(0.04, 0.3, 0.01, "#1d1d1d"), 0.1, 0.06, 0), "z", -1.0));
  hands.position.set(0, 0.75, 0.2);
  body.add(hands);
  // olhos (no mostrador) e sobrancelhas para o humor
  const eyes = [], brows = [];
  for (const s of [-1, 1]) {
    const e = at(sphere(0.07, "#1d1d1d"), s * 0.16, 0.85, 0.21);
    e.scale.z = 0.5;
    body.add(e);
    eyes.push(e);
    const b = at(box(0.16, 0.035, 0.02, "#1d1d1d"), s * 0.16, 0.98, 0.21);
    body.add(b);
    brows.push(b);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16, Math.PI), mat("#1d1d1d"));
  mouth.position.set(0, 0.6, 0.21);
  body.add(mouth);
  // sinos e martelinho
  for (const s of [-1, 1]) {
    body.add(at(mesh(new THREE.SphereGeometry(0.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), "#d4a537", {metal: 0.7}), s * 0.32, 1.22, 0));
    body.add(rot(at(cyl(0.025, 0.025, 0.25, "#d4a537", {metal: 0.7}), s * 0.25, 1.12, 0), "z", s * 0.6));
  }
  body.add(at(cyl(0.03, 0.03, 0.2, "#d4a537"), 0, 1.3, 0));
  // pés e perninhas
  const legs = [-1, 1].map((s) => {
    const l = new THREE.Group();
    l.position.set(s * 0.22, 0.32, 0);
    l.add(at(capsule(0.04, 0.2, "#1d1d1d"), 0, -0.14, 0));
    l.add(at(rbox(0.14, 0.07, 0.2, 0.03, "#1d1d1d"), 0, -0.3, 0.04));
    g.add(l);
    return l;
  });
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group();
    a.position.set(s * 0.5, 0.75, 0);
    a.add(at(capsule(0.035, 0.28, "#1d1d1d"), 0, -0.16, 0));
    a.rotation.z = s * 0.5;
    body.add(a);
    return a;
  });
  // malinha
  const bag = new THREE.Group();
  bag.add(rbox(0.5, 0.36, 0.18, 0.05, "#8a5a36"));
  bag.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 16, Math.PI), mat("#3a2414")), 0, 0.18, 0));
  bag.add(at(box(0.52, 0.04, 0.2, "#d4a537"), 0, 0.02, 0));
  bag.position.set(-0.62, 0.35, 0.05);
  g.add(bag);
  g.userData = {body, legs, arms, bag, brows, mouth, eyes};
  g.traverse((m) => (m.castShadow = true));
  return g;
}
export function makeBrush() {
  const g = new THREE.Group();
  g.add(at(rbox(0.22, 1.1, 0.22, 0.09, "#ffffff"), 0, 0, 0));
  g.add(at(box(0.23, 0.35, 0.05, "#2f7df6"), 0, -0.1, 0.1));
  g.add(at(cyl(0.05, 0.05, 0.03, "#3fbf6e", {emissive: "#3fbf6e", ei: 0.8}), 0, 0.15, 0.12)).rotation.x = 0;
  g.add(at(cyl(0.05, 0.07, 0.4, "#ffffff"), 0, 0.72, 0));
  const head = at(rbox(0.14, 0.24, 0.1, 0.03, "#ffffff"), 0, 1.02, 0.02);
  g.add(head);
  for (let i = 0; i < 4; i++) g.add(at(box(0.11, 0.04, 0.12, "#7fd6ff"), 0, 0.93 + i * 0.06, 0.1));
  // chama de foguete (embaixo do cabo)
  const flame = new THREE.Group();
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.8, 16), new THREE.MeshBasicMaterial({color: "#ff8a1f"}));
  f1.rotation.x = Math.PI;
  f1.position.y = -0.95;
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.5, 16), new THREE.MeshBasicMaterial({color: "#fff36b"}));
  f2.rotation.x = Math.PI;
  f2.position.y = -0.8;
  flame.add(f1, f2);
  g.add(flame);
  g.userData = {flame};
  g.traverse((m) => (m.castShadow = true));
  return g;
}
export function makeFoam() {
  const g = new THREE.Group();
  const pts = [[0, -0.28, 0.5], [0.2, -0.3, 0.46], [-0.2, -0.3, 0.46], [0.38, -0.18, 0.36], [-0.38, -0.18, 0.36], [0.52, 0.0, 0.18], [-0.52, 0.0, 0.18], [0.58, 0.12, 0.0], [-0.58, 0.12, 0.0], [0.1, -0.42, 0.42], [-0.1, -0.42, 0.42], [0.3, -0.38, 0.38], [-0.3, -0.38, 0.38]];
  pts.forEach(([x, y, z], i) => g.add(at(sphere(0.1 + (i % 3) * 0.03, "#ffffff"), x, y, z)));
  return g;
}
export function makeSleepCap() {
  const g = new THREE.Group();
  const tex = stripes(["#3a9ad9", "#ffffff"], 64, 128);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.4, 24, 1, true), new THREE.MeshStandardMaterial({map: tex, side: THREE.DoubleSide}));
  cone.position.set(0.25, 0.55, 0);
  cone.rotation.z = -0.55;
  g.add(cone);
  g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.09, 10, 28), mat("#ffffff")), 0, 0, 0)).rotation.x = 0;
  g.children[1].rotation.x = Math.PI / 2;
  g.add(at(sphere(0.16, "#ffffff"), 0.85, 0.95, 0));
  return g;
}
export function makeBreadSlice() {
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  sh.moveTo(-0.3, 0); sh.lineTo(0.3, 0); sh.lineTo(0.3, 0.5); sh.absarc(0.15, 0.55, 0.16, 0, Math.PI, false); sh.absarc(-0.15, 0.55, 0.16, 0, Math.PI, false); sh.lineTo(-0.3, 0);
  const crumb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2}), mat("#f6e2b0"));
  crumb.position.z = -0.07;
  g.add(crumb);
  const crust = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.02, bevelSegments: 2}), mat("#c98a43"));
  crust.position.z = -0.08;
  crust.scale.set(1.08, 1.06, 1);
  crust.position.y = -0.02;
  g.add(crust);
  crumb.position.z = -0.05;
  crumb.scale.z = 1.4;
  return g;
}
export function makePigeon({tie = false, scale = 1} = {}) {
  const g = new THREE.Group();
  const body = sphere(0.35, "#9aa3ad");
  body.scale.set(0.9, 0.8, 1.25);
  body.position.y = 0.45;
  g.add(body);
  const neck = sphere(0.2, "#6f8a8f");
  neck.position.set(0, 0.75, 0.22);
  g.add(neck);
  const head = new THREE.Group();
  head.position.set(0, 0.95, 0.3);
  head.add(sphere(0.18, "#8a939c"));
  for (const s of [-1, 1]) {
    head.add(at(sphere(0.05, "#ff8a1f"), s * 0.11, 0.04, 0.11));
    head.add(at(sphere(0.025, "#1d1d1d"), s * 0.12, 0.04, 0.15));
  }
  head.add(rot(at(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 10), mat("#3a3d45")), 0, -0.02, 0.22), "x", Math.PI / 2));
  g.add(head);
  for (const s of [-1, 1]) {
    const w = at(sphere(0.24, "#7d868f"), s * 0.28, 0.48, -0.05);
    w.scale.set(0.35, 0.7, 1.2);
    g.add(w);
  }
  const tail = at(box(0.3, 0.05, 0.4, "#6c757d"), 0, 0.4, -0.5);
  tail.rotation.x = -0.3;
  g.add(tail);
  const legs = [-1, 1].map((s) => {
    const l = new THREE.Group();
    l.position.set(s * 0.12, 0.18, 0.05);
    l.add(at(cyl(0.025, 0.025, 0.18, "#e8708f"), 0, -0.09, 0));
    l.add(at(box(0.12, 0.02, 0.14, "#e8708f"), 0, -0.18, 0.04));
    g.add(l);
    return l;
  });
  if (tie) {
    g.add(at(box(0.36, 0.08, 0.05, "#ffffff"), 0, 0.72, 0.38));
    const t = new THREE.Shape();
    t.moveTo(-0.07, 0); t.lineTo(0.07, 0); t.lineTo(0.1, -0.35); t.lineTo(0, -0.45); t.lineTo(-0.1, -0.35); t.closePath();
    const tm = new THREE.Mesh(new THREE.ExtrudeGeometry(t, {depth: 0.04, bevelEnabled: false}), mat("#c0392b"));
    tm.position.set(0, 0.7, 0.4);
    g.add(tm);
  }
  g.scale.setScalar(scale);
  g.userData = {head, legs};
  g.traverse((m) => (m.castShadow = true));
  return g;
}
export function makeRooster() {
  const g = new THREE.Group();
  const body = sphere(0.55, "#ffffff");
  body.scale.set(0.9, 1.0, 1.1);
  body.position.y = 1.1;
  g.add(body);
  const head = new THREE.Group();
  head.position.set(0, 1.85, 0.25);
  head.add(sphere(0.3, "#ffffff"));
  for (let i = 0; i < 3; i++) head.add(at(sphere(0.1, "#e53935"), 0, 0.3 + (i === 1 ? 0.06 : 0), -0.1 + i * 0.1));
  head.add(rot(at(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 10), mat("#f2a11f")), 0, 0, 0.35), "x", Math.PI / 2));
  head.add(at(sphere(0.07, "#e53935"), 0, -0.14, 0.27));
  for (const s of [-1, 1]) {
    head.add(at(sphere(0.07, "#ffffff"), s * 0.15, 0.07, 0.22));
    head.add(at(sphere(0.035, "#1d1d1d"), s * 0.16, 0.07, 0.28));
  }
  // chapéu de caubói
  const hat = new THREE.Group();
  const brim = cyl(0.48, 0.48, 0.04, "#8a5a36", {}, 28);
  brim.scale.z = 0.8;
  hat.add(brim);
  hat.add(at(cyl(0.24, 0.28, 0.3, "#8a5a36", {}, 24), 0, 0.16, 0));
  hat.add(at(cyl(0.285, 0.285, 0.06, "#3a2414", {}, 24), 0, 0.05, 0));
  hat.position.set(0, 0.32, -0.02);
  hat.rotation.x = -0.12;
  head.add(hat);
  g.add(head);
  const tail = new THREE.Group();
  ["#2e9d55", "#2f4de6", "#c0392b", "#2e9d55"].forEach((c, i) => {
    const f = at(capsule(0.08, 0.55, c), (i - 1.5) * 0.15, 0.25, 0);
    f.rotation.z = (i - 1.5) * 0.25;
    tail.add(f);
  });
  tail.position.set(0, 1.25, -0.55);
  tail.rotation.x = -0.6;
  g.add(tail);
  for (const s of [-1, 1]) {
    g.add(at(cyl(0.04, 0.04, 0.5, "#f2a11f"), s * 0.18, 0.3, 0));
    g.add(at(box(0.22, 0.04, 0.28, "#f2a11f"), s * 0.18, 0.04, 0.06));
  }
  const wing = at(sphere(0.3, "#f2f2f2"), -0.45, 1.15, 0.05);
  wing.scale.set(0.35, 0.8, 1.1);
  g.add(wing);
  // viola
  const gtr = new THREE.Group();
  gtr.add(rot(at(cyl(0.3, 0.3, 0.12, "#d9822b", {}, 28), 0, 0, 0), "x", Math.PI / 2));
  gtr.add(rot(at(cyl(0.22, 0.22, 0.12, "#d9822b", {}, 28), 0, 0.35, 0), "x", Math.PI / 2));
  gtr.add(rot(at(cyl(0.08, 0.08, 0.13, "#3a2414", {}, 20), 0, 0.1, 0.01), "x", Math.PI / 2));
  gtr.add(at(box(0.08, 0.8, 0.05, "#5a3a1a"), 0, 0.85, 0));
  gtr.add(at(box(0.14, 0.18, 0.06, "#5a3a1a"), 0, 1.3, 0));
  gtr.position.set(0.1, 1.0, 0.55);
  gtr.rotation.z = 0.9;
  g.add(gtr);
  const wingR = new THREE.Group();
  const wr = sphere(0.28, "#f2f2f2");
  wr.scale.set(0.35, 0.8, 1.0);
  wr.position.y = -0.2;
  wingR.add(wr);
  wingR.position.set(0.45, 1.25, 0.15);
  g.add(wingR);
  const grip = new THREE.Group();
  grip.position.set(0, -0.45, 0.2);
  wingR.add(grip);
  wingR.userData.grip = grip;
  g.userData = {head, gtr, wingR, hat};
  g.traverse((m) => (m.castShadow = true));
  return g;
}
function makeMusicNote(c) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({color: c});
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), m);
  head.scale.set(1.3, 0.9, 0.6);
  g.add(head);
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), m);
  stem.position.set(0.14, 0.25, 0);
  g.add(stem);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.04), m);
  flag.position.set(0.22, 0.46, 0);
  flag.rotation.z = -0.5;
  g.add(flag);
  return g;
}
function makeDebris() {
  return Array.from({length: 10}, (_, i) => {
    const d = box(0.5 + (i % 3) * 0.2, 0.12, 0.4 + (i % 2) * 0.2, i % 3 ? "#c8553d" : "#f6d9a8");
    d.userData.v = new THREE.Vector3(Math.sin(i * 2.3) * 2.5, 6 + (i % 4) * 1.5, Math.cos(i * 1.7) * 2.0);
    d.castShadow = true;
    return d;
  });
}

const RoundedBoxGeometryShim = (w, h, d) => rbox(w, h, d, 0.12, "#ffffff").geometry;
// ---------- pijama do Professor ----------
function dressPajamas(prof) {
  const hex = (c) => new THREE.Color(c).getHex();
  const tex = stripes(["#8fc3f0", "#cfe5fb"], 64, 64, true);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  const pj = new THREE.MeshStandardMaterial({map: tex, roughness: 0.8});
  const pjPlain = new THREE.MeshStandardMaterial({color: "#8fc3f0", roughness: 0.8});
  const slip = new THREE.MeshStandardMaterial({color: "#e8708f", roughness: 0.9});
  const map = {[hex(COLORS.coat)]: pj, [hex(COLORS.coatShade)]: pjPlain, [hex(COLORS.pants)]: pj, [hex(COLORS.vest)]: pjPlain, [hex(COLORS.shoe)]: slip};
  prof.traverse((m) => {
    if (m.isMesh && m.material?.color) {
      const r = map[m.material.color.getHex()];
      if (r) m.material = r;
    }
  });
}

export function buildWorld() {
  const world = new THREE.Group();
  const refs = {};
  world.add(buildBedroom());
  const bath = buildBathroom();
  world.add(bath);
  refs.bathPanel = bath.userData.panel;
  world.add(buildKitchen());
  const st = buildStreet();
  world.add(st);
  refs.street = st.userData;
  world.add(buildOffice());

  refs.prof = makeProfessor({mood: "feliz"});
  dressPajamas(refs.prof);
  refs.prof.traverse((m) => (m.castShadow = true));
  world.add(refs.prof);
  const P = refs.prof.userData.parts;
  refs.cap = makeSleepCap();
  P.head.add(refs.cap);
  refs.cap.position.set(0, 0.48, -0.05);
  refs.foam = makeFoam();
  P.head.add(refs.foam);
  refs.bread = makeBreadSlice();
  P.hips[1].add(refs.bread);
  refs.bread.position.set(0, -1.3, -0.25);
  refs.bread.rotation.set(Math.PI / 2, 0, 0);
  refs.bread.scale.setScalar(1.25);
  const sockTex = stripes(["#9b59b6", "#ffd21f"], 32, 64);
  sockTex.wrapS = sockTex.wrapT = THREE.RepeatWrapping;
  sockTex.repeat.set(1, 2);
  refs.sock = new THREE.Mesh(RoundedBoxGeometryShim(0.48, 0.5, 0.7), new THREE.MeshStandardMaterial({map: sockTex}));
  refs.sock.position.set(0, -1.05, 0.08);
  P.hips[0].add(refs.sock);

  refs.blanket = at(rbox(BED.x1 - BED.x0 + 0.1, 0.35, 3.3, 0.15, "#3a9ad9"), (BED.x0 + BED.x1) / 2, 1.25, BED.z1 - 1.6);
  world.add(refs.blanket);
  refs.clock = makeAlarmClock();
  world.add(refs.clock);
  refs.brush = makeBrush();
  world.add(refs.brush);
  refs.debris = makeDebris();
  refs.debris.forEach((d) => world.add(d));
  refs.coffee = makeCoffeeMaker();
  world.add(refs.coffee);
  refs.pigeons = Array.from({length: 7}, () => {
    const p = makePigeon({scale: 1.0});
    world.add(p);
    return p;
  });
  refs.boss = makePigeon({tie: true, scale: 2.4});
  world.add(refs.boss);
  refs.rooster = makeRooster();
  world.add(refs.rooster);
  refs.notes = Array.from({length: 4}, (_, i) => {
    const n = makeMusicNote(i % 2 ? "#ffd21f" : "#ffffff");
    n.userData.o = i / 4;
    world.add(n);
    return n;
  });
  refs.phone = makePhone();
  world.add(refs.phone);
  // colegas na mesa de reunião (2 de cada lado)
  refs.coworkers = [];
  [[-1.9, -2.9], [-1.9, -0.9], [1.9, -2.9], [1.9, -0.9]].forEach(([x, z], i) => {
    const p = makePerson({shirt: SHIRTS[(i * 3 + 1) % 8], skin: SKINS[(i * 2 + 1) % 8], hairStyle: HAIRS[(i * 3 + 2) % 8], hairC: HAIR_COLORS[(i * 3 + 2) % 8]});
    p.position.set(OFFICE + MEET.x + x * 0.98, -0.25, z);
    p.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
    p.userData.parts.hips.forEach((h) => (h.rotation.x = -1.45));
    p.traverse((m) => (m.castShadow = true));
    world.add(p);
    refs.coworkers.push(p);
  });
  return {world, refs};
}
