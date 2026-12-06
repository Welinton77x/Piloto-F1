// Plano de cenas v1 — "Vai sair com a namorada pela primeira vez? Nunca faça essas 5 coisas" (AGUARDANDO APROVAÇÃO)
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
  narration: string;
  delivery: string;
  set: "quarto" | "casa" | "restaurante";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; gf?: {f: number; mood: "feliz" | "surpreso"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 2082, theme: "encontro", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.1;

const same = (t: string) => ({narration: t, delivery: t});

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 180, voKey: "s1", set: "quarto",
    ...same("Vai sair com a namorada pela primeira vez? Nunca faça essas cinco coisas."),
    camera: [{f: 0, target: [0, 3.0, 0], radius: 12, az: -10, el: 6, fov: 24}, {f: 180, target: [0, 3.2, 0], radius: 8, az: 8, el: 6}],
    objects: [{id: "mirror", kind: "espelho"}, {id: "fork", kind: "garfo"}, {id: "perfume", kind: "perfume"}, {id: "perfumeCloud", kind: "nuvem-rosa"}],
    animations: [{target: "prof.comb", from: 0, to: 1, unit: "frac", f0: 0, f1: 110, fn: "sine"}, {target: "perfumeCloud.size", from: 0, to: 1, unit: "frac", f0: 110, f1: 170, fn: "spring"}],
    badges: [{kind: "title", text: "Vai sair com a|[namorada]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 100}],
    highlights: ["namorada", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "borrifo", f: 115, status: "planned"}, {kind: "sfx", name: "pop", f: 100, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 180, durationInFrames: 276, voKey: "s2", set: "casa",
    ...same("Primeiro: nunca chegue no horário. Chegue três horas antes e monte uma barraca na porta dela, como se fosse show."),
    camera: [{f: 0, target: [0.5, 2.6, 1.0], radius: 22, az: 10, el: 10}, {f: 276, target: [0.5, 2.6, 1.0], radius: 18, az: -6, el: 10}],
    objects: [{id: "house", kind: "casa-da-namorada"}, {id: "tent", kind: "barraca"}, {id: "queueSign", kind: "placa-1o-da-fila"}, {id: "sky", kind: "ceu-anoitecendo"}],
    animations: [{target: "tent.pop", from: 0, to: 1, unit: "frac", f0: 110, f1: 125, fn: "spring"}, {target: "sky.color", from: "#9ccaf2", to: "#f2a65a", unit: "color", f0: 60, f1: 220, fn: "linear"}, {target: "door.rotY", from: 0, to: 70, unit: "deg", f0: 240, f1: 255, fn: "spring"}],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "pill", tone: "attention", text: "1º DA FILA", f: 130, anchor: "tent"}],
    highlights: ["barraca", "show", "horário"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 2, status: "made"}, {kind: "sfx", name: "ziper", f: 115, status: "planned"}, {kind: "sfx", name: "porta", f: 240, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s3", startFrame: 456, durationInFrames: 156, voKey: "s3", set: "casa",
    ...same("Segundo: nunca leve flores. Leve uma samambaia com certidão de nascimento."),
    camera: [{f: 0, target: [0.4, 2.8, 1.6], radius: 9, az: 0, el: 6}, {f: 156, target: [0.4, 2.8, 1.6], radius: 8, az: 8, el: 6}],
    objects: [{id: "fern", kind: "samambaia-com-rosto"}],
    animations: [{target: "fern.scale", from: 0, to: 1, unit: "frac", f0: 50, f1: 65, fn: "spring"}],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "doc", text: "CERTIDÃO DE NASCIMENTO|Nome: Samambaia Júnior|Pais: você e ela", f: 95}],
    highlights: ["samambaia", "certidão", "flores"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 2, status: "made"}, {kind: "sfx", name: "plim", f: 95, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s4", startFrame: 612, durationInFrames: 168, voKey: "s4", set: "casa",
    ...same("Agora vocês têm um filho. Isso é chamado de guarda compartilhada vegetal."),
    camera: [{f: 0, target: [0.3, 2.9, 1.4], radius: 11, az: 0, el: 6}, {f: 168, target: [0.3, 3.2, 1.4], radius: 13, az: 6, el: 8}],
    objects: [{id: "hearts", kind: "coracoes", note: "6"}],
    animations: [{target: "hearts.rise", from: 0, to: 1, unit: "frac", f0: 10, f1: 90, fn: "linear"}],
    badges: [{kind: "board", text: "GUARDA|COMPARTILHADA|VEGETAL", f: 70}],
    highlights: ["filho", "guarda", "vegetal"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aaah", f: 70, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}, {f: 80, mood: "feliz"}]},
  },
  {
    id: "s5", startFrame: 780, durationInFrames: 324, voKey: "s5", set: "restaurante",
    ...same("Terceiro: no restaurante, nunca peça o prato do dia. Peça o prato da noite passada. O garçom some num clarão e volta de pijama."),
    camera: [{f: 0, target: [0, 2.6, 0], radius: 18, az: 12, el: 12}, {f: 200, target: [0, 2.6, 0], radius: 15, az: -4, el: 12}, {f: 201, target: [1.8, 3.2, -0.4], radius: 9, az: -10, el: 6}, {f: 324, target: [1.8, 3.2, -0.4], radius: 8, az: 0, el: 6}],
    objects: [{id: "table", kind: "mesa-restaurante"}, {id: "waiter", kind: "garcom"}, {id: "pajama", kind: "pijama-e-touca"}, {id: "plate", kind: "prato"}],
    animations: [{target: "flash.white", from: 0.9, to: 0, unit: "frac", f0: 230, f1: 236, fn: "linear"}, {target: "waiter.outfit", from: "garcom", to: "pijama", unit: "state", f0: 232, f1: 233, fn: "set"}],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "pill", tone: "neutral", text: "PRATO DA NOITE PASSADA", f: 150, anchor: "waiter.head", out: 225}],
    highlights: ["clarão", "pijama", "passada"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 150, status: "made"}, {kind: "sfx", name: "trovao", f: 230, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "feliz"}, {f: 232, mood: "surpreso"}]},
  },
  {
    id: "s6", startFrame: 1104, durationInFrames: 264, voKey: "s6", set: "restaurante",
    ...same("Quarto: nunca fale do seu ex. Fale do ex do garçom, que ele ainda está de pijama e muito sensível."),
    camera: [{f: 0, target: [1.8, 3.2, -0.4], radius: 9, az: -10, el: 6}, {f: 264, target: [1.2, 3.0, -0.2], radius: 12, az: 6, el: 8}],
    objects: [{id: "tears", kind: "lagrimas", note: "10"}, {id: "napkin", kind: "guardanapo"}],
    animations: [{target: "tears.loop", from: 0, to: 1, unit: "frac", f0: 100, f1: 264, fn: "linear"}, {target: "fern.hug", from: 0, to: 1, unit: "frac", f0: 180, f1: 195, fn: "spring"}],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "pill", tone: "problem", text: "MUITO SENSÍVEL", f: 190, anchor: "waiter.head"}],
    highlights: ["sensível", "garçom", "ex"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "choro", f: 110, status: "planned"}, {kind: "sfx", name: "violino", f: 150, status: "planned"}],
    moods: {prof: [{f: 0, mood: "surpreso"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s7", startFrame: 1368, durationInFrames: 180, voKey: "s7", set: "restaurante",
    ...same("Quinto: nunca diga eu te amo no primeiro encontro. Diga: eu te samambaia."),
    camera: [{f: 0, target: [-1.2, 3.2, 0.2], radius: 7, az: 20, el: 4}, {f: 120, target: [-1.2, 3.2, 0.2], radius: 6.2, az: 14, el: 4}, {f: 121, target: [1.2, 3.0, 0.2], radius: 7, az: -20, el: 4}, {f: 180, target: [1.2, 3.0, 0.2], radius: 6.4, az: -14, el: 4}],
    objects: [],
    animations: [{target: "light.key", from: 1, to: 0.6, unit: "frac", f0: 100, f1: 110, fn: "easeOut"}],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "pill", tone: "problem", text: "EU TE SAMAMBAIA.", f: 130, anchor: "prof.head"}],
    highlights: ["samambaia", "amo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 130, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}, {f: 100, mood: "sereno"}], gf: [{f: 0, mood: "feliz"}, {f: 121, mood: "surpreso"}]},
  },
  {
    id: "s8", startFrame: 1548, durationInFrames: 108, voKey: "s8", set: "restaurante",
    ...same("Isso é conhecido como declaração botânica."),
    camera: [{f: 0, target: [0, 2.9, 0], radius: 13, az: 0, el: 8}, {f: 108, target: [0, 2.9, 0], radius: 12, az: 6, el: 8}],
    objects: [{id: "leaves", kind: "folhinhas-confete", note: "30"}],
    animations: [{target: "fern.pulse", from: 1, to: 1.1, unit: "frac", f0: 0, f1: 108, fn: "sine"}, {target: "leaves.fall", from: 0, to: 1, unit: "frac", f0: 20, f1: 108, fn: "random"}],
    badges: [{kind: "board", text: "DECLARAÇÃO|BOTÂNICA", f: 35}],
    highlights: ["declaração", "botânica"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aaah", f: 30, status: "made"}],
    moods: {prof: [{f: 0, mood: "sereno"}], gf: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s9", startFrame: 1656, durationInFrames: 216, voKey: "s9", set: "restaurante",
    ...same("No segundo encontro, quem aparece é só a samambaia, de óculos escuros, pedindo a conta."),
    camera: [{f: 0, target: [0.6, 2.4, 0], radius: 12, az: -6, el: 10}, {f: 216, target: [0.8, 2.2, 0], radius: 9, az: 6, el: 14}],
    objects: [{id: "fernSunglasses", kind: "samambaia-de-oculos"}, {id: "bill", kind: "conta"}],
    animations: [{target: "bill.slide", from: 0, to: 1, unit: "frac", f0: 150, f1: 165, fn: "spring"}, {target: "fern.push", from: 0, to: 1, unit: "frac", f0: 175, f1: 190, fn: "spring"}],
    badges: [{kind: "doc", text: "CONTA|1 prato da noite passada · 1 lenço|Total: tudo", f: 160}],
    highlights: ["samambaia", "óculos", "conta"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "tum", f: 165, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s10", startFrame: 1872, durationInFrames: 210, voKey: "s10", set: "restaurante",
    ...same("Moral da história: o amor é lindo, mas quem manda é a samambaia."),
    camera: [{f: 0, target: [0.4, 2.6, 0], radius: 15, az: -8, el: 12}, {f: 210, target: [0.4, 2.6, 0], radius: 19, az: 8, el: 14}],
    objects: [],
    animations: [{target: "follow.state", from: "Seguir", to: "Seguindo ✓", unit: "state", f0: 170, f1: 171, fn: "set"}],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 130}],
    highlights: ["amor", "samambaia", "moral"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 130, status: "made"}, {kind: "sfx", name: "pop", f: 170, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}]},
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
