// Plano de cenas v1 — "O despertador não tocou? Então nunca faça essas 4 coisas" (APROVADO 2026-12-06; sem fichas na tela)
// Câmera, objetos e animações detalhados na tabela do roteiro; aqui ficam falas, tempos, selos, destaques e expressões.
// Frames a 30 fps (voz normal), intervalos [início, fim); estimativas até existir a voz. Selos/efeitos com w = índice da palavra da fala (sincronia com a voz real).

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "despertador"; language: "pt-BR"};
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
  set: "quarto" | "banheiro" | "rua" | "escritorio" | "cozinha";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; bride?: {f: number; mood: "feliz" | "surpreso" | "bravo"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 0, theme: "despertador", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.15;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 0, voKey: "s1", set: "quarto",
    narration: "O despertador não tocou? Então nunca faça essas quatro coisas.",
    delivery: "O despertador não tocou? Então nunca faça essas quatro coisas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "title", text: "O despertador|[não tocou]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "4 COISAS", f: 0, w: 8, anchor: "prof.head"}], highlights: ["despertador", "quatro"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 8, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 0, durationInFrames: 0, voKey: "s2", set: "banheiro",
    narration: "Primeiro: eu sei que você está atrasado. Mas nunca escove os dentes com uma escova elétrica de nove mil rotações no modo turbo.",
    delivery: "Primeiro: eu sei que você está atrasado. Mas nunca escove os dentes com uma escova elétrica de nove mil rotações no modo turbo.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "board", text: "MODO TURBO", f: 0, w: 21}], highlights: ["atrasado", "escova", "turbo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aspirador", f: 0, w: 21, d: 0, status: "made", len: 90}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s3", startFrame: 0, durationInFrames: 0, voKey: "s3", set: "rua",
    narration: "Ela decola, atravessa o teto e te leva voando até o trabalho. Você chega na hora, mas de pijama e com espuma até a orelha.",
    delivery: "Ela decola, atravessa o teto e te leva voando até o trabalho. Você chega na hora, mas de pijama e com espuma até a orelha.",
    camera: [], objects: [], animations: [],
    badges: [], highlights: ["decola", "teto", "pijama", "espuma"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, w: 1, d: 0, status: "made"}, {kind: "sfx", name: "crec", f: 0, w: 2, d: 0, status: "made"}, {kind: "sfx", name: "vento", f: 0, w: 7, d: 0, status: "made"}, {kind: "sfx", name: "tum", f: 0, w: 12, d: 10, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s4", startFrame: 0, durationInFrames: 0, voKey: "s4", set: "cozinha",
    narration: "Segundo: eu sei que o café demora. Mas nunca peça pra cafeteira acelerar.",
    delivery: "Segundo: eu sei que o café demora. Mas nunca peça pra cafeteira acelerar.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}], highlights: ["café", "cafeteira", "acelerar"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tsss", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s5", startFrame: 0, durationInFrames: 0, voKey: "s5", set: "rua",
    narration: "Ela entende errado, vira uma cafeteira de corrida de seiscentos cavalos e sai buzinando pela rua, com o seu café dentro.",
    delivery: "Ela entende errado, vira uma cafeteira de corrida de seiscentos cavalos e sai buzinando pela rua, com o seu café dentro.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "CAFETEIRA|DE CORRIDA", f: 0, w: 5}], highlights: ["corrida", "seiscentos", "buzinando"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 0, w: 3, d: 0, status: "made", len: 90}, {kind: "sfx", name: "buzina", f: 0, w: 13, d: 0, status: "made"}, {kind: "sfx", name: "buzina", f: 0, w: 13, d: 12, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s6", startFrame: 0, durationInFrames: 0, voKey: "s6", set: "quarto",
    narration: "Terceiro: eu sei que você não acha a outra meia. Mas nunca use uma fatia de pão de forma no lugar dela.",
    delivery: "Terceiro: eu sei que você não acha a outra meia. Mas nunca use uma fatia de pão de forma no lugar dela.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "board", text: "PÃO DE FORMA", f: 0, w: 16}], highlights: ["meia", "pão", "forma"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "pop", f: 0, w: 12, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s7", startFrame: 0, durationInFrames: 0, voKey: "s7", set: "escritorio",
    narration: "Os pombos te seguem até o escritório, e na reunião o seu chefe é substituído por um pombo de gravata.",
    delivery: "Os pombos te seguem até o escritório, e na reunião o seu chefe é substituído por um pombo de gravata.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "POMBO DE|GRAVATA", f: 0, w: 17}], highlights: ["pombos", "reunião", "pombo", "gravata"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "passinhos", f: 0, w: 0, d: 0, status: "made", len: 80}, {kind: "sfx", name: "plim", f: 0, w: 17, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s8", startFrame: 0, durationInFrames: 0, voKey: "s8", set: "quarto",
    narration: "Quarto: eu sei que a culpa é do despertador. Mas nunca brigue com ele.",
    delivery: "Quarto: eu sei que a culpa é do despertador. Mas nunca brigue com ele.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}], highlights: ["culpa", "despertador", "brigue"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tum", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s9", startFrame: 0, durationInFrames: 0, voKey: "s9", set: "rua",
    narration: "Ele fica magoado, faz as malas e vai morar com o galo do vizinho. Agora quem te acorda é o galo, às três da manhã, cantando sertanejo.",
    delivery: "Ele fica magoado, faz as malas e vai morar com o galo do vizinho. Agora quem te acorda é o galo, às três da manhã, cantando sertanejo.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "GALO|SERTANEJO", f: 0, w: 25}], highlights: ["magoado", "malas", "galo", "sertanejo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "suspiro", f: 0, w: 1, d: 0, status: "made"}, {kind: "sfx", name: "passinhos", f: 0, w: 7, d: 0, status: "made", len: 80}, {kind: "sfx", name: "violao", f: 0, w: 25, d: 0, status: "made", len: 120}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s10", startFrame: 0, durationInFrames: 0, voKey: "s10", set: "rua",
    narration: "Se quiser saber mais dicas, segue o Professor. Até o galo já segue.",
    delivery: "Se quiser saber mais dicas, segue o Professor. Até o galo já segue.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 0, w: 5}], highlights: ["segue", "Professor", "galo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "plim", f: 0, w: 5, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 10, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
];
