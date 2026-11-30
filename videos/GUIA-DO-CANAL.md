# Guia do canal @professorpowerguido

Padrão dos vídeos, tirado das referências que o usuário enviou (vídeo do alistamento e vídeo dos gatos no home office). Seguir em todo roteiro novo.

## Formato
- Vertical 1080 × 1920, 30 fps, ~60–75 s.
- Protagonista: o **Professor** 3D (`personagens/professor`). **A boca não mexe**: só a expressão do rosto muda. Quem fala é o narrador.
- Um cenário 3D principal persistente, com a câmera passeando por ele; cortes rápidos para lugares aleatórios quando a piada pede.

## Como o narrador conta (o mais importante)
- **Dose de sem-sentido varia por vídeo**: no vídeo da prova o usuário pediu "mais sem sentido"; no do encontro pediu "mais sentido" (situações reais exageradas). Na dúvida, perguntar. **Estilo que o usuário gostou (vídeo do encontro): absurdo por especificidade** — objetos e situações descritos com tamanho, peso, modelo, nome e quantidade exatos ("escavadeira amarela de 32 toneladas, modelo Cavadora 3000, com buzina de navio"); marcas inventadas. Quando for sem sentido: saltos absurdos e aleatórios, mas sempre narrados com seriedade, como se fossem consequência lógica do passo anterior.
- **Uma história só, em corrente de consequências**: "Se você fizer X… então acontece Y… e aí Z…". Cada passo é mais absurdo que o anterior, mas segue a "lógica" do anterior.
- **Nomes técnicos sérios para absurdos**: "Isso é chamado de…", com termos de escritório, lei, ciência ou burocracia aplicados à bagunça (ex. da referência: "gestão felina de pessoas", "auditoria trabalhista de bigode", "convenção coletiva do sachê", "plano de carreira de sete vidas").
- **Coisas aleatórias**: bichos e objetos que aparecem do nada, cortes inesperados, documentos e telas falsas na tela (convite de reunião, carteira de trabalho, planilha, crachá).
- **Sem fato real** por padrão: o usuário pediu para não usar ("Não precisa esse negócio de fato"). Só incluir se ele pedir; se incluir, conferir em fonte.
- **Volta numa piada anterior no final**, com reviravolta ("Fui promovido. Você não.") e uma "moral" absurda; pode terminar com pergunta para quem assiste.
- Pode usar "4 dicas" (referência do alistamento) ou a história em corrente sem numeração (referência dos gatos).

## Como a voz fala
- **Voz atual (pedido em 2026-11-26): ElevenLabs "Will – Deep" (`CstacWqMhJQlnfLPxRG4`), modelo `eleven_v4`, stability 0.50, similarity 0.75** — amostra do usuário em `amostras-estilo/voz-will-deep-v4-usuario.mp3`.
- Voz anterior: ElevenLabs **Will** (`r3KkFedJ4n8aabIZ0RFQ`), **estilo B escolhido pelo usuário**: modelo `eleven_multilingual_v2`, `stability 0.3`, `similarity_boost 0.8`, `style 0.75`, `use_speaker_boost true`, `speed 1.0`, **sem marcações de emoção** (amostra: `amostras-estilo/estilo-B-v2-expressivo.mp3`).
- **Animada no tom, séria no conteúdo**: entonação que sobe e desce bastante (referência: ~105–250 Hz), falando o absurdo com convicção, como quem explica um procedimento oficial.
- Ritmo **~160–165 palavras/min**, contínuo, com **pausas curtas (~0,4 s)** entre as frases e antes da parte absurda.
- **Sem risadas, sem gritinhos, sem sussurros exagerados** (o narrador não ri da própria piada).
- Medições: referência dos gatos 163 palavras/min, pausas de 0,38 s; referência do alistamento 157 palavras/min, pausas de 0,51 s.

- **Ritmo:** o usuário pediu um pouco mais rápido; padrão = vídeo final acelerado em **1,1×** (imagem e áudio juntos, tom da voz preservado), ou voz gerada já nesse ritmo.

- **Duração:** o usuário pediu vídeo de **1:30** (encontro). Ajustar a aceleração final (1,1×–1,17×) para fechar o tempo pedido.

## Cenários (pedido do usuário em 2026-11-29)
- **Tetos e telhados sempre corretos**, em todo vídeo: construção vista de dentro tem **forro** (com luminárias) e a frente aberta tem viga; vista de fora tem **laje com mureta** (prédio comercial, academia) ou **telhado de duas águas** apoiado nas paredes, com oitão fechando a frente e beiral (casa, padaria). Nada de telhado flutuando, desalinhado da parede ou faltando.
- Conferir nos quadros de teste se o teto aparece inteiro e encaixado antes de renderizar.

## Personagens secundários (referência do usuário em 2026-11-30)
- Molde em `amostras-estilo/personagens-referencia.png` (código: `videos/churrasco/src/three/people.js`, `makePerson`): cabeça grande e redonda, olhos pretos brilhantes, bochecha rosa, sorriso pequeno, camiseta ou moletom arredondado de manga curta, braços de pele, calça jeans azul, tênis branco com sola laranja; cabelos variados (franja tipo boné, espetado, cacheado, coque, maria-chiquinha, raspado, liso comprido).
- Usar esse molde para vizinhos, plateia, músicos, parentes etc. O Professor continua com o modelo dele.

## Tela
- **Nada cobrindo o rosto dos personagens** (pedido do usuário): os termos "pomposos" (ex.: "PÂNICO ACADÊMICO COLETIVO") aparecem como **o termo sozinho, grande, amarelo com contorno preto grosso, sem caixa e sem etiqueta "DEFINIÇÃO TÉCNICA"**, no alto da cena, acima da cabeça do personagem (modelo: o "PASTEL SOLAR" do exemplo do usuário); enquadrar a cena para o texto ficar no "céu" acima dele; pílulas, crachás e documentos também ficam no alto.
- Legenda **uma palavra por vez**, branca, contorno escuro, no centro; palavra-chave em **amarelo**.
- Títulos/temas em amarelo com contorno; "DICA N" quando houver dicas (some em ~2,4 s).
- Pílulas brancas com bolinha colorida (vermelho = problema/fala absurda, verde = "certo", azul = informação, laranja = "FATO REAL" / "CÂMERA LENTA").
- Cartões falsos na tela quando a piada for burocrática (convite, carteira, planilha, definição técnica).
- **Sem fichas de especificação na tela** (pedido do usuário em 2026-11-30): nada de cartão "GUINDASTE · 18 m · 12 t…". Os números e detalhes ficam só na narração.
- Card final de seguir: **@professorpowerguido**.

## Áudio
- Música bem baixa (~27 dB abaixo da voz) e sempre entregar também uma versão **sem música**.
- Efeitos sonoros sintetizados por código (sem direitos de terceiros). Nunca usar música/áudio dos vídeos de referência.

## Processo
- Roteiro primeiro, aprovação do usuário, depois voz e render.
- Créditos da ElevenLabs só com autorização (a aprovação do roteiro cobre a narração).
