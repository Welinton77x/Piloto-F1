// Plano de cenas v1 — "Vai fazer churrasco pela primeira vez? Então nunca faça essas 5 coisas" (APROVADO 2026-11-30)
// Câmera, objetos e animações detalhados na tabela do roteiro; aqui ficam falas, tempos, selos, destaques e expressões.
// Frames a 30 fps (voz normal), intervalos [início, fim); estimativas até existir a voz. Selos/efeitos com w = índice da palavra da fala (sincronia com a voz real).

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "churrasco"; language: "pt-BR"};
export type Vec3 = [number, number, number];
export type Mood = "feliz" | "surpreso" | "bravo" | "eureka" | "sereno";
export type CameraKey = {f: number; target: Vec3; radius: number; az: number; el: number; fov?: number};
export type SceneObject = {id: string; kind: string; position?: Vec3; note?: string};
export type Animation = {target: string; from: number | string; to: number | string; unit: "u3d" | "deg" | "frac" | "count" | "state" | "hz" | "color"; f0: number; f1: number; fn: "linear" | "easeOut" | "spring" | "sine" | "set" | "random"};
export type Badge = {kind: "board" | "pill" | "title" | "card" | "fact" | "follow" | "notify" | "badge" | "exam" | "vhs" | "dica" | "counter" | "fx" | "doc"; tone?: "problem" | "solution" | "neutral" | "attention"; text: string; f: number; anchor?: string; out?: number; w?: number; d?: number; wout?: number};
export type AudioCue = {kind: "sfx" | "music"; name: string; f: number; status: "planned" | "made"; w?: number; d?: number; len?: number};
export type ScenePlan = {
  id: string;
  startFrame: number;
  durationInFrames: number;
  voKey: string | null;
  narration: string; // legenda
  delivery: string; // texto enviado à voz (números de modelo por extenso)
  set: "quintal" | "rua" | "espaco";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; cleiton?: {f: number; mood: "feliz" | "surpreso" | "bravo"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 3198, theme: "churrasco", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalTargetSeconds = 90;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 172, voKey: "s1", set: "quintal",
    narration: "Vai fazer churrasco pela primeira vez? Então nunca faça essas cinco coisas.",
    delivery: "Vai fazer churrasco pela primeira vez? Então nunca faça essas cinco coisas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "title", text: "Vai fazer|[churrasco]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 0, w: 9, anchor: "prof.head"}],
    highlights: ["churrasco", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 10, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 172, durationInFrames: 263, voKey: "s2", set: "quintal",
    narration: "Primeiro: nunca acenda a churrasqueira com álcool. Acenda com um dragão de estimação, de três metros, verde-limão, chamado Cleiton.",
    delivery: "Primeiro: nunca acenda a churrasqueira com álcool. Acenda com um dragão de estimação, de três metros, verde-limão, chamado Cleiton.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "doc", text: "CLEITON|Dragão de estimação · 3 m|Cor: verde-limão", f: 0, w: 12}],
    highlights: ["álcool", "dragão", "Cleiton"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "apito", f: 0, w: 7, d: -6, status: "made"}, {kind: "sfx", name: "rolando", f: 0, w: 8, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 18, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s3", startFrame: 435, durationInFrames: 224, voKey: "s3", set: "quintal",
    narration: "O Cleiton assa a picanha, a churrasqueira e a garagem. Isso é chamado de pirotecnia bovina.",
    delivery: "O Cleiton assa a picanha, a churrasqueira e a garagem. Isso é chamado de pirotecnia bovina.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "PIROTECNIA|BOVINA", f: 0, w: 12}],
    highlights: ["picanha", "garagem", "pirotecnia", "bovina"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "fogo", f: 0, w: 2, d: 0, status: "made"}, {kind: "sfx", name: "fogo", f: 0, w: 7, d: 0, status: "made"}, {kind: "sfx", name: "tsss", f: 0, w: 10, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 14, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s4", startFrame: 659, durationInFrames: 315, voKey: "s4", set: "rua",
    narration: "Segundo: nunca compre só um quilo de linguiça. Compre uma linguiça de vinte e sete metros, que chega enrolada num caminhão de bombeiro.",
    delivery: "Segundo: nunca compre só um quilo de linguiça. Compre uma linguiça de vinte e sete metros, que chega enrolada num caminhão de bombeiro.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "doc", text: "LINGUIÇA|27 metros · Toscana|Entrega: caminhão de bombeiro", f: 0, w: 14}],
    highlights: ["linguiça", "metros", "bombeiro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "sirene", f: 0, w: 8, d: 0, status: "made"}, {kind: "sfx", name: "tum", f: 0, w: 17, d: 10, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 14, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s5", startFrame: 974, durationInFrames: 276, voKey: "s5", set: "rua",
    narration: "A linguiça não cabe na grelha. Então a grelha vai até a linguiça, e o churrasco acontece na rua inteira.",
    delivery: "A linguiça não cabe na grelha. Então a grelha vai até a linguiça, e o churrasco acontece na rua inteira.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "attention", text: "CHURRASCO DE RUA INTEIRA", f: 0, w: 16, anchor: "prof.head"}],
    highlights: ["grelha", "rua", "inteira"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, w: 1, d: 0, status: "made"}, {kind: "sfx", name: "passinhos", f: 0, w: 7, d: 0, status: "made"}, {kind: "sfx", name: "tsss", f: 0, w: 15, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s6", startFrame: 1250, durationInFrames: 302, voKey: "s6", set: "rua",
    narration: "Terceiro: nunca vire a carne com garfo. Vire com um guindaste amarelo de dezoito metros, operado pelo seu tio Valdir, de chinelo.",
    delivery: "Terceiro: nunca vire a carne com garfo. Vire com um guindaste amarelo de dezoito metros, operado pelo seu tio Valdir, de chinelo.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "doc", text: "GUINDASTE|18 m · Operador: tio Valdir|Calçado: chinelo", f: 0, w: 11}],
    highlights: ["guindaste", "Valdir", "chinelo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 0, w: 9, d: 0, status: "made"}, {kind: "sfx", name: "buzina", f: 0, w: 19, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s7", startFrame: 1552, durationInFrames: 302, voKey: "s7", set: "espaco",
    narration: "O tio Valdir vira a picanha tão alto que ela entra em órbita, dá duas voltas na Terra, e volta ao ponto.",
    delivery: "O tio Valdir vira a picanha tão alto que ela entra em órbita, dá duas voltas na Terra, e volta ao ponto.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "solution", text: "AO PONTO ✓", f: 0, w: 19, anchor: "prof.head"}],
    highlights: ["órbita", "Terra", "ponto"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, w: 3, d: 0, status: "made"}, {kind: "sfx", name: "espaco", f: 0, w: 11, d: 0, status: "made"}, {kind: "sfx", name: "whooshlento", f: 0, w: 18, d: 0, status: "made"}, {kind: "sfx", name: "tum", f: 0, w: 21, d: -6, status: "made"}, {kind: "sfx", name: "plim", f: 0, w: 21, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s8", startFrame: 1854, durationInFrames: 302, voKey: "s8", set: "rua",
    narration: "Quarto: nunca leve pão de alho do mercado. Leve da padaria, numa limusine branca de nove metros, com o padeiro de motorista.",
    delivery: "Quarto: nunca leve pão de alho do mercado. Leve da padaria, numa limusine branca de nove metros, com o padeiro de motorista.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "doc", text: "LIMUSINE|9 m · Branca|Motorista: o padeiro", f: 0, w: 12}],
    highlights: ["padaria", "limusine", "padeiro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 0, w: 8, d: 0, status: "made"}, {kind: "sfx", name: "buzina", f: 0, w: 19, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 12, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s9", startFrame: 2156, durationInFrames: 172, voKey: "s9", set: "quintal",
    narration: "O padeiro nunca mais vai embora. Isso é conhecido como fermentação social.",
    delivery: "O padeiro nunca mais vai embora. Isso é conhecido como fermentação social.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "FERMENTAÇÃO|SOCIAL", f: 0, w: 7}],
    highlights: ["fermentação", "social"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "pop", f: 0, w: 10, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s10", startFrame: 2328, durationInFrames: 224, voKey: "s10", set: "quintal",
    narration: "Quinto: nunca coloque música baixa. Contrate uma orquestra de trinta e dois cavaquinhos, regida pelo Cleiton.",
    delivery: "Quinto: nunca coloque música baixa. Contrate uma orquestra de trinta e dois cavaquinhos, regida pelo Cleiton.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "doc", text: "ORQUESTRA|32 cavaquinhos|Maestro: Cleiton", f: 0, w: 10}],
    highlights: ["cavaquinhos", "orquestra", "Cleiton"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "cavaquinho", f: 0, w: 9, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 10, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s11", startFrame: 2552, durationInFrames: 211, voKey: "s11", set: "quintal",
    narration: "O Cleiton se empolga, solta fogo no ritmo, e a vizinhança inteira chega com farofa.",
    delivery: "O Cleiton se empolga, solta fogo no ritmo, e a vizinhança inteira chega com farofa.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "attention", text: "+47 TRAVESSAS DE FAROFA", f: 0, w: 12, anchor: "prof.head"}],
    highlights: ["fogo", "ritmo", "farofa"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "fogo", f: 0, w: 4, d: 0, status: "made"}, {kind: "sfx", name: "fogo", f: 0, w: 7, d: 0, status: "made"}, {kind: "sfx", name: "aplausos", f: 0, w: 12, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s12", startFrame: 2763, durationInFrames: 250, voKey: "s12", set: "quintal",
    narration: "Seguindo tudo isso, no próximo domingo o Cleiton faz o churrasco sozinho. E o Valdemar traz a vinagrete.",
    delivery: "Seguindo tudo isso, no próximo domingo o Cleiton faz o churrasco sozinho. E o Valdemar traz a vinagrete.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "neutral", text: "DOMINGO QUE VEM", f: 0, w: 3, anchor: "prof.head"}],
    highlights: ["Cleiton", "sozinho", "Valdemar"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "rolando", f: 0, w: 13, d: 0, status: "made"}, {kind: "sfx", name: "tsss", f: 0, w: 9, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s13", startFrame: 3013, durationInFrames: 185, voKey: "s13", set: "quintal",
    narration: "Se quiser saber mais dicas, segue o Professor. Até o Cleiton já segue.",
    delivery: "Se quiser saber mais dicas, segue o Professor. Até o Cleiton já segue.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 0, w: 5}],
    highlights: ["segue", "Professor", "Cleiton"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "plim", f: 0, w: 5, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 10, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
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
