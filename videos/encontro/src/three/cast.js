// Namorada, lagosta Roberto e vizinho — mesmo estilo de brinquedo do Professor.
import * as THREE from "three";
import {mat, mesh, rbox, sphere, capsule, at, COLORS} from "./professor.js";

function canvasTex(w, h, draw) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Rostinho: olhos, sobrancelhas, boca (feliz | surpreso | bravo). */
export function addFace(g, s = 1, z = 0.45, browColor = "#3a2416") {
  const face = new THREE.Group();
  face.position.z = z;
  face.scale.setScalar(s);
  g.add(face);
  const eyes = [-1, 1].map((k) => {
    const e = at(sphere(0.075, "#ffffff", {coat: 0.6}), k * 0.17, 0.04, 0);
    e.scale.set(1, 1.15, 0.5);
    face.add(e);
    face.add(at(sphere(0.045, "#1a1a1a", {coat: 0.9}), k * 0.17, 0.04, 0.04));
    face.add(at(sphere(0.014, "#ffffff", {emissive: "#ffffff", ei: 0.6}), k * 0.17 + 0.018, 0.07, 0.06));
    return e;
  });
  const brows = [-1, 1].map((k) => {
    const b = at(rbox(0.15, 0.035, 0.03, 0.015, browColor), k * 0.17, 0.18, 0.02);
    b.userData.k = k;
    face.add(b);
    return b;
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.017, 8, 18, Math.PI), mat("#8a2a2a"));
  smile.rotation.z = Math.PI;
  smile.position.y = -0.12;
  face.add(smile);
  const o = at(sphere(0.06, "#3a1414"), 0, -0.15, 0.01);
  o.scale.set(0.9, 1.25, 0.4);
  face.add(o);
  const flat = at(rbox(0.14, 0.03, 0.02, 0.01, "#3a1414"), 0, -0.14, 0.01);
  face.add(flat);
  face.userData.set = (m) => {
    smile.visible = m === "feliz";
    o.visible = m === "surpreso";
    flat.visible = m === "bravo";
    for (const b of brows) {
      b.rotation.z = m === "bravo" ? b.userData.k * 0.42 : 0;
      b.position.y = m === "surpreso" ? 0.24 : m === "bravo" ? 0.15 : 0.18;
    }
  };
  face.userData.set("feliz");
  return face;
}

function limb(color, side, skin, w = 0.13) {
  const sh = new THREE.Group();
  const up = new THREE.Group();
  sh.add(up);
  up.add(at(capsule(w, 0.3, color), 0, -0.22, 0));
  const el = new THREE.Group();
  el.position.y = -0.48;
  up.add(el);
  el.add(at(capsule(w * 0.85, 0.26, skin), 0, -0.17, 0));
  el.add(at(sphere(w * 0.95, skin), 0, -0.42, 0.02));
  const grip = new THREE.Group();
  grip.position.set(0, -0.5, 0.06);
  el.add(grip);
  sh.userData = {up, el, side, grip};
  return sh;
}
export function setLimb(a, {raise = 0.1, forward = 0, bend = 0} = {}) {
  a.userData.up.rotation.z = a.userData.side * -raise;
  a.userData.up.rotation.x = -forward;
  a.userData.el.rotation.x = -bend;
}

// ---------- namorada ----------
export function makeGirl() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const skin = "#e9b08a";
  // pernas e sapatos
  const hips = [-1, 1].map((s) => {
    const h = new THREE.Group();
    h.position.set(s * 0.17, 1.15, 0);
    h.add(at(capsule(0.13, 0.8, skin), 0, -0.55, 0));
    h.add(at(rbox(0.26, 0.14, 0.42, 0.06, "#c0392b", {coat: 0.8}), 0, -1.08, 0.06));
    body.add(h);
    return h;
  });
  // vestido vermelho (saia em cone + tronco)
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.78, 1.05, 28), mat("#d63a3a"));
  skirt.position.y = 1.15;
  skirt.castShadow = true;
  body.add(skirt);
  body.add(at(rbox(0.85, 0.85, 0.55, 0.24, "#d63a3a"), 0, 1.95, 0));
  body.add(at(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.2, 16), skin), 0, 2.45, 0));
  // cabeça
  const head = new THREE.Group();
  head.position.set(0, 2.98, 0.02);
  body.add(head);
  head.add(sphere(0.56, skin));
  for (const s of [-1, 1]) {
    const ck = at(sphere(0.08, COLORS.cheek, {coat: 0}), s * 0.3, -0.13, 0.44);
    ck.scale.set(1, 0.65, 0.35);
    head.add(ck);
  }
  head.add(at(sphere(0.07, "#dd9a72"), 0, -0.05, 0.54));
  const face = addFace(head, 1.15, 0.47, "#4a2a18");
  // cabelo castanho comprido + franja
  const hairC = "#5a3218";
  const hairTop = at(sphere(0.6, hairC, {coat: 0.25}), 0, 0.12, -0.08);
  hairTop.scale.set(1.04, 0.85, 0.98);
  head.add(hairTop);
  const hairBack = at(rbox(1.05, 1.5, 0.45, 0.22, hairC, {coat: 0.25}), 0, -0.45, -0.3);
  head.add(hairBack);
  for (let i = 0; i < 5; i++) head.add(at(sphere(0.16, hairC, {coat: 0.25}), -0.34 + i * 0.17, 0.42, 0.36));
  const bow = at(rbox(0.32, 0.14, 0.08, 0.05, "#ff7aa8"), 0.32, 0.55, 0.15);
  head.add(bow);
  const arms = [1, -1].map((sx) => {
    const a = limb("#d63a3a", sx > 0 ? -1 : 1, skin, 0.12);
    a.position.set(sx * 0.52, 2.3, 0);
    body.add(a);
    return a;
  });
  // crachá (cláusula 7)
  const lanyard = new THREE.Group();
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.02, 6, 24, Math.PI), mat("#2f7df6"));
  strap.rotation.z = Math.PI;
  strap.position.set(0, 2.25, 0.3);
  lanyard.add(strap);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshStandardMaterial({map: canvasTex(256, 180, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 180);
    g.fillStyle = "#2f7df6";
    g.fillRect(0, 0, 256, 50);
    g.fillStyle = "#fff";
    g.font = "900 34px MontserratLocal, Arial";
    g.textAlign = "center";
    g.fillText("VISITANTE", 128, 37);
    g.fillStyle = "#1d1d1d";
    g.font = "900 40px MontserratLocal, Arial";
    g.fillText("2º ENCONTRO", 128, 125);
  })}));
  tag.position.set(0, 1.92, 0.31);
  lanyard.add(tag);
  body.add(lanyard);
  lanyard.visible = false;
  root.userData.parts = {body, hips, head, face, arms, hairBack, lanyard};
  return root;
}

// ---------- lagosta Roberto ----------
export function makeLobster() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const red = "#e2452b", dark = "#b8321c";
  const thorax = at(capsule(0.55, 1.1, red), 0, 0.7, 0);
  thorax.rotation.x = Math.PI / 2;
  body.add(thorax);
  for (let i = 0; i < 4; i++) {
    const seg = at(capsule(0.45 - i * 0.07, 0.25, i % 2 ? dark : red), 0, 0.6 - i * 0.05, -1.05 - i * 0.42);
    seg.rotation.x = Math.PI / 2;
    body.add(seg);
  }
  const fan = at(mesh(new THREE.ConeGeometry(0.4, 0.5, 5), dark), 0, 0.42, -2.75);
  fan.rotation.x = -Math.PI / 2;
  body.add(fan);
  // olhos em antenas curtas
  const head = new THREE.Group();
  head.position.set(0, 1.0, 0.95);
  body.add(head);
  for (const s of [-1, 1]) {
    head.add(at(capsule(0.05, 0.25, red), s * 0.2, 0.2, 0));
    head.add(at(sphere(0.13, "#ffffff", {coat: 0.6}), s * 0.2, 0.42, 0.02));
    head.add(at(sphere(0.07, "#111", {coat: 0.9}), s * 0.2, 0.42, 0.11));
    const ant = at(mesh(new THREE.CylinderGeometry(0.02, 0.01, 1.8, 6), dark), s * 0.25, 0.9, 0.5);
    ant.rotation.x = 0.9;
    ant.rotation.z = s * -0.4;
    head.add(ant);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 14, Math.PI), mat("#5a1f1f"));
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.05, 0.12);
  head.add(mouth);
  // garras
  const claws = [-1, 1].map((s) => {
    const arm = new THREE.Group();
    arm.position.set(s * 0.6, 0.85, 0.7);
    body.add(arm);
    const a1 = at(capsule(0.12, 0.6, red), 0, 0, 0.35);
    a1.rotation.x = Math.PI / 2;
    arm.add(a1);
    const hand = new THREE.Group();
    hand.position.set(0, 0, 0.9);
    arm.add(hand);
    const palm = sphere(0.32, red);
    palm.scale.set(0.8, 0.7, 1.2);
    hand.add(palm);
    const fingerA = at(mesh(new THREE.ConeGeometry(0.15, 0.6, 10), red), 0, 0.1, 0.45);
    fingerA.rotation.x = Math.PI / 2;
    const fingerB = at(mesh(new THREE.ConeGeometry(0.12, 0.5, 10), dark), 0, -0.12, 0.4);
    fingerB.rotation.x = Math.PI / 2;
    const pivotB = new THREE.Group();
    pivotB.add(fingerB);
    hand.add(fingerA, pivotB);
    arm.userData = {hand, pivotB, s};
    return arm;
  });
  // perninhas
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
    const leg = at(capsule(0.05, 0.5, dark), s * 0.55, 0.3, 0.3 - i * 0.35);
    leg.rotation.z = s * 0.7;
    body.add(leg);
  }
  // crachá "ROBERTO"
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.32), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, map: canvasTex(256, 116, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 256, 116);
    g.strokeStyle = "#1d1d1d";
    g.lineWidth = 6;
    g.strokeRect(3, 3, 250, 110);
    g.fillStyle = "#c0392b";
    g.font = "900 50px MontserratLocal, Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("ROBERTO", 128, 60);
  })}));
  badge.position.set(0.2, 1.05, 0.62);
  badge.rotation.x = -0.4;
  body.add(badge);
  // smoking (final)
  const tux = new THREE.Group();
  tux.add(at(rbox(1.25, 0.95, 1.3, 0.35, "#1d1d22"), 0, 0.85, 0.05));
  tux.add(at(rbox(0.45, 0.7, 0.05, 0.05, "#ffffff"), 0, 0.9, 0.72));
  tux.add(at(rbox(0.36, 0.14, 0.08, 0.05, "#1d1d22"), 0, 1.18, 0.76));
  body.add(tux);
  tux.visible = false;
  root.userData.parts = {body, head, claws, tux, badge};
  return root;
}

// ---------- vizinho (só a cabeça na janela) ----------
export function makeNeighbor() {
  const g = new THREE.Group();
  const head = sphere(0.5, "#e2a37c");
  g.add(head);
  for (const s of [-1, 1]) {
    const ear = at(sphere(0.1, "#e2a37c"), s * 0.48, -0.02, 0);
    ear.scale.set(0.55, 1, 0.8);
    g.add(ear);
    // tufos dos lados (careca no topo)
    g.add(at(sphere(0.16, "#6a6a6a", {coat: 0.1}), s * 0.44, 0.08, -0.12));
  }
  const face = addFace(g, 1.05, 0.42, "#555");
  g.add(at(sphere(0.08, "#d98e6a"), 0, -0.04, 0.5));
  const wig = new THREE.Group();
  const w = at(sphere(0.56, "#8a4a1c", {coat: 0.2}), 0, 0.22, -0.05);
  w.scale.set(1.05, 0.7, 1.05);
  wig.add(w);
  for (let i = 0; i < 6; i++) wig.add(at(sphere(0.18, "#8a4a1c", {coat: 0.2}), -0.4 + i * 0.16, 0.4 - Math.abs(i - 2.5) * 0.03, 0.3));
  g.add(wig);
  g.userData = {face, wig};
  return g;
}
