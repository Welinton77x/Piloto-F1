// Plano de cenas v2 — "Perdeu o controle remoto pela primeira vez? Então nunca faça essas 5 coisas" (APROVADO 2026-12-05; sem fichas na tela)
// Câmera, objetos e animações detalhados na tabela do roteiro; aqui ficam falas, tempos, selos, destaques e expressões.
// Frames a 30 fps (voz normal), intervalos [início, fim); estimativas até existir a voz. Selos/efeitos com w = índice da palavra da fala (sincronia com a voz real).

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "controle"; language: "pt-BR"};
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
  set: "sala" | "almofadistao" | "fazenda" | "cozinha";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; bride?: {f: number; mood: "feliz" | "surpreso" | "bravo"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 0, theme: "controle", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.15;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 0, voKey: "s1", set: "sala",
    narration: "Perdeu o controle remoto pela primeira vez? Então nunca faça essas cinco coisas.",
    delivery: "Perdeu o controle remoto pela primeira vez? Então nunca faça essas cinco coisas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "title", text: "Perdeu o|[controle]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 0, w: 11, anchor: "prof.head"}], highlights: ["controle", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 0, durationInFrames: 0, voKey: "s2", set: "sala",
    narration: "Primeiro: eu sei que ele sempre está no sofá. Mas nunca enfie o braço inteiro entre as almofadas.",
    delivery: "Primeiro: eu sei que ele sempre está no sofá. Mas nunca enfie o braço inteiro entre as almofadas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}], highlights: ["sofá", "braço", "almofadas"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "puf", f: 0, w: 11, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s3", startFrame: 0, durationInFrames: 0, voKey: "s3", set: "almofadistao",
    narration: "Lá embaixo existe um país chamado Almofadistão, e eles vão te cobrar pedágio em farelo de biscoito.",
    delivery: "Lá embaixo existe um país chamado Almofadistão, e eles vão te cobrar pedágio em farelo de biscoito.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "ALMOFADISTÃO", f: 0, w: 6}], highlights: ["Almofadistão", "pedágio", "biscoito"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, w: 0, d: 0, status: "made"}, {kind: "sfx", name: "apito", f: 0, w: 11, d: 0, status: "made"}, {kind: "sfx", name: "crec", f: 0, w: 14, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s4", startFrame: 0, durationInFrames: 0, voKey: "s4", set: "sala",
    narration: "Segundo: eu sei que é mais rápido. Mas nunca chame o controle pelo nome.",
    delivery: "Segundo: eu sei que é mais rápido. Mas nunca chame o controle pelo nome.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "pill", tone: "problem", text: "CONTROLEEE!", f: 0, w: 9, anchor: "prof.head"}], highlights: ["controle", "nome"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tum", f: 0, w: 9, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s5", startFrame: 0, durationInFrames: 0, voKey: "s5", set: "fazenda",
    narration: "Ele responde, liga a TV sozinho e muda o canal da sua vida pra novela das seis. Agora você mora numa fazenda e tem um irmão gêmeo malvado.",
    delivery: "Ele responde, liga a TV sozinho e muda o canal da sua vida pra novela das seis. Agora você mora numa fazenda e tem um irmão gêmeo malvado.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "IRMÃO GÊMEO|MALVADO", f: 0, w: 25}], highlights: ["TV", "novela", "fazenda", "malvado"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "bipe", f: 0, w: 2, d: 0, status: "made"}, {kind: "sfx", name: "plim", f: 0, w: 7, d: 0, status: "made"}, {kind: "sfx", name: "violao", f: 0, w: 17, d: 0, status: "made", len: 120}, {kind: "sfx", name: "trovao", f: 0, w: 26, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s6", startFrame: 0, durationInFrames: 0, voKey: "s6", set: "cozinha",
    narration: "Terceiro: eu sei que a pilha acabou. Mas nunca pegue as pilhas do relógio da cozinha.",
    delivery: "Terceiro: eu sei que a pilha acabou. Mas nunca pegue as pilhas do relógio da cozinha.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}], highlights: ["pilhas", "relógio"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tiquetaque", f: 0, w: 0, d: 0, status: "made", len: 150}, {kind: "sfx", name: "tlec", f: 0, w: 9, d: 0, status: "made"}, {kind: "sfx", name: "tlec", f: 0, w: 9, d: 4, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s7", startFrame: 0, durationInFrames: 0, voKey: "s7", set: "cozinha",
    narration: "O tempo para, a sua casa fica presa nas três da tarde, e o café nunca mais esfria.",
    delivery: "O tempo para, a sua casa fica presa nas três da tarde, e o café nunca mais esfria.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "TRÊS DA TARDE|PRA SEMPRE", f: 0, w: 9}], highlights: ["tempo", "três", "café"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whooshlento", f: 0, w: 1, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s8", startFrame: 0, durationInFrames: 0, voKey: "s8", set: "cozinha",
    narration: "Quarto: eu sei que o celular vira controle. Mas nunca aponte o celular pra geladeira.",
    delivery: "Quarto: eu sei que o celular vira controle. Mas nunca aponte o celular pra geladeira.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}], highlights: ["celular", "geladeira"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "bipe", f: 0, w: 10, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s9", startFrame: 0, durationInFrames: 0, voKey: "s9", set: "cozinha",
    narration: "Ela muda de canal, vira freezer, e a pizza que você esqueceu em dois mil e vinte e um sai de lá com bigode e título de eleitor.",
    delivery: "Ela muda de canal, vira freezer, e a pizza que você esqueceu em dois mil e vinte e um sai de lá com bigode e título de eleitor.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "PIZZA|DE 2021", f: 0, w: 23}], highlights: ["freezer", "pizza", "bigode", "eleitor"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tlim", f: 0, w: 1, d: 0, status: "made"}, {kind: "sfx", name: "vento", f: 0, w: 4, d: 0, status: "made"}, {kind: "sfx", name: "porta", f: 0, w: 8, d: 0, status: "made"}, {kind: "sfx", name: "passinhos", f: 0, w: 12, d: 0, status: "made", len: 90}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s10", startFrame: 0, durationInFrames: 0, voKey: "s10", set: "sala",
    narration: "Quinto: eu sei que você quer muito achar. Mas nunca pergunte pra meia sem par.",
    delivery: "Quinto: eu sei que você quer muito achar. Mas nunca pergunte pra meia sem par.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "board", text: "MEIA SEM PAR", f: 0, w: 12}], highlights: ["achar", "meia"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "pop", f: 0, w: 12, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s11", startFrame: 0, durationInFrames: 0, voKey: "s11", set: "sala",
    narration: "Ela sabe onde está tudo, mas cobra em dignidade. E dignidade não volta, nem apertando o voltar.",
    delivery: "Ela sabe onde está tudo, mas cobra em dignidade. E dignidade não volta, nem apertando o voltar.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "fx", text: "✖", f: 0, w: 16, anchor: "prof.head"}], highlights: ["dignidade", "voltar"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "papel", f: 0, w: 8, d: 0, status: "made"}, {kind: "sfx", name: "tum", f: 0, w: 11, d: 0, status: "made"}, {kind: "sfx", name: "clique", f: 0, w: 14, d: 0, status: "made"}, {kind: "sfx", name: "bipe", f: 0, w: 16, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s12", startFrame: 0, durationInFrames: 0, voKey: "s12", set: "sala",
    narration: "E o controle? Estava na sua mão o tempo todo.",
    delivery: "E o controle? Estava na sua mão o tempo todo.",
    camera: [], objects: [], animations: [],
    badges: [], highlights: ["controle", "mão"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tlim", f: 0, w: 6, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s13", startFrame: 0, durationInFrames: 0, voKey: "s13", set: "sala",
    narration: "Se quiser saber mais dicas, segue o Professor. Até a meia sem par já segue.",
    delivery: "Se quiser saber mais dicas, segue o Professor. Até a meia sem par já segue.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 0, w: 5}], highlights: ["segue", "Professor", "meia"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "plim", f: 0, w: 5, d: 0, status: "made"}, {kind: "sfx", name: "pop", f: 0, w: 10, d: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
];
