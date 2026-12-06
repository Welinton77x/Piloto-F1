// Cenários do encontro: rua da casa dela (x = 0), restaurante (x = REST_X), rua da casa do Professor (x = PROF_X).
import * as THREE from "three";
import {makeProfessor, mat, mesh, rbox, sphere, capsule, at} from "./professor.js";
import {makeBarber} from "./characters.js";
import {makeGirl, makeLobster, makeNeighbor} from "./cast.js";

export const REST_X = 30;
export const PROF_X = 60;
export const DOOR = {x: 0.9, z: -1.0}; // porta da casa dela
export const TABLE = {x: REST_X, z: 0};

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function canvasTex(w, h, draw) {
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

// ---------- casa (fachada) ----------
function makeHouse(wallC, roofC, doorC) {
  const g = new THREE.Group();
  g.add(at(box(6.2, 4.4, 0.4, wallC), 0, 2.2, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4), mat(roofC));
  roof.position.set(0, 5.5, -0.6);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.55);
  roof.castShadow = true;
  g.add(roof);
  for (const x of [-1.8]) {
    g.add(at(box(1.4, 1.2, 0.1, "#9fd0f2", {coat: 0.9}), x, 2.6, 0.22));
    g.add(at(box(1.6, 0.12, 0.2, "#ffffff"), x, 1.95, 0.26));
  }
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.35, 0, 0.22);
  g.add(doorPivot);
  doorPivot.add(at(rbox(1.1, 2.4, 0.12, 0.04, doorC), 0.55, 1.2, 0));
  doorPivot.add(at(sphere(0.07, "#d4a537", {metal: 0.7}), 0.95, 1.2, 0.08));
  g.add(at(box(1.4, 0.15, 0.5, "#cfcfcf"), 0.9, 0.08, 0.45));
  g.userData.door = doorPivot;
  return g;
}

function buildStreet(world, refs, ox, mine) {
  const S = new THREE.Group();
  S.position.x = ox;
  world.add(S);
  // calçada, rua, faixa, grama
  S.add(at(box(40, 0.1, 3, "#d9d6cf"), 0, 0.05, 1.8));
  S.add(at(box(40, 0.05, 6, "#4a4d55"), 0, 0.02, 6.3));
  for (let i = 0; i < 8; i++) S.add(at(box(1.8, 0.06, 0.2, "#ffd21f"), -14 + i * 4, 0.05, 6.3));
  S.add(at(box(40, 0.06, 4, "#7cc46a"), 0, 0.03, -1.6));
  // casas
  const house = makeHouse(mine ? "#bfe0ff" : "#ffe3c2", mine ? "#2f6fb5" : "#c0392b", mine ? "#2b5aa0" : "#8a4a2a");
  house.position.set(0, 0, -1.4);
  S.add(house);
  const neighbor = makeHouse("#d9f2d0", "#6a8f3a", "#5a3a2a");
  neighbor.position.set(-7.5, 0, -1.6);
  S.add(neighbor);
  // poste
  S.add(at(mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.5, 10), "#333"), 4.2, 2.75, 2.8));
  S.add(at(sphere(0.25, "#fff6c4", {emissive: "#fff2b0", ei: 0.6}), 4.2, 5.6, 2.8));
  // árvores
  for (const x of [8, -12]) {
    S.add(at(mesh(new THREE.CylinderGeometry(0.2, 0.25, 2, 10), "#7a4c30"), x, 1, -0.5));
    S.add(at(sphere(1.4, "#4f9a4a"), x, 3, -0.5));
  }
  if (!mine) {
    // caixa de correio (amassável)
    const mb = new THREE.Group();
    mb.position.set(2.6, 0, 2.4);
    mb.add(at(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), "#555"), 0, 0.55, 0));
    const boxM = at(rbox(0.5, 0.45, 0.7, 0.15, "#2f6fb5"), 0, 1.3, 0);
    mb.add(boxM);
    S.add(mb);
    refs.mailbox = boxM;
    // vizinho na janela da casa ao lado
    refs.neighbor = makeNeighbor();
    refs.neighbor.position.set(-7.5 - 1.8, 2.75, -1.2);
    refs.neighbor.scale.setScalar(0.8);
    S.add(refs.neighbor);
    // varais (quintal do vizinho)
    const r = rng(14);
    refs.lines = [0, 1, 2].map((i) => {
      const L = new THREE.Group();
      L.position.set(-10.5 + i * 1.6, 0, 1.0);
      L.add(at(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), "#888"), -0.7, 1.3, 0));
      L.add(at(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), "#888"), 0.7, 1.3, 0));
      const clothes = [0, 1, 2].map((k) => {
        const c = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.55), new THREE.MeshStandardMaterial({color: ["#ff7a59", "#2f7df6", "#ffd21f", "#7be07b", "#ff7aa8"][(i * 3 + k) % 5], side: THREE.DoubleSide}));
        c.userData.home = new THREE.Vector3(-0.45 + k * 0.45, 2.2, 0);
        c.userData.v = new THREE.Vector3(-1 - r() * 2, 1.5 + r() * 2, (r() - 0.5) * 2);
        c.userData.s = r() * 6;
        L.add(c);
        return c;
      });
      L.userData.clothes = clothes;
      S.add(L);
      return L;
    });
  }
  return {S, house};
}

// ---------- restaurante ----------
function buildRestaurant(world, refs) {
  const R = new THREE.Group();
  R.position.x = REST_X;
  world.add(R);
  const floorTex = canvasTex(256, 256, (g) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      g.fillStyle = (i + j) % 2 ? "#5a3a2a" : "#6e4a36";
      g.fillRect(i * 32, j * 32, 32, 32);
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(5, 5);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.7}));
  fl.rotation.x = -Math.PI / 2;
  fl.position.y = 0.01;
  fl.receiveShadow = true;
  R.add(fl);
  R.add(at(box(20, 9, 0.3, "#7a2e3a"), 0, 4.5, -4.5));
  R.add(at(box(0.3, 9, 14, "#6a2632"), -8, 4.5, 2));
  // janela com a cidade à noite
  const city = canvasTex(512, 256, (g) => {
    g.fillStyle = "#101a3a";
    g.fillRect(0, 0, 512, 256);
    const r = rng(3);
    for (let i = 0; i < 12; i++) {
      const x = i * 44, h = 80 + r() * 150;
      g.fillStyle = "#1e2a50";
      g.fillRect(x, 256 - h, 40, h);
      g.fillStyle = "#ffd36b";
      for (let y = 256 - h + 10; y < 250; y += 18) for (let xx = x + 6; xx < x + 36; xx += 12) if (r() > 0.45) g.fillRect(xx, y, 6, 8);
    }
    g.fillStyle = "#fff6c4";
    g.beginPath();
    g.arc(440, 40, 20, 0, Math.PI * 2);
    g.fill();
  });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 2.8), new THREE.MeshBasicMaterial({map: city}));
  win.position.set(-2.5, 4.2, -4.32);
  R.add(win);
  R.add(at(rbox(5.8, 3.1, 0.12, 0.04, "#3a2416"), -2.5, 4.2, -4.4));
  // relógio de parede
  const clock = new THREE.Group();
  clock.position.set(3.2, 5.6, -4.3);
  R.add(clock);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 32), mat("#fffaf0"));
  face.rotation.x = Math.PI / 2;
  clock.add(face);
  clock.add(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 8, 32), mat("#d4a537", {metal: 0.6})));
  refs.clockHands = [0.42, 0.28].map((len, i) => {
    const h = new THREE.Group();
    h.position.z = 0.06;
    h.add(at(box(0.04 + i * 0.02, len, 0.02, "#111"), 0, len / 2, 0));
    clock.add(h);
    return h;
  });
  // mesa principal com toalha xadrez
  const cloth = canvasTex(256, 256, (g) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      g.fillStyle = (i + j) % 2 ? "#ffffff" : "#e53935";
      g.fillRect(i * 32, j * 32, 32, 32);
    }
  });
  const T = new THREE.Group();
  R.add(T);
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 1.8), new THREE.MeshStandardMaterial({map: cloth, roughness: 0.8}));
  top.position.y = 1.55;
  top.castShadow = top.receiveShadow = true;
  T.add(top);
  T.add(at(box(2.9, 0.5, 1.7, "#e53935"), 0, 1.28, 0));
  T.add(at(mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.3, 10), "#3a2416"), 0, 0.65, 0));
  const candle = new THREE.Group();
  candle.position.set(0.9, 1.6, -0.5);
  candle.add(at(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.35, 10), "#fffaf0"), 0, 0.17, 0));
  candle.add(at(sphere(0.06, "#ffb020", {emissive: "#ffb020", ei: 1.4}), 0, 0.42, 0));
  T.add(candle);
  // cadeiras da mesa principal
  for (const s of [-1, 1]) {
    const c = new THREE.Group();
    c.position.set(s * 2.1, 0, 0);
    c.add(at(rbox(0.8, 0.1, 0.8, 0.03, "#3a2416"), 0, 0.95, 0));
    c.add(at(rbox(0.1, 1.2, 0.8, 0.03, "#3a2416"), s * 0.4, 1.5, 0));
    for (const [x, z] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) c.add(at(box(0.07, 0.95, 0.07, "#3a2416"), x, 0.47, z));
    R.add(c);
  }
  // outras mesas (cadeiras sobem nelas quando o restaurante fecha)
  refs.otherChairs = [];
  for (const [x, z] of [[-5.5, -1.5], [5.5, -1.5]]) {
    R.add(at(rbox(2.0, 0.1, 1.4, 0.03, "#fffaf0"), x, 1.55, z));
    R.add(at(mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.5, 10), "#3a2416"), x, 0.75, z));
    for (const s of [-1, 1]) {
      const c = new THREE.Group();
      c.add(at(rbox(0.7, 0.1, 0.7, 0.03, "#3a2416"), 0, 0.95, 0));
      c.add(at(rbox(0.7, 1.0, 0.1, 0.03, "#3a2416"), 0, 1.45, -0.32));
      for (const [xx, zz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) c.add(at(box(0.06, 0.95, 0.06, "#3a2416"), xx, 0.47, zz));
      c.userData.floor = new THREE.Vector3(x + s * 1.4, 0, z);
      c.userData.up = new THREE.Vector3(x + s * 0.5, 1.6, z);
      R.add(c);
      refs.otherChairs.push(c);
    }
  }
  refs.candleFlame = candle.children[1];
  refs.table = T;
}

// ---------- veículos ----------
export function makeExcavator(color) {
  const g = new THREE.Group();
  const tracks = new THREE.Group();
  g.add(tracks);
  for (const z of [-1.1, 1.1]) {
    tracks.add(at(rbox(4.4, 0.9, 0.8, 0.4, "#2b2b2b"), 0, 0.45, z));
    for (let i = 0; i < 5; i++) {
      const wh = at(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.84, 14), "#555"), -1.6 + i * 0.8, 0.45, z);
      wh.rotation.x = Math.PI / 2;
      tracks.add(wh);
    }
  }
  const upper = new THREE.Group();
  upper.position.y = 1.0;
  g.add(upper);
  upper.add(at(rbox(3.6, 1.3, 2.6, 0.2, color), -0.3, 0.65, 0));
  // cabine de vidro (teto + colunas + vidro translúcido) para ver quem está dirigindo
  upper.add(at(rbox(1.7, 0.18, 1.9, 0.08, color), 0.6, 3.0, 0.2));
  upper.add(at(rbox(1.6, 0.2, 1.8, 0.06, color), 0.6, 1.35, 0.2));
  for (const [px, pz] of [[-0.2, -0.65], [1.4, -0.65], [-0.2, 1.05], [1.4, 1.05]]) upper.add(at(rbox(0.12, 1.6, 0.12, 0.04, color), px, 2.15, pz));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 1.7), new THREE.MeshPhysicalMaterial({color: "#cfeaff", transparent: true, opacity: 0.16, roughness: 0.05, clearcoat: 1, depthWrite: false}));
  glass.position.set(0.6, 2.15, 0.2);
  upper.add(glass);
  upper.add(at(rbox(1.0, 0.5, 2.4, 0.1, "#333"), -1.9, 1.2, 0));
  upper.add(at(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 10), "#333"), -1.0, 1.9, -0.8));
  // braço + pá
  const boom = new THREE.Group();
  boom.position.set(1.2, 1.4, -0.7);
  upper.add(boom);
  boom.add(at(rbox(0.5, 3.4, 0.5, 0.1, color), 0, 1.6, 0));
  const stick = new THREE.Group();
  stick.position.y = 3.2;
  boom.add(stick);
  stick.add(at(rbox(0.4, 2.6, 0.4, 0.1, color), 0, -1.2, 0));
  const bucket = new THREE.Group();
  bucket.position.y = -2.5;
  stick.add(bucket);
  bucket.add(at(rbox(1.0, 0.7, 1.1, 0.12, "#555"), 0.2, -0.2, 0));
  for (let i = 0; i < 4; i++) {
    const tooth = at(mesh(new THREE.ConeGeometry(0.08, 0.3, 6), "#999"), 0.65, -0.45, -0.38 + i * 0.25);
    tooth.rotation.z = -Math.PI / 2;
    bucket.add(tooth);
  }
  boom.rotation.z = -0.7;
  stick.rotation.z = -1.3;
  g.userData = {tracks, upper, boom, stick, bucket};
  return g;
}

function makeHeli() {
  const g = new THREE.Group();
  const body = at(capsule(1.0, 1.6, "#2f7df6"), 0, 0, 0);
  body.rotation.z = Math.PI / 2;
  g.add(body);
  g.add(at(box(1.2, 0.9, 1.6, "#9fd0f2", {coat: 1}), 1.3, 0.25, 0));
  const tail = at(capsule(0.22, 3.0, "#2f7df6"), -2.6, 0.3, 0);
  tail.rotation.z = Math.PI / 2;
  g.add(tail);
  for (const z of [-0.8, 0.8]) g.add(at(rbox(3.0, 0.1, 0.12, 0.04, "#333"), 0, -1.3, z));
  const rotor = new THREE.Group();
  rotor.position.y = 1.2;
  g.add(rotor);
  rotor.add(at(box(7.5, 0.06, 0.35, "#222"), 0, 0, 0));
  rotor.add(at(box(0.35, 0.06, 7.5, "#222"), 0, 0, 0));
  const tailRotor = at(box(0.08, 1.4, 0.2, "#222"), -4.0, 0.5, 0.25);
  g.add(tailRotor);
  // rede de rosas pendurada
  const net = new THREE.Group();
  net.position.y = -3.4;
  g.add(net);
  net.add(at(mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 4), "#888"), 0, 1.0, 0));
  const r = rng(6);
  for (let i = 0; i < 40; i++) net.add(at(sphere(0.16, "#e0284a", {coat: 0.3}), (r() - 0.5) * 1.4, -0.1 + r() * 0.8, (r() - 0.5) * 1.4));
  const mesh2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 8), new THREE.MeshStandardMaterial({color: "#ffffff", wireframe: true}));
  mesh2.position.set(0, 0.25, 0);
  mesh2.scale.set(1, 0.7, 1);
  net.add(mesh2);
  g.userData = {rotor, tailRotor, net};
  return g;
}

export function buildWorld() {
  const world = new THREE.Group();
  const refs = {};
  const r = rng(77);
  // chão de fundo, céu, morros
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({color: "#86c46f", roughness: 0.95}));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);
  refs.skyMat = new THREE.MeshBasicMaterial({color: "#9ccaf2"});
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(400, 80), refs.skyMat);
  sky.position.set(0, 25, -40);
  world.add(sky);
  for (let i = 0; i < 10; i++) world.add(at(sphere(6 + r() * 4, "#6aae5a"), -30 + i * 16, -1, -26 - r() * 6));
  const her = buildStreet(world, refs, 0, false);
  refs.herDoor = her.house.userData.door;
  const mine = buildStreet(world, refs, PROF_X, true);
  refs.profDoor = mine.house.userData.door;
  buildRestaurant(world, refs);
  // personagens
  refs.prof = makeProfessor({pose: "idle", mood: "feliz"});
  world.add(refs.prof);
  refs.gf = makeGirl();
  world.add(refs.gf);
  refs.waiter = makeBarber();
  const vest = at(rbox(1.2, 1.25, 0.78, 0.28, "#1d1d22"), 0, 1.76, -0.01);
  refs.waiter.userData.parts.pivot.add(vest);
  refs.waiter.userData.parts.pivot.add(at(rbox(0.3, 0.12, 0.06, 0.04, "#1d1d22"), 0, 2.32, 0.4));
  world.add(refs.waiter);
  refs.lobster = makeLobster();
  world.add(refs.lobster);
  // veículos
  refs.excavator = makeExcavator("#f5c518");
  world.add(refs.excavator);
  refs.pinkExcavator = makeExcavator("#ff7aa8");
  refs.pinkExcavator.scale.setScalar(1.25);
  world.add(refs.pinkExcavator);
  refs.heli = makeHeli();
  world.add(refs.heli);
  // coração de terra
  refs.dirtHeart = new THREE.Group();
  for (const s of [-1, 1]) refs.dirtHeart.add(at(sphere(0.3, "#7a4c30"), s * 0.22, 0.15, 0));
  const tip = at(mesh(new THREE.ConeGeometry(0.42, 0.55, 12), "#7a4c30"), 0, -0.2, 0);
  tip.rotation.z = Math.PI;
  refs.dirtHeart.add(tip);
  world.add(refs.dirtHeart);
  // rosas caindo
  refs.roses = Array.from({length: 40}, () => {
    const g = new THREE.Group();
    g.add(sphere(0.13, "#e0284a", {coat: 0.3}));
    g.add(at(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 4), "#3f8f4e"), 0, -0.22, 0));
    g.userData = {x: (r() - 0.5) * 8, z: 0.5 + r() * 3, o: r(), s: r() * 6};
    world.add(g);
    return g;
  });
  // notas musicais (pilotos cantando)
  refs.notes = Array.from({length: 6}, (_, i) => {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({transparent: true, map: canvasTex(64, 64, (g) => {
      g.fillStyle = "#1d1d1d";
      g.font = "900 52px Arial";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(i % 2 ? "♪" : "♫", 32, 34);
    })}));
    world.add(t);
    return t;
  });
  // peruca voando (cópia da do vizinho)
  refs.flyingWig = sphere(0.45, "#8a4a1c", {coat: 0.2});
  refs.flyingWig.scale.set(1.05, 0.6, 1.05);
  world.add(refs.flyingWig);
  // tablet com fotos borradas
  const photoTex = canvasTex(512, 360, () => {});
  const photoCv = photoTex.image;
  refs.setPhoto = (i) => {
    const g = photoCv.getContext("2d");
    const rr = rng(100 + i);
    const gr = g.createLinearGradient(0, 0, 0, 360);
    gr.addColorStop(0, "#5ec8ff");
    gr.addColorStop(1, "#0b4f8a");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 360);
    g.filter = "blur(18px)";
    for (let k = 0; k < 6; k++) {
      g.fillStyle = ["#ffd21f", "#ff7a59", "#e2452b", "#7be07b", "#ffffff"][Math.floor(rr() * 5)];
      g.beginPath();
      g.ellipse(rr() * 512, 80 + rr() * 220, 30 + rr() * 60, 20 + rr() * 40, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.filter = "none";
    photoTex.needsUpdate = true;
  };
  refs.setPhoto(0);
  refs.tablet = new THREE.Group();
  refs.tablet.add(at(rbox(1.2, 0.85, 0.06, 0.05, "#1d1d22"), 0, 0, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.74), new THREE.MeshBasicMaterial({map: photoTex}));
  scr.position.z = 0.035;
  refs.tablet.add(scr);
  world.add(refs.tablet);
  // moedas (montanha que cresce)
  const coinGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.025, 14);
  refs.coins = new THREE.InstancedMesh(coinGeo, new THREE.MeshStandardMaterial({color: "#e0b33a", metalness: 0.8, roughness: 0.3}), 420);
  refs.coins.castShadow = true;
  refs.coinRest = [];
  for (let i = 0; i < 420; i++) {
    const a = r() * Math.PI * 2, rad = Math.pow(r(), 0.7) * 0.75;
    const h = (0.75 - rad) * 0.9 + r() * 0.05;
    refs.coinRest.push(new THREE.Vector3(Math.cos(a) * rad, h, Math.sin(a) * rad * 0.6));
  }
  world.add(refs.coins);
  // cartão de visita e contrato em sanfona
  refs.card = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.35), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, map: canvasTex(300, 175, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 300, 175);
    g.fillStyle = "#1d1d1d";
    g.font = "900 34px MontserratLocal, Arial";
    g.fillText("PROFESSOR", 20, 60);
    g.font = "700 20px MontserratLocal, Arial";
    g.fillText("Encontros & Negócios", 20, 100);
    g.fillStyle = "#d4a537";
    g.fillRect(20, 130, 260, 6);
  })}));
  world.add(refs.card);
  const pageTex = canvasTex(128, 170, (g) => {
    g.fillStyle = "#fffdf6";
    g.fillRect(0, 0, 128, 170);
    g.fillStyle = "#c9b98a";
    g.fillRect(10, 10, 108, 16);
    g.fillStyle = "#bbb";
    for (let y = 40; y < 160; y += 12) g.fillRect(12, y, 100 - (y % 36), 4);
  });
  refs.pages = Array.from({length: 17}, () => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), new THREE.MeshStandardMaterial({map: pageTex, side: THREE.DoubleSide}));
    p.castShadow = true;
    world.add(p);
    return p;
  });
  // bandeja de coffee break
  refs.coffee = new THREE.Group();
  refs.coffee.add(at(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 24), "#c9ced6", {metal: 0.7}), 0, 0, 0));
  for (let i = 0; i < 3; i++) {
    const c = at(mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 12), "#ffffff"), -0.3 + i * 0.3, 0.1, 0.15);
    refs.coffee.add(c);
  }
  for (let i = 0; i < 5; i++) refs.coffee.add(at(sphere(0.07, "#e0a84a"), -0.25 + i * 0.12, 0.07, -0.2));
  world.add(refs.coffee);
  refs.sky = sky;
  return {world, refs};
}
