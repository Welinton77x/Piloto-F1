// "Vai conhecer o sogro pela primeira vez": sala (x = 0), cozinha (x = −120), rua com a casa do sogro (x = 60).
// Interiores com 3 paredes + forro plano (a câmera fica no lado aberto, +z). As casas têm telhado de duas águas.
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, capsule, at, COLORS} from "./professor.js";
import {canvasTex} from "./gymcast.js";
import {makePerson} from "./people.js";

export const ROOM = {x: 7, z0: -6, z1: 6, H: 6.2};
export const SALA = 0, KIT = -120, STREET = 60;
export const HOUSE = {x0: -9, x1: -1, z0: -8, z1: -2, h: 4.4, door: -5, win: -2.6};
export const NEIGH = {x0: 3.5, x1: 11, z0: -8, z1: -2, h: 4.4, door: 7.2, win: 9.6};
export const STREET_Z = 6;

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
  for (const x of [-34, -18, -6, 12, 34, 50]) {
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


// ---------- sala da casa do sogro ----------
function buildSala() {
  const floor = new THREE.MeshStandardMaterial({color: "#b98a5a", roughness: 0.7});
  const g = roomShell(SALA, {floor: "#b98a5a", wall: "#f4ead8"});
  lamp(g);
  windowOn(g, {x: 4.2, y: 3.2, z: ROOM.z0 + 0.02, w: 2.6, h: 2.0});
  // tapete
  g.add(at(box(6.5, 0.04, 4.2, "#d9644a"), -0.5, 0.02, 0.3));
  // sofá azul-petróleo encostado na parede do fundo
  g.add(slab(-5.4, -1.2, 0, 0.9, -5.0, -3.4, "#3f7f9e"));
  g.add(slab(-5.4, -1.2, 0.9, 2.1, -5.7, -5.0, "#3f7f9e"));
  g.add(slab(-5.9, -5.0, 0, 1.4, -5.7, -3.4, "#2f6680"));
  g.add(slab(-1.6, -1.2, 0, 1.4, -5.7, -3.4, "#2f6680"));
  // mesinha de centro e vaso de planta
  g.add(slab(-3.6, -2.0, 0.45, 0.55, -2.4, -1.4, "#6b4128"));
  g.add(at(cyl(0.12, 0.1, 0.45, "#6b4128"), -2.8, 0.22, -1.9));
  g.add(at(cyl(0.42, 0.34, 0.9, "#d9644a"), 4.6, 0.45, -4.6));
  for (const [x, y, z, c] of [[4.4, 1.6, -4.6, "#3fa35b"], [4.9, 1.9, -4.4, "#4caf50"], [4.1, 1.8, -4.9, "#2f8a4a"]]) g.add(at(sphere(0.7, c), x, y, z));
  // quadro na parede do fundo
  g.add(at(box(1.8, 1.2, 0.08, "#8a5a36"), -2.6, 3.5, ROOM.z0 + 0.06));
  const pic = canvasTex(256, 170, (c, W, H) => {
    c.fillStyle = "#cfe9ff"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#3fa35b"; c.fillRect(0, H * 0.6, W, H * 0.4);
    c.fillStyle = "#f2c84b"; c.beginPath(); c.arc(W * 0.75, H * 0.28, 22, 0, Math.PI * 2); c.fill();
  });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({map: pic}));
  pm.position.set(-2.6, 3.5, ROOM.z0 + 0.12);
  g.add(pm);
  return g;
}

// ---------- cozinha com panela de feijoada (a panela é filha da cozinha: coordenadas locais) ----------
function makePot() {
  const g = new THREE.Group();
  g.add(at(cyl(0.55, 0.5, 0.55, "#7a2e1a"), 0, 0.28, 0));
  g.add(at(cyl(0.6, 0.6, 0.08, "#4a1d10"), 0, 0.6, 0));
  for (const s of [-1, 1]) g.add(at(box(0.3, 0.07, 0.12, "#1d1d1d"), s * 0.75, 0.4, 0));
  return g;
}

// ---------- personagens secundários: sogro (bigode) e sogra ----------
function makeSogro() {
  const p = makePerson({shirt: "#6b8f3e", skin: "#d9a27a", hairStyle: "buzz", hairC: "#c9c9c9", pants: "#4a4f57"});
  p.userData.parts.head.add(at(box(0.5, 0.1, 0.1, "#c9c9c9"), 0, -0.2, 0.56));
  return p;
}
function makeSogra() {
  return makePerson({shirt: "#e8708f", skin: "#a86b45", hairStyle: "bun-back", hairC: "#2a1a10", pants: "#2e4a7a"});
}

// ---------- carro estacionado com canteiro de flores no capô ----------
function makeCar() {
  const g = new THREE.Group();
  // carroceria baixa (cor, capô e porta-malas) e cabine com para-brisa e vidros
  g.add(at(rbox(3.2, 0.75, 1.7, 0.14, "#2e86de"), 0, 0.8, 0));
  g.add(at(rbox(1.8, 0.7, 1.5, 0.18, "#2e86de"), -0.2, 1.5, 0));
  g.add(at(box(1.62, 0.42, 1.56, "#bfe6ff"), -0.2, 1.52, 0));
  g.add(at(box(0.08, 0.5, 1.2, "#ffffff"), 0.72, 1.45, 0));
  g.add(at(box(0.08, 0.36, 1.1, "#ffdd55"), 1.62, 0.9, 0));
  for (const [x, z] of [[-1.05, -0.92], [1.05, -0.92], [-1.05, 0.92], [1.05, 0.92]]) {
    const wheel = at(cyl(0.4, 0.4, 0.3, "#1d1d1d"), x, 0.4, z);
    wheel.rotation.x = Math.PI / 2;
    g.add(wheel);
    const hub = at(cyl(0.18, 0.18, 0.32, "#c9ced6"), x, 0.4, z);
    hub.rotation.x = Math.PI / 2;
    g.add(hub);
  }
  return g;
}
function makeFlowers() {
  const g = new THREE.Group();
  const colors = ["#ff6fa5", "#ffd21f", "#ffffff", "#ff8a3d", "#b07cff"];
  for (let i = 0; i < 9; i++) {
    const x = -0.35 + (i % 3) * 0.35 + ((i * 7) % 3) * 0.02, z = -0.35 + Math.floor(i / 3) * 0.35;
    g.add(at(cyl(0.02, 0.02, 0.5, "#3fa35b"), x, 0.25, z));
    g.add(at(sphere(0.16, colors[i % colors.length]), x, 0.58, z));
  }
  return g;
}

// ---------- cavalo de pau (o Professor segura a vara) ----------
function makeStickHorse() {
  const g = new THREE.Group();
  g.add(at(cyl(0.05, 0.05, 2.4, "#8a5a36"), 0, 1.2, 0));
  g.add(at(rbox(0.6, 0.55, 0.95, 0.15, "#c9a06b"), 0, 2.6, 0.2));
  g.add(at(rbox(0.42, 0.4, 0.5, 0.12, "#c9a06b"), 0, 2.85, 0.6));
  for (const s of [-1, 1]) g.add(at(sphere(0.05, "#1d1d1d"), s * 0.2, 2.95, 0.85));
  g.add(at(box(0.08, 0.5, 0.05, "#7a4b2c"), 0, 2.2, -0.38));
  return g;
}

// ---------- cortador de grama empurrado pelo Professor ----------
function makeMower() {
  const g = new THREE.Group();
  g.add(at(rbox(1.1, 0.5, 0.8, 0.1, "#e74c3c"), 0, 0.5, 0));
  g.add(at(box(0.9, 0.12, 0.7, "#1d1d1d"), 0, 0.2, 0));
  g.add(rot(at(cyl(0.04, 0.04, 1.4, "#4a4f57"), -0.55, 1.2, 0), "z", -0.3));
  for (const [x, z] of [[-0.45, -0.5], [0.45, -0.5], [-0.45, 0.5], [0.45, 0.5]]) g.add(rot(at(cyl(0.2, 0.2, 0.16, "#222222"), x, 0.2, z), "x", Math.PI / 2));
  return g;
}

// roupa social do Professor: blazer azul-marinho, camisa branca, gravata bordô, calça cinza
function dressSocial(prof) {
  const hex = (c) => new THREE.Color(c).getHex();
  const map = {
    [hex("#f4f5f2")]: new THREE.MeshStandardMaterial({color: "#2c3e66", roughness: 0.7}), // blazer
    [hex("#dfe2de")]: new THREE.MeshStandardMaterial({color: "#22304f", roughness: 0.7}), // blazer (sombra)
    [hex("#4a4f58")]: new THREE.MeshStandardMaterial({color: "#2c3e66", roughness: 0.7}), // colete
    [hex("#3a3d45")]: new THREE.MeshStandardMaterial({color: "#5a5f69", roughness: 0.8}), // calça
    [hex("#7a5a3c")]: new THREE.MeshStandardMaterial({color: "#8b1e2d", roughness: 0.5}), // gravata
  };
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
  world.add(buildSala());
  const kit = buildKitchen();
  refs.pot = makePot();
  refs.pot.position.set(-1.0, 1.06, ROOM.z0 + 0.8);
  kit.add(refs.pot);
  refs.steam = Array.from({length: 3}, () => {
    const s = at(sphere(0.2, "#ffffff"), 0, 1.6, 0);
    kit.add(s);
    return s;
  });
  world.add(kit);
  const st = buildStreet();
  world.add(st);
  refs.street = st.userData;

  refs.prof = makeProfessor({mood: "feliz"});
  dressSocial(refs.prof);
  refs.prof.traverse((m) => (m.castShadow = true));
  world.add(refs.prof);

  refs.sogro = makeSogro();
  world.add(refs.sogro);
  refs.sogra = makeSogra();
  world.add(refs.sogra);
  refs.car = makeCar();
  refs.car.position.set(STREET + 7.0, 0, 4.8);
  world.add(refs.car);
  refs.flowers = makeFlowers();
  refs.flowers.position.set(1.05, 1.3, 0);
  refs.car.add(refs.flowers);
  refs.horse = makeStickHorse();
  world.add(refs.horse);
  refs.mower = makeMower();
  world.add(refs.mower);
  world.traverse((m) => {
    if (m.isMesh) m.castShadow = true;
  });
  return {world, refs};
}
