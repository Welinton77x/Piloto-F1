// Plano de cenas v2 (mais sentido, sem samambaia e sem ex) — "Vai sair com a namorada pela primeira vez?" (AGUARDANDO APROVAÇÃO)
// Frames a 30 fps (voz normal), intervalos [início, fim); estimativas até existir a voz. Vídeo final acelerado 1,1×.

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "encontro"; language: "pt-BR"};
export type Vec3 = [number, number, number];
export type Mood = "feliz" | "surpreso" | "bravo" | "eureka" | "sereno";
export type CameraKey = {f: number; target: Vec3; radius: number; az: number; el: number; fov?: number};
export type SceneObject = {id: string; kind: string; position?: Vec3; note?: string};
export type Animation = {target: string; from: number | string; to: number | string; unit: "u3d" | "deg" | "frac" | "count" | "state" | "hz" | "color"; f0: number; f1: number; fn: "linear" | "easeOut" | "spring" | "sine" | "set" | "random"};
export type Badge = {kind: "board" | "pill" | "title" | "card" | "fact" | "follow" | "notify" | "badge" | "exam" | "vhs" | "dica" | "counter" | "fx" | "doc"; tone?: "problem" | "solution" | "neutral" | "attention"; text: string; f: number; anchor?: string; out?: number};
export type AudioCue = {kind: "sfx" | "music"; name: string; f: number; status: "planned" | "made"};
export type ScenePlan = {
  id: string;
  startFrame: number;
  durationInFrames: number;
  voKey: string | null;
  narration: string; // legenda
  delivery: string; // texto enviado à voz (igual, exceto "kkk" → "cá cá cá")
  set: "quarto" | "calcada" | "restaurante";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; gf?: {f: number; mood: "feliz" | "surpreso" | "bravo"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 1917, theme: "encontro", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.1;
export const captionReplace = {"cá cá cá": "kkk"} as const; // a legenda mostra "kkk" onde a voz diz "cá cá cá"

const same = (t: string) => ({narration: t, delivery: t});

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 180, voKey: "s1", set: "quarto",
    ...same("Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas."),
    camera: [{f: 0, target: [0, 3.0, 0], radius: 12, az: -10, el: 6, fov: 24}, {f: 180, target: [0, 3.2, 0], radius: 8, az: 8, el: 6}],
    objects: [{id: "mirror", kind: "espelho"}, {id: "comb", kind: "pente"}],
    animations: [{target: "prof.comb", from: 0, to: 1, unit: "frac", f0: 0, f1: 170, fn: "sine"}],
    badges: [{kind: "title", text: "Vai sair com a|[namorada]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 100}],
    highlights: ["namorada", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 100, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 180, durationInFrames: 264, voKey: "s2", set: "calcada",
    ...same("Primeiro: nunca chegue atrasado. Mas também não chegue três horas antes e fique encarando a porta dela da calçada."),
    camera: [{f: 0, target: [0.4, 2.4, 1.2], radius: 18, az: 12, el: 10}, {f: 264, target: [0.4, 2.4, 1.2], radius: 15, az: -6, el: 10}],
    objects: [{id: "house", kind: "fachada"}, {id: "streetClock", kind: "relogio-de-rua"}, {id: "bird", kind: "passarinho"}, {id: "gf", kind: "namorada"}],
    animations: [{target: "streetClock.hands", from: 0, to: 1080, unit: "deg", f0: 90, f1: 220, fn: "easeOut"}, {target: "sky.color", from: "#9ccaf2", to: "#f2a65a", unit: "color", f0: 90, f1: 220, fn: "linear"}, {target: "bird.land", from: 0, to: 1, unit: "frac", f0: 180, f1: 200, fn: "spring"}, {target: "door.rotY", from: 0, to: 70, unit: "deg", f0: 230, f1: 245, fn: "spring"}],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "pill", tone: "attention", text: "3 HORAS ANTES", f: 100, anchor: "prof.head"}],
    highlights: ["atrasado", "porta", "três"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 2, status: "made"}, {kind: "sfx", name: "tiquetaque", f: 90, status: "planned"}, {kind: "sfx", name: "piu", f: 185, status: "planned"}, {kind: "sfx", name: "porta", f: 230, status: "planned"}],
    moods: {prof: [{f: 0, mood: "sereno"}, {f: 232, mood: "surpreso"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s3", startFrame: 444, durationInFrames: 228, voKey: "s3", set: "restaurante",
    ...same("Segundo: nunca exagere no perfume. Se o garçom precisar abrir a janela do restaurante, foi demais."),
    camera: [{f: 0, target: [0, 2.6, 0], radius: 16, az: 10, el: 10}, {f: 228, target: [0.8, 3.0, -1.0], radius: 13, az: -8, el: 10}],
    objects: [{id: "perfumeCloud", kind: "nuvem-rosa", note: "20 partículas"}, {id: "candle", kind: "vela"}, {id: "window", kind: "janela"}, {id: "waiter", kind: "garcom"}, {id: "gf", kind: "namorada"}],
    animations: [{target: "candle.flame", from: 1, to: 0, unit: "frac", f0: 40, f1: 50, fn: "easeOut"}, {target: "window.open", from: 0, to: 1, unit: "frac", f0: 130, f1: 145, fn: "spring"}, {target: "waiter.fan", from: 0, to: 6, unit: "hz", f0: 140, f1: 228, fn: "sine"}],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}],
    highlights: ["perfume", "janela", "demais"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "borrifo", f: 20, status: "planned"}, {kind: "sfx", name: "tosse", f: 90, status: "planned"}, {kind: "sfx", name: "porta", f: 130, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s4", startFrame: 672, durationInFrames: 120, voKey: "s4", set: "restaurante",
    ...same("Isso é conhecido como perfume de alcance regional."),
    camera: [{f: 0, target: [0.6, 3.6, -2.0], radius: 18, az: -4, el: 8}, {f: 120, target: [0.6, 4.4, -2.0], radius: 24, az: 4, el: 10}],
    objects: [{id: "bigCloud", kind: "nuvem-rosa-gigante"}],
    animations: [{target: "bigCloud.scale", from: 1, to: 4, unit: "frac", f0: 0, f1: 120, fn: "easeOut"}],
    badges: [{kind: "board", text: "PERFUME DE|ALCANCE REGIONAL", f: 40}],
    highlights: ["alcance", "regional"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whooshlento", f: 10, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s5", startFrame: 792, durationInFrames: 252, voKey: "s5", set: "restaurante",
    narration: "Terceiro: nunca fique no celular. Se ela estiver contando algo e você responder kkk em voz alta, já era.",
    delivery: "Terceiro: nunca fique no celular. Se ela estiver contando algo e você responder cá cá cá em voz alta, já era.",
    camera: [{f: 0, target: [-1.2, 3.0, 0], radius: 9, az: 20, el: 6}, {f: 140, target: [1.2, 3.0, 0], radius: 8, az: -20, el: 6}, {f: 210, target: [1.2, 3.0, 0], radius: 7.5, az: -16, el: 6}, {f: 211, target: [-1.2, 3.0, 0], radius: 7, az: 20, el: 4}, {f: 252, target: [-1.2, 3.0, 0], radius: 6.5, az: 16, el: 4}],
    objects: [{id: "phone", kind: "celular"}],
    animations: [{target: "gf.gesture", from: 0, to: 1, unit: "frac", f0: 0, f1: 150, fn: "sine"}, {target: "phone.glow", from: 0, to: 1, unit: "frac", f0: 20, f1: 30, fn: "easeOut"}],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "pill", tone: "problem", text: "KKK", f: 165, anchor: "prof.head"}],
    highlights: ["celular", "kkk", "era"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "notificacao", f: 30, status: "made"}, {kind: "sfx", name: "pop", f: 165, status: "made"}, {kind: "sfx", name: "tum", f: 211, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "feliz"}, {f: 211, mood: "bravo"}]},
  },
  {
    id: "s6", startFrame: 1044, durationInFrames: 216, voKey: "s6", set: "restaurante",
    ...same("Quarto: nunca peça o prato mais caro do cardápio e depois diga que esqueceu a carteira."),
    camera: [{f: 0, target: [0, 2.4, 0], radius: 12, az: 6, el: 16}, {f: 216, target: [0.4, 2.6, 0], radius: 10, az: -6, el: 14}],
    objects: [{id: "lobster", kind: "lagosta-gigante"}, {id: "wallet", kind: "carteira"}, {id: "moths", kind: "mariposas", note: "8"}],
    animations: [{target: "lobster.slide", from: 0, to: 1, unit: "frac", f0: 40, f1: 60, fn: "spring"}, {target: "wallet.open", from: 0, to: 1, unit: "frac", f0: 150, f1: 160, fn: "spring"}, {target: "moths.fly", from: 0, to: 1, unit: "frac", f0: 155, f1: 216, fn: "random"}],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "doc", text: "CARTEIRA|Saldo: 3 mariposas", f: 165}],
    highlights: ["caro", "carteira"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "tum", f: 55, status: "made"}, {kind: "sfx", name: "asas", f: 155, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}, {f: 150, mood: "surpreso"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s7", startFrame: 1260, durationInFrames: 240, voKey: "s7", set: "calcada",
    ...same("Quinto: nunca termine a noite com um aperto de mão dizendo: foi um prazer fazer negócios com você."),
    camera: [{f: 0, target: [0.4, 2.8, 1.4], radius: 11, az: 0, el: 6}, {f: 240, target: [0.4, 2.8, 1.4], radius: 9.5, az: 8, el: 6}],
    objects: [{id: "card", kind: "cartao-de-visita"}],
    animations: [{target: "prof.handshake", from: 0, to: 1, unit: "frac", f0: 70, f1: 85, fn: "spring"}, {target: "card.pop", from: 0, to: 1, unit: "frac", f0: 180, f1: 192, fn: "spring"}],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "pill", tone: "problem", text: "FOI UM PRAZER FAZER NEGÓCIOS", f: 130, anchor: "prof.head", out: 180}, {kind: "doc", text: "CARTÃO DE VISITA|Professor|Encontros & Negócios", f: 182}],
    highlights: ["negócios", "aperto"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 130, status: "made"}, {kind: "sfx", name: "plim", f: 182, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s8", startFrame: 1500, durationInFrames: 108, voKey: "s8", set: "calcada",
    ...same("Isso é chamado de encontro corporativo."),
    camera: [{f: 0, target: [0.4, 2.6, 1.4], radius: 13, az: -6, el: 8}, {f: 108, target: [0.4, 2.6, 1.4], radius: 15, az: 6, el: 10}],
    objects: [],
    animations: [],
    badges: [{kind: "board", text: "ENCONTRO|CORPORATIVO", f: 30}],
    highlights: ["corporativo", "encontro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aaah", f: 28, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "bravo"}]},
  },
  {
    id: "s9", startFrame: 1608, durationInFrames: 309, voKey: "s9", set: "calcada",
    ...same("Agora, se você fizer o contrário de tudo isso, no segundo encontro quem vai chegar três horas antes é ela."),
    camera: [{f: 0, target: [0.4, 2.4, 1.2], radius: 18, az: -12, el: 10}, {f: 309, target: [0.4, 2.4, 1.2], radius: 16, az: 6, el: 10}],
    objects: [{id: "streetClock", kind: "relogio-de-rua"}, {id: "bird", kind: "passarinho"}],
    animations: [{target: "streetClock.hands", from: 0, to: 1080, unit: "deg", f0: 100, f1: 220, fn: "easeOut"}, {target: "bird.land", from: 0, to: 1, unit: "frac", f0: 200, f1: 215, fn: "spring"}, {target: "follow.state", from: "Seguir", to: "Seguindo ✓", unit: "state", f0: 270, f1: 271, fn: "set"}],
    badges: [{kind: "pill", tone: "attention", text: "3 HORAS ANTES", f: 210, anchor: "gf.head", out: 240}, {kind: "follow", text: "@professorpowerguido", f: 240}],
    highlights: ["contrário", "ela", "três"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "tiquetaque", f: 100, status: "planned"}, {kind: "sfx", name: "piu", f: 205, status: "planned"}, {kind: "sfx", name: "pop", f: 240, status: "made"}, {kind: "sfx", name: "pop", f: 270, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}], gf: [{f: 0, mood: "feliz"}]},
  },
];

(() => {
  let f = 0;
  for (const s of scenes) {
    if (s.startFrame !== f) throw new Error(`cena ${s.id} começa em ${s.startFrame}, esperado ${f}`);
    f += s.durationInFrames;
  }
  if (f !== videoConfig.durationInFrames) throw new Error(`soma ${f} ≠ ${videoConfig.durationInFrames}`);
})();
