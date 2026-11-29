// Plano de cenas v3 (absurdo por especificidade) — "Vai sair com a namorada pela primeira vez? Então nunca faça essas 5 coisas" (AGUARDANDO APROVAÇÃO)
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
  delivery: string; // texto enviado à voz (números de modelo por extenso)
  set: "rua" | "restaurante" | "rua-prof";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; gf?: {f: number; mood: "feliz" | "surpreso" | "bravo"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 2349, theme: "encontro", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.1;
export const captionReplace = {"três mil": "3000", "quatro mil": "4000"} as const; // só nos nomes de modelo

const same = (t: string) => ({narration: t, delivery: t});

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 192, voKey: "s1", set: "rua",
    ...same("Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas."),
    camera: [{f: 0, target: [0, 2.8, 1.0], radius: 20, az: -8, el: 10, fov: 24}, {f: 192, target: [0, 3.0, 1.0], radius: 12, az: 6, el: 8}],
    objects: [{id: "street", kind: "rua-com-fachada"}, {id: "prof", kind: "professor"}],
    animations: [{target: "prof.footTap", from: 0, to: 1, unit: "frac", f0: 0, f1: 192, fn: "sine"}],
    badges: [{kind: "title", text: "Vai sair com a|[namorada]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 105}],
    highlights: ["namorada", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 105, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 192, durationInFrames: 324, voKey: "s2", set: "rua",
    narration: "Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora 3000, com buzina de navio.",
    delivery: "Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora três mil, com buzina de navio.",
    camera: [{f: 0, target: [3, 3.0, 1.0], radius: 26, az: 14, el: 12}, {f: 324, target: [2, 3.4, 1.0], radius: 22, az: -6, el: 12}],
    objects: [{id: "excavator", kind: "escavadeira-amarela"}, {id: "mailbox", kind: "caixa-de-correio"}],
    animations: [{target: "excavator.x", from: 14, to: 4, unit: "u3d", f0: 20, f1: 110, fn: "easeOut"}, {target: "excavator.bucket", from: 0, to: 1, unit: "frac", f0: 130, f1: 150, fn: "spring"}, {target: "cam.shake", from: 0.15, to: 0, unit: "u3d", f0: 290, f1: 310, fn: "sine"}],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "doc", text: "CAVADORA 3000|Cor: amarela · Peso: 32 toneladas|Buzina: de navio", f: 170}],
    highlights: ["escavadeira", "toneladas", "navio"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 20, status: "planned"}, {kind: "sfx", name: "amassado", f: 145, status: "planned"}, {kind: "sfx", name: "buzinanavio", f: 290, status: "planned"}, {kind: "sfx", name: "plim", f: 170, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s3", startFrame: 516, durationInFrames: 192, voKey: "s3", set: "rua",
    ...same("Ela vai achar que você veio cavar um relacionamento. Isso é chamado de terraplanagem afetiva."),
    camera: [{f: 0, target: [1.5, 3.0, 1.4], radius: 13, az: 0, el: 8}, {f: 192, target: [1.5, 3.4, 1.4], radius: 16, az: 6, el: 10}],
    objects: [{id: "dirtHeart", kind: "coracao-de-terra"}],
    animations: [{target: "excavator.offerHeart", from: 0, to: 1, unit: "frac", f0: 20, f1: 40, fn: "spring"}],
    badges: [{kind: "board", text: "TERRAPLANAGEM|AFETIVA", f: 110}],
    highlights: ["cavar", "terraplanagem", "afetiva"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aaah", f: 110, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s4", startFrame: 708, durationInFrames: 300, voKey: "s4", set: "rua",
    ...same("Segundo: nunca leve flores. Leve cento e quarenta e sete rosas, entregues por um helicóptero alugado, com três pilotos cantando sertanejo."),
    camera: [{f: 0, target: [0.5, 5.0, 1.0], radius: 24, az: -10, el: 6}, {f: 300, target: [0.5, 4.6, 1.0], radius: 20, az: 8, el: 8}],
    objects: [{id: "heli", kind: "helicoptero"}, {id: "roseNet", kind: "rede-de-rosas"}, {id: "rosesRain", kind: "rosas-caindo", note: "40"}, {id: "notes", kind: "notas-musicais"}],
    animations: [{target: "heli.y", from: 14, to: 8, unit: "u3d", f0: 20, f1: 90, fn: "easeOut"}, {target: "rosesRain.t", from: 0, to: 1, unit: "frac", f0: 120, f1: 300, fn: "random"}, {target: "gf.hairWind", from: 0, to: 1, unit: "frac", f0: 60, f1: 300, fn: "sine"}],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "doc", text: "ENTREGA|147 rosas · 1 helicóptero|3 pilotos cantando", f: 150}],
    highlights: ["rosas", "helicóptero", "sertanejo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "helice", f: 10, status: "planned"}, {kind: "sfx", name: "violao", f: 230, status: "planned"}, {kind: "sfx", name: "plim", f: 150, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s5", startFrame: 1008, durationInFrames: 288, voKey: "s5", set: "restaurante",
    ...same("Terceiro: no restaurante, nunca peça lagosta. Muito menos uma de noventa quilos, chamada Roberto, que ainda está viva e quer conversar."),
    camera: [{f: 0, target: [0, 2.6, 0], radius: 16, az: 8, el: 12}, {f: 288, target: [0, 2.8, 0], radius: 13, az: -6, el: 12}],
    objects: [{id: "table", kind: "mesa-restaurante"}, {id: "waiter", kind: "garcom"}, {id: "roberto", kind: "lagosta-gigante-com-cracha"}],
    animations: [{target: "waiter.push", from: 0, to: 1, unit: "frac", f0: 60, f1: 140, fn: "linear"}, {target: "roberto.land", from: 0, to: 1, unit: "frac", f0: 140, f1: 155, fn: "spring"}, {target: "roberto.claws", from: 0, to: 2, unit: "hz", f0: 160, f1: 288, fn: "sine"}],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "pill", tone: "attention", text: "ROBERTO, 90 KG", f: 170, anchor: "roberto"}],
    highlights: ["Roberto", "conversar", "lagosta"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "tum", f: 150, status: "made"}, {kind: "sfx", name: "pop", f: 170, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}, {f: 150, mood: "surpreso"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s6", startFrame: 1296, durationInFrames: 264, voKey: "s6", set: "restaurante",
    ...same("Quarto: nunca pague com cartão. Pague com quatro mil moedas de cinco centavos, contadas uma por uma, em voz alta, pelo garçom."),
    camera: [{f: 0, target: [0.6, 2.6, 0], radius: 12, az: -8, el: 18}, {f: 264, target: [0.6, 2.6, 0], radius: 10, az: 6, el: 16}],
    objects: [{id: "coins", kind: "montanha-de-moedas", note: "centenas"}, {id: "counter", kind: "contador"}],
    animations: [{target: "coins.pour", from: 0, to: 1, unit: "frac", f0: 70, f1: 140, fn: "random"}, {target: "waiter.count", from: 0, to: 1, unit: "hz", f0: 150, f1: 264, fn: "sine"}],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "counter", tone: "neutral", text: "{n} MOEDAS CONTADAS", f: 160}],
    highlights: ["moedas", "centavos", "garçom"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "moedas", f: 70, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s7", startFrame: 1560, durationInFrames: 336, voKey: "s7", set: "rua",
    ...same("Quinto: nunca se despeça com um beijo. Se despeça com um aperto de mão, um cartão de visita e um contrato de dezessete páginas em papel timbrado."),
    camera: [{f: 0, target: [0.4, 2.8, 1.4], radius: 11, az: 0, el: 6}, {f: 336, target: [0.4, 2.4, 1.4], radius: 12, az: 8, el: 10}],
    objects: [{id: "card", kind: "cartao-de-visita"}, {id: "contract", kind: "contrato-17-paginas"}],
    animations: [{target: "prof.handshake", from: 0, to: 1, unit: "frac", f0: 110, f1: 125, fn: "spring"}, {target: "contract.unfold", from: 0, to: 17, unit: "count", f0: 230, f1: 290, fn: "linear"}],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "doc", text: "CONTRATO|17 páginas · Papel timbrado|Assine aqui ✍", f: 250}],
    highlights: ["contrato", "dezessete", "timbrado"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "papel", f: 230, status: "planned"}, {kind: "sfx", name: "plim", f: 250, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s8", startFrame: 1896, durationInFrames: 108, voKey: "s8", set: "rua",
    ...same("Isso é conhecido como encontro corporativo."),
    camera: [{f: 0, target: [0.4, 2.6, 1.4], radius: 13, az: -6, el: 8}, {f: 108, target: [0.4, 2.6, 1.4], radius: 15, az: 6, el: 10}],
    objects: [],
    animations: [],
    badges: [{kind: "board", text: "ENCONTRO|CORPORATIVO", f: 30}],
    highlights: ["corporativo", "encontro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aaah", f: 28, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "bravo"}]},
  },
  {
    id: "s9", startFrame: 2004, durationInFrames: 345, voKey: "s9", set: "rua-prof",
    narration: "Mas se você seguir tudo isso, no segundo encontro ela chega primeiro. De escavadeira. Uma rosa, de quarenta toneladas, modelo Cavadora 4000.",
    delivery: "Mas se você seguir tudo isso, no segundo encontro ela chega primeiro. De escavadeira. Uma rosa, de quarenta toneladas, modelo Cavadora quatro mil.",
    camera: [{f: 0, target: [3, 3.2, 1.0], radius: 28, az: -12, el: 12}, {f: 345, target: [2, 3.4, 1.0], radius: 24, az: 6, el: 12}],
    objects: [{id: "excavatorPink", kind: "escavadeira-rosa"}, {id: "profHouse", kind: "fachada-do-professor"}],
    animations: [{target: "excavatorPink.x", from: 16, to: 4.5, unit: "u3d", f0: 90, f1: 190, fn: "easeOut"}, {target: "door.rotY", from: 0, to: 70, unit: "deg", f0: 230, f1: 245, fn: "spring"}, {target: "follow.state", from: "Seguir", to: "Seguindo ✓", unit: "state", f0: 310, f1: 311, fn: "set"}],
    badges: [{kind: "doc", text: "CAVADORA 4000|Cor: rosa · Peso: 40 toneladas|Motorista: ela", f: 200, out: 270}, {kind: "follow", text: "@professorpowerguido", f: 275}],
    highlights: ["escavadeira", "rosa", "primeiro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 90, status: "planned"}, {kind: "sfx", name: "buzinanavio", f: 200, status: "planned"}, {kind: "sfx", name: "pop", f: 275, status: "made"}, {kind: "sfx", name: "pop", f: 310, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}, {f: 230, mood: "surpreso"}], gf: [{f: 0, mood: "feliz"}]},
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
