# Roteiro v4 — "Vai sair com a namorada pela primeira vez? Então nunca faça essas 5 coisas" (1:30)

Status: **AGUARDANDO APROVAÇÃO**.

**Histórico:**
- v1: sem sentido, com samambaia e ex.
- v2: mais sentido.
- v3: absurdo por especificidade.
- v4: pedido do usuário "quero que tenha 1:30 de vídeo".

**O que muda da v3 para a v4:**
- Mantém tudo da v3.
- Cada "nunca faça" ganha **mais uma consequência absurda e específica**.
- A reviravolta ganha um final extra: **o Roberto de smoking**.

**Duração:** ~105 s na voz normal. No final o vídeo é acelerado para fechar **exatamente 1:30 (90 s)**. A aceleração fica entre 1,1× e 1,17×, calculada depois da voz real (padrão do canal: 1,1×). Se a voz real sair mais curta, fica 1,1× e uns segundos a menos; isso será informado na entrega.

## 1. Briefing

| Item | Definição |
| --- | --- |
| Formato | Vertical 1080 × 1920, 30 fps, **final 1:30** |
| Voz | ElevenLabs **Will – Deep** (`CstacWqMhJQlnfLPxRG4`), `eleven_v4`, stability 0.50, similarity 0.75. ~1350 caracteres: **gasta créditos; a aprovação autoriza** |
| Personagens | **Professor** (boca parada, só expressões); **namorada** (cabelo castanho comprido, vestido vermelho); **garçom** (gravata-borboleta, bigode); **Roberto, a lagosta** (gigante, olhos, crachá; no final de smoking); **vizinho** (só a cabeça na janela, com e sem peruca) |
| Objetos | Escavadeiras **Cavadora 3000** (amarela) e **4000** (rosa); helicóptero com rede de rosas; varais voando; álbum/telinha com fotos desfocadas do fundo do mar; montanha de moedas; relógio de parede; cartão de visita; contrato de 17 páginas; crachás e xícaras de coffee break |
| Cenários | **Rua na porta da casa dela**, **restaurante**, **rua na porta da casa do Professor** |
| Tela | Legenda palavra a palavra; selos **"NUNCA #1…#5"**; **fichas técnicas e documentos falsos no alto**; termos pomposos **grandes, amarelos, contorno preto, acima das cabeças**; nada cobrindo rostos; card **@professorpowerguido**. Marcas **inventadas** |
| Áudio | Música bem baixa + versão sem música; efeitos sintetizados |

## 2. Tabela cronológica (estimativa na voz normal; os cortes seguem a voz depois de gerada)

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:07:21 | 0 - 231 | Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas. | Rua na porta da casa dela, de dia; o Professor arrumado, nervoso, ajeitando a gravata. | Fachada; calçada; poste; caixa de correio. | Câmera aproxima; pé balançando (seno). | Título "Vai sair com a **namorada**?" no alto; contador "5 COISAS" no alto. |
| 00:07:21 - 00:16:20 | 231 - 500 | Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora 3000, com buzina de navio. | **Escavadeira amarela enorme** entra na rua com o Professor na cabine; a pá amassa a caixa de correio; buzina de navio, tudo treme. | Escavadeira (esteiras, cabine, braço, pá). | Entra x 14 → 4; pá desce (spring); tremor na palavra "navio". | **NUNCA #1**; **ficha no alto**: "CAVADORA 3000 · amarela · 32 toneladas · buzina de navio". |
| 00:16:20 - 00:23:18 | 500 - 708 | Ela vai achar que você veio cavar um relacionamento. Isso é chamado de terraplanagem afetiva. | A namorada na porta, de boca aberta; a pá oferece um **coração de terra**. | Coração de terra. | Pá sobe e oferece (spring). | **Termo amarelo acima das cabeças**: "TERRAPLANAGEM AFETIVA". |
| 00:23:18 - 00:32:17 | 708 - 977 | Segundo: nunca leve flores. Leve cento e quarenta e sete rosas, entregues por um helicóptero, com três pilotos cantando sertanejo. | **Helicóptero** desce com uma **rede de rosas**; pilotos acenando; notas musicais; chovem rosas. | Helicóptero; rede; 40 rosas; notas. | Desce y 14 → 8; rotor gira; rosas caem (`random(seed)`). | **NUNCA #2**; **ficha no alto**: "ENTREGA · 147 rosas · 1 helicóptero · 3 pilotos cantando". |
| 00:32:17 - 00:37:26 | 977 - 1136 | O vento leva embora três varais e a peruca do vizinho. | O vento do rotor arranca **varais com roupas** que saem voando; na janela da casa ao lado, o **vizinho careca** vê a **peruca** voar. | Varais com roupas; vizinho na janela; peruca. | Roupas giram e voam (`random(seed)`); peruca sai voando (arco). | Pílula "● 3 VARAIS + 1 PERUCA" laranja no alto. |
| 00:37:26 - 00:46:00 | 1136 - 1380 | Terceiro: no restaurante, nunca peça lagosta. Muito menos uma de noventa quilos, chamada Roberto, viva e querendo conversar. | Restaurante: o garçom traz, cambaleando, **uma lagosta gigante viva com crachá "ROBERTO"**, que se vira para a namorada. | Mesa, vela; lagosta gigante. | Garçom empurra; lagosta pousa (spring, tremor); garras abrem e fecham. | **NUNCA #3**; pílula "● ROBERTO, 90 KG" no alto. |
| 00:46:00 - 00:52:28 | 1380 - 1588 | O Roberto passa quarenta minutos mostrando fotos das férias no fundo do mar. Todas desfocadas. | O Roberto segura um **tablet** e passa fotos: borrões azuis; a namorada finge interesse; o relógio da parede corre. | Tablet com fotos borradas; relógio de parede. | Fotos trocam a cada 12 f; ponteiros do relógio giram rápido. | **Documento no alto**: "ÁLBUM · Férias no fundo do mar · 312 fotos · 0 em foco". |
| 00:52:28 - 01:02:21 | 1588 - 1881 | Quarto: nunca pague com cartão. Pague com quatro mil moedas de cinco centavos, contadas uma por uma, em voz alta, pelo garçom. | **Montanha de moedas** na mesa; o garçom conta, suando; o Roberto ajuda com a garra. | Centenas de moedas; contador. | Moedas caem do saco (cascata); garçom pega uma a uma. | **NUNCA #4**; contador no alto "MOEDAS CONTADAS: 1… 2… 3…". |
| 01:02:21 - 01:08:12 | 1881 - 2052 | A contagem dura três horas e meia. No final, faltam cinco centavos. | O relógio dá voltas; o restaurante esvazia e as cadeiras sobem nas mesas; o garçom, de olheiras, mostra a **mão vazia**. | Relógio; cadeiras empilhadas. | Ponteiros: 3,5 voltas; luzes baixam; cadeiras sobem nas mesas (spring, uma a uma). | Pílula "● FALTAM R$ 0,05" vermelha no alto. |
| 01:08:12 - 01:18:05 | 2052 - 2345 | Quinto: nunca se despeça com um beijo. Use um aperto de mão, um cartão de visita e um contrato de dezessete páginas. | Na porta da casa dela, à noite: o Professor estende a mão como numa reunião; entrega um cartão; o **contrato** se desdobra até o chão. | Cartão; contrato em sanfona (17 folhas). | Mão estende (spring); folhas desdobram (17, 3 f cada). | **NUNCA #5**; **documento no alto**: "CONTRATO · 17 páginas · Assine aqui ✍". |
| 01:18:05 - 01:23:26 | 2345 - 2516 | A cláusula sete exige ata, crachá e coffee break no segundo encontro. | Close no contrato: a cláusula 7 brilha; aparecem **um crachá** no pescoço da namorada e **uma bandeja de coffee break** (xícaras, pão de queijo). | Crachá; bandeja; xícaras. | Crachá cai no pescoço dela (spring); bandeja surge (pop). | **Documento no alto**: "CLÁUSULA 7 · Ata · Crachá · Coffee break". |
| 01:23:26 - 01:27:15 | 2516 - 2625 | Isso é conhecido como encontro corporativo. | Os dois na porta, ela de braços cruzados (com crachá); ele sorrindo, satisfeito. | — | Câmera recua. | **Termo amarelo acima das cabeças**: "ENCONTRO CORPORATIVO". |
| 01:27:15 - 01:36:14 | 2625 - 2894 | Mas siga tudo isso, e no segundo encontro ela chega primeiro. De escavadeira rosa, de quarenta toneladas, modelo Cavadora 4000. | **Reviravolta**: casa do Professor; uma **escavadeira rosa ainda maior** chega com a namorada na cabine e buzina; o Professor abre a porta assustado. | Escavadeira rosa; fachada do Professor. | Entra (esteiras); buzina com tremor; porta abre (spring). | **Ficha no alto**: "CAVADORA 4000 · rosa · 40 toneladas · Motorista: ela". |
| 01:36:14 - 01:45:05 | 2894 - 3155 | E no banco do passageiro, de smoking e gravata-borboleta, está o Roberto. | Câmera vai até a cabine: ao lado dela, o **Roberto de smoking e gravata-borboleta**, acenando com a garra. Card de seguir. | Lagosta de smoking. | Câmera aproxima a cabine; garra acena (seno); card entra (spring) e vira "Seguindo ✓". | Pílula "● ROBERTO, AGORA DE SMOKING" no alto; card "@professorpowerguido". |

**Soma estimada:** 3155 frames = 105,2 s na voz normal → acelerado para **90 s** no final.

## 3. Dados (Remotion)

`production/scene-plan.ts` (v4) tem as 14 cenas, com o mesmo motor dos vídeos anteriores.

## 4. Áudio

**Narração completa (~219 palavras):**
Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas. Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora 3000, com buzina de navio. Ela vai achar que você veio cavar um relacionamento. Isso é chamado de terraplanagem afetiva. Segundo: nunca leve flores. Leve cento e quarenta e sete rosas, entregues por um helicóptero, com três pilotos cantando sertanejo. O vento leva embora três varais e a peruca do vizinho. Terceiro: no restaurante, nunca peça lagosta. Muito menos uma de noventa quilos, chamada Roberto, viva e querendo conversar. O Roberto passa quarenta minutos mostrando fotos das férias no fundo do mar. Todas desfocadas. Quarto: nunca pague com cartão. Pague com quatro mil moedas de cinco centavos, contadas uma por uma, em voz alta, pelo garçom. A contagem dura três horas e meia. No final, faltam cinco centavos. Quinto: nunca se despeça com um beijo. Use um aperto de mão, um cartão de visita e um contrato de dezessete páginas. A cláusula sete exige ata, crachá e coffee break no segundo encontro. Isso é conhecido como encontro corporativo. Mas siga tudo isso, e no segundo encontro ela chega primeiro. De escavadeira rosa, de quarenta toneladas, modelo Cavadora 4000. E no banco do passageiro, de smoking e gravata-borboleta, está o Roberto.

- **Pronúncia:** "Cavadora 3000/4000" vão para a voz por extenso; a legenda mostra os números.
- **Efeitos:** motor e esteira, buzina de navio, amassado, hélice, violão sertanejo curtinho, vento, "tum" da lagosta, cliques de foto, moedas, tique-taque, papel desdobrando, "plim", buzina final.

## 5. Critérios de aceite

- [x] Final com exatamente 1:30
- [x] Absurdo por especificidade; sem samambaia e sem ex; "Então nunca faça…"
- [x] 5 "nunca faça", termos pomposos, reviravolta com volta do Roberto
- [x] Marcas inventadas; guia do canal (voz, termos amarelos acima, nada cobrindo rosto)
- [ ] Fase 2: voz, render, conferência
