// "Vai ter prova surpresa?": sala de aula (x = 0). Três paredes + forro, câmera no lado aberto (+z).
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, capsule, at, COLORS} from "./professor.js";
import {canvasTex} from "./gymcast.js";
import {makePerson, HAIRS, HAIR_COLORS, SHIRTS, SKINS} from "./people.js";

export const ROOM = {x: 7, z0: -6, z1: 6, H: 6.2};
export const SALA = 0;
export const DESK_Z = -2.6;
export const PROF_START = {x: -0.6, z: 0.6, rot: 0};
// carteiras: duas fileiras (fundo e meio da sala); cada aluno senta atrás da sua carteira
export const DESKS = [[-4.4, -2.6], [-2.2, -2.6], [0, -2.6], [2.2, -2.6], [4.4, -2.6], [0, -0.8], [2.2, -0.8], [4.4, -0.8]];
export const TEACHER = {x: 3.0, z: 1.6};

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


// ---------- sala de aula ----------
function buildClass() {
  const g = roomShell(SALA, {floor: "#c49a6c", wall: "#e4f0dc"});
  lamp(g);
  windowOn(g, {x: 4.6, y: 3.4, z: ROOM.z0 + 0.02, w: 2.4, h: 2.0});
  windowOn(g, {x: -4.6, y: 3.4, z: ROOM.z0 + 0.02, w: 2.4, h: 2.0});
  // quadro-negro com contas
  g.add(at(box(5.4, 2.4, 0.12, "#8a5a36"), 0, 3.6, ROOM.z0 + 0.08));
  const board = canvasTex(512, 240, (c, W, H) => {
    c.fillStyle = "#24553f"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#f4f4f4"; c.font = "bold 58px sans-serif";
    c.fillText("3 + 4 = ?", 40, 110); c.fillText("2 x 2 = ?", 40, 200);
  });
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.2), new THREE.MeshStandardMaterial({map: board}));
  bp.position.set(0, 3.6, ROOM.z0 + 0.15);
  g.add(bp);
  // carteiras da turma (fileiras atrás do Professor)
  for (const [x, z] of DESKS) {
    g.add(at(box(1.6, 0.12, 0.9, "#b07a46"), x, 1.0, z));
    for (const [dx, dz] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) g.add(at(box(0.09, 1.0, 0.09, "#5a3a22"), x + dx, 0.5, z + dz));
  }
  // mesa da professora
  g.add(at(box(2.0, 0.12, 0.9, "#7a4b2c"), -3.2, 1.0, -1.2));
  for (const [dx, dz] of [[-0.9, -0.35], [0.9, -0.35], [-0.9, 0.35], [0.9, 0.35]]) g.add(at(box(0.1, 1.0, 0.1, "#4a2c18"), -3.2 + dx, 0.5, -1.2 + dz));
  g.position.x = SALA;
  return g;
}

// relógio com pernas de pato (sai da parede na cena 5)
function makeClock() {
  const g = new THREE.Group();
  const face = at(cyl(0.9, 0.9, 0.14, "#ffffff"), 0, 0, 0);
  face.rotation.x = Math.PI / 2;
  g.add(face);
  const rim = at(cyl(0.98, 0.98, 0.1, "#e74c3c"), 0, 0, -0.02);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const hour = at(box(0.07, 0.6, 0.05, "#1d1d1d"), 0, 0.28, 0.1);
  const minute = at(box(0.5, 0.07, 0.05, "#1d1d1d"), 0.2, 0.0, 0.1);
  g.add(hour, minute);
  g.userData.hands = [hour, minute];
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = at(cyl(0.05, 0.05, 0.9, "#1d1d1d"), s * 0.35, -1.25, 0);
    const foot = at(rbox(0.5, 0.12, 0.7, 0.05, "#f2a81d"), s * 0.35, -1.75, 0.15); // pé de pato
    g.add(leg, foot);
    legs.push(leg, foot);
  }
  g.userData.legs = legs;
  return g;
}

// formigueiro + fila de formigas sobre a mesa da professora
function makeAnthill() {
  const g = new THREE.Group();
  g.add(at(sphere(0.5, "#6b4a2b"), 0, 0.1, 0));
  g.add(at(box(2.4, 0.04, 1.2, "#ffffff"), 0, 0.02, 0));
  const ants = [];
  for (let i = 0; i < 14; i++) {
    const a = at(sphere(0.12, "#1d1d1d"), -1.0 + i * 0.2, 0.1, 0.3 * Math.sin(i * 0.8));
    g.add(a);
    ants.push(a);
  }
  g.userData.ants = ants;
  return g;
}

// binóculos enormes (acompanham a cabeça do Professor)
function makeBinoculars() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const tube = cyl(0.22, 0.22, 0.6, "#2a2d33");
    tube.rotation.x = Math.PI / 2;
    tube.position.set(s * 0.22, 0, 0);
    g.add(tube);
    const lens = cyl(0.2, 0.2, 0.06, "#7fd0ff");
    lens.rotation.x = Math.PI / 2;
    lens.position.set(s * 0.22, 0, 0.32);
    g.add(lens);
  }
  g.add(at(box(0.5, 0.12, 0.12, "#2a2d33"), 0, 0, 0));
  return g;
}

// gelatina de morango e folha grudada na carteira do colega
function makeGlue() {
  const g = new THREE.Group();
  g.add(at(box(0.9, 0.02, 0.7, "#ffffff"), 0, 0.02, 0));
  const jelly = at(sphere(0.35, "#ff4d6d"), 0, 0.2, 0);
  jelly.scale.set(1.4, 0.4, 1.0);
  g.add(jelly);
  return g;
}

// cachorro da escola (anda até a carteira na cena 4)
function makeDog() {
  const g = new THREE.Group();
  g.scale.setScalar(1.3);
  g.add(at(rbox(1.3, 0.6, 0.6, 0.15, "#c98a4b"), 0, 0.75, 0));
  g.add(at(rbox(0.5, 0.5, 0.5, 0.15, "#c98a4b"), 0.85, 1.1, 0));
  g.add(at(rbox(0.22, 0.3, 0.12, 0.05, "#7a4b2c"), 0.85, 1.4, 0.22));
  g.add(at(box(0.1, 0.12, 0.2, "#ff6b8a"), 1.12, 0.95, 0.12));
  for (const [x, z] of [[0.45, 0.2], [0.45, -0.2], [-0.45, 0.2], [-0.45, -0.2]]) g.add(at(cyl(0.09, 0.09, 0.6, "#c98a4b"), x, 0.3, z));
  g.add(rot(at(cyl(0.06, 0.06, 0.6, "#c98a4b"), -0.75, 1.0, 0), "z", 0.7));
  return g;
}

// professora em pé, com coque e saia azul
function makeTeacher() {
  return makePerson({shirt: "#e8708f", skin: "#f2c29f", hairStyle: "bun-back", hairC: "#5a3218", pants: "#2e4a7a"});
}

// colega sentado na carteira (personagem secundário, molde do usuário)
function makeClassmate(i = 0) {
  const p = makePerson({shirt: SHIRTS[(i * 3 + 1) % 8], skin: SKINS[(i * 2 + 1) % 8], hairStyle: HAIRS[(i * 3 + 2) % 8], hairC: HAIR_COLORS[(i * 3 + 2) % 8]});
  p.userData.parts.hips.forEach((h) => (h.rotation.x = -1.45));
  return p;
}

export function buildWorld() {
  const world = new THREE.Group();
  const refs = {};
  world.add(buildClass());

  refs.prof = makeProfessor({mood: "feliz"});
  dressSocial(refs.prof);
  refs.prof.traverse((m) => (m.castShadow = true));
  world.add(refs.prof);

  refs.clock = makeClock();
  world.add(refs.clock);
  refs.anthill = makeAnthill();
  refs.anthill.position.set(-3.2, 1.07, -1.2);
  world.add(refs.anthill);
  refs.bino = makeBinoculars();
  world.add(refs.bino);
  refs.glue = makeGlue();
  refs.glue.position.set(2.2 - 0.6, 1.07, DESK_Z + 0.2);
  world.add(refs.glue);
  refs.dog = makeDog();
  world.add(refs.dog);
  // turma: um aluno atrás de cada carteira (o colega da frente é o da carteira 2,2 / -0.8)
  refs.students = DESKS.map(([x, z], i) => {
    const p = makeClassmate(i);
    p.position.set(x, 0, z - 0.6);
    p.rotation.y = Math.PI;
    world.add(p);
    return p;
  });
  refs.colega = refs.students[6];
  // professora (personagem secundário): fica no canto da sala, olhando a turma
  refs.professora = makeTeacher();
  refs.professora.position.set(TEACHER.x, 0, TEACHER.z);
  refs.professora.rotation.y = -0.5;
  world.add(refs.professora);
  world.traverse((m) => {
    if (m.isMesh) m.castShadow = true;
  });
  return {world, refs};
}
