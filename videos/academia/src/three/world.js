// Cenários: academia (grupo GYM, centrada na origem; desce no s5), rua + padaria (x < −8) e estacionamento G2 (x = PARK_X).
// Tetos: a academia tem forro com luminárias (dentro) e laje com mureta (fora); a padaria tem telhado de duas águas
// com a cumeeira alinhada às paredes (as águas apoiam nas paredes, o oitão fecha a frente).
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, at} from "./professor.js";
import {makeBaker, makeBread, textTexture} from "./props.js";
import {makeTrainer, addArmor, PROF_ARMOR, TRAINER_ARMOR, makeValdemar, makeMirror, makeTreadmill, makeSmallDumbbell, makeTrumpet, makePhone, makeCar, makeNoteGlyph, canvasTex} from "./gymcast.js";

export const PARK_X = 70;
export const GYM = {x0: -8, x1: 8, z0: -5.5, z1: 4.5, h: 6.6};
export const DOOR = {x0: 1.2, x1: 4.8, h: 3.9};
export const WIN = {z0: -2.0, z1: 2.8, y0: 1.2, y1: 4.8};
export const MIRROR = {x: -4.25, y: 2.7, z: -5.3, w: 5.8, h: 3.8};
export const TREAD = {x: -4.9, z: 0.6};
export const VALD_POS = {x: 0.5, z: -0.4, rot: -0.35};
export const BAKERY = {front: -20, basket: [-19.2, 0.8, 0.6]};

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
/** caixa pelos limites [x0,x1]×[y0,y1]×[z0,z1] */
const slab = (x0, x1, y0, y1, z0, z1, c, o) => at(box(x1 - x0, y1 - y0, z1 - z0, c, o), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
function sign(text, w, h, {bg = "#e8412c", color = "#ffffff", font = 120} = {}) {
  const tex = textTexture([text], {w: 1024, h: Math.round((1024 * h) / w), bg, color, font: `900 ${font}px MontserratLocal, Arial`});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.6}));
  return m;
}

// ---------- academia ----------
function buildGym(refs) {
  const G = new THREE.Group();
  const {x0, x1, z0, z1, h} = GYM;
  const wallC = "#eef1f5", wallLow = "#2f7df6", T = 0.3;
  // piso de borracha (placas)
  const floorTex = canvasTex(512, 512, (g) => {
    g.fillStyle = "#3a3f47";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#2c3036";
    g.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(4, 2.5);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.6, 0.3, z1 - z0 + 0.3), new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.9}));
  floor.position.set(0, -0.15, (z0 + z1) / 2 - 0.15);
  floor.receiveShadow = true;
  G.add(floor);
  // parede do fundo com porta dupla larga
  const back = new THREE.Group();
  G.add(back);
  back.add(slab(x0 - T, DOOR.x0, 0, h, z0 - T, z0, wallC));
  back.add(slab(DOOR.x1, x1 + T, 0, h, z0 - T, z0, wallC));
  back.add(slab(DOOR.x0, DOOR.x1, DOOR.h, h, z0 - T, z0, wallC));
  back.add(slab(x0, DOOR.x0, 0, 0.6, z0 - 0.02, z0 + 0.02, wallLow)); // rodapé azul
  back.add(slab(DOOR.x1, x1, 0, 0.6, z0 - 0.02, z0 + 0.02, wallLow));
  back.add(slab(DOOR.x0 - 0.12, DOOR.x0, 0, DOOR.h + 0.12, z0, z0 + 0.06, "#5a6270")); // batente
  back.add(slab(DOOR.x1, DOOR.x1 + 0.12, 0, DOOR.h + 0.12, z0, z0 + 0.06, "#5a6270"));
  back.add(slab(DOOR.x0 - 0.12, DOOR.x1 + 0.12, DOOR.h, DOOR.h + 0.12, z0, z0 + 0.06, "#5a6270"));
  // contraluz atrás da porta
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.x1 - DOOR.x0 + 0.4, DOOR.h + 0.3), new THREE.MeshBasicMaterial({color: "#fff6dc"}));
  glow.position.set((DOOR.x0 + DOOR.x1) / 2, DOOR.h / 2, z0 - 1.9);
  G.add(glow);
  G.add(slab(DOOR.x0 - 0.3, DOOR.x1 + 0.3, -0.3, DOOR.h + 0.3, z0 - 2.0, z0 - 1.95, "#fff6dc")); // fecha o vão por trás
  G.add(slab(DOOR.x0 - 0.3, DOOR.x1 + 0.3, -0.3, 0, z0 - 2.0, z0, "#3a3f47")); // piso do corredor
  refs.doors = [1, -1].map((s) => {
    const pv = new THREE.Group();
    pv.position.set(s > 0 ? DOOR.x0 : DOOR.x1, 0, z0 - 0.1);
    const leaf = at(rbox(1.78, DOOR.h - 0.05, 0.1, 0.03, "#5a6270"), s * 0.9, DOOR.h / 2, 0);
    pv.add(leaf);
    pv.add(at(rbox(1.2, 1.4, 0.11, 0.03, "#9fd0f2", {coat: 1}), s * 0.9, DOOR.h * 0.62, 0));
    pv.add(at(rbox(0.08, 0.6, 0.12, 0.03, "#c9ced6", {metal: 0.8}), s * 1.6, 1.8, 0.1));
    pv.userData.s = s;
    G.add(pv);
    return pv;
  });
  // parede esquerda com janelão (a do voo)
  const left = new THREE.Group();
  G.add(left);
  left.add(slab(x0 - T, x0, 0, WIN.y0, z0 - T, z1, wallC));
  left.add(slab(x0 - T, x0, WIN.y1, h, z0 - T, z1, wallC));
  left.add(slab(x0 - T, x0, WIN.y0, WIN.y1, z0 - T, WIN.z0, wallC));
  left.add(slab(x0 - T, x0, WIN.y0, WIN.y1, WIN.z1, z1, wallC));
  left.add(slab(x0 + 0.01, x0 + 0.03, 0, 0.6, z0, z1, wallLow));
  for (const [a, b, c, d] of [[WIN.y0 - 0.1, WIN.y0, WIN.z0, WIN.z1], [WIN.y1, WIN.y1 + 0.1, WIN.z0, WIN.z1]]) left.add(slab(x0 - T - 0.05, x0 + 0.05, a, b, c, d, "#5a6270"));
  const paneMat = new THREE.MeshPhysicalMaterial({color: "#bfe3ff", transparent: true, opacity: 0.32, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false});
  refs.pane = new THREE.Mesh(new THREE.PlaneGeometry(WIN.z1 - WIN.z0, WIN.y1 - WIN.y0), paneMat);
  refs.pane.rotation.y = Math.PI / 2;
  refs.pane.position.set(x0 - T / 2, (WIN.y0 + WIN.y1) / 2, (WIN.z0 + WIN.z1) / 2);
  G.add(refs.pane);
  const r = rng(31);
  refs.shards = Array.from({length: 26}, () => {
    const sh = new THREE.Shape();
    const s = 0.12 + r() * 0.22;
    sh.moveTo(0, 0); sh.lineTo(s, r() * s * 0.4); sh.lineTo(r() * s, s);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), paneMat);
    m.userData = {z: WIN.z0 + 0.3 + r() * (WIN.z1 - WIN.z0 - 0.6), y: WIN.y0 + 0.4 + r() * (WIN.y1 - WIN.y0 - 0.8), vx: -2 - r() * 3, vy: 1 + r() * 3, vz: (r() - 0.5) * 3, s: r() * 6};
    m.visible = false;
    G.add(m);
    return m;
  });
  // parede direita (pôsteres)
  G.add(slab(x1, x1 + T, 0, h, z0 - T, z1, wallC));
  G.add(slab(x1 - 0.03, x1 - 0.01, 0, 0.6, z0, z1, wallLow));
  const p1 = sign("SEM DOR, SEM PÃO", 3.2, 1.1, {bg: "#ffd21f", color: "#1d1d1d", font: 108});
  p1.rotation.y = -Math.PI / 2;
  p1.position.set(x1 - 0.02, 3.8, -1.2);
  G.add(p1);
  const p2 = sign("TREINO DE HOJE: TUDO", 2.6, 0.8, {bg: "#1d1d1d", color: "#ffd21f", font: 92});
  p2.position.set(6.3, 4.6, z0 + 0.02);
  G.add(p2);
  // forro (teto de dentro) com luminárias + laje e mureta (teto de fora)
  G.add(slab(x0 - T, x1 + T, h, h + 0.32, z0 - T, z1, "#e3e7ec"));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) G.add(slab(-6 + i * 4 - 0.9, -6 + i * 4 + 0.9, h - 0.06, h, -3.6 + j * 4.2 - 0.3, -3.6 + j * 4.2 + 0.3, "#ffffff", {emissive: "#ffffff", ei: 1.2}));
  G.add(slab(x0 - T, x1 + T, h + 0.32, h + 0.42, z0 - T, z1, "#9aa3ad")); // manta da laje
  for (const [a, b, c, d] of [[x0 - T, x1 + T, z0 - T, z0 - T + 0.25], [x0 - T, x1 + T, z1 - 0.25, z1], [x0 - T, x0 - T + 0.25, z0 - T, z1], [x1 + T - 0.25, x1 + T, z0 - T, z1]]) G.add(slab(a, b, h + 0.42, h + 1.0, c, d, "#d9dde3"));
  G.add(slab(x0 - T, x1 + T, h - 0.5, h, z1 - 0.25, z1, "#1d1d1d")); // viga da frente (moldura do "corte")
  // letreiro no lado da rua e na frente
  const sL = sign("ACADEMIA", 6.0, 1.3, {bg: "#e8412c", color: "#ffffff", font: 190});
  sL.rotation.y = -Math.PI / 2;
  sL.position.set(x0 - T - 0.02, h - 0.8, -0.2);
  G.add(sL);
  // fachada da frente (só aparece de fora, no s7)
  const front = new THREE.Group();
  front.add(slab(x0 - T, x1 + T, 0, h + 0.32, z1, z1 + 0.3, wallC));
  front.add(slab(-1.6, 1.6, 0, 3.4, z1 + 0.3, z1 + 0.34, "#9fd0f2", {coat: 1}));
  front.add(slab(x0 - T, x1 + T, 0, 0.6, z1 + 0.3, z1 + 0.33, wallLow));
  const sF = sign("ACADEMIA", 6.0, 1.3, {bg: "#e8412c", color: "#ffffff", font: 190});
  sF.position.set(0, h - 1.2, z1 + 0.32);
  front.add(sF);
  front.visible = false;
  G.add(front);
  refs.gymFront = front;
  // equipamentos (lado direito)
  const steel = {metal: 0.8, rough: 0.3};
  const rack = new THREE.Group();
  rack.position.set(6.1, 0, -3.8);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rack.add(at(box(0.14, 4.2, 0.14, "#2b2f36", steel), sx * 1.1, 2.1, sz * 0.7));
  rack.add(at(box(2.4, 0.14, 0.14, "#2b2f36", steel), 0, 4.2, -0.7));
  rack.add(at(box(2.4, 0.14, 0.14, "#2b2f36", steel), 0, 4.2, 0.7));
  const rb = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 10), "#c9ced6", steel);
  rb.rotation.z = Math.PI / 2;
  rb.position.y = 2.6;
  rack.add(rb);
  for (const s of [-1, 1]) {
    const pl = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 28), "#1d1d1d");
    pl.rotation.z = Math.PI / 2;
    pl.position.set(s * 1.3, 2.6, 0);
    rack.add(pl);
  }
  G.add(rack);
  const bench = new THREE.Group();
  bench.position.set(5.6, 0, 0.9);
  bench.add(at(rbox(2.0, 0.22, 0.55, 0.08, "#1d1d1d"), 0, 0.82, 0));
  for (const s of [-1, 1]) bench.add(at(box(0.12, 0.72, 0.4, "#c9ced6", steel), s * 0.75, 0.36, 0));
  G.add(bench);
  // suporte de halteres na parede direita
  const drack = new THREE.Group();
  drack.position.set(7.4, 0, -0.5);
  drack.add(at(box(0.7, 0.9, 3.4, "#2b2f36", steel), 0, 0.45, 0));
  const cols = ["#2f7df6", "#e8412c", "#ffd21f", "#7be07b", "#2f7df6"];
  for (let i = 0; i < 5; i++) {
    const d = makeSmallDumbbell(cols[i]);
    d.rotation.y = Math.PI / 2;
    d.position.set(0, 1.08, -1.3 + i * 0.65);
    drack.add(d);
  }
  G.add(drack);
  for (let i = 0; i < 3; i++) {
    const kb = new THREE.Group();
    kb.position.set(-1.6 + i * 0.7, 0, -4.7);
    kb.add(at(sphere(0.28, ["#e8412c", "#ffd21f", "#2f7df6"][i]), 0, 0.28, 0));
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 16, Math.PI), mat("#1d1d1d"));
    hd.position.y = 0.52;
    kb.add(hd);
    G.add(kb);
  }
  // espelho cansado
  refs.mirror = makeMirror(MIRROR.w, MIRROR.h);
  refs.mirror.position.set(MIRROR.x, MIRROR.y, MIRROR.z);
  G.add(refs.mirror);
  // esteira (o corredor olha para +x; a janela fica atrás dele)
  refs.treadmill = makeTreadmill();
  refs.treadmill.position.set(TREAD.x, 0, TREAD.z);
  G.add(refs.treadmill);
  // chuva artificial e vento
  const dropMat = new THREE.MeshStandardMaterial({color: "#7cc4ff", transparent: true, opacity: 0.75, roughness: 0.1});
  const dropGeo = new THREE.CapsuleGeometry(0.025, 0.22, 4, 6);
  const r2 = rng(5);
  refs.rain = Array.from({length: 70}, () => {
    const d = new THREE.Mesh(dropGeo, dropMat);
    d.userData = {x: TREAD.x - 1.5 + r2() * 3, z: TREAD.z - 0.6 + r2() * 1.2, o: r2()};
    G.add(d);
    return d;
  });
  const windMat = new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.7, depthWrite: false});
  refs.wind = Array.from({length: 16}, () => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.035), windMat);
    w.userData = {y: 0.8 + r2() * 3.2, z: TREAD.z - 0.9 + r2() * 1.8, o: r2()};
    G.add(w);
    return w;
  });
  // Valdemar
  refs.valdemar = makeValdemar();
  G.add(refs.valdemar);
  // personagens
  refs.prof = makeProfessor({pose: "idle", mood: "feliz"});
  addArmor(refs.prof, PROF_ARMOR);
  G.add(refs.prof);
  refs.trainer = makeTrainer();
  addArmor(refs.trainer, TRAINER_ARMOR);
  G.add(refs.trainer);
  // coral (2 degraus atrás do Professor)
  const choir = new THREE.Group();
  G.add(choir);
  choir.add(slab(-3.6, 3.6, 0, 0.45, -3.1, -2.0, "#7a4c30"));
  choir.add(slab(-3.6, 3.6, 0, 1.25, -4.4, -3.1, "#6b4128"));
  const shirts = ["#e8412c", "#2f7df6", "#ffd21f", "#7be07b", "#ff7aa8", "#9b5de5", "#ff9f1c"];
  const spots = [[-2.7, 0.45, -2.5], [-1.4, 0.45, -2.5], [1.4, 0.45, -2.5], [2.7, 0.45, -2.5], [-2.0, 1.25, -3.75], [0, 1.25, -3.75], [2.0, 1.25, -3.75]];
  refs.singers = spots.map(([x, y, z], i) => {
    const t = makeTrainer({shirt: shirts[i], shorts: "#1d1d1d", whistle: false, capOn: false, hairStyle: i % 3, hair: ["#2a1a10", "#5a3218", "#1a1a1a", "#8a5a2a", "#2a1a10", "#c9a14a", "#1a1a1a"][i], skin: ["#d9956b", "#f2b48f", "#a86b45", "#e9b08a", "#c98258", "#f2c29f", "#8d5a3b"][i]});
    t.scale.setScalar(0.88);
    t.userData.home = new THREE.Vector3(x, y, z);
    choir.add(t);
    return t;
  });
  refs.choir = choir;
  // fumaça da porta
  refs.smoke = Array.from({length: 12}, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), new THREE.MeshStandardMaterial({color: "#ffffff", transparent: true, opacity: 0.5, depthWrite: false, roughness: 1}));
    m.userData = {x: DOOR.x0 + 0.2 + (i % 6) * 0.65, s: 0.7 + ((i * 37) % 10) / 12, o: i / 12};
    G.add(m);
    return m;
  });
  // holofote (cone de luz)
  refs.spot = new THREE.Mesh(new THREE.ConeGeometry(1.6, h - 0.1, 32, 1, true), new THREE.MeshBasicMaterial({color: "#fff3c4", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending}));
  G.add(refs.spot);
  // trombetas
  refs.trumpets = [-1, 1].map((s) => {
    const tr = makeTrumpet();
    tr.rotation.y = s > 0 ? 0 : Math.PI;
    tr.rotation.z = 0.35;
    tr.position.set(s > 0 ? DOOR.x1 - 0.5 : DOOR.x0 + 0.5, 4.9, z0 + 0.6);
    G.add(tr);
    return tr;
  });
  // objetos de mão
  refs.mini = makeSmallDumbbell("#2f7df6");
  G.add(refs.mini);
  refs.phone = makePhone();
  G.add(refs.phone);
  refs.notes = Array.from({length: 8}, (_, i) => {
    const n = makeNoteGlyph(i % 2 ? "#1d1d1d" : "#c1121f");
    G.add(n);
    return n;
  });
  // poeira (queda e pouso)
  refs.dust = Array.from({length: 16}, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 10), new THREE.MeshStandardMaterial({color: "#c9bfae", transparent: true, opacity: 0.6, depthWrite: false}));
    m.userData = {a: (i / 16) * Math.PI * 2};
    G.add(m);
    return m;
  });
  return G;
}

// ---------- rua + padaria (fora da academia, lado esquerdo) ----------
function buildStreet(world, refs) {
  const S = new THREE.Group();
  world.add(S);
  const {x0, x1, z0, z1} = GYM;
  // chão ao redor da academia (nunca embaixo dela: no s5 ela afunda)
  S.add(slab(-11, x0 - 0.3, -0.1, 0.12, -14, 16, "#d9d6cf"));
  S.add(slab(-17, -11, -0.1, 0.04, -14, 16, "#4a4d55"));
  for (let i = 0; i < 8; i++) S.add(slab(-14.1, -13.9, 0.04, 0.06, -12 + i * 3.6, -10.4 + i * 3.6, "#ffd21f"));
  S.add(slab(-20, -17, -0.1, 0.12, -14, 16, "#d9d6cf"));
  S.add(slab(x0 - 0.3, x1 + 0.3, -0.1, 0.12, z1, 16, "#d9d6cf"));
  S.add(slab(x1 + 0.3, 20, -0.1, 0.05, -14, 16, "#7cc46a"));
  S.add(slab(x0 - 0.3, x1 + 0.3, -0.1, 0.05, -14, z0 - 0.3, "#7cc46a"));
  S.add(slab(-40, -20, -0.1, 0.05, -14, 16, "#7cc46a"));
  // postes
  for (const z of [-6, -13]) {
    S.add(at(mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.5, 10), "#333"), -10.4, 2.75, z));
    S.add(at(sphere(0.25, "#fff6c4", {emissive: "#fff2b0", ei: 0.6}), -10.4, 5.6, z));
  }
  // padaria: paredes, vão do balcão, telhado de duas águas (cumeeira em x, oitão na frente)
  const P = new THREE.Group();
  world.add(P);
  const fx = BAKERY.front, bx = fx - 7, pz0 = -3.6, pz1 = 4.4, wh = 4.6, cream = "#ffe3c2";
  P.add(slab(bx, fx, 0, wh, pz0, pz0 + 0.3, cream));
  P.add(slab(bx, fx, 0, wh, pz1 - 0.3, pz1, cream));
  P.add(slab(bx, bx + 0.3, 0, wh, pz0, pz1, cream));
  P.add(slab(bx, fx, -0.1, 0.12, pz0, pz1, "#b98a5a")); // piso
  // frente com vão largo
  P.add(slab(fx - 0.3, fx, 0, wh, pz0, -1.7, cream));
  P.add(slab(fx - 0.3, fx, 0, wh, 2.9, pz1, cream));
  P.add(slab(fx - 0.3, fx, 3.5, wh, -1.7, 2.9, cream));
  P.add(slab(fx - 0.32, fx + 0.02, 0, 0.5, pz0, pz1, "#c0392b"));
  // telhado: oitão triangular (cor da parede) + duas águas de telha
  const ridgeH = 2.2, half = (pz1 - pz0) / 2, zc = (pz0 + pz1) / 2;
  const tri = new THREE.Shape();
  tri.moveTo(-half, 0); tri.lineTo(half, 0); tri.lineTo(0, ridgeH); tri.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, {depth: 7, bevelEnabled: false}), mat(cream));
  gable.rotation.y = Math.PI / 2; // extrusão (z local) passa a correr em +x
  gable.position.set(bx, wh, zc);
  gable.castShadow = gable.receiveShadow = true;
  P.add(gable);
  const slope = Math.atan2(ridgeH, half), len = Math.hypot(ridgeH, half) + 0.5;
  for (const s of [-1, 1]) {
    const roof = box(7.6, 0.2, len, "#b0412a");
    roof.rotation.x = s * slope;
    // centro da água = meio da inclinação + metade da espessura para fora (apoia no oitão)
    roof.position.set(bx + 3.5, wh + ridgeH / 2 + 0.1 * Math.cos(slope) - 0.25 * Math.sin(slope), zc + s * (half / 2 + 0.1 * Math.sin(slope)) + s * 0.25 * Math.cos(slope));
    P.add(roof);
  }
  P.add(at(mesh(new THREE.CylinderGeometry(0.14, 0.14, 7.7, 12), "#8e3320"), bx + 3.5, wh + ridgeH + 0.12, zc)).children.at(-1).rotation.z = Math.PI / 2;
  const sg = sign("PADARIA", 4.4, 0.95, {bg: "#c0392b", color: "#ffffff", font: 200});
  sg.rotation.y = Math.PI / 2;
  sg.position.set(fx + 0.02, 4.0, 0.6);
  P.add(sg);
  // balcão, cesto de pães, padeiro, prateleira
  P.add(slab(fx - 1.5, fx - 0.4, 0, 1.15, -1.5, 2.7, "#8a5a3a"));
  P.add(slab(fx - 1.6, fx - 0.3, 1.15, 1.25, -1.6, 2.8, "#f3ead6"));
  const basket = new THREE.Group();
  basket.position.set(BAKERY.basket[0], BAKERY.basket[1], BAKERY.basket[2]);
  P.add(slab(BAKERY.basket[0] - 0.9, BAKERY.basket[0] + 0.9, 0, BAKERY.basket[1], BAKERY.basket[2] - 1.0, BAKERY.basket[2] + 1.0, "#8a5a3a")); // mesa da fornada
  basket.add(at(mesh(new THREE.CylinderGeometry(0.95, 0.75, 0.4, 24, 1, true), "#c08a4a"), 0, 0.2, 0));
  basket.add(at(mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.05, 24), "#a0703a"), 0, 0.03, 0));
  const r = rng(9);
  for (let i = 0; i < 9; i++) {
    const b = makeBread();
    b.scale.setScalar(0.55);
    b.position.set((r() - 0.5) * 1.1, 0.35, (r() - 0.5) * 1.1);
    b.rotation.set(0, r() * 6, 0.2);
    basket.add(b);
  }
  P.add(basket);
  refs.basket = basket;
  for (let i = 0; i < 3; i++) P.add(slab(bx + 0.3, bx + 0.9, 1.4 + i * 0.9, 1.5 + i * 0.9, -2.5, 3.5, "#8a5a3a"));
  refs.baker = makeBaker();
  refs.baker.position.set(fx - 1.9, 0.12, -0.4);
  refs.baker.rotation.y = Math.PI / 2;
  P.add(refs.baker);
  refs.steam = Array.from({length: 6}, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshStandardMaterial({color: "#ffffff", transparent: true, opacity: 0.5, depthWrite: false}));
    m.userData = {o: i / 6};
    P.add(m);
    return m;
  });
}

// ---------- estacionamento G2 ----------
function buildParking(world, refs) {
  const K = new THREE.Group();
  K.position.x = PARK_X;
  world.add(K);
  const {x0, x1, z0, z1} = GYM;
  K.add(slab(-30, 30, -0.7, -0.32, -14, 18, "#8e9399")); // piso (a academia pousa por cima, com o próprio piso)
  for (let i = 0; i < 6; i++) for (const z of [7.2, 12.6]) K.add(slab(-13.5 + i * 5.4, -13.4 + i * 5.4, -0.32, -0.3, z - 2.6, z + 2.6, "#ffffff"));
  K.add(slab(-30, 30, -0.7, 9.6, -14.4, -14, "#a7acb2")); // parede do fundo
  // teto de concreto com o buraco por onde a academia desceu
  const cy0 = 9.0, cy1 = 9.6;
  K.add(slab(-30, x0 - 1, cy0, cy1, -14, 18, "#b6bbc1"));
  K.add(slab(x1 + 1, 30, cy0, cy1, -14, 18, "#b6bbc1"));
  K.add(slab(x0 - 1, x1 + 1, cy0, cy1, z1 + 1, 18, "#b6bbc1"));
  K.add(slab(x0 - 1, x1 + 1, cy0, cy1, -14, z0 - 1.5, "#b6bbc1"));
  for (const x of [-12, 12]) K.add(slab(x - 0.3, x + 0.3, cy0 - 0.6, cy0, -14, 18, "#a7acb2")); // vigas
  // pilares com "G2" e faixa zebrada
  const g2 = canvasTex(256, 512, (g) => {
    g.fillStyle = "#e9e9e4";
    g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#ffd21f";
    g.fillRect(0, 120, 256, 200);
    g.fillStyle = "#1d1d1d";
    g.font = "900 150px MontserratLocal, Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("G2", 128, 222);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? "#1d1d1d" : "#ffd21f";
      g.fillRect(0, 420 + i * 16, 256, 16);
    }
  });
  for (const [x, z] of [[-1.9, 7.6], [3.1, 7.6], [-11, 1], [11, 1]]) {
    K.add(slab(x - 0.45, x + 0.45, -0.32, cy0, z - 0.45, z + 0.45, "#e9e9e4"));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), new THREE.MeshStandardMaterial({map: g2}));
    f.position.set(x, 1.6, z + 0.46);
    K.add(f);
  }
  const cars = [["#2f7df6", -2.6, 12.8], ["#ffd21f", 4.0, 13.0], ["#e8412c", -14, 2]];
  for (const [c, x, z] of cars) {
    const car = makeCar(c);
    car.position.set(x, -0.32, z);
    K.add(car);
  }
}

export function buildWorld() {
  const world = new THREE.Group();
  const refs = {};
  refs.gym = buildGym(refs);
  world.add(refs.gym);
  buildStreet(world, refs);
  buildParking(world, refs);
  return {world, refs};
}
