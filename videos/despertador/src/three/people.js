// Personagens secundários no molde da referência do usuário (calca-cabelos.png):
// cabeça grande e redonda, olhos pretos brilhantes, bochecha rosa, sorriso pequeno, camiseta (ou moletom)
// arredondada de manga curta, braços de pele, calça jeans azul, tênis branco com sola laranja; vários cabelos.
// Mesma interface do personal (parts.arms com userData {up, el, side, grip} → setBigLimb funciona).
import * as THREE from "three";
import {mat, mesh, rbox, sphere, capsule, at} from "./professor.js";

const JEANS = "#1f4fb0", SOLE = "#f29a1f";

function face(head, browC) {
  const f = new THREE.Group();
  f.position.set(0, -0.02, 0.5);
  head.add(f);
  for (const s of [-1, 1]) {
    const e = at(sphere(0.085, "#141414", {coat: 1, rough: 0.15}), s * 0.2, 0.02, 0);
    e.scale.set(0.85, 1.15, 0.5);
    f.add(e);
    f.add(at(sphere(0.026, "#ffffff", {emissive: "#ffffff", ei: 0.7}), s * 0.2 + 0.025, 0.06, 0.04));
    const ck = at(sphere(0.075, "#f4a3a8", {coat: 0}), s * 0.33, -0.13, -0.03);
    ck.scale.set(1.1, 0.6, 0.3);
    f.add(ck);
  }
  const brows = [-1, 1].map((s) => {
    const b = at(rbox(0.13, 0.03, 0.03, 0.012, browC), s * 0.2, 0.17, 0);
    b.userData.s = s;
    f.add(b);
    return b;
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 16, Math.PI), mat("#3a1a12"));
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.12, 0.01);
  f.add(smile);
  const o = at(sphere(0.045, "#7a1f2a"), 0, -0.14, 0.0);
  o.scale.set(0.9, 1.2, 0.4);
  f.add(o);
  f.userData.set = (m) => {
    smile.visible = m !== "surpreso";
    o.visible = m === "surpreso";
    for (const b of brows) {
      b.position.y = m === "surpreso" ? 0.22 : 0.17;
      b.rotation.z = m === "bravo" ? b.userData.s * 0.4 : 0;
    }
  };
  f.userData.set("feliz");
  return f;
}

/** cabelos: bowl (franja tipo boné), spiky, curly, bun-back, pigtails, buzz, long, topknot */
function hair(head, style, c) {
  const g = new THREE.Group();
  head.add(g);
  const m = (o = {}) => ({coat: 0.25, rough: 0.6, ...o});
  const cap = (theta = Math.PI / 2.3, y = 0.05) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.575, 28, 14, 0, Math.PI * 2, 0, theta), mat(c, m()));
    s.position.y = y;
    s.castShadow = true;
    g.add(s);
    return s;
  };
  if (style === "bowl") {
    cap(Math.PI / 2.6, 0.08);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.64, 0.14, 32), mat(c, m()));
    brim.position.y = 0.36;
    brim.scale.z = 0.95;
    g.add(brim);
  } else if (style === "spiky") {
    cap(Math.PI / 2.4, 0.04);
    for (let i = 0; i < 9; i++) {
      const a = -1.2 + i * 0.3;
      const sp = at(mesh(new THREE.ConeGeometry(0.09, 0.32, 6), c, m()), Math.sin(a) * 0.42, 0.42 + Math.cos(a) * 0.08, Math.cos(a) * 0.1 - 0.05);
      sp.rotation.z = -a * 0.6;
      g.add(sp);
    }
  } else if (style === "curly") {
    cap(Math.PI / 2.5, 0.05);
    for (let i = 0; i < 22; i++) {
      const th = (i / 22) * Math.PI * 2, ph = 0.35 + (i % 3) * 0.28;
      g.add(at(sphere(0.13, c, m()), Math.sin(th) * Math.sin(ph) * 0.6, 0.12 + Math.cos(ph) * 0.55, Math.cos(th) * Math.sin(ph) * 0.6 - 0.05));
    }
  } else if (style === "bun-back") {
    cap(Math.PI / 2.1, 0.03);
    g.add(at(sphere(0.2, c, m()), 0, 0.1, -0.6));
  } else if (style === "pigtails") {
    cap(Math.PI / 2.1, 0.03);
    for (const s of [-1, 1]) {
      const p = at(sphere(0.16, c, m()), s * 0.62, -0.05, -0.08);
      p.scale.set(0.8, 1.3, 0.8);
      g.add(p);
    }
  } else if (style === "buzz") {
    cap(Math.PI / 2.8, 0.06);
  } else if (style === "long") {
    cap(Math.PI / 2.05, 0.03);
    g.add(at(rbox(1.0, 1.05, 0.3, 0.14, c, m()), 0, -0.35, -0.38));
  } else if (style === "topknot") {
    cap(Math.PI / 2.3, 0.05);
    g.add(at(sphere(0.2, c, m()), 0, 0.68, -0.05));
  } else if (style === "bald") {
    // careca com laterais (tio)
    for (const s of [-1, 1]) {
      const side = at(sphere(0.2, c, m()), s * 0.5, 0.05, -0.15);
      side.scale.set(0.5, 1, 1.3);
      g.add(side);
    }
  }
  return g;
}

export function makePerson({shirt = "#e74c3c", skin = "#e8b58f", hairStyle = "bowl", hairC = "#3a2010", hoodie = false, tank = false, pants = JEANS} = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  // pernas de calça jeans + tênis branco com sola laranja
  const hips = [-1, 1].map((s) => {
    const h = new THREE.Group();
    h.position.set(s * 0.22, 1.2, 0);
    h.add(at(rbox(0.38, 1.05, 0.42, 0.1, pants), 0, -0.52, 0));
    h.add(at(rbox(0.42, 0.18, 0.6, 0.08, "#ffffff", {coat: 0.6}), 0, -1.08, 0.07));
    h.add(at(rbox(0.44, 0.06, 0.62, 0.025, SOLE), 0, -1.17, 0.07));
    body.add(h);
    return h;
  });
  // tronco: camiseta/moletom arredondado
  body.add(at(rbox(1.0, 1.08, 0.62, 0.22, shirt), 0, 1.72, 0));
  body.add(at(rbox(0.98, 0.1, 0.6, 0.05, shirt), 0, 1.2, 0)); // barra
  if (hoodie) {
    body.add(at(rbox(0.55, 0.22, 0.05, 0.04, new THREE.Color(shirt).multiplyScalar(0.85).getStyle()), 0, 1.5, 0.31)); // bolso
    for (const s of [-1, 1]) body.add(at(capsule(0.018, 0.22, "#1d1d1d"), s * 0.1, 2.0, 0.33));
    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.1, 10, 24), mat(shirt));
    hood.rotation.x = Math.PI / 2;
    hood.position.y = 2.28;
    body.add(hood);
  } else {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20), mat(new THREE.Color(shirt).multiplyScalar(0.88).getStyle()));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 2.26;
    body.add(collar);
  }
  body.add(at(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.18, 16), skin), 0, 2.33, 0));
  // cabeça grande
  const head = new THREE.Group();
  head.position.set(0, 2.92, 0.02);
  body.add(head);
  const skull = sphere(0.56, skin);
  skull.scale.set(1.04, 0.98, 0.98);
  head.add(skull);
  for (const s of [-1, 1]) {
    const ear = at(sphere(0.09, skin), s * 0.57, -0.02, 0);
    ear.scale.set(0.55, 1, 0.8);
    head.add(ear);
  }
  const f = face(head, "#1d1d1d");
  const hairG = hair(head, hairStyle, hairC);
  // braços: manga curta arredondada (ou regata: ombro de pele) + antebraço de pele + mão
  const arms = [1, -1].map((sx) => {
    const sh = new THREE.Group();
    sh.position.set(sx * 0.56, 2.1, 0);
    const up = new THREE.Group();
    sh.add(up);
    const sleeveC = tank ? skin : shirt;
    up.add(at(rbox(0.32, hoodie ? 0.75 : 0.42, 0.34, 0.13, sleeveC), 0, hoodie ? -0.32 : -0.12, 0));
    up.add(at(capsule(0.13, 0.32, skin), 0, -0.4, 0));
    const el = new THREE.Group();
    el.position.y = -0.55;
    up.add(el);
    el.add(at(capsule(0.12, 0.2, skin), 0, -0.14, 0));
    const hand = at(sphere(0.15, skin), 0, -0.36, 0.02);
    hand.scale.set(0.95, 1.0, 0.85);
    el.add(hand);
    const grip = new THREE.Group();
    grip.position.set(0, -0.44, 0.05);
    el.add(grip);
    sh.userData = {up, el, side: sx > 0 ? -1 : 1, grip};
    up.rotation.z = (sx > 0 ? 1 : -1) * 0.12;
    body.add(sh);
    return sh;
  });
  root.userData.parts = {body, hips, head, face: f, arms, hair: hairG};
  return root;
}

export const HAIRS = ["bowl", "spiky", "curly", "bun-back", "pigtails", "buzz", "long", "topknot"];
export const HAIR_COLORS = ["#3a2010", "#141414", "#2a1a10", "#a8431c", "#e8c86a", "#141414", "#5a3218", "#141414"];
export const SHIRTS = ["#e74c3c", "#3a9ad9", "#e8708f", "#9b59b6", "#3fbf6e", "#2ebfa5", "#f0a020", "#f2c84b"];
export const SKINS = ["#e8b58f", "#d9a27a", "#f0c4a0", "#c98a62", "#e8b58f", "#a86b45", "#f2c29f", "#8d5a3b"];
