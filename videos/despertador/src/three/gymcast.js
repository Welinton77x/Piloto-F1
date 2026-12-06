// Personal, armadura, Valdemar, espelho cansado, esteira e objetos da academia — estilo brinquedo do Professor.
import * as THREE from "three";
import {mat, mesh, rbox, sphere, capsule, at, COLORS} from "./professor.js";
import {addFace} from "./cast.js";

export function canvasTex(w, h, draw) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const box = (w, h, d, c, o) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
const cyl = (rt, rb, h, c, o, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
const METAL = {metal: 0.85, rough: 0.28, coat: 0.6};

// ---------- braço musculoso (ombro → cotovelo → mão), preso ao deltoide ----------
function bigLimb(shirtC, skin, side, bandC) {
  const sh = new THREE.Group();
  const up = new THREE.Group();
  sh.add(up);
  up.add(at(capsule(0.2, 0.34, skin), 0, -0.3, 0)); // braço
  const bi = at(sphere(0.2, skin), 0, -0.3, 0.07); // bíceps
  bi.scale.set(0.95, 1.15, 0.9);
  up.add(bi);
  const el = new THREE.Group();
  el.position.y = -0.6;
  up.add(el);
  el.add(at(capsule(0.17, 0.26, skin), 0, -0.2, 0));
  el.add(at(mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.12, 18), bandC), 0, -0.36, 0)); // munhequeira
  const hand = at(sphere(0.17, skin), 0, -0.5, 0.02);
  hand.scale.set(0.95, 1.05, 0.85);
  el.add(hand);
  const grip = new THREE.Group();
  grip.position.set(0, -0.58, 0.06);
  el.add(grip);
  sh.userData = {up, el, side, grip};
  return sh;
}
export function setBigLimb(a, {raise = 0.12, forward = 0, bend = 0} = {}) {
  a.userData.up.rotation.z = a.userData.side * -raise;
  a.userData.up.rotation.x = -forward;
  a.userData.el.rotation.x = -bend;
}

// ---------- personal (e fisiculturistas do coral): mesmo molde de brinquedo do Professor ----------
export function makeTrainer({shirt = "#e8412c", shorts = "#1f2a44", cap = "#e8412c", skin = "#d9956b", whistle = true, capOn = true, hair = "#2a1a10", hairStyle = 0} = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  // pernas: coxa na bermuda, canela, tênis (como as pernas do Professor, mais grossas)
  const hips = [-1, 1].map((s) => {
    const h = new THREE.Group();
    h.position.set(s * 0.27, 1.25, 0);
    h.add(at(rbox(0.46, 0.5, 0.5, 0.14, shorts), 0, -0.2, 0));
    h.add(at(rbox(0.38, 0.62, 0.42, 0.15, skin), 0, -0.72, 0));
    h.add(at(rbox(0.46, 0.22, 0.66, 0.09, "#ffffff", {coat: 0.6}), 0, -1.13, 0.08));
    h.add(at(rbox(0.48, 0.07, 0.68, 0.03, shirt), 0, -1.23, 0.08));
    body.add(h);
    return h;
  });
  body.add(at(rbox(1.08, 0.4, 0.62, 0.16, shorts), 0, 1.38, 0)); // cós da bermuda
  // tronco de regata: cintura + peitoral largo (arredondados, sem pontas)
  body.add(at(rbox(1.04, 0.62, 0.62, 0.24, shirt), 0, 1.82, 0));
  body.add(at(rbox(1.42, 0.72, 0.74, 0.32, shirt), 0, 2.32, 0));
  for (const s of [-1, 1]) {
    const pec = at(sphere(0.3, shirt), s * 0.3, 2.34, 0.2); // peitoral
    pec.scale.set(1.1, 0.75, 0.6);
    body.add(pec);
    const delt = at(sphere(0.29, skin), s * 0.7, 2.52, 0); // ombro (regata deixa à mostra)
    delt.scale.set(1, 0.9, 1);
    body.add(delt);
    const trap = at(sphere(0.2, skin), s * 0.32, 2.66, -0.05);
    trap.scale.set(1.2, 0.7, 1);
    body.add(trap);
  }
  body.add(at(rbox(0.4, 0.18, 0.06, 0.05, skin), 0, 2.6, 0.36)); // decote
  body.add(at(mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.26, 18), skin), 0, 2.78, 0));
  // cabeça (do tamanho da do padeiro)
  const head = new THREE.Group();
  head.position.set(0, 3.32, 0.02);
  body.add(head);
  const skull = sphere(0.58, skin);
  skull.scale.set(1.02, 0.97, 0.93);
  head.add(skull);
  for (const s of [-1, 1]) {
    const ear = at(sphere(0.11, skin), s * 0.57, -0.03, -0.02);
    ear.scale.set(0.55, 1, 0.8);
    head.add(ear);
    const ck = at(sphere(0.075, COLORS.cheek, {coat: 0}), s * 0.31, -0.15, 0.45);
    ck.scale.set(1, 0.65, 0.35);
    head.add(ck);
  }
  head.add(at(sphere(0.09, "#c98258"), 0, -0.05, 0.54));
  const face = addFace(head, 1.08, 0.48, hair);
  // boné de aba (cobre o alto da cabeça, aba na testa, botão em cima)
  const capG = new THREE.Group();
  head.add(capG);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.15), mat(cap));
  crown.position.set(0, 0.1, -0.02);
  crown.scale.set(1.02, 0.9, 1.02);
  crown.castShadow = true;
  capG.add(crown);
  const brim = at(rbox(0.74, 0.06, 0.42, 0.03, cap), 0, 0.2, 0.62);
  brim.rotation.x = 0.18;
  capG.add(brim);
  capG.add(at(sphere(0.06, cap), 0, 0.64, -0.02));
  capG.visible = capOn;
  // cabelo em tufos (fisiculturistas sem boné): três estilos
  const hairG = new THREE.Group();
  head.add(hairG);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.61, 28, 14, 0, Math.PI * 2, 0, Math.PI / (hairStyle === 2 ? 3.2 : 2.5)), mat(hair, {coat: 0.15, rough: 0.8}));
  top.position.set(0, 0.04, -0.03);
  hairG.add(top);
  if (hairStyle === 0) for (let i = 0; i < 6; i++) hairG.add(at(sphere(0.13, hair, {coat: 0.15, rough: 0.8}), -0.36 + i * 0.145, 0.38, 0.36 - Math.abs(i - 2.5) * 0.04)); // franja
  if (hairStyle === 1) for (let i = 0; i < 5; i++) hairG.add(at(sphere(0.17, hair, {coat: 0.15, rough: 0.8}), -0.3 + i * 0.15, 0.55, 0.05 - (i % 2) * 0.1)); // topete
  if (hairStyle === 2) hairG.add(at(rbox(0.9, 0.08, 0.12, 0.04, shirt), 0, 0.3, 0.46)); // faixa na testa
  hairG.visible = !capOn;
  // apito no cordão
  const whistleG = new THREE.Group();
  if (whistle) {
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.02, 6, 24, Math.PI), mat("#2f7df6"));
    cord.rotation.z = Math.PI;
    cord.position.set(0, 2.68, 0.4);
    whistleG.add(cord);
    whistleG.add(at(rbox(0.16, 0.1, 0.12, 0.04, "#c9ced6", METAL), 0, 2.36, 0.46));
    body.add(whistleG);
  }
  const arms = [1, -1].map((sx) => {
    const a = bigLimb(shirt, skin, sx > 0 ? -1 : 1, sx > 0 ? "#ffffff" : shirt);
    a.position.set(sx * 0.76, 2.5, 0);
    body.add(a);
    setBigLimb(a, {raise: 0.25});
    return a;
  });
  root.userData.parts = {body, hips, head, face, arms, cap: capG, whistle: whistleG};
  return root;
}

// ---------- armadura medieval (sem cobrir o rosto) + capa ----------
/** cfg: medidas do corpo (professor ou personal). Retorna {group, cape}. Peças das pernas vão nos quadris. */
export function addArmor(root, cfg) {
  const P = root.userData.parts;
  const g = new THREE.Group();
  P.body.add(g);
  const steel = "#c9d0d8", dark = "#8b949e", gold = "#e0b33a";
  // peitoral + placas do abdome
  g.add(at(rbox(cfg.chestW, cfg.chestH, cfg.chestD, 0.26, steel, METAL), 0, cfg.chestY, 0));
  g.add(at(rbox(0.12, cfg.chestH * 0.8, 0.06, 0.03, gold, METAL), 0, cfg.chestY + 0.05, cfg.chestD / 2));
  for (let i = 0; i < 3; i++) g.add(at(rbox(cfg.chestW * 0.92 - i * 0.06, 0.2, cfg.chestD * 0.95, 0.08, i % 2 ? dark : steel, METAL), 0, cfg.chestY - cfg.chestH / 2 - 0.08 - i * 0.18, 0));
  // ombreiras
  for (const s of [-1, 1]) {
    const pa = at(sphere(cfg.pauldron, steel, METAL), s * cfg.shoulderX, cfg.shoulderY, 0);
    pa.scale.set(1.15, 0.8, 1.05);
    g.add(pa);
    const rim = at(mesh(new THREE.TorusGeometry(cfg.pauldron * 0.9, 0.04, 8, 24), gold, METAL), s * cfg.shoulderX, cfg.shoulderY - 0.12, 0);
    rim.rotation.x = Math.PI / 2;
    g.add(rim);
  }
  // elmo aberto: calota + aba da viseira levantada + penacho (o rosto fica livre)
  const helm = new THREE.Group();
  helm.position.copy(P.head.position);
  g.add(helm);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(cfg.helmR, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(steel, METAL));
  dome.position.y = cfg.helmY;
  dome.castShadow = true;
  helm.add(dome);
  const band = at(mesh(new THREE.CylinderGeometry(cfg.helmR * 1.01, cfg.helmR * 1.01, 0.16, 32, 1, true), gold, METAL), 0, cfg.helmY + 0.05, 0);
  helm.add(band);
  const visor = at(rbox(cfg.helmR * 1.3, 0.16, 0.3, 0.06, dark, METAL), 0, cfg.helmY + cfg.helmR * 0.62, cfg.helmR * 0.62);
  visor.rotation.x = -0.6;
  helm.add(visor);
  for (let i = 0; i < 5; i++) helm.add(at(sphere(0.13 - i * 0.012, "#d62828"), 0, cfg.helmY + cfg.helmR + 0.05 + i * 0.03, -0.1 - i * 0.16));
  // grevas nas pernas (seguem os quadris)
  const greaves = P.hips.map((h) => {
    const gv = at(rbox(cfg.greaveW, 0.7, cfg.greaveW * 1.05, 0.1, steel, METAL), 0, -0.72, 0.02);
    h.add(gv);
    return gv;
  });
  // braçadeiras nos braços
  const bracers = P.arms.map((a) => {
    const el = a.userData.elbow ?? a.userData.el;
    const b = at(mesh(new THREE.CylinderGeometry(cfg.bracerR, cfg.bracerR * 1.05, 0.34, 20), steel, METAL), 0, -0.26, 0);
    el.add(b);
    return b;
  });
  // capa vermelha (articulada nos ombros, balança)
  const cape = new THREE.Group();
  cape.position.set(0, cfg.shoulderY + 0.1, -cfg.chestD / 2 - 0.05);
  P.body.add(cape);
  const cloth = at(rbox(cfg.chestW * 1.05, cfg.capeLen, 0.06, 0.03, "#c1121f", {coat: 0.1, rough: 0.8}), 0, -cfg.capeLen / 2, 0);
  cape.add(cloth);
  const set = (on) => {
    g.visible = on;
    cape.visible = on;
    greaves.forEach((x) => (x.visible = on));
    bracers.forEach((x) => (x.visible = on));
  };
  set(false);
  P.armor = {group: g, cape, set};
  return P.armor;
}
export const PROF_ARMOR = {chestW: 1.42, chestH: 1.15, chestD: 0.98, chestY: 1.92, pauldron: 0.36, shoulderX: 0.66, shoulderY: 2.32, helmR: 0.86, helmY: 0.12, greaveW: 0.48, bracerR: 0.2, capeLen: 2.1};
export const TRAINER_ARMOR = {chestW: 1.72, chestH: 1.1, chestD: 0.95, chestY: 2.2, pauldron: 0.42, shoulderX: 0.86, shoulderY: 2.58, helmR: 0.74, helmY: 0.12, greaveW: 0.46, bracerR: 0.25, capeLen: 2.3};

// ---------- Valdemar: halter gigante cor-de-rosa com rosto ----------
export const VALD = {plateR: 1.25, plateX: 1.38, barY: 1.27};
export function makeValdemar() {
  const root = new THREE.Group();
  const roll = new THREE.Group(); // gira em torno do eixo da barra (rolar)
  roll.position.y = VALD.barY;
  root.add(roll);
  const pink = "#ff6fae", pinkDark = "#e04e8f";
  const bar = mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.3, 20), "#c9ced6", METAL);
  bar.rotation.z = Math.PI / 2;
  roll.add(bar);
  for (const s of [-1, 1]) {
    const plate = mesh(new THREE.CylinderGeometry(VALD.plateR, VALD.plateR, 0.36, 48), pink, {coat: 0.9, rough: 0.3});
    plate.rotation.z = Math.PI / 2;
    plate.position.x = s * VALD.plateX;
    roll.add(plate);
    const rim = mesh(new THREE.TorusGeometry(VALD.plateR - 0.05, 0.07, 10, 48), pinkDark, {coat: 0.9});
    rim.rotation.y = Math.PI / 2;
    rim.position.x = s * (VALD.plateX + 0.18);
    roll.add(rim);
    const hub = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 20), "#c9ced6", METAL);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = s * VALD.plateX;
    roll.add(hub);
  }
  // rosto na anilha de fora (+x), não gira com a rolagem (fica sempre de pé)
  const faceHolder = new THREE.Group();
  faceHolder.position.set(VALD.plateX + 0.19, VALD.barY, 0);
  faceHolder.rotation.y = Math.PI / 2;
  root.add(faceHolder);
  const faceG = new THREE.Group();
  faceG.position.y = 0.15;
  faceHolder.add(faceG);
  const face = addFace(faceG, 2.6, 0.02, "#7a1f4a");
  for (const s of [-1, 1]) {
    const ck = at(sphere(0.12, "#ff3d7f", {coat: 0}), s * 0.62, -0.32, 0.01);
    ck.scale.set(1, 0.6, 0.2);
    faceG.add(ck);
  }
  // etiqueta com o nome, pendurada na barra
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.38), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, map: canvasTex(360, 150, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 360, 150);
    g.strokeStyle = "#e04e8f";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 350, 140);
    g.fillStyle = "#1d1d1d";
    g.font = "900 62px MontserratLocal, Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("VALDEMAR", 180, 78);
  })}));
  tag.position.set(-0.55, VALD.barY - 0.36, 0.16);
  root.add(tag);
  root.add(at(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 4), "#333"), -0.55, VALD.barY - 0.1, 0.14));
  // mochilinha (só no final)
  const pack = new THREE.Group();
  pack.position.set(0, VALD.barY + 0.12, 0);
  root.add(pack);
  pack.add(at(rbox(0.75, 0.8, 0.45, 0.16, "#2f7df6"), 0, 0.42, 0));
  pack.add(at(rbox(0.55, 0.3, 0.12, 0.06, "#1d5fc4"), 0, 0.3, 0.26));
  pack.add(at(rbox(0.5, 0.06, 0.4, 0.03, "#ffd21f"), 0, 0.62, 0.05));
  for (const s of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 20), mat("#1d5fc4"));
    strap.rotation.y = Math.PI / 2;
    strap.position.set(s * 0.25, 0.02, 0);
    pack.add(strap);
  }
  pack.visible = false;
  root.userData = {roll, face, pack};
  return root;
}

// ---------- espelho cansado ----------
export function makeMirror(w = 5.8, h = 3.8) {
  const g = new THREE.Group();
  g.add(at(rbox(w + 0.3, h + 0.3, 0.12, 0.05, "#2b2f36", {metal: 0.5}), 0, 0, -0.05));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({color: "#cfe6f2", metalness: 0.92, roughness: 0.06, clearcoat: 1}));
  glass.position.z = 0.02;
  g.add(glass);
  // rosto: olhos com olheiras e pálpebras caídas, boca reta
  const face = new THREE.Group();
  face.position.set(-0.6, 0.35, 0.05);
  g.add(face);
  const eyes = [-1, 1].map((k) => {
    const e = new THREE.Group();
    e.position.set(k * 0.75, 0.25, 0);
    face.add(e);
    const white = sphere(0.34, "#ffffff", {coat: 0.6});
    white.scale.set(1, 1, 0.25);
    e.add(white);
    const pupil = at(sphere(0.15, "#1a1a1a", {coat: 0.9}), 0, -0.05, 0.08);
    pupil.scale.set(1, 1, 0.4);
    e.add(pupil);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#9fb3c2"));
    lid.scale.set(1, 1, 0.3);
    lid.position.z = 0.01;
    lid.rotation.x = 0.45;
    e.add(lid);
    const bag = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 20, Math.PI), mat("#7d6aa8"));
    bag.rotation.z = Math.PI;
    bag.position.set(0, -0.32, 0.03);
    e.add(bag);
    e.userData = {pupil, lid};
    return e;
  });
  const mouth = at(rbox(0.7, 0.07, 0.04, 0.03, "#3a3a4a"), 0, -0.75, 0.03);
  mouth.rotation.z = -0.06;
  face.add(mouth);
  // rachadura de estresse (cresce)
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, map: canvasTex(256, 256, (c) => {
    c.strokeStyle = "#ffffff";
    c.lineWidth = 6;
    c.lineCap = "round";
    const path = (pts) => {
      c.beginPath();
      c.moveTo(128, 128);
      for (const [x, y] of pts) c.lineTo(x, y);
      c.stroke();
    };
    path([[150, 100], [175, 92], [215, 40]]);
    path([[100, 140], [70, 150], [20, 200]]);
    path([[140, 160], [150, 200], [170, 250]]);
    path([[118, 110], [100, 60], [80, 20]]);
  })}));
  crack.position.set(w / 2 - 1.1, h / 2 - 1.0, 0.04);
  g.add(crack);
  g.userData = {face, eyes, crack};
  return g;
}

// ---------- esteira com painel ----------
export function makeTreadmill() {
  const g = new THREE.Group(); // comprimento em x, o corredor olha para +x
  g.add(at(rbox(3.0, 0.32, 1.25, 0.1, "#2b2f36"), 0, 0.16, 0));
  const belt = at(box(2.7, 0.06, 0.95, "#15171b", {rough: 0.9}), 0, 0.35, 0);
  g.add(belt);
  const stripes = [];
  for (let i = 0; i < 6; i++) {
    const s = at(box(0.08, 0.065, 0.9, "#3a3f48"), -1.25 + i * 0.5, 0.355, 0);
    g.add(s);
    stripes.push(s);
  }
  for (const s of [-1, 1]) {
    const post = at(rbox(0.12, 1.9, 0.12, 0.04, "#c9ced6", METAL), 1.35, 1.25, s * 0.55);
    post.rotation.z = 0.12;
    g.add(post);
    g.add(at(rbox(1.0, 0.1, 0.1, 0.04, "#c9ced6", METAL), 0.95, 1.55, s * 0.58)); // corrimão
  }
  const screens = ["#ff2a2a", "#ffffff"].map((col, i) =>
    canvasTex(512, 220, (c) => {
      c.fillStyle = "#111";
      c.fillRect(0, 0, 512, 220);
      c.fillStyle = i ? "#ffd21f" : col;
      c.font = "900 92px MontserratLocal, Arial";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("TURBO 90", 256, 112);
    }),
  );
  const consoleM = at(rbox(0.5, 0.65, 1.3, 0.08, "#2b2f36"), 1.5, 2.2, 0);
  g.add(consoleM);
  const panelMat = new THREE.MeshBasicMaterial({map: screens[0]});
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.5), panelMat); // virado para +z (câmera)
  panel.position.set(1.5, 2.2, 0.66);
  g.add(panel);
  // barra de aspersores (chuva artificial) e ventilador
  const pipe = at(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 10), "#9aa3ad", METAL), 0, 5.6, 0);
  pipe.rotation.z = Math.PI / 2;
  g.add(pipe);
  const fan = new THREE.Group();
  fan.position.set(2.4, 2.4, 0);
  g.add(fan);
  fan.add(at(cyl(0.08, 0.1, 2.4, "#555"), 0, -1.2, 0));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 30), mat("#c9ced6", METAL));
  ring.rotation.y = Math.PI / 2;
  fan.add(ring);
  const blades = new THREE.Group();
  fan.add(blades);
  for (let i = 0; i < 3; i++) {
    const b = at(rbox(0.04, 0.5, 0.2, 0.02, "#2f7df6"), 0, 0.27, 0);
    const piv = new THREE.Group();
    piv.rotation.x = (i * Math.PI * 2) / 3;
    piv.add(b);
    blades.add(piv);
  }
  g.userData = {stripes, panelMat, screens, blades};
  return g;
}

// ---------- objetos pequenos ----------
export function makeSmallDumbbell(color = "#2f7df6") {
  const g = new THREE.Group();
  const bar = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 12), "#c9ced6", METAL);
  bar.rotation.z = Math.PI / 2;
  g.add(bar);
  for (const s of [-1, 1]) {
    const w = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 20), color, {coat: 0.8});
    w.rotation.z = Math.PI / 2;
    w.position.x = s * 0.3;
    g.add(w);
  }
  return g;
}
export function makeTrumpet() {
  const g = new THREE.Group();
  const gold = {metal: 0.9, rough: 0.25, coat: 0.6};
  const tube = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 12), "#e0b33a", gold);
  tube.rotation.z = Math.PI / 2;
  g.add(tube);
  const bell = mesh(new THREE.CylinderGeometry(0.32, 0.05, 0.5, 24, 1, true), "#e0b33a", gold);
  bell.rotation.z = -Math.PI / 2;
  bell.position.x = 0.9;
  g.add(bell);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.5), new THREE.MeshStandardMaterial({color: "#c1121f", side: THREE.DoubleSide}));
  flag.position.set(0.1, -0.3, 0);
  g.add(flag);
  return g;
}
export function makePhone() {
  const g = new THREE.Group();
  g.add(rbox(0.22, 0.42, 0.04, 0.03, "#1d1d1d"));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.36), new THREE.MeshBasicMaterial({color: "#9fd0f2"}));
  scr.position.z = 0.025;
  g.add(scr);
  return g;
}
export function makeCar(color) {
  const g = new THREE.Group();
  g.add(at(rbox(1.9, 0.7, 3.8, 0.25, color, {coat: 0.9}), 0, 0.65, 0));
  g.add(at(rbox(1.6, 0.6, 2.0, 0.22, color, {coat: 0.9}), 0, 1.25, -0.2));
  g.add(at(rbox(1.62, 0.45, 1.7, 0.18, "#9fd0f2", {coat: 1}), 0, 1.27, -0.2));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 18), "#1d1d1d");
    w.rotation.z = Math.PI / 2;
    w.position.set(sx * 0.9, 0.34, sz * 1.2);
    g.add(w);
  }
  for (const sx of [-1, 1]) g.add(at(sphere(0.12, "#fff6c4", {emissive: "#fff2b0", ei: 0.5}), sx * 0.6, 0.72, 1.9));
  return g;
}
export function makeNoteGlyph(color = "#1d1d1d") {
  const g = new THREE.Group();
  const head = at(sphere(0.16, color), 0, 0, 0);
  head.scale.set(1.2, 0.85, 0.6);
  g.add(head);
  g.add(at(box(0.04, 0.6, 0.04, color), 0.17, 0.3, 0));
  g.add(at(box(0.22, 0.07, 0.04, color), 0.27, 0.57, 0));
  return g;
}
