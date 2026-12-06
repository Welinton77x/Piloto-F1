# Roteiro v1 — "Vai fazer churrasco pela primeira vez? Então nunca faça essas 5 coisas" (sem sentido, ~1:30)

Origem: ideia 3 da lista, escolhida pelo usuário ("Pode fazer o do churrasco"). Segue o `videos/GUIA-DO-CANAL.md` e o formato aprovado do encontro e da academia. Status: **APROVADO**. **v2 (2026-11-30, pedido do usuário):** os 5 "nunca" passam a abrir com "eu sei que… mas nunca…" e ganham mais especificações (falas e fichas atualizadas em `scene-plan.ts`); final ~1:53 com aceleração 1,15× (a mesma usada até aqui).

**Estilo:**
- **Absurdo por especificidade** (dragão de 3 m verde-limão; linguiça de 27 m; guindaste de 18 m; limusine de 9 m; 32 cavaquinhos).
- Personagens fixos novos: o dragão **Cleiton** e o **tio Valdir**.
- Volta de personagens: o **padeiro** (padaria) e o **Valdemar** (academia).
- Termos pomposos: "PIROTECNIA BOVINA" e "FERMENTAÇÃO SOCIAL".
- Reviravolta no final, e a chamada para seguir que o usuário pediu no vídeo da academia.
- Sem fato real. Nada de violência: o fogo só tosta coisas.

## 1. Briefing

| Item | Definição |
| --- | --- |
| Formato | Vertical 1080 × 1920, 30 fps, **final 1:30** (aceleração ~1,1× ajustada à voz real) |
| Voz | ElevenLabs **Will – Deep** v4 (s50/sim75). ~1333 caracteres: **gasta créditos; a aprovação autoriza** |
| Personagens | **Professor** (avental e chapéu de churrasqueiro por cima do jaleco; boca parada); **Cleiton** (dragão verde-limão gordinho, de brinquedo, coleira); **tio Valdir** (bigode, regata, chinelo); **padeiro**; **Valdemar**; vizinhos; músicos com cavaquinho |
| Cenários | **Quintal** com a casa do Professor (**telhado de duas águas apoiado nas paredes**, oitão fechado, beiral), **garagem com telhado próprio**, churrasqueira de tijolo com chaminé, mesa; **rua** na frente com casas vizinhas (telhados corretos); **espaço** (Terra e estrelas) |
| Tela | Legenda palavra a palavra; selos "NUNCA #1…#5"; fichas no alto; termos amarelos acima das cabeças; nada cobrindo rostos; card **@professorpowerguido** |
| Áudio | Música bem baixa + versão sem música; efeitos sintetizados (labareda, sirene, buzina, rangido de guindaste, whoosh espacial, cavaquinhos, aplausos) |

## 2. Tabela cronológica (estimativa; os cortes seguem a voz real)

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00:00 - 00:00:05:22 | 0 - 172 | Vai fazer churrasco pela primeira vez? Então nunca faça essas cinco coisas. | Quintal da casa do Professor (casa com telhado de duas águas, garagem, churrasqueira de tijolo com chaminé). O Professor de avental e chapéu de churrasqueiro olha a churrasqueira apagada. | Casa, garagem, churrasqueira, mesa com farofa e vinagrete. | Professor entra pela porta dos fundos; câmera aproxima. | Título "Vai fazer [churrasco]?" no alto; contador "5 COISAS". |
| 00:00:05:22 - 00:00:14:15 | 172 - 435 | Primeiro: nunca acenda a churrasqueira com álcool. Acenda com um dragão de estimação, de três metros, verde-limão, chamado Cleiton. | O Professor assobia; o **Cleiton** (dragão verde-limão gordinho, asinhas, coleira com plaquinha) sai da garagem abanando o rabo e senta ao lado da churrasqueira. | Cleiton; coleira "CLEITON"; garagem com portão que sobe. | Portão da garagem sobe (easeOut); Cleiton anda e senta (spring). | **NUNCA #1**; **ficha no alto**: "CLEITON · Dragão de estimação · 3 m · Cor: verde-limão". |
| 00:00:14:15 - 00:00:21:28 | 435 - 659 | O Cleiton assa a picanha, a churrasqueira e a garagem. Isso é chamado de pirotecnia bovina. | O Cleiton solta uma labareda: a picanha fica pronta, a churrasqueira fica preta e a **garagem fica tostada** (telhado inteiro, fumaça saindo pelas telhas). O Professor de cabelo arrepiado e rosto com fuligem, sorrindo. | Labareda (cone laranja animado); fuligem; fumaça. | Fogo cresce (scale); cores da garagem escurecem (lerp de cor). | Termo amarelo acima das cabeças: "PIROTECNIA BOVINA". |
| 00:00:21:28 - 00:00:32:14 | 659 - 974 | Segundo: nunca compre só um quilo de linguiça. Compre uma linguiça de vinte e sete metros, que chega enrolada num caminhão de bombeiro. | Na rua em frente à casa chega um **caminhão de bombeiro** vermelho com sirene; no lugar da mangueira, uma **linguiça gigante enrolada**. | Rua; caminhão de bombeiro; linguiça em espiral no carretel. | Caminhão entra de lado e freia (tremor); sirene gira. | **NUNCA #2**; **ficha no alto**: "LINGUIÇA · 27 m · Entrega: caminhão de bombeiro". |
| 00:00:32:14 - 00:00:41:19 | 974 - 1250 | A linguiça não cabe na grelha. Então a grelha vai até a linguiça, e o churrasco acontece na rua inteira. | A linguiça desenrola pela rua toda; a **grelha sai andando** (perninhas) da churrasqueira até a rua; a linguiça vira uma fila de grelhas pela calçada, com vizinhos curiosos nas janelas. | Linguiça estendida (tubo por curva); grelhas andantes; brasa. | Linguiça desenrola (comprimento 0→27); grelha anda (passinhos). | Pílula "● CHURRASCO DE RUA INTEIRA" no alto. |
| 00:00:41:19 - 00:00:51:22 | 1250 - 1552 | Terceiro: nunca vire a carne com garfo. Vire com um guindaste amarelo de dezoito metros, operado pelo seu tio Valdir, de chinelo. | Um **guindaste amarelo** gigante na rua; na cabine de vidro, o **tio Valdir** (bigode, regata, chinelo) acena; o gancho segura uma picanha. | Guindaste (base, lança, cabine de vidro, cabo, gancho); tio Valdir; picanha. | Lança gira (sine); gancho desce; tio acena. | **NUNCA #3**; **ficha no alto**: "GUINDASTE · 18 m · Operador: tio Valdir · Calçado: chinelo". |
| 00:00:51:22 - 00:01:01:23 | 1552 - 1854 | O tio Valdir vira a picanha tão alto que ela entra em órbita, dá duas voltas na Terra, e volta ao ponto. | A picanha é lançada para cima; corte para o **espaço** (Terra pequena, estrelas): a picanha dá duas voltas em órbita; volta caindo e aterrissa na grelha, **ao ponto**. | Céu; espaço com Terra e estrelas; rastro de fogo. | Picanha sobe (easeIn); órbita (círculo 2×); reentrada com rastro; pouso com quique. | Pílula "● AO PONTO ✓" verde no alto. |
| 00:01:01:23 - 00:01:11:25 | 1854 - 2156 | Quarto: nunca leve pão de alho do mercado. Leve da padaria, numa limusine branca de nove metros, com o padeiro de motorista. | Uma **limusine branca comprida** chega na rua; o **padeiro** (o mesmo dos outros vídeos) dirige, de quepe de motorista por cima do chapéu de padeiro; o banco de trás cheio de pão de alho. | Limusine (9 m); padeiro; pães de alho. | Limusine entra devagar (easeOut), comprida demais, passa pela tela inteira. | **NUNCA #4**; **ficha no alto**: "LIMUSINE · 9 m · Branca · Motorista: o padeiro". |
| 00:01:11:25 - 00:01:17:17 | 2156 - 2328 | O padeiro nunca mais vai embora. Isso é conhecido como fermentação social. | O padeiro já está sentado na mesa do quintal, de guardanapo no pescoço, rindo com o Professor; a limusine estacionada ocupando a rua toda. | Mesa do quintal; guardanapo; pratos. | Câmera recua. | Termo amarelo acima das cabeças: "FERMENTAÇÃO SOCIAL". |
| 00:01:17:17 - 00:01:25:01 | 2328 - 2552 | Quinto: nunca coloque música baixa. Contrate uma orquestra de trinta e dois cavaquinhos, regida pelo Cleiton. | Uma **arquibancada de cavaquinistas** no quintal (bonequinhos de chapéu-panamá com cavaquinhos); o **Cleiton de maestro** com uma batuta (espetinho). | Arquibancada; cavaquinhos; batuta-espetinho; notas. | Músicos sobem um a um (spring); batuta balança. | **NUNCA #5**; **ficha no alto**: "ORQUESTRA · 32 cavaquinhos · Maestro: Cleiton". |
| 00:01:25:01 - 00:01:32:02 | 2552 - 2763 | O Cleiton se empolga, solta fogo no ritmo, e a vizinhança inteira chega com farofa. | O Cleiton solta labaredas para cima no ritmo (como fogos de show); pelo portão entram **vizinhos com travessas de farofa**. | Labaredas para cima; vizinhos (reuso); travessas de farofa. | Labaredas pulsam no ritmo; vizinhos entram em fila. | Pílula "● +47 TRAVESSAS DE FAROFA" no alto. |
| 00:01:32:02 - 00:01:40:13 | 2763 - 3013 | Seguindo tudo isso, no próximo domingo o Cleiton faz o churrasco sozinho. E o Valdemar traz a vinagrete. | **Reviravolta**: domingo seguinte, o **Cleiton de avental** comanda a churrasqueira sozinho; o Professor só assiste de cadeira de praia; pelo portão entra o **Valdemar** (halter rosa do vídeo da academia) rolando com uma vasilha de vinagrete. | Avental do Cleiton; cadeira de praia; Valdemar com vasilha. | Valdemar entra rolando; Cleiton vira a carne com a pata. | Pílula "● DOMINGO QUE VEM" no alto. |
| 00:01:40:13 - 00:01:46:17 | 3013 - 3198 | Se quiser saber mais dicas, segue o Professor. Até o Cleiton já segue. | O Professor aponta para o card; o Cleiton solta um foguinho em forma de coração; o Valdemar pula. | — | Card entra em "segue" e vira "Seguindo ✓". | Card "@professorpowerguido". |

**Soma estimada:** 3198 frames ≈ 107 s na voz normal → ~1:30 depois da aceleração.

## 3. Narração completa (230 palavras)

Vai fazer churrasco pela primeira vez? Então nunca faça essas cinco coisas. Primeiro: nunca acenda a churrasqueira com álcool. Acenda com um dragão de estimação, de três metros, verde-limão, chamado Cleiton. O Cleiton assa a picanha, a churrasqueira e a garagem. Isso é chamado de pirotecnia bovina. Segundo: nunca compre só um quilo de linguiça. Compre uma linguiça de vinte e sete metros, que chega enrolada num caminhão de bombeiro. A linguiça não cabe na grelha. Então a grelha vai até a linguiça, e o churrasco acontece na rua inteira. Terceiro: nunca vire a carne com garfo. Vire com um guindaste amarelo de dezoito metros, operado pelo seu tio Valdir, de chinelo. O tio Valdir vira a picanha tão alto que ela entra em órbita, dá duas voltas na Terra, e volta ao ponto. Quarto: nunca leve pão de alho do mercado. Leve da padaria, numa limusine branca de nove metros, com o padeiro de motorista. O padeiro nunca mais vai embora. Isso é conhecido como fermentação social. Quinto: nunca coloque música baixa. Contrate uma orquestra de trinta e dois cavaquinhos, regida pelo Cleiton. O Cleiton se empolga, solta fogo no ritmo, e a vizinhança inteira chega com farofa. Seguindo tudo isso, no próximo domingo o Cleiton faz o churrasco sozinho. E o Valdemar traz a vinagrete. Se quiser saber mais dicas, segue o Professor. Até o Cleiton já segue.

## 4. Critérios de aceite

- [x] Sem sentido e engraçado, com absurdo por especificidade
- [x] 5 "nunca faça", dois termos pomposos, reviravolta, volta do padeiro e do Valdemar
- [x] Chamada final para seguir o Professor
- [x] Telhados corretos em todas as construções (regra do guia)
- [ ] Fase 2: voz, render, conferência
