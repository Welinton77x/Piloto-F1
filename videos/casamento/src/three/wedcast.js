// Noiva, noivo, padre, padrinhos (molde da referência) e objetos do casamento.
import * as THREE from "three";
import {mat, mesh, rbox, sphere, capsule, at} from "./professor.js";
import {makePerson} from "./people.js";

const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const cyl = (rt, rb, h, c, o, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
const GOLD = {metal: 0.9, rough: 0.25, coat: 0.6};

/** saia longa (cobre a calça) presa no tronco */
function skirt(P, color, bottomR = 1.0, len = 1.25) {
  const s = cyl(0.5, bottomR, len, color, {coat: 0.4});
  s.position.y = 1.25 - len / 2 + 0.05;
  P.body.add(s);
  P.hips.forEach((h) => (h.visible = false));
  return s;
}
export function makeBouquet() {
  const g = new THREE.Group();
  g.add(at(cyl(0.05, 0.08, 0.4, "#4f9a4a"), 0, -0.2, 0));
  const cols = ["#ffffff", "#ff9fb8", "#ffd1dc", "#ffffff", "#ff7aa8", "#fff1c9", "#ffffff"];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.add(at(sphere(0.12, cols[i], {coat: 0.3}), i === 6 ? 0 : Math.cos(a) * 0.15, 0.08 + (i === 6 ? 0.06 : 0), i === 6 ? 0 : Math.sin(a) * 0.15));
  }
  return g;
}
export function makeBride() {
  const b = makePerson({shirt: "#ffffff", skin: "#f0c4a0", hairStyle: "bun-back", hairC: "#5a3218"});
  const P = b.userData.parts;
  skirt(P, "#ffffff", 1.15, 1.3);
  const train = at(rbox(1.3, 0.06, 2.4, 0.03, "#ffffff"), 0, 0.03, -1.6);
  P.body.add(train);
  for (let i = 0; i < 6; i++) P.body.add(at(sphere(0.05, "#ffd1dc"), -0.25 + i * 0.1, 2.2, 0.32)); // colar
  const veil = new THREE.Group();
  veil.position.set(0, 0.35, -0.2);
  P.head.add(veil);
  const vm = new THREE.MeshStandardMaterial({color: "#ffffff", transparent: true, opacity: 0.65, side: THREE.DoubleSide, roughness: 0.4});
  const cloth = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 24, 1, true), vm);
  cloth.position.set(0, -0.75, -0.25);
  cloth.rotation.x = -0.15;
  veil.add(cloth);
  veil.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 24), mat("#fff1c9", GOLD)), 0, 0.05, 0.1)).children.at(-1).rotation.x = Math.PI / 2 - 0.3;
  const bouquet = makeBouquet();
  P.body.add(bouquet);
  bouquet.position.set(0, 1.55, 0.55);
  P.veil = veil;
  P.bouquet = bouquet;
  return b;
}
export function makeGroom() {
  const g = makePerson({shirt: "#22252b", skin: "#d9a27a", hairStyle: "bowl", hairC: "#2a1a10", pants: "#22252b"});
  const P = g.userData.parts;
  P.body.add(at(rbox(0.36, 0.7, 0.05, 0.03, "#ffffff"), 0, 1.92, 0.31)); // camisa
  for (const s of [-1, 1]) {
    const bw = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 4), mat("#1d1d1d"));
    bw.rotation.z = (s * Math.PI) / 2;
    bw.position.set(s * 0.09, 2.17, 0.35);
    bw.scale.z = 0.4;
    P.body.add(bw);
  }
  P.body.add(at(sphere(0.09, "#ffffff"), -0.32, 2.05, 0.33)); // flor na lapela
  return g;
}
export function makePriest() {
  const p = makePerson({shirt: "#1d1d1d", skin: "#e8b58f", hairStyle: "bald", hairC: "#bdbdbd", pants: "#1d1d1d"});
  const P = p.userData.parts;
  skirt(P, "#1d1d1d", 0.75, 1.3);
  P.body.add(at(rbox(0.42, 0.1, 0.05, 0.03, "#ffffff"), 0, 2.26, 0.3)); // colarinho
  for (const s of [-1, 1]) P.body.add(at(rbox(0.16, 1.6, 0.04, 0.03, "#d4a537"), s * 0.2, 1.55, 0.33)); // estola
  // óculos
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 20), mat("#3a3a3a"));
    r.position.set(s * 0.2, -0.0, 0.53);
    P.head.add(r);
  }
  const bible = new THREE.Group();
  bible.add(rbox(0.5, 0.08, 0.36, 0.03, "#5a1f1f"));
  bible.add(at(box(0.46, 0.04, 0.32, "#fff8e8"), 0, 0.05, 0));
  bible.add(at(box(0.08, 0.02, 0.2, "#d4a537"), 0, 0.075, 0));
  P.body.add(bible);
  bible.position.set(0, 1.85, 0.75);
  bible.rotation.x = 0.6;
  P.bible = bible;
  return p;
}
export function makeBestMan() {
  const g = makeGroom();
  return g;
}
export function makeBridesmaid() {
  const m = makePerson({shirt: "#ff9fb8", skin: "#c98a62", hairStyle: "long", hairC: "#2a1a10"});
  skirt(m.userData.parts, "#ff9fb8", 0.9, 1.25);
  return m;
}
/** óculos 3D (para os convidados no s7) */
export function add3DGlasses(person) {
  const P = person.userData.parts;
  const g = new THREE.Group();
  g.position.set(0, 0.02, 0.55);
  g.add(rbox(0.75, 0.2, 0.05, 0.04, "#ffffff"));
  g.add(at(box(0.25, 0.14, 0.02, "#e8412c"), -0.2, 0, 0.03));
  g.add(at(box(0.25, 0.14, 0.02, "#2fb7f6"), 0.2, 0, 0.03));
  P.head.add(g);
  g.visible = false;
  P.glasses = g;
  return g;
}

// ---------- paraquedas de 9 cores (cúpula com gomos + cordas + cinto) ----------
export function makeParachute(colors = ["#e8412c", "#ff9f1c", "#ffd21f", "#7be07b", "#2ec4b6", "#2f7df6", "#9b5de5", "#ff7aa8", "#ffffff"]) {
  const g = new THREE.Group();
  const canopy = new THREE.Group();
  canopy.position.y = 6.2;
  g.add(canopy);
  const n = colors.length;
  colors.forEach((c, i) => {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(3.0, 12, 10, (i / n) * Math.PI * 2, (Math.PI * 2) / n, 0, Math.PI / 2.4), new THREE.MeshStandardMaterial({color: c, side: THREE.DoubleSide, roughness: 0.6}));
    seg.scale.y = 0.6;
    seg.castShadow = true;
    canopy.add(seg);
  });
  const lines = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const top = new THREE.Vector3(Math.cos(a) * 2.8, 6.2 + 0.25, Math.sin(a) * 2.8);
    const bot = new THREE.Vector3(Math.cos(a) * 0.3, 2.4, Math.sin(a) * 0.3);
    lines.push(top, bot);
  }
  const lg = new THREE.BufferGeometry().setFromPoints(lines);
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color: "#555555"})));
  g.userData = {canopy};
  return g;
}

// ---------- bolo de 14 andares ----------
export function makeCake(tiers = 14) {
  const g = new THREE.Group();
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const r = 0.75 - i * 0.045, h = 0.26;
    g.add(at(cyl(r, r, h, "#fffaf2", {coat: 0.3}), 0, y + h / 2, 0));
    const trim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 6, 28), mat(i % 2 ? "#ff9fb8" : "#fff1c9"));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = y + 0.02;
    g.add(trim);
    y += h;
  }
  // noivinhos no topo
  g.add(at(capsule(0.06, 0.12, "#1d1d1d"), -0.08, y + 0.12, 0));
  g.add(at(capsule(0.06, 0.12, "#ffffff"), 0.08, y + 0.12, 0));
  g.userData.height = y;
  return g;
}

// ---------- lustre de cristal ----------
export function makeChandelier() {
  const g = new THREE.Group(); // y = 0 no topo da corrente
  g.add(at(cyl(0.03, 0.03, 0.9, "#d4a537", GOLD), 0, -0.45, 0));
  const body = new THREE.Group();
  body.position.y = -1.1;
  g.add(body);
  body.add(at(sphere(0.25, "#d4a537", GOLD), 0, 0, 0));
  const crystal = new THREE.MeshPhysicalMaterial({color: "#e8f6ff", transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1, metalness: 0.1});
  [[1.4, -0.3], [0.95, -0.05], [0.5, 0.15]].forEach(([r, y], k) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 40), mat("#d4a537", GOLD));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    body.add(ring);
    const cnt = [18, 12, 6][k];
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      body.add(at(sphere(0.07, "#fff6c4", {emissive: "#fff2b0", ei: 1.4}), Math.cos(a) * r, y + 0.12, Math.sin(a) * r));
      const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), crystal);
      d.scale.y = 1.8;
      d.position.set(Math.cos(a + 0.2) * r, y - 0.22, Math.sin(a + 0.2) * r);
      body.add(d);
    }
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arm = at(cyl(0.025, 0.025, 1.45, "#d4a537", GOLD), Math.cos(a) * 0.7, -0.05, Math.sin(a) * 0.7);
    arm.rotation.set(Math.sin(a) * 1.35, 0, -Math.cos(a) * 1.35);
    body.add(arm);
  }
  g.userData = {body};
  return g;
}

// ---------- pipoqueira industrial ----------
export function makePopcornCart() {
  const g = new THREE.Group();
  g.add(at(rbox(1.3, 0.8, 0.9, 0.08, "#d62828"), 0, 0.75, 0));
  for (const sx of [-1, 1]) {
    const w = cyl(0.3, 0.3, 0.12, "#1d1d1d");
    w.rotation.z = Math.PI / 2;
    w.position.set(sx * 0.7, 0.3, 0);
    g.add(w);
  }
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.85), new THREE.MeshPhysicalMaterial({color: "#e8f6ff", transparent: true, opacity: 0.25, roughness: 0.05, clearcoat: 1, depthWrite: false}));
  glass.position.y = 1.65;
  g.add(glass);
  for (const [x, z] of [[-0.6, -0.42], [0.6, -0.42], [-0.6, 0.42], [0.6, 0.42]]) g.add(at(box(0.05, 1.0, 0.05, "#d62828"), x, 1.65, z));
  g.add(at(rbox(1.4, 0.3, 1.0, 0.1, "#d62828"), 0, 2.3, 0));
  g.add(at(rbox(1.0, 0.28, 0.04, 0.04, "#ffd21f"), 0, 2.3, 0.51));
  g.add(at(cyl(0.25, 0.3, 0.25, "#c9ced6", {metal: 0.8}), 0, 1.9, 0)); // panela
  const pops = [];
  let s = 5;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) {
    const p = at(sphere(0.06, "#fff3c4", {coat: 0}), (rnd() - 0.5) * 1.0, 1.2 + rnd() * 0.3, (rnd() - 0.5) * 0.7);
    p.userData = {o: rnd(), x: p.position.x, z: p.position.z};
    g.add(p);
    pops.push(p);
  }
  g.userData = {pops};
  return g;
}

// ---------- canhão de confete dourado ----------
export function makeCannon() {
  const g = new THREE.Group(); // aponta para +z
  for (const sx of [-1, 1]) {
    const w = cyl(0.75, 0.75, 0.2, "#6b4128");
    w.rotation.z = Math.PI / 2;
    w.position.set(sx * 0.9, 0.75, 0);
    g.add(w);
    g.add(at(cyl(0.2, 0.2, 0.25, "#d4a537", GOLD), sx * 0.9, 0.75, 0)).children.at(-1).rotation.z = Math.PI / 2;
  }
  g.add(at(box(1.6, 0.4, 1.8, "#6b4128"), 0, 0.85, -0.3));
  const barrel = new THREE.Group();
  barrel.position.set(0, 1.35, 0);
  g.add(barrel);
  const tube = cyl(0.5, 0.65, 3.0, "#d4a537", GOLD);
  tube.rotation.x = Math.PI / 2;
  tube.position.z = 0.7;
  barrel.add(tube);
  for (const z of [-0.5, 0.7, 1.9]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 8, 24), mat("#b8862a", GOLD));
    r.position.z = z;
    barrel.add(r);
  }
  barrel.add(at(sphere(0.55, "#d4a537", GOLD), 0, 0, -0.8));
  barrel.rotation.x = -0.12;
  for (let i = 0; i < 4; i++) g.add(at(rbox(0.5, 0.6, 0.35, 0.08, "#f1e4bf"), -1.6 + (i % 2) * 0.55, 0.3 + Math.floor(i / 2) * 0.55, -0.9)); // sacos de arroz
  g.userData = {barrel};
  return g;
}

// ---------- rede de pesca (saco de malha) ----------
export function makeNetBag(r = 2.3) {
  const g = new THREE.Group();
  const net = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), new THREE.MeshBasicMaterial({color: "#c9a46a", wireframe: true}));
  g.add(net);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 8, 20), mat("#8a5a3a"));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = r - 0.05;
  g.add(ring);
  g.userData = {net};
  return g;
}

// ---------- sino ----------
export function makeBell() {
  const g = new THREE.Group(); // pivô no topo
  const shape = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    shape.push(new THREE.Vector2(0.25 + 0.55 * Math.pow(t, 1.6) + (t > 0.85 ? (t - 0.85) * 1.2 : 0), -t * 1.2));
  }
  const b = new THREE.Mesh(new THREE.LatheGeometry(shape, 32), new THREE.MeshPhysicalMaterial({color: "#c9a14a", metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide}));
  g.add(b);
  g.add(at(sphere(0.14, "#7a5a20", GOLD), 0, -1.15, 0));
  g.add(at(cyl(0.08, 0.08, 0.3, "#5a5a5a"), 0, 0.1, 0));
  return g;
}

// ---------- convite ----------
export function makeInvite() {
  const c = document.createElement("canvas");
  c.width = 300;
  c.height = 200;
  const x = c.getContext("2d");
  x.fillStyle = "#fffaf2";
  x.fillRect(0, 0, 300, 200);
  x.strokeStyle = "#d4a537";
  x.lineWidth = 10;
  x.strokeRect(8, 8, 284, 184);
  x.fillStyle = "#b8862a";
  x.font = "900 44px MontserratLocal, Arial";
  x.textAlign = "center";
  x.fillText("CONVITE", 150, 90);
  x.font = "800 30px MontserratLocal, Arial";
  x.fillText("Padrinho", 150, 140);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshStandardMaterial({map: t, side: THREE.DoubleSide}));
}
