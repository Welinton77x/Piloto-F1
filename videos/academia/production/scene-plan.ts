// Plano de cenas v1 — "Primeiro dia na academia? Então nunca faça essas 5 coisas" (APROVADO 2026-11-29; s12 pedida pelo usuário em 2026-11-30)
// Câmera, objetos e animações detalhados na tabela do roteiro; aqui ficam falas, tempos, selos, destaques e expressões.
// Frames a 30 fps (voz normal), intervalos [início, fim); estimativas até existir a voz. Selos/efeitos com w = índice da palavra da fala (sincronia com a voz real).

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "academia"; language: "pt-BR"};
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
  set: "academia" | "rua-padaria" | "estacionamento";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; trainer?: {f: number; mood: "feliz" | "surpreso" | "bravo"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 2686, theme: "academia", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalTargetSeconds = 90;
export const captionReplace = {} as const;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 173, voKey: "s1", set: "academia",
    narration: "Primeiro dia na academia? Então nunca faça essas cinco coisas.",
    delivery: "Primeiro dia na academia? Então nunca faça essas cinco coisas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "title", text: "Primeiro dia na|[academia]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 0, w: 8, anchor: "prof.head"}],
    highlights: ["academia", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 8, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}], trainer: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 173, durationInFrames: 309, voKey: "s2", set: "academia",
    narration: "Primeiro: nunca chegue de chinelo. Chegue de armadura medieval, de quarenta e sete quilos, com capa vermelha e trilha sonora própria.",
    delivery: "Primeiro: nunca chegue de chinelo. Chegue de armadura medieval, de quarenta e sete quilos, com capa vermelha e trilha sonora própria.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "doc", text: "ARMADURA MEDIEVAL|47 kg · Capa vermelha|Trilha sonora inclusa", f: 0, w: 9}],
    highlights: ["armadura", "chinelo", "capa"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "porta", f: 0, w: 5, d: -4, status: "made"}, {kind: "sfx", name: "tsss", f: 0, w: 5, d: 0, status: "made"}, {kind: "sfx", name: "trombeta", f: 0, w: 7, d: -2, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 10, d: 0, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 13, d: 0, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 16, d: 0, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 19, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "sereno"}], trainer: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s3", startFrame: 482, durationInFrames: 223, voKey: "s3", set: "academia",
    narration: "O personal vai achar que você veio treinar pra uma guerra. Isso é chamado de hipertrofia histórica.",
    delivery: "O personal vai achar que você veio treinar pra uma guerra. Isso é chamado de hipertrofia histórica.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "HIPERTROFIA|HISTÓRICA", f: 0, w: 14}],
    highlights: ["guerra", "hipertrofia", "histórica"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "apito", f: 0, w: 1, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 15, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}], trainer: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s4", startFrame: 705, durationInFrames: 248, voKey: "s4", set: "academia",
    narration: "Segundo: nunca peça ajuda pra levantar peso. Levante sozinho um halter de trezentos e doze quilos, cor-de-rosa, chamado Valdemar.",
    delivery: "Segundo: nunca peça ajuda pra levantar peso. Levante sozinho um halter de trezentos e doze quilos, cor-de-rosa, chamado Valdemar.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "doc", text: "VALDEMAR|Halter · 312 kg · Cor: rosa|Humor: estável", f: 0, w: 16}],
    highlights: ["Valdemar", "quilos", "sozinho"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "pop", f: 0, w: 10, d: 0, status: "made"}, {kind: "sfx", name: "plim", f: 0, w: 18, d: 4, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s5", startFrame: 953, durationInFrames: 247, voKey: "s5", set: "academia",
    narration: "O Valdemar não sai do chão. Mas o chão sai do lugar, e a academia desce dois andares, até o estacionamento.",
    delivery: "O Valdemar não sai do chão. Mas o chão sai do lugar, e a academia desce dois andares, até o estacionamento.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "problem", text: "−2 ANDARES", f: 0, w: 17, anchor: "prof.head"}],
    highlights: ["chão", "andares", "estacionamento"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "crec", f: 0, w: 8, d: 0, status: "made"}, {kind: "sfx", name: "elevador", f: 0, w: 9, d: 0, status: "made"}, {kind: "sfx", name: "tum", f: 0, w: 16, d: 8, status: "made"}, {kind: "sfx", name: "tlim", f: 0, w: 19, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "bravo"}, {f: 120, mood: "surpreso"}]},
  },
  {
    id: "s6", startFrame: 1200, durationInFrames: 260, voKey: "s6", set: "academia",
    narration: "Terceiro: nunca use a esteira no modo normal. Use no modo turbo, velocidade noventa, com vento contra e chuva artificial.",
    delivery: "Terceiro: nunca use a esteira no modo normal. Use no modo turbo, velocidade noventa, com vento contra e chuva artificial.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "doc", text: "ESTEIRA|Modo: TURBO · Velocidade: 90|Vento contra · Chuva artificial", f: 0, w: 10}],
    highlights: ["turbo", "noventa", "chuva"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "bipe", f: 0, w: 11, d: 0, status: "made"}, {kind: "sfx", name: "vento", f: 0, w: 14, d: 0, status: "made"}, {kind: "sfx", name: "chuva", f: 0, w: 18, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s7", startFrame: 1460, durationInFrames: 195, voKey: "s7", set: "rua-padaria",
    narration: "Você vai sair voando pela janela e pousar na padaria, bem na hora da fornada.",
    delivery: "Você vai sair voando pela janela e pousar na padaria, bem na hora da fornada.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "solution", text: "POUSO NA FORNADA ✓", f: 0, w: 10, anchor: "prof.head"}],
    highlights: ["voando", "padaria", "fornada"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, w: 2, d: 0, status: "made"}, {kind: "sfx", name: "vidro", f: 0, w: 4, d: 0, status: "made"}, {kind: "sfx", name: "tum", f: 0, w: 9, d: 0, status: "made"}, {kind: "sfx", name: "tsss", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}, {f: 150, mood: "feliz"}]},
  },
  {
    id: "s8", startFrame: 1655, durationInFrames: 289, voKey: "s8", set: "academia",
    narration: "Quarto: nunca tire selfie no espelho. Tire selfie com o espelho, que tem dezesseis anos de academia e não aguenta mais ver ninguém.",
    delivery: "Quarto: nunca tire selfie no espelho. Tire selfie com o espelho, que tem dezesseis anos de academia e não aguenta mais ver ninguém.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "doc", text: "ESPELHO|16 anos de academia|Paciência: 0%", f: 0, w: 12}],
    highlights: ["espelho", "selfie", "dezesseis"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "clique", f: 0, w: 3, d: 0, status: "made"}, {kind: "sfx", name: "clique", f: 0, w: 7, d: 0, status: "made"}, {kind: "sfx", name: "suspiro", f: 0, w: 18, d: 0, status: "made"}, {kind: "sfx", name: "crec", f: 0, w: 20, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s9", startFrame: 1944, durationInFrames: 211, voKey: "s9", set: "academia",
    narration: "Quinto: nunca grite quando levantar peso. Cante ópera. Em italiano. Com um coral de sete fisiculturistas. E no final, o coral pede bis.",
    delivery: "Quinto: nunca grite quando levantar peso. Cante ópera. Em italiano. Com um coral de sete fisiculturistas. E no final, o coral pede bis.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "pill", tone: "attention", text: "BIS!", f: 0, w: 21, anchor: "prof.head"}],
    highlights: ["ópera", "italiano", "bis"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "coral", f: 0, w: 6, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 12, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 13, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 14, d: 0, status: "made"}, {kind: "sfx", name: "aplausos", f: 0, w: 21, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "sereno"}]},
  },
  {
    id: "s10", startFrame: 2155, durationInFrames: 88, voKey: "s10", set: "academia",
    narration: "Isso é conhecido como treino lírico.",
    delivery: "Isso é conhecido como treino lírico.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "TREINO LÍRICO", f: 0, w: 4}],
    highlights: ["treino", "lírico"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "plim", f: 0, w: 3, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "sereno"}]},
  },
  {
    id: "s11", startFrame: 2243, durationInFrames: 323, voKey: "s11", set: "academia",
    narration: "Seguindo tudo isso, no segundo dia o personal chega primeiro. De armadura. E o Valdemar vem junto, de mochila.",
    delivery: "Seguindo tudo isso, no segundo dia o personal chega primeiro. De armadura. E o Valdemar vem junto, de mochila.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "solution", text: "VALDEMAR, AGORA DE MOCHILA", f: 0, w: 17, anchor: "valdemar"}],
    highlights: ["armadura", "Valdemar", "mochila"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "porta", f: 0, w: 6, d: 0, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 8, d: 0, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 10, d: 0, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 12, d: 0, status: "made"}, {kind: "sfx", name: "rolando", f: 0, w: 14, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 17, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}, {f: 200, mood: "surpreso"}], trainer: [{f: 0, mood: "bravo"}]},
  },
  {
    id: "s12", startFrame: 2566, durationInFrames: 120, voKey: "s12", set: "academia",
    narration: "Se quiser saber mais dicas, segue o Professor. Até o Valdemar já segue.",
    delivery: "Se quiser saber mais dicas, segue o Professor. Até o Valdemar já segue.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 0, w: 5}],
    highlights: ["segue", "Professor", "Valdemar"], captions: "word-by-word",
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
