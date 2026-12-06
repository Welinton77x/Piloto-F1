// Plano de cenas v1 — "Vai ter prova surpresa? Então nunca faça essas 4 coisas" (APROVADO 2026-12-06; sem fichas na tela)
// Câmera, objetos e animações na tabela do roteiro; aqui ficam falas, tempos, selos, destaques e expressões.
// Frames a 30 fps (voz normal). Selos/efeitos com w = índice da palavra da fala (sincronia com a voz real).

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "surpresa"; language: "pt-BR"};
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
  set: "sala";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 0, theme: "surpresa", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.15;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 0, voKey: "s1", set: "sala",
    narration: "Vai ter prova surpresa amanhã, e você não estudou nada? Então nunca faça essas quatro coisas.",
    delivery: "Vai ter prova surpresa amanhã, e você não estudou nada? Então nunca faça essas quatro coisas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "title", text: "Prova surpresa|[sem estudar]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "4 COISAS", f: 0, w: 14, anchor: "prof.head"}], highlights: ["surpresa", "estudou", "quatro"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 14, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 0, durationInFrames: 0, voKey: "s2", set: "sala",
    narration: "Primeiro: eu sei que você quer colar. Mas nunca use um binóculos de teatro, modelo Vigia Dourado de dois metros, para ver a prova do amigo da frente. Isso tem nome: espionagem óptica. O binóculos acha que é um telescópio, aponta para a lua, e a professora vê você cumprimentando a lua. O resto é com você.",
    delivery: "Primeiro: eu sei que você quer colar. Mas nunca use um binóculos de teatro, modelo Vigia Dourado de dois metros, para ver a prova do amigo da frente. Isso tem nome: espionagem óptica. O binóculos acha que é um telescópio, aponta para a lua, e a professora vê você cumprimentando a lua. O resto é com você.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "board", text: "ESPIONAGEM ÓPTICA", f: 0, w: 31}], highlights: ["colar", "binóculos", "lua"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s3", startFrame: 0, durationInFrames: 0, voKey: "s3", set: "sala",
    narration: "Segundo: eu sei que a calculadora quebrou. Mas nunca use um formigueiro como calculadora, com cinco mil formigas enfileiradas em cada conta. Isso tem nome: matemática de fila. A conta de três mais quatro demora uma semana, e a formiga da raiz quadrada pede aumento.",
    delivery: "Segundo: eu sei que a calculadora quebrou. Mas nunca use um formigueiro como calculadora, com cinco mil formigas enfileiradas em cada conta. Isso tem nome: matemática de fila. A conta de três mais quatro demora uma semana, e a formiga da raiz quadrada pede aumento.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "board", text: "MATEMÁTICA DE FILA", f: 0, w: 25}], highlights: ["calculadora", "formigueiro", "aumento"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "plim", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s4", startFrame: 0, durationInFrames: 0, voKey: "s4", set: "sala",
    narration: "Terceiro: eu sei que a cola acabou. Mas nunca use gelatina de morango de sessenta gramas para grudar a folha na carteira. Isso tem nome: colagem comestível. A gelatina atrai o cachorro da escola, que chega, lambe a prova e entrega a sua letra para o diretor.",
    delivery: "Terceiro: eu sei que a cola acabou. Mas nunca use gelatina de morango de sessenta gramas para grudar a folha na carteira. Isso tem nome: colagem comestível. A gelatina atrai o cachorro da escola, que chega, lambe a prova e entrega a sua letra para o diretor.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "board", text: "COLAGEM COMESTÍVEL", f: 0, w: 25}], highlights: ["cola", "gelatina", "cachorro", "diretor"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "croc", f: 0, w: 31, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s5", startFrame: 0, durationInFrames: 0, voKey: "s5", set: "sala",
    narration: "Quarto: eu sei que você está cansado. Mas nunca use o relógio da parede como despertador da prova. Isso tem nome: tempo emprestado. O relógio ganha pernas de pato, sai da parede, sobe no quadro e começa a dar aula de horário para a turma inteira.",
    delivery: "Quarto: eu sei que você está cansado. Mas nunca use o relógio da parede como despertador da prova. Isso tem nome: tempo emprestado. O relógio ganha pernas de pato, sai da parede, sobe no quadro e começa a dar aula de horário para a turma inteira.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "board", text: "TEMPO EMPRESTADO", f: 0, w: 21}], highlights: ["relógio", "pernas", "quadro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "passinhos", f: 0, w: 24, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s6", startFrame: 0, durationInFrames: 0, voKey: "s6", set: "sala",
    narration: "Se quiser saber mais dicas, segue o Professor. Até o formigueiro já segue.",
    delivery: "Se quiser saber mais dicas, segue o Professor. Até o formigueiro já segue.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 0, w: 5}], highlights: ["segue", "Professor", "formigueiro"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
];
