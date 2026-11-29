// Plano de cenas v4 (1:30; absurdo por especificidade) — "Vai sair com a namorada pela primeira vez? Então nunca faça essas 5 coisas" (AGUARDANDO APROVAÇÃO)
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

export const videoConfig: VideoConfig = {width: 1080, height: 1920, fps: 30, durationInFrames: 3155, theme: "encontro", language: "pt-BR"};
export const tts = {provider: "elevenlabs", voiceName: "Will - Deep", voiceId: "CstacWqMhJQlnfLPxRG4", model: "eleven_v4", settings: {stability: 0.5, similarity_boost: 0.75}} as const;
export const finalTargetSeconds = 90; // acelerar no fim (entre 1,1× e 1,17×) para fechar 1:30
export const captionReplace = {"três mil": "3000", "quatro mil": "4000"} as const;

export const scenes: ScenePlan[] = [
  {
    id: "s1", startFrame: 0, durationInFrames: 231, voKey: "s1", set: "rua",
    narration: "Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas.",
    delivery: "Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas.",
    camera: [{f: 0, target: [0, 2.8, 1.0], radius: 20, az: -8, el: 10}, {f: 231, target: [0, 3.0, 1.0], radius: 12, az: 6, el: 8}],
    objects: [{id: "street", kind: "rua-com-fachada"}, {id: "prof", kind: "professor"}],
    animations: [],
    badges: [{kind: "title", text: "Vai sair com a|[namorada]?", f: 0, out: 95}, {kind: "counter", tone: "neutral", text: "5 COISAS", f: 110}],
    highlights: ["namorada", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "music", name: "trilha", f: 0, status: "made"}, {kind: "sfx", name: "pop", f: 110, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s2", startFrame: 231, durationInFrames: 269, voKey: "s2", set: "rua",
    narration: "Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora 3000, com buzina de navio.",
    delivery: "Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora três mil, com buzina de navio.",
    camera: [{f: 0, target: [3, 3.0, 1.0], radius: 26, az: 14, el: 12}, {f: 269, target: [2, 3.4, 1.0], radius: 22, az: -6, el: 12}],
    objects: [{id: "excavator", kind: "escavadeira-amarela"}, {id: "mailbox", kind: "caixa-de-correio"}],
    animations: [],
    badges: [{kind: "dica", text: "NUNCA #1", f: 0}, {kind: "doc", text: "CAVADORA 3000|Cor: amarela · Peso: 32 toneladas|Buzina: de navio", f: 150}],
    highlights: ["escavadeira", "toneladas", "navio"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 20, status: "planned"}, {kind: "sfx", name: "amassado", f: 130, status: "planned"}, {kind: "sfx", name: "buzinanavio", f: 240, status: "planned"}, {kind: "sfx", name: "plim", f: 150, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s3", startFrame: 500, durationInFrames: 208, voKey: "s3", set: "rua",
    narration: "Ela vai achar que você veio cavar um relacionamento. Isso é chamado de terraplanagem afetiva.",
    delivery: "Ela vai achar que você veio cavar um relacionamento. Isso é chamado de terraplanagem afetiva.",
    camera: [{f: 0, target: [1.5, 3.0, 1.4], radius: 13, az: 0, el: 8}, {f: 208, target: [1.5, 3.4, 1.4], radius: 16, az: 6, el: 10}],
    objects: [{id: "dirtHeart", kind: "coracao-de-terra"}],
    animations: [],
    badges: [{kind: "board", text: "TERRAPLANAGEM|AFETIVA", f: 120}],
    highlights: ["cavar", "terraplanagem", "afetiva"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aaah", f: 120, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s4", startFrame: 708, durationInFrames: 269, voKey: "s4", set: "rua",
    narration: "Segundo: nunca leve flores. Leve cento e quarenta e sete rosas, entregues por um helicóptero, com três pilotos cantando sertanejo.",
    delivery: "Segundo: nunca leve flores. Leve cento e quarenta e sete rosas, entregues por um helicóptero, com três pilotos cantando sertanejo.",
    camera: [{f: 0, target: [0.5, 5.0, 1.0], radius: 24, az: -10, el: 6}, {f: 269, target: [0.5, 4.6, 1.0], radius: 20, az: 8, el: 8}],
    objects: [{id: "heli", kind: "helicoptero"}, {id: "roseNet", kind: "rede-de-rosas"}, {id: "roses", kind: "rosas-caindo-40"}],
    animations: [],
    badges: [{kind: "dica", text: "NUNCA #2", f: 0}, {kind: "doc", text: "ENTREGA|147 rosas · 1 helicóptero|3 pilotos cantando", f: 150}],
    highlights: ["rosas", "helicóptero", "sertanejo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "helice", f: 10, status: "planned"}, {kind: "sfx", name: "violao", f: 210, status: "planned"}, {kind: "sfx", name: "plim", f: 150, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s5", startFrame: 977, durationInFrames: 159, voKey: "s5", set: "rua",
    narration: "O vento leva embora três varais e a peruca do vizinho.",
    delivery: "O vento leva embora três varais e a peruca do vizinho.",
    camera: [{f: 0, target: [-2.5, 4.0, 0], radius: 16, az: -20, el: 8}, {f: 159, target: [-3.0, 4.2, 0], radius: 14, az: -30, el: 8}],
    objects: [{id: "clotheslines", kind: "varais-com-roupas"}, {id: "neighbor", kind: "vizinho-na-janela"}, {id: "wig", kind: "peruca"}],
    animations: [],
    badges: [{kind: "pill", tone: "attention", text: "3 VARAIS + 1 PERUCA", f: 60, anchor: "neighbor"}],
    highlights: ["varais", "peruca", "vizinho"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "vento", f: 0, status: "planned"}, {kind: "sfx", name: "pop", f: 60, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s6", startFrame: 1136, durationInFrames: 244, voKey: "s6", set: "restaurante",
    narration: "Terceiro: no restaurante, nunca peça lagosta. Muito menos uma de noventa quilos, chamada Roberto, viva e querendo conversar.",
    delivery: "Terceiro: no restaurante, nunca peça lagosta. Muito menos uma de noventa quilos, chamada Roberto, viva e querendo conversar.",
    camera: [{f: 0, target: [0, 2.6, 0], radius: 16, az: 8, el: 12}, {f: 244, target: [0, 2.8, 0], radius: 13, az: -6, el: 12}],
    objects: [{id: "table", kind: "mesa-restaurante"}, {id: "waiter", kind: "garcom"}, {id: "roberto", kind: "lagosta-gigante-com-cracha"}],
    animations: [],
    badges: [{kind: "dica", text: "NUNCA #3", f: 0}, {kind: "pill", tone: "attention", text: "ROBERTO, 90 KG", f: 150, anchor: "roberto"}],
    highlights: ["Roberto", "conversar", "lagosta"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "planned"}, {kind: "sfx", name: "tum", f: 130, status: "planned"}, {kind: "sfx", name: "pop", f: 150, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}, {f: 130, mood: "surpreso"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s7", startFrame: 1380, durationInFrames: 208, voKey: "s7", set: "restaurante",
    narration: "O Roberto passa quarenta minutos mostrando fotos das férias no fundo do mar. Todas desfocadas.",
    delivery: "O Roberto passa quarenta minutos mostrando fotos das férias no fundo do mar. Todas desfocadas.",
    camera: [{f: 0, target: [0.8, 3.0, 0], radius: 9, az: -10, el: 6}, {f: 208, target: [0.6, 3.0, 0], radius: 10, az: 4, el: 6}],
    objects: [{id: "tablet", kind: "tablet-com-fotos-borradas"}, {id: "wallClock", kind: "relogio-de-parede"}],
    animations: [],
    badges: [{kind: "doc", text: "ÁLBUM|Férias no fundo do mar|312 fotos · 0 em foco", f: 120}],
    highlights: ["férias", "desfocadas", "quarenta"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "clique", f: 30, status: "planned"}, {kind: "sfx", name: "clique", f: 60, status: "planned"}, {kind: "sfx", name: "clique", f: 90, status: "planned"}, {kind: "sfx", name: "plim", f: 120, status: "planned"}],
    moods: {prof: [{f: 0, mood: "sereno"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s8", startFrame: 1588, durationInFrames: 293, voKey: "s8", set: "restaurante",
    narration: "Quarto: nunca pague com cartão. Pague com quatro mil moedas de cinco centavos, contadas uma por uma, em voz alta, pelo garçom.",
    delivery: "Quarto: nunca pague com cartão. Pague com quatro mil moedas de cinco centavos, contadas uma por uma, em voz alta, pelo garçom.",
    camera: [{f: 0, target: [0.6, 2.6, 0], radius: 12, az: -8, el: 18}, {f: 293, target: [0.6, 2.6, 0], radius: 10, az: 6, el: 16}],
    objects: [{id: "coins", kind: "montanha-de-moedas"}, {id: "counter", kind: "contador"}],
    animations: [],
    badges: [{kind: "dica", text: "NUNCA #4", f: 0}, {kind: "counter", tone: "neutral", text: "{n} MOEDAS CONTADAS", f: 170}],
    highlights: ["moedas", "centavos", "garçom"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "planned"}, {kind: "sfx", name: "moedas", f: 70, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s9", startFrame: 1881, durationInFrames: 171, voKey: "s9", set: "restaurante",
    narration: "A contagem dura três horas e meia. No final, faltam cinco centavos.",
    delivery: "A contagem dura três horas e meia. No final, faltam cinco centavos.",
    camera: [{f: 0, target: [0, 2.8, -0.5], radius: 16, az: 0, el: 14}, {f: 171, target: [0, 2.8, -0.5], radius: 14, az: 8, el: 14}],
    objects: [{id: "wallClock", kind: "relogio-de-parede"}, {id: "chairsUp", kind: "cadeiras-nas-mesas"}],
    animations: [],
    badges: [{kind: "pill", tone: "problem", text: "FALTAM R$ 0,05", f: 110, anchor: "waiter.head"}],
    highlights: ["três", "horas", "cinco"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "tiquetaque", f: 0, status: "planned"}, {kind: "sfx", name: "pop", f: 110, status: "planned"}],
    moods: {prof: [{f: 0, mood: "surpreso"}], gf: [{f: 0, mood: "bravo"}]},
  },
  {
    id: "s10", startFrame: 2052, durationInFrames: 293, voKey: "s10", set: "rua",
    narration: "Quinto: nunca se despeça com um beijo. Use um aperto de mão, um cartão de visita e um contrato de dezessete páginas.",
    delivery: "Quinto: nunca se despeça com um beijo. Use um aperto de mão, um cartão de visita e um contrato de dezessete páginas.",
    camera: [{f: 0, target: [0.4, 2.8, 1.4], radius: 11, az: 0, el: 6}, {f: 293, target: [0.4, 2.4, 1.4], radius: 12, az: 8, el: 10}],
    objects: [{id: "card", kind: "cartao-de-visita"}, {id: "contract", kind: "contrato-17-paginas"}],
    animations: [],
    badges: [{kind: "dica", text: "NUNCA #5", f: 0}, {kind: "doc", text: "CONTRATO|17 páginas · Papel timbrado|Assine aqui ✍", f: 230}],
    highlights: ["contrato", "dezessete", "beijo"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "whoosh", f: 0, status: "planned"}, {kind: "sfx", name: "papel", f: 210, status: "planned"}, {kind: "sfx", name: "plim", f: 230, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "surpreso"}]},
  },
  {
    id: "s11", startFrame: 2345, durationInFrames: 171, voKey: "s11", set: "rua",
    narration: "A cláusula sete exige ata, crachá e coffee break no segundo encontro.",
    delivery: "A cláusula sete exige ata, crachá e coffee break no segundo encontro.",
    camera: [{f: 0, target: [0.4, 2.8, 1.4], radius: 9, az: 6, el: 6}, {f: 171, target: [0.4, 2.8, 1.4], radius: 8, az: 0, el: 6}],
    objects: [{id: "badgeLanyard", kind: "cracha"}, {id: "coffeeTray", kind: "bandeja-coffee-break"}],
    animations: [],
    badges: [{kind: "doc", text: "CLÁUSULA 7|Ata · Crachá · Coffee break|(obrigatório no 2º encontro)", f: 30}],
    highlights: ["cláusula", "crachá", "coffee"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "plim", f: 30, status: "planned"}, {kind: "sfx", name: "pop", f: 80, status: "planned"}, {kind: "sfx", name: "pop", f: 110, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "bravo"}]},
  },
  {
    id: "s12", startFrame: 2516, durationInFrames: 109, voKey: "s12", set: "rua",
    narration: "Isso é conhecido como encontro corporativo.",
    delivery: "Isso é conhecido como encontro corporativo.",
    camera: [{f: 0, target: [0.4, 2.6, 1.4], radius: 13, az: -6, el: 8}, {f: 109, target: [0.4, 2.6, 1.4], radius: 15, az: 6, el: 10}],
    objects: [],
    animations: [],
    badges: [{kind: "board", text: "ENCONTRO|CORPORATIVO", f: 30}],
    highlights: ["corporativo", "encontro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "aaah", f: 28, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}], gf: [{f: 0, mood: "bravo"}]},
  },
  {
    id: "s13", startFrame: 2625, durationInFrames: 269, voKey: "s13", set: "rua-prof",
    narration: "Mas siga tudo isso, e no segundo encontro ela chega primeiro. De escavadeira rosa, de quarenta toneladas, modelo Cavadora 4000.",
    delivery: "Mas siga tudo isso, e no segundo encontro ela chega primeiro. De escavadeira rosa, de quarenta toneladas, modelo Cavadora quatro mil.",
    camera: [{f: 0, target: [3, 3.2, 1.0], radius: 28, az: -12, el: 12}, {f: 269, target: [2, 3.4, 1.0], radius: 24, az: 6, el: 12}],
    objects: [{id: "excavatorPink", kind: "escavadeira-rosa"}, {id: "profHouse", kind: "fachada-do-professor"}],
    animations: [],
    badges: [{kind: "doc", text: "CAVADORA 4000|Cor: rosa · Peso: 40 toneladas|Motorista: ela", f: 170}],
    highlights: ["escavadeira", "rosa", "primeiro"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "motor", f: 60, status: "planned"}, {kind: "sfx", name: "buzinanavio", f: 170, status: "planned"}, {kind: "sfx", name: "plim", f: 172, status: "planned"}],
    moods: {prof: [{f: 0, mood: "feliz"}, {f: 200, mood: "surpreso"}], gf: [{f: 0, mood: "feliz"}]},
  },
  {
    id: "s14", startFrame: 2894, durationInFrames: 261, voKey: "s14", set: "rua-prof",
    narration: "E no banco do passageiro, de smoking e gravata-borboleta, está o Roberto.",
    delivery: "E no banco do passageiro, de smoking e gravata-borboleta, está o Roberto.",
    camera: [{f: 0, target: [4.0, 3.6, 1.0], radius: 12, az: -20, el: 6}, {f: 261, target: [4.0, 3.6, 1.0], radius: 9, az: -8, el: 6}],
    objects: [{id: "robertoTux", kind: "lagosta-de-smoking"}],
    animations: [],
    badges: [{kind: "pill", tone: "solution", text: "ROBERTO, AGORA DE SMOKING", f: 90, anchor: "roberto", out: 180}, {kind: "follow", text: "@professorpowerguido", f: 185}],
    highlights: ["smoking", "Roberto"], captions: "word-by-word",
    audioCues: [{kind: "sfx", name: "pop", f: 90, status: "planned"}, {kind: "sfx", name: "pop", f: 185, status: "planned"}, {kind: "sfx", name: "pop", f: 225, status: "planned"}],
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
