# Roteiro v1 — "Vai sair com a namorada pela primeira vez? Nunca faça essas 5 coisas" (sem sentido)

Origem: pedido do usuário ("Faça outro vídeo para mim sem sentido, você vai sair com a namorada pela primeira vez, nunca faça essas 5 coisas"). Segue o `videos/GUIA-DO-CANAL.md`. Status: **AGUARDANDO APROVAÇÃO**.

## 1. Briefing

| Item | Definição |
| --- | --- |
| Formato narrativo | **5 "nunca faça"** ditos com seriedade, cada um mais absurdo que o anterior e ligado ao anterior (corrente). Termos pomposos ("GUARDA COMPARTILHADA VEGETAL", "DECLARAÇÃO BOTÂNICA"). Reviravolta e moral no final. **Sem fato real** |
| Formato | Vertical 1080 × 1920, 30 fps. ~69 s na voz normal → **~63 s no ritmo final 1,1×** |
| Voz | ElevenLabs **Will – Deep** (`CstacWqMhJQlnfLPxRG4`), `eleven_v4`, stability 0.50, similarity 0.75. ~830 caracteres: **gasta créditos; a aprovação autoriza** |
| Personagens | **Professor** (o "você" da história; boca parada, só expressões); **namorada** (bonequinha no mesmo estilo de brinquedo: cabelo comprido castanho, vestido vermelho, expressões feliz/surpresa); **garçom** (gravata-borboleta, bigode; depois de pijama listrado); **samambaia** (vaso com folhas, rostinho; no final de óculos escuros) |
| Cenários | **Porta da casa da namorada** (fachada, porta, poste, calçada, céu) e **restaurante** (mesa com toalha xadrez, vela, cardápio, janela com a cidade à noite) |
| Tela | Legenda palavra a palavra; selos **"NUNCA #1"…"NUNCA #5"** em amarelo (somem em ~2,4 s); termos pomposos **grandes, amarelos, contorno preto, acima da cabeça** (modelo "PASTEL SOLAR"); pílulas e documentos falsos **no alto**, nada cobrindo rostos; card **@professorpowerguido** |
| Áudio | Música bem baixa + versão sem música; efeitos sintetizados; vídeo final acelerado **1,1×** |

## 2. Tabela cronológica (estimativa na voz normal; os cortes seguem a voz depois de gerada)

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:06:00 | 0 - 180 | Vai sair com a namorada pela primeira vez? Nunca faça essas cinco coisas. | O Professor se arruma na frente de um espelho, penteando o cabelo maluco com um **garfo** (callback do vídeo do cabelo) e passando perfume demais (nuvem de perfume). | Espelho com moldura; garfo; frasco de perfume; nuvem rosa. | Braço penteia (seno); perfume: 3 borrifadas (nuvem cresce, spring); câmera aproxima. | Título "Vai sair com a **namorada**?" (caixa amarela) no alto.<br>Contador "5 COISAS" no alto. |
| 00:06:00 - 00:15:06 | 180 - 456 | Primeiro: nunca chegue no horário. Chegue três horas antes e monte uma barraca na porta dela, como se fosse show. | Porta da casa da namorada, de dia → anoitecendo rápido; o Professor monta uma **barraca de camping** na calçada, com placa "1º DA FILA", lanterna e marmita. A namorada abre a porta e congela. | Casa; barraca; placa; lanterna; céu que escurece. | Barraca "pula" montada (spring); céu dia → entardecer (interpolate de cor); porta abre (rotY 0 → 70°, spring) na palavra "show". | **NUNCA #1** no alto.<br>Pílula "● 1º DA FILA" laranja no alto.<br>Legenda: "barraca" e "show" em amarelo. |
| 00:15:06 - 00:20:12 | 456 - 612 | Segundo: nunca leve flores. Leve uma samambaia com certidão de nascimento. | O Professor entrega à namorada um **vaso de samambaia** com rostinho; corte para o **documento falso**. | Samambaia com rosto. | Samambaia surge com brilho (spring); folhas balançam (seno). | **NUNCA #2** no alto.<br>**Documento falso no alto**: "CERTIDÃO DE NASCIMENTO · Nome: Samambaia Júnior · Pais: você e ela". |
| 00:20:12 - 00:26:00 | 612 - 780 | Agora vocês têm um filho. Isso é chamado de guarda compartilhada vegetal. | A namorada segura a samambaia, surpresa; a samambaia sorri; os dois ficam um de cada lado, segurando o vaso como pais orgulhosos. | Samambaia; coraçõezinhos. | Câmera recua; corações sobem (6, `random(seed)`). | **Termo grande amarelo acima das cabeças**: "GUARDA COMPARTILHADA VEGETAL". |
| 00:26:00 - 00:36:24 | 780 - 1104 | Terceiro: no restaurante, nunca peça o prato do dia. Peça o prato da noite passada. O garçom some num clarão e volta de pijama. | **Restaurante à noite**, os dois à mesa com a samambaia na cadeira do meio. O Professor aponta o cardápio; o garçom anota… **clarão branco**… e ele volta **de pijama listrado e touca**, com o prato e uma vela derretida. | Mesa com toalha xadrez, vela, cardápio; garçom; pijama; touca. | Clarão: tela branca 6 f na palavra "clarão"; garçom troca de roupa no clarão; tremor leve. | **NUNCA #3** no alto.<br>Pílula "● PRATO DA NOITE PASSADA" azul no alto.<br>Legenda: "clarão" e "pijama" em amarelo. |
| 00:36:24 - 00:45:18 | 1104 - 1368 | Quarto: nunca fale do seu ex. Fale do ex do garçom, que ele ainda está de pijama e muito sensível. | O garçom de pijama começa a chorar (lágrimas azuis saltando) e assoa o nariz no guardanapo; a namorada oferece um lencinho; a samambaia o abraça com uma folha. | Lágrimas (gotas); guardanapo. | Lágrimas saltam em arco (10 gotas em loop); ombros tremem (seno); folha da samambaia "abraça" (rotZ, spring). | **NUNCA #4** no alto.<br>Pílula "● MUITO SENSÍVEL" vermelha no alto. |
| 00:45:18 - 00:51:18 | 1368 - 1548 | Quinto: nunca diga eu te amo no primeiro encontro. Diga: eu te samambaia. | Close no Professor sério, de olhos fechados (luz baixa, dramático); corte para a namorada, surpresa. | — | Luz cai 40% na fala; corte seco na palavra "Diga". | **NUNCA #5** no alto.<br>Pílula "● EU TE SAMAMBAIA." vermelha no alto. |
| 00:51:18 - 00:55:06 | 1548 - 1656 | Isso é conhecido como declaração botânica. | Plano dos dois com a samambaia no meio, que **brilha e solta folhinhas** como confete. | Folhinhas verdes (confete). | Samambaia pulsa (escala 1 ↔ 1,1); 30 folhinhas caem (`random(seed)`). | **Termo grande amarelo acima das cabeças**: "DECLARAÇÃO BOTÂNICA". |
| 00:55:06 - 01:02:12 | 1656 - 1872 | No segundo encontro, quem aparece é só a samambaia, de óculos escuros, pedindo a conta. | Reviravolta: o restaurante; na cadeira da namorada está **só a samambaia, de óculos escuros**; o garçom (ainda de pijama) traz a conta; a samambaia "empurra" a conta para o Professor com uma folha. | Samambaia de óculos; bandejinha com a conta. | Conta desliza pela mesa (spring); folha empurra (rotZ). | **Documento falso no alto**: "CONTA · 1 prato da noite passada · 1 lenço · Total: tudo". |
| 01:02:12 - 01:09:12 | 1872 - 2082 | Moral da história: o amor é lindo, mas quem manda é a samambaia. | Plano aberto: o Professor paga com cara de surpreso; a samambaia de óculos sorri; card de seguir. | — | Câmera recua devagar; card entra (spring) e vira "Seguindo ✓". | Legenda: "amor" e "samambaia" em amarelo.<br>Card "@professorpowerguido" no alto. |

**Soma estimada:** 2082 frames = 69,4 s na voz normal (≈ 63 s no 1,1×).

## 3. Dados (Remotion)

`production/scene-plan.ts` tem as 10 cenas com as falas, câmera, objetos, animações, selos e sons.

**Reaproveitado:** o motor do vídeo da prova (Professor, cortes pela voz, legendas, pílulas, termos amarelos, documentos falsos, clarão, render, versões 1,1× e sem música).

**Novo:**
- fachada da casa e restaurante;
- namorada e garçom (com pijama);
- samambaia com rosto e óculos;
- barraca de camping;
- espelho e perfume;
- selos "NUNCA #N".

## 4. Áudio

**Narração completa (~150 palavras):**
Vai sair com a namorada pela primeira vez? Nunca faça essas cinco coisas. Primeiro: nunca chegue no horário. Chegue três horas antes e monte uma barraca na porta dela, como se fosse show. Segundo: nunca leve flores. Leve uma samambaia com certidão de nascimento. Agora vocês têm um filho. Isso é chamado de guarda compartilhada vegetal. Terceiro: no restaurante, nunca peça o prato do dia. Peça o prato da noite passada. O garçom some num clarão e volta de pijama. Quarto: nunca fale do seu ex. Fale do ex do garçom, que ele ainda está de pijama e muito sensível. Quinto: nunca diga eu te amo no primeiro encontro. Diga: eu te samambaia. Isso é conhecido como declaração botânica. No segundo encontro, quem aparece é só a samambaia, de óculos escuros, pedindo a conta. Moral da história: o amor é lindo, mas quem manda é a samambaia.

- **Efeitos:** borrifo de perfume, zíper da barraca, porta rangendo, "plim" da certidão, clarão ("vuush"), choro em soluço, violino triste curtinho, brilho mágico, "tum" da conta.

## 5. Critérios de aceite

- [x] Sem sentido, mas em corrente (a samambaia e o garçom voltam até o fim)
- [x] 5 "nunca faça", termos pomposos, reviravolta, moral
- [x] Guia do canal: voz Will – Deep v4, termos amarelos acima das cabeças, nada cobrindo rosto, 1,1×, sem fato real
- [ ] Fase 2: voz, render, conferência
