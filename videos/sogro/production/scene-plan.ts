// Plano de cenas v1 — "Vai conhecer o sogro pela primeira vez, então nunca faça essas 5 coisas" (APROVADO 2026-12-06; sem fichas na tela)
// Câmera, objetos e animações detalhados na tabela do roteiro; aqui ficam falas, tempos, selos, destaques e expressões.
// Frames a 30 fps (voz normal), intervalos [início, fim); selos/efeitos com w = índice da palavra da fala (sincronia com a voz real).

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "sogro"; language: "pt-BR"};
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
  delivery: string; // texto enviado à voz
  set: "sala" | "cozinha" | "rua";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 0, theme: "sogro", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.15;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 0, voKey: "s1", set: "sala",
    narration: "Vai conhecer o sogro pela primeira vez, então nunca faça essas cinco coisas.",
    delivery: "Vai conhecer o sogro pela primeira vez, então nunca faça essas cinco coisas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "title", text: "Conhecer o sogro|[pela primeira vez]", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 0, w: 11, anchor: "prof.head"}], highlights: ["sogro", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 0, durationInFrames: 0, voKey: "s2", set: "sala",
    narration: "Nunca aperte a mão dele com força: o sogro vira um saco de batata que ainda não abriu, e o seu braço sai de férias para o interior.",
    delivery: "Nunca aperte a mão dele com força: o sogro vira um saco de batata que ainda não abriu, e o seu braço sai de férias para o interior.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "board", text: "APERTO DE TORNEIRA", f: 0, w: 1}], highlights: ["aperte", "saco", "férias"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tum", f: 0, w: 8, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s3", startFrame: 0, durationInFrames: 0, voKey: "s3", set: "rua",
    narration: "Nunca elogie o bigode dele: ele acha que é um convite, e no dia seguinte você está cortando a grama dele com o cabelo.",
    delivery: "Nunca elogie o bigode dele: ele acha que é um convite, e no dia seguinte você está cortando a grama dele com o cabelo.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "board", text: "CORTE CAPILAR GRAMADO", f: 0, w: 17}], highlights: ["bigode", "convite", "grama"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 0, w: 17, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s4", startFrame: 0, durationInFrames: 0, voKey: "s4", set: "rua",
    narration: "Nunca traga flores de presente: ele planta as flores no seu carro e a sua buzina passa a florescer no sinal.",
    delivery: "Nunca traga flores de presente: ele planta as flores no seu carro e a sua buzina passa a florescer no sinal.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "board", text: "FLORESCIMENTO AUTOMOTIVO", f: 0, w: 18}], highlights: ["flores", "carro", "buzina", "sinal"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "buzina", f: 0, w: 15, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "eureka"}]},
  },
  {
    id: "s5", startFrame: 0, durationInFrames: 0, voKey: "s5", set: "rua",
    narration: "Nunca chame ele de \"senhor\": ele responde \"senhor é o chefe\", e pede que você trabalhe de cavalo no churrasco.",
    delivery: "Nunca chame ele de \"senhor\": ele responde \"senhor é o chefe\", e pede que você trabalhe de cavalo no churrasco.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "board", text: "TROTE DOMINICAL", f: 0, w: 17}], highlights: ["senhor", "chefe", "cavalo", "churrasco"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "passinhos", f: 0, w: 14, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s6", startFrame: 0, durationInFrames: 0, voKey: "s6", set: "cozinha",
    narration: "Nunca fale da sogra na frente dele: a sogra aparece atrás da porta com um pote de feijoada e não sai até você decorar a receita.",
    delivery: "Nunca fale da sogra na frente dele: a sogra aparece atrás da porta com um pote de feijoada e não sai até você decorar a receita.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "board", text: "FEIJOADA PROTOCOLAR", f: 0, w: 17}], highlights: ["sogra", "porta", "feijoada", "receita"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "pop", f: 0, w: 17, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "bravo"}]},
  },
  {
    id: "s7", startFrame: 0, durationInFrames: 0, voKey: "s7", set: "rua",
    narration: "Se quiser saber mais dicas, segue o Professor. Até o sogro já segue.",
    delivery: "Se quiser saber mais dicas, segue o Professor. Até o sogro já segue.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 0, w: 5}], highlights: ["segue", "Professor", "sogro"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
];
