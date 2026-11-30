// Cleiton (dragão), tio Valdir, caminhão de bombeiro com linguiça, guindaste, limusine, grelha andante, picanha, Terra, músicos.
import * as THREE from "three";
import {mat, mesh, rbox, sphere, capsule, at, COLORS} from "./professor.js";
import {canvasTex} from "./gymcast.js";
import {makePerson} from "./people.js";

const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const cyl = (rt, rb, h, c, o, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
const METAL = {metal: 0.85, rough: 0.28, coat: 0.6};
function wheel(r = 0.45, w = 0.3) {
  const g = new THREE.Group();
  const t = cyl(r, r, w, "#1d1d1d", {rough: 0.9}, 20);
  t.rotation.x = Math.PI / 2;
  g.add(t);
  const hub = cyl(r * 0.45, r * 0.45, w + 0.02, "#c9ced6", METAL, 16);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  return g;
}

// ---------- fogo (cones aditivos; ponta na boca, abre para +z) ----------
export function makeFire() {
  const g = new THREE.Group();
  const layers = [["#fff3a0", 0.95, 0.16], ["#ffb02e", 0.75, 0.3], ["#ff4d1a", 0.5, 0.45]].map(([c, o, r]) => {
    const geo = new THREE.ConeGeometry(r, 1, 20, 1, true);
    geo.translate(0, -0.5, 0);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide}));
    g.add(m);
    return m;
  });
  g.userData.layers = layers;
  g.userData.set = (len, t) => {
    g.visible = len > 0.05;
    layers.forEach((m, i) => {
      const fl = 1 + 0.12 * Math.sin(t * (1.7 + i * 0.6) + i);
      m.scale.set(len * 0.55 * fl, len * 0.55 * fl, len * (1 - i * 0.12) * fl);
    });
  };
  return g;
}

// ---------- Cleiton: dragão de estimação verde-limão ----------
export function makeDragon() {
  const lime = "#8fd63a", limeDark = "#5fa81f", belly = "#e6f59a", horn = "#fff1c9", spike = "#ff9f1c";
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const torso = at(sphere(1.3, lime), 0, 1.75, 0);
  torso.scale.set(1, 1.18, 1.05);
  body.add(torso);
  const bel = at(sphere(1.05, belly, {coat: 0.2}), 0, 1.65, 0.5);
  bel.scale.set(0.85, 1.05, 0.55);
  body.add(bel);
  for (let i = 0; i < 4; i++) body.add(at(rbox(0.9 - i * 0.05, 0.05, 0.1, 0.02, "#c9d96a"), 0, 1.1 + i * 0.38, 1.02 - Math.abs(i - 1.5) * 0.05));
  // pernas traseiras gordinhas + pés
  const legs = [-1, 1].map((s) => {
    const l = new THREE.Group();
    l.position.set(s * 0.95, 0.75, 0.1);
    const th = sphere(0.62, lime);
    th.scale.set(0.9, 1, 1.1);
    l.add(th);
    l.add(at(rbox(0.6, 0.35, 0.95, 0.15, limeDark), 0, -0.55, 0.25));
    for (let k = -1; k <= 1; k++) l.add(at(sphere(0.09, horn), k * 0.17, -0.6, 0.73));
    body.add(l);
    return l;
  });
  // bracinhos
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group();
    a.position.set(s * 0.95, 2.55, 0.55);
    const up = new THREE.Group();
    a.add(up);
    up.add(at(capsule(0.2, 0.45, lime), 0, -0.3, 0));
    up.add(at(sphere(0.2, lime), 0, -0.62, 0.05));
    for (let k = -1; k <= 1; k++) up.add(at(sphere(0.06, horn), k * 0.09, -0.76, 0.12));
    const grip = new THREE.Group();
    grip.position.set(0, -0.72, 0.12);
    up.add(grip);
    a.userData = {up, grip, s};
    up.rotation.x = -0.5;
    body.add(a);
    return a;
  });
  // asinhas
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.75, 2.6, -0.75);
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(1.3, 0.9); sh.lineTo(1.1, 0.2); sh.lineTo(1.5, -0.1); sh.lineTo(0.9, -0.3); sh.lineTo(0.2, -0.5); sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, {depth: 0.08, bevelEnabled: false}), mat(limeDark));
    m.scale.x = s;
    m.castShadow = true;
    w.add(m);
    w.rotation.y = s * 0.5;
    body.add(w);
    return w;
  });
  // cauda (bolinhas diminuindo) + espinhos
  const tail = new THREE.Group();
  tail.position.set(0, 0.7, -1.0);
  body.add(tail);
  for (let i = 0; i < 7; i++) {
    const r = 0.5 - i * 0.055;
    tail.add(at(sphere(r, lime), Math.sin(i * 0.5) * 0.4 * i * 0.25, -0.2 + i * 0.05, -i * 0.42));
    if (i % 2 === 0) {
      const sp = at(mesh(new THREE.ConeGeometry(0.12, 0.3, 8), spike), Math.sin(i * 0.5) * 0.1 * i, -0.2 + i * 0.05 + r, -i * 0.42);
      tail.add(sp);
    }
  }
  for (let i = 0; i < 4; i++) {
    const sp = at(mesh(new THREE.ConeGeometry(0.16, 0.42, 8), spike), 0, 3.0 - i * 0.55, -1.05 - (i === 0 ? -0.35 : 0) + Math.sin(i) * 0.1);
    sp.rotation.x = -0.6 - i * 0.2;
    body.add(sp);
  }
  // coleira
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 10, 28), mat("#d62828"));
  collar.rotation.x = Math.PI / 2 - 0.15;
  collar.position.set(0, 3.0, 0.15);
  body.add(collar);
  body.add(at(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), "#e0b33a", METAL), 0, 2.75, 0.8)).children.at(-1).rotation.x = Math.PI / 2 - 0.2;
  // cabeça
  const neck = at(sphere(0.6, lime), 0, 3.15, 0.2);
  body.add(neck);
  const head = new THREE.Group();
  head.position.set(0, 3.75, 0.35);
  body.add(head);
  const skull = sphere(0.85, lime);
  skull.scale.set(1.05, 0.95, 1);
  head.add(skull);
  const snout = at(sphere(0.6, lime), 0, -0.3, 0.6);
  snout.scale.set(1.05, 0.7, 1);
  head.add(snout);
  for (const s of [-1, 1]) {
    head.add(at(sphere(0.06, "#2d5a10"), s * 0.18, -0.15, 1.17));
    const h = at(mesh(new THREE.ConeGeometry(0.13, 0.5, 12), horn), s * 0.42, 0.78, -0.15);
    h.rotation.z = -s * 0.35;
    h.rotation.x = -0.25;
    head.add(h);
    const ck = at(sphere(0.12, "#ff8fa3", {coat: 0}), s * 0.55, -0.2, 0.62);
    ck.scale.set(1, 0.6, 0.35);
    head.add(ck);
  }
  // rosto: olhos grandes, sobrancelhas, boca no focinho
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group();
    e.position.set(s * 0.36, 0.22, 0.72);
    const w = sphere(0.22, "#ffffff", {coat: 0.6});
    w.scale.set(1, 1.15, 0.55);
    e.add(w);
    e.add(at(sphere(0.12, "#1a1a1a", {coat: 0.9}), 0, -0.02, 0.1));
    e.add(at(sphere(0.04, "#ffffff", {emissive: "#ffffff", ei: 0.6}), 0.04, 0.05, 0.17));
    head.add(e);
    return e;
  });
  const brows = [-1, 1].map((s) => {
    const b = at(rbox(0.3, 0.06, 0.06, 0.03, limeDark), s * 0.36, 0.52, 0.72);
    b.userData.s = s;
    head.add(b);
    return b;
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20, Math.PI), mat("#2d5a10"));
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.4, 1.12);
  head.add(smile);
  const mouthO = at(sphere(0.16, "#7a1f1f"), 0, -0.42, 1.08);
  mouthO.scale.set(1.2, 0.9, 0.4);
  head.add(mouthO);
  const fire = makeFire();
  fire.position.set(0, -0.42, 1.15);
  head.add(fire);
  // avental + chapéu de chef (domingo) e coraçãozinho de fogo
  const apron = new THREE.Group();
  apron.add(at(rbox(1.5, 1.6, 0.08, 0.05, "#d62828"), 0, 1.65, 1.08));
  apron.add(at(rbox(0.7, 0.4, 0.04, 0.03, "#ffffff"), 0, 1.5, 1.14));
  body.add(apron);
  const chef = new THREE.Group();
  chef.position.set(0, 0.78, -0.05);
  head.add(chef);
  chef.add(cyl(0.45, 0.45, 0.35, "#ffffff"));
  for (let i = 0; i < 5; i++) chef.add(at(sphere(0.28, "#ffffff", {coat: 0.2}), Math.cos(i * 1.26) * 0.25, 0.4, Math.sin(i * 1.26) * 0.25));
  const hs = new THREE.Shape();
  hs.moveTo(0, -0.35); hs.bezierCurveTo(-0.5, 0, -0.35, 0.4, 0, 0.18); hs.bezierCurveTo(0.35, 0.4, 0.5, 0, 0, -0.35);
  const heart = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, {depth: 0.12, bevelEnabled: false}), new THREE.MeshBasicMaterial({color: "#ff3d5a"}));
  heart.position.set(0, 0.2, 1.9);
  head.add(heart);
  const setMood = (m) => {
    smile.visible = m === "feliz";
    mouthO.visible = m !== "feliz";
    for (const b of brows) {
      b.rotation.z = m === "bravo" ? b.userData.s * 0.35 : 0;
      b.position.y = m === "surpreso" ? 0.6 : 0.52;
    }
  };
  setMood("feliz");
  // gravata-borboleta (maestro)
  const bow = new THREE.Group();
  bow.position.set(0, 2.92, 0.86);
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 4), mat("#1d1d1d"));
    w.rotation.z = sx * Math.PI / 2;
    w.position.x = sx * 0.17;
    w.scale.z = 0.4;
    bow.add(w);
  }
  bow.add(sphere(0.08, "#1d1d1d"));
  body.add(bow);
  apron.visible = chef.visible = heart.visible = bow.visible = false;
  root.userData.parts = {body, head, arms, legs, wings, tail, fire, apron, chef, heart, setMood, eyes, bow};
  return root;
}

// ---------- tio Valdir (molde da referência: regata, careca com laterais, bigode, barriga, chinelo) ----------
export function makeUncle() {
  const u = makePerson({shirt: "#f4f4f4", tank: true, hairStyle: "bald", hairC: "#8a8a8a", skin: "#e0a27a", pants: "#2f6fb5"});
  const P = u.userData.parts;
  P.head.add(at(rbox(0.42, 0.1, 0.1, 0.05, "#5a5a5a"), 0, -0.2, 0.54)); // bigode
  const belly = at(sphere(0.55, "#f4f4f4"), 0, 1.6, 0.22);
  belly.scale.set(1, 0.85, 0.75);
  P.body.add(belly);
  P.hips.forEach((h) => h.add(at(rbox(0.46, 0.06, 0.18, 0.02, "#2f7df6"), 0, -1.0, 0.22))); // tira do chinelo
  return u;
}

// ---------- caminhão de bombeiro com linguiça enrolada ----------
export const REEL = {x: 1.3, y: 3.0, r: 1.15};
export function makeFireTruck() {
  const g = new THREE.Group(); // frente para −x
  const red = "#d62828";
  g.add(at(rbox(7.4, 1.3, 2.4, 0.2, red, {coat: 0.9}), 0, 1.25, 0));
  g.add(at(rbox(2.2, 1.6, 2.4, 0.25, red, {coat: 0.9}), -2.6, 2.6, 0));
  g.add(at(rbox(0.1, 0.9, 2.0, 0.05, "#9fd0f2", {coat: 1}), -3.72, 2.75, 0));
  g.add(at(rbox(1.2, 0.8, 0.1, 0.05, "#9fd0f2", {coat: 1}), -2.6, 2.8, 1.21));
  g.add(at(box(7.4, 0.18, 2.42, "#f4f4f4"), 0, 1.5, 0));
  const lights = [-1, 1].map((s) => {
    const l = at(rbox(0.35, 0.22, 0.5, 0.06, s > 0 ? "#2f7df6" : "#ff2a2a", {emissive: s > 0 ? "#2f7df6" : "#ff2a2a", ei: 0.2}), -2.6, 3.52, s * 0.4);
    g.add(l);
    return l;
  });
  for (const x of [-2.6, 0.6, 2.4]) for (const s of [-1, 1]) {
    const w = wheel(0.55, 0.35);
    w.position.set(x, 0.55, s * 1.15);
    g.add(w);
  }
  // escada no teto
  for (const s of [-1, 1]) g.add(at(box(4.2, 0.08, 0.08, "#c9ced6", METAL), 1.4, 2.0, s * 0.5));
  for (let i = 0; i < 8; i++) g.add(at(box(0.06, 0.06, 1.0, "#c9ced6", METAL), -0.6 + i * 0.55, 2.0, 0));
  // carretel com a linguiça em espiral (eixo z)
  const reel = new THREE.Group();
  reel.position.set(REEL.x, REEL.y, 0);
  g.add(reel);
  const axle = cyl(0.35, 0.35, 2.2, "#c9ced6", METAL);
  axle.rotation.x = Math.PI / 2;
  reel.add(axle);
  for (const s of [-1, 1]) {
    const d = cyl(1.45, 1.45, 0.08, red);
    d.rotation.x = Math.PI / 2;
    d.position.z = s * 1.05;
    reel.add(d);
  }
  const pts = [];
  for (let i = 0; i <= 240; i++) {
    const a = (i / 240) * Math.PI * 2 * 5;
    pts.push(new THREE.Vector3(Math.cos(a) * REEL.r, Math.sin(a) * REEL.r, -0.85 + (i / 240) * 1.7));
  }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 480, 0.19, 10), mat("#b5543a", {coat: 0.7, rough: 0.4}));
  coil.castShadow = true;
  reel.add(coil);
  g.userData = {lights, reel, coil};
  return g;
}

// ---------- grelha com perninhas ----------
export function makeGrill() {
  const g = new THREE.Group();
  const bodyG = new THREE.Group();
  g.add(bodyG);
  bodyG.add(at(rbox(1.0, 0.45, 0.8, 0.08, "#2b2f36"), 0, 0.78, 0));
  bodyG.add(at(box(0.85, 0.06, 0.65, "#ff6a1a", {emissive: "#ff4d00", ei: 1.2}), 0, 0.98, 0));
  for (let i = 0; i < 6; i++) bodyG.add(at(box(0.04, 0.04, 0.78, "#c9ced6", METAL), -0.4 + i * 0.16, 1.03, 0));
  // olhinhos simpáticos
  for (const s of [-1, 1]) {
    bodyG.add(at(sphere(0.08, "#ffffff"), s * 0.18, 0.82, 0.41));
    bodyG.add(at(sphere(0.045, "#111"), s * 0.18, 0.82, 0.46));
  }
  const legs = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const l = new THREE.Group();
    l.position.set(sx * 0.38, 0.58, sz * 0.28);
    l.add(at(box(0.07, 0.55, 0.07, "#2b2f36"), 0, -0.27, 0));
    l.add(at(sphere(0.07, "#2b2f36"), 0, -0.55, 0.04));
    g.add(l);
    legs.push(l);
  }
  g.userData = {legs, body: bodyG};
  return g;
}

// ---------- picanha (com a capa de gordura) ----------
export function makePicanha() {
  const g = new THREE.Group();
  const meat = rbox(0.9, 0.32, 0.55, 0.14, "#c0392b", {coat: 0.6});
  meat.material = meat.material.clone(); // cor própria (cozinha sem mudar outras peças)
  g.add(meat);
  const fat = at(rbox(0.92, 0.1, 0.56, 0.05, "#fff1c9"), 0, 0.17, 0);
  g.add(fat);
  const raw = new THREE.Color("#c0392b"), done = new THREE.Color("#7a3e1d");
  g.userData.setCook = (k) => meat.material.color.copy(raw).lerp(done, k);
  return g;
}

// ---------- guindaste amarelo (lança no plano local xy, apontando para +x) ----------
export function makeCrane() {
  const g = new THREE.Group();
  const yel = "#f5c518";
  g.add(at(rbox(4.2, 0.9, 2.6, 0.2, "#2b2f36"), 0, 0.45, 0));
  for (const s of [-1, 1]) g.add(at(rbox(4.4, 0.5, 0.5, 0.2, "#1d1d1d"), 0, 0.35, s * 1.2));
  const turret = new THREE.Group();
  turret.position.y = 0.9;
  g.add(turret);
  turret.add(at(rbox(3.4, 1.3, 2.3, 0.15, yel, {coat: 0.8}), 0.2, 0.65, 0));
  // cabine de vidro (frente +z, para a câmera ver o tio)
  const cab = new THREE.Group();
  cab.position.set(-0.9, 1.3, 0.55);
  turret.add(cab);
  cab.add(at(box(1.6, 0.12, 1.3, yel), 0, 1.9, 0));
  for (const [x, z] of [[-0.75, -0.6], [0.75, -0.6], [-0.75, 0.6], [0.75, 0.6]]) cab.add(at(box(0.1, 1.9, 0.1, yel), x, 0.95, z));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 1.2), new THREE.MeshPhysicalMaterial({color: "#cfeaff", transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1, depthWrite: false}));
  glass.position.y = 0.95;
  cab.add(glass);
  cab.add(at(box(0.8, 0.5, 0.6, "#3a3f47"), 0, 0.25, -0.2)); // assento
  // lança
  const boom = new THREE.Group();
  boom.position.set(1.4, 1.4, 0);
  turret.add(boom);
  const L = 15;
  boom.add(at(box(L, 0.55, 0.55, yel, {coat: 0.8}), L / 2, 0, 0));
  for (let i = 0; i < 14; i++) {
    const d = at(box(0.06, 0.7, 0.06, "#c99a00"), 0.6 + i * 1.03, 0, 0.3);
    d.rotation.z = i % 2 ? 0.7 : -0.7;
    boom.add(d);
  }
  const tip = new THREE.Group();
  tip.position.x = L;
  boom.add(tip);
  const cable = cyl(0.03, 0.03, 1, "#333", {}, 6);
  g.add(cable);
  const hook = new THREE.Group();
  hook.add(at(rbox(0.4, 0.45, 0.3, 0.08, "#ff9f1c"), 0, 0.2, 0));
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 16, Math.PI * 1.4), mat("#c9ced6", METAL));
  hk.position.y = -0.15;
  hook.add(hk);
  g.add(hook);
  g.userData = {turret, cab, boom, tip, cable, hook, L};
  return g;
}

// ---------- limusine branca (frente para −x) ----------
export function makeLimo() {
  const g = new THREE.Group();
  const len = 13;
  g.add(at(rbox(len, 0.95, 2.1, 0.3, "#f6f6f2", {coat: 1}), 0, 0.85, 0));
  g.add(at(rbox(len - 2.6, 0.75, 1.95, 0.25, "#f6f6f2", {coat: 1}), 0.6, 1.65, 0));
  g.add(at(box(len - 3.0, 0.48, 1.98, "#2b3440", {coat: 1}), 0.6, 1.62, 0)); // vidros escuros
  g.add(at(rbox(0.12, 0.55, 1.7, 0.05, "#9fd0f2", {coat: 1}), -len / 2 + 1.25, 1.62, 0)); // para-brisa
  for (const x of [-len / 2 + 1.5, -1.5, 1.5, len / 2 - 1.5]) for (const s of [-1, 1]) {
    const w = wheel(0.45, 0.3);
    w.position.set(x, 0.45, s * 1.0);
    g.add(w);
  }
  for (const s of [-1, 1]) g.add(at(sphere(0.14, "#fff6c4", {emissive: "#fff2b0", ei: 0.6}), -len / 2 - 0.02, 0.95, s * 0.7));
  // bandeja de pão de alho no teto
  const rack = new THREE.Group();
  rack.position.set(2.0, 2.05, 0);
  g.add(rack);
  rack.add(box(6.5, 0.08, 1.7, "#8a5a3a"));
  for (let i = 0; i < 14; i++) {
    const b = at(capsule(0.13, 0.8, "#e0a84a"), -2.8 + (i % 7) * 0.9, 0.2 + Math.floor(i / 7) * 0.22, (i < 7 ? -0.4 : 0.4));
    b.rotation.z = Math.PI / 2;
    rack.add(b);
    const herb = at(capsule(0.06, 0.6, "#5fa81f"), -2.8 + (i % 7) * 0.9, 0.31 + Math.floor(i / 7) * 0.22, (i < 7 ? -0.4 : 0.4));
    herb.rotation.z = Math.PI / 2;
    rack.add(herb);
  }
  g.userData = {len, driver: new THREE.Vector3(-len / 2 + 2.6, 1.1, 0)};
  return g;
}

// ---------- Terra + estrelas ----------
export function makeEarth(r = 6) {
  const g = new THREE.Group();
  const tex = canvasTex(512, 256, (c) => {
    c.fillStyle = "#2f7df6";
    c.fillRect(0, 0, 512, 256);
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = i % 5 === 0 ? "#e8d27a" : "#4fb34a";
      c.beginPath();
      c.ellipse(rnd() * 512, 40 + rnd() * 176, 20 + rnd() * 45, 12 + rnd() * 30, rnd() * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 30; i++) {
      c.beginPath();
      c.ellipse(rnd() * 512, rnd() * 256, 15 + rnd() * 30, 4 + rnd() * 6, 0, 0, Math.PI * 2);
      c.fill();
    }
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({map: tex, roughness: 0.7}));
  g.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 48, 32), new THREE.MeshBasicMaterial({color: "#7cc4ff", transparent: true, opacity: 0.18, side: THREE.BackSide}));
  g.add(atmo);
  const pos = [];
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 700; i++) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), R = 70 + rnd() * 30;
    pos.push(R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph), R * Math.sin(ph) * Math.sin(th));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.add(new THREE.Points(geo, new THREE.PointsMaterial({color: "#ffffff", size: 0.35})));
  g.userData = {earth};
  return g;
}

// ---------- músico de cavaquinho (molde da referência + chapéu-panamá) ----------
export function makeMusician(shirt, skin, hairC = "#2a1a10") {
  const m = makePerson({shirt, skin, hairStyle: "buzz", hairC});
  const P = m.userData.parts;
  const hat = new THREE.Group();
  hat.position.y = 0.46;
  P.head.add(hat);
  hat.add(cyl(0.82, 0.82, 0.05, "#f1e4bf"));
  hat.add(at(cyl(0.45, 0.5, 0.4, "#f1e4bf"), 0, 0.2, 0));
  hat.add(at(cyl(0.505, 0.505, 0.1, "#1d1d1d"), 0, 0.08, 0));
  const cav = new THREE.Group();
  cav.position.set(0.1, 1.75, 0.45);
  cav.rotation.z = 0.9;
  const bodyC = sphere(0.34, "#a0612b", {coat: 0.9});
  bodyC.scale.set(0.8, 1, 0.3);
  cav.add(bodyC);
  cav.add(at(sphere(0.08, "#2a1a10"), 0, 0.05, 0.11));
  cav.add(at(box(0.1, 0.85, 0.06, "#6b4128"), 0, 0.65, 0));
  P.body.add(cav);
  return m;
}
