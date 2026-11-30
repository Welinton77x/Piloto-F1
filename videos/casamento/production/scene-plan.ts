// Plano de cenas v1 — "Vai num casamento pela primeira vez? Então nunca faça essas 5 coisas" (AGUARDANDO APROVAÇÃO)
// Câmera, objetos e animações detalhados na tabela do roteiro; aqui ficam falas, tempos, selos, destaques e expressões.
// Frames a 30 fps (voz normal), intervalos [início, fim); estimativas até existir a voz. Selos/efeitos com w = índice da palavra da fala (sincronia com a voz real).

export type VideoConfig = {width: number; height: number; fps: number; durationInFrames: number; theme: "casamento"; language: "pt-BR"};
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
  set: "igreja" | "ceu" | "praia";
  camera: CameraKey[];
  objects: SceneObject[];
  animations: Animation[];
  badges: Badge[];
  highlights: string[];
  captions: "word-by-word";
  audioCues: AudioCue[];
  moods: {prof: {f: number; mood: Mood}[]; bride?: {f: number; mood: "feliz" | "surpreso" | "bravo"}[]};
};

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 3660, theme: "casamento", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalSpeed = 1.15;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 162, voKey: "s1", set: "igreja",
    narration: "Vai num casamento pela primeira vez? Então nunca faça essas cinco coisas.",
    delivery: "Vai num casamento pela primeira vez? Então nunca faça essas cinco coisas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "title", text: "Vai num|[casamento]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 0, w: 10, anchor: "prof.head"}],
    highlights: ["casamento", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 162, durationInFrames: 346, voKey: "s2", set: "igreja",
    narration: "Primeiro: eu sei que a fila do bolo é grande. Mas nunca chegue de paraquedas de nove cores, com um bolo de quatorze andares amarrado nas costas.",
    delivery: "Primeiro: eu sei que a fila do bolo é grande. Mas nunca chegue de paraquedas de nove cores, com um bolo de quatorze andares amarrado nas costas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "doc", text: "PARAQUEDAS|9 cores · 14 andares de bolo|Peso do bolo: 86 kg", f: 0, w: 16}],
    highlights: ["paraquedas", "bolo", "quatorze"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s3", startFrame: 508, durationInFrames: 321, voKey: "s3", set: "igreja",
    narration: "O paraquedas entra pela porta da igreja, desce pelo corredor, e o bolo pousa bem no lugar do noivo. Isso é chamado de confeitaria matrimonial.",
    delivery: "O paraquedas entra pela porta da igreja, desce pelo corredor, e o bolo pousa bem no lugar do noivo. Isso é chamado de confeitaria matrimonial.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "CONFEITARIA|MATRIMONIAL", f: 0, w: 20}],
    highlights: ["porta", "noivo", "confeitaria", "matrimonial"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s4", startFrame: 829, durationInFrames: 370, voKey: "s4", set: "igreja",
    narration: "Segundo: eu sei que você quer ver a noiva de perto. Mas nunca suba no lustre de cristal de trezentos quilos, com cento e oito lâmpadas, pra tirar foto.",
    delivery: "Segundo: eu sei que você quer ver a noiva de perto. Mas nunca suba no lustre de cristal de trezentos quilos, com cento e oito lâmpadas, pra tirar foto.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "doc", text: "LUSTRE|Cristal · 300 kg|108 lâmpadas", f: 0, w: 16}],
    highlights: ["lustre", "cristal", "foto"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s5", startFrame: 1199, durationInFrames: 272, voKey: "s5", set: "igreja",
    narration: "O lustre gira, você vira um ventilador de teto, e o véu da noiva sai voando até a torre do sino.",
    delivery: "O lustre gira, você vira um ventilador de teto, e o véu da noiva sai voando até a torre do sino.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "problem", text: "900 RPM", f: 0, w: 5, anchor: "prof.head"}],
    highlights: ["ventilador", "véu", "sino"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s6", startFrame: 1471, durationInFrames: 309, voKey: "s6", set: "igreja",
    narration: "Terceiro: eu sei que a cerimônia é longa. Mas nunca leve uma pipoqueira industrial de sessenta quilos, que estoura quatro mil pipocas por minuto.",
    delivery: "Terceiro: eu sei que a cerimônia é longa. Mas nunca leve uma pipoqueira industrial de sessenta quilos, que estoura quatro mil pipocas por minuto.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "doc", text: "PIPOQUEIRA|60 kg · Industrial|4.000 pipocas por minuto", f: 0, w: 14}],
    highlights: ["pipoqueira", "sessenta", "pipocas"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s7", startFrame: 1780, durationInFrames: 309, voKey: "s7", set: "igreja",
    narration: "A igreja enche de pipoca até o joelho, e os convidados assistem ao casamento como se fosse cinema. Isso é conhecido como liturgia cinematográfica.",
    delivery: "A igreja enche de pipoca até o joelho, e os convidados assistem ao casamento como se fosse cinema. Isso é conhecido como liturgia cinematográfica.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "board", text: "LITURGIA|CINEMATOGRÁFICA", f: 0, w: 20}],
    highlights: ["pipoca", "cinema", "liturgia", "cinematográfica"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s8", startFrame: 2089, durationInFrames: 333, voKey: "s8", set: "igreja",
    narration: "Quarto: eu sei que o buquê é disputado. Mas nunca pegue o buquê com uma rede de pesca de doze metros, lançada do alto do coro.",
    delivery: "Quarto: eu sei que o buquê é disputado. Mas nunca pegue o buquê com uma rede de pesca de doze metros, lançada do alto do coro.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "doc", text: "REDE DE PESCA|12 metros · 80 furos|Lançamento: do coro", f: 0, w: 16}],
    highlights: ["buquê", "rede", "coro"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s9", startFrame: 2422, durationInFrames: 211, voKey: "s9", set: "igreja",
    narration: "Você pega o buquê, os padrinhos e o padre. E a cerimônia continua dentro da rede.",
    delivery: "Você pega o buquê, os padrinhos e o padre. E a cerimônia continua dentro da rede.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "attention", text: "CERIMÔNIA EM ANDAMENTO", f: 0, w: 7, anchor: "priest"}],
    highlights: ["buquê", "padre", "rede"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s10", startFrame: 2633, durationInFrames: 431, voKey: "s10", set: "igreja",
    narration: "Quinto: eu sei que a saída dos noivos tem chuva de arroz. Mas nunca jogue o arroz com um canhão de confete de mil e duzentos quilos, carregado com vinte sacos de arroz agulhinha.",
    delivery: "Quinto: eu sei que a saída dos noivos tem chuva de arroz. Mas nunca jogue o arroz com um canhão de confete de mil e duzentos quilos, carregado com vinte sacos de arroz agulhinha.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "doc", text: "CANHÃO DE CONFETE|1.200 kg|Munição: 20 sacos de arroz", f: 0, w: 16}],
    highlights: ["arroz", "canhão", "agulhinha"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s11", startFrame: 3064, durationInFrames: 174, voKey: "s11", set: "igreja",
    narration: "Os noivos saem voando pela porta, e só param na lua de mel.",
    delivery: "Os noivos saem voando pela porta, e só param na lua de mel.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "solution", text: "LUA DE MEL ✓", f: 0, w: 9, anchor: "bride"}],
    highlights: ["voando", "lua", "mel"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s12", startFrame: 3238, durationInFrames: 248, voKey: "s12", set: "igreja",
    narration: "Seguindo tudo isso, o padre te convida pra ser padrinho do próximo casamento. Mas só se vier de paraquedas.",
    delivery: "Seguindo tudo isso, o padre te convida pra ser padrinho do próximo casamento. Mas só se vier de paraquedas.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "pill", tone: "neutral", text: "CONVITE: PADRINHO", f: 0, w: 7, anchor: "prof.head"}],
    highlights: ["padrinho", "paraquedas"], captions: "word-by-word",
    audioCues: [],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s13", startFrame: 3486, durationInFrames: 174, voKey: "s13", set: "igreja",
    narration: "Se quiser saber mais dicas, segue o Professor. Até o padre já segue.",
    delivery: "Se quiser saber mais dicas, segue o Professor. Até o padre já segue.",
    camera: [], objects: [], animations: [],
    badges: [{kind: "follow", text: "@professorpowerguido", f: 0, w: 5}],
    highlights: ["segue", "Professor", "padre"], captions: "word-by-word",
    audioCues: [],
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
