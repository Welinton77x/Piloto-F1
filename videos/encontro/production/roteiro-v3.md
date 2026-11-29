# Roteiro v3 — "Vai sair com a namorada pela primeira vez? Então nunca faça essas 5 coisas"

Status: **AGUARDANDO APROVAÇÃO**.

**Histórico:**
- v1: sem sentido, com samambaia e ex.
- v2: mais sentido, sem samambaia e sem ex.
- v3: pedido do usuário: "+ sem sentido tipo quero assim, nunca chegue com uma escavadeira tal tamanho tal tonelada e marca etc".

**O estilo da v3:** o absurdo vem dos **detalhes específicos demais** (tamanho, peso, modelo, nome, quantidade exata), ditos com seriedade. As marcas são **inventadas** (ex.: "Cavadora 3000"); nenhuma empresa real é citada. Continua sem samambaia e sem ex, e a abertura usa "Então nunca faça…".

## 1. Briefing

| Item | Definição |
| --- | --- |
| Formato | Vertical 1080 × 1920, 30 fps. ~78 s na voz normal → **~71 s no ritmo final 1,1×** |
| Voz | ElevenLabs **Will – Deep** (`CstacWqMhJQlnfLPxRG4`), `eleven_v4`, stability 0.50, similarity 0.75. ~1000 caracteres: **gasta créditos; a aprovação autoriza** |
| Personagens | **Professor** (o "você"; boca parada, só expressões); **namorada** (bonequinha: cabelo castanho comprido, vestido vermelho); **garçom** (gravata-borboleta, bigode); **Roberto, a lagosta** (gigante, com olhos e crachá de nome) |
| Veículos e objetos | **Escavadeira amarela "Cavadora 3000"** (e no final a **rosa "Cavadora 4000"**); **helicóptero** com rede de rosas; **montanha de moedas**; **contrato de 17 páginas** |
| Cenários | **Rua na porta da casa dela** (fachada, calçada, poste) e **restaurante** (mesa com toalha xadrez, vela, janela) |
| Tela | Legenda palavra a palavra; selos **"NUNCA #1…#5"** em amarelo (somem em ~2,4 s); **fichas técnicas falsas no alto** (como etiqueta de produto) com as especificações absurdas; termos pomposos **grandes, amarelos, contorno preto, acima das cabeças**; nada cobrindo rostos; card **@professorpowerguido** |
| Áudio | Música bem baixa + versão sem música; efeitos sintetizados; final **1,1×** |

## 2. Tabela cronológica (estimativa na voz normal; os cortes seguem a voz depois de gerada)

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:06:12 | 0 - 192 | Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas. | Plano aberto da rua na porta da casa dela, de dia; o Professor arrumado, ajeitando a gravata, nervoso. | Fachada; calçada; poste. | Câmera aproxima devagar; o Professor balança o pé (seno). | Título "Vai sair com a **namorada**?" no alto.<br>Contador "5 COISAS" no alto. |
| 00:06:12 - 00:17:06 | 192 - 516 | Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora 3000, com buzina de navio. | **Uma escavadeira amarela enorme** entra na rua, com o Professor na cabine; a pá amassa a caixa de correio; a buzina de navio faz as janelas tremerem. | Escavadeira (esteiras, cabine, braço e pá); caixa de correio. | Escavadeira entra x 14 → 4 (esteiras giram); pá desce e amassa a caixa (spring); tremor na palavra "navio". | **NUNCA #1** no alto.<br>**Ficha técnica falsa no alto**: "CAVADORA 3000 · Cor: amarela · Peso: 32 toneladas · Buzina: de navio".<br>Legenda: "escavadeira" e "toneladas" em amarelo. |
| 00:17:06 - 00:23:18 | 516 - 708 | Ela vai achar que você veio cavar um relacionamento. Isso é chamado de terraplanagem afetiva. | A namorada na porta, de boca aberta; a pá da escavadeira entrega um **coraçãozinho de terra**. | Coração de terra na pá. | Pá sobe e "oferece" o coração (spring); câmera recua. | **Termo grande amarelo acima das cabeças**: "TERRAPLANAGEM AFETIVA". |
| 00:23:18 - 00:33:18 | 708 - 1008 | Segundo: nunca leve flores. Leve cento e quarenta e sete rosas, entregues por um helicóptero alugado, com três pilotos cantando sertanejo. | **Um helicóptero** desce sobre a rua com uma **rede cheia de rosas** pendurada; o vento do rotor descabela a namorada; três pilotos acenam na janela, com notas musicais saindo. | Helicóptero; rede com rosas; notas musicais. | Rotor gira; helicóptero desce y 14 → 8; rosas caem como chuva (40, `random(seed)`); cabelo dela balança forte (seno). | **NUNCA #2** no alto.<br>**Ficha no alto**: "ENTREGA · 147 rosas · 1 helicóptero · 3 pilotos cantando". |
| 00:33:18 - 00:43:06 | 1008 - 1296 | Terceiro: no restaurante, nunca peça lagosta. Muito menos uma de noventa quilos, chamada Roberto, que ainda está viva e quer conversar. | Restaurante: o garçom traz, com esforço, **uma lagosta gigante viva** que ocupa a mesa; ela tem um **crachá "ROBERTO"** e se vira para a namorada, como quem puxa assunto. | Lagosta gigante com olhos e crachá; mesa; vela. | Garçom entra empurrando (cambaleia); lagosta pousa na mesa (spring, tremor); antenas balançam; garras abrem e fecham (seno). | **NUNCA #3** no alto.<br>Pílula "● ROBERTO, 90 KG" laranja no alto.<br>Legenda: "Roberto" e "conversar" em amarelo. |
| 00:43:06 - 00:52:00 | 1296 - 1560 | Quarto: nunca pague com cartão. Pague com quatro mil moedas de cinco centavos, contadas uma por uma, em voz alta, pelo garçom. | Uma **montanha de moedas** na mesa; o garçom contando, suando; a lagosta Roberto ajuda a contar com a garra. | Montanha de moedas (centenas de discos dourados); contador. | Moedas caem do saco (cascata, `random(seed)`); garçom pega uma a uma (braço sobe e desce); contador sobe. | **NUNCA #4** no alto.<br>Contador no alto: "MOEDAS CONTADAS: 1… 2… 3…" (subindo devagar). |
| 00:52:00 - 01:03:06 | 1560 - 1896 | Quinto: nunca se despeça com um beijo. Se despeça com um aperto de mão, um cartão de visita e um contrato de dezessete páginas em papel timbrado. | De volta à porta da casa dela, à noite: o Professor estende a mão em pose de reunião; entrega um cartão de visita e depois um **contrato enorme** que se desenrola até o chão. | Cartão; contrato de 17 páginas (folhas que se desdobram em sanfona). | Mão estende (spring); contrato desdobra página por página até o chão (17 folhas, 3 f cada). | **NUNCA #5** no alto.<br>**Documento no alto**: "CONTRATO · 17 páginas · Papel timbrado · Assine aqui ✍". |
| 01:03:06 - 01:06:24 | 1896 - 2004 | Isso é conhecido como encontro corporativo. | Os dois na porta, ela de braços cruzados; ele sorrindo, achando que foi um sucesso. | — | Câmera recua. | **Termo grande amarelo acima das cabeças**: "ENCONTRO CORPORATIVO". |
| 01:06:24 - 01:18:09 | 2004 - 2349 | Mas se você seguir tudo isso, no segundo encontro ela chega primeiro. De escavadeira. Uma rosa, de quarenta toneladas, modelo Cavadora 4000. | **Reviravolta**: agora é a casa do Professor; **uma escavadeira rosa, ainda maior**, chega com a namorada na cabine e buzina; o Professor abre a porta, surpreso. Card de seguir. | Escavadeira rosa (maior que a amarela); fachada do Professor. | Escavadeira entra (esteiras); buzina com tremor; porta abre (spring); card entra (spring) e vira "Seguindo ✓". | **Ficha no alto**: "CAVADORA 4000 · Cor: rosa · Peso: 40 toneladas".<br>Card "@professorpowerguido". |

**Soma estimada:** 2349 frames = 78,3 s na voz normal (≈ 71 s no 1,1×).

## 3. Dados (Remotion)

`production/scene-plan.ts` (v3) tem as 9 cenas.

**Reaproveitado:** o motor dos vídeos anteriores (Professor, cortes pela voz, legendas, pílulas, termos amarelos, documentos falsos, render, versões 1,1× e sem música). O garçom é o modelo do barbeiro, com colete.

**Novo:**
- rua com fachada e restaurante;
- namorada;
- escavadeiras (amarela e rosa);
- helicóptero com rosas;
- lagosta Roberto;
- montanha de moedas;
- cartão e contrato;
- fichas técnicas falsas.

## 4. Áudio

**Narração completa (~170 palavras):**
Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas. Primeiro: nunca chegue de escavadeira. Principalmente uma amarela, de trinta e duas toneladas, modelo Cavadora 3000, com buzina de navio. Ela vai achar que você veio cavar um relacionamento. Isso é chamado de terraplanagem afetiva. Segundo: nunca leve flores. Leve cento e quarenta e sete rosas, entregues por um helicóptero alugado, com três pilotos cantando sertanejo. Terceiro: no restaurante, nunca peça lagosta. Muito menos uma de noventa quilos, chamada Roberto, que ainda está viva e quer conversar. Quarto: nunca pague com cartão. Pague com quatro mil moedas de cinco centavos, contadas uma por uma, em voz alta, pelo garçom. Quinto: nunca se despeça com um beijo. Se despeça com um aperto de mão, um cartão de visita e um contrato de dezessete páginas em papel timbrado. Isso é conhecido como encontro corporativo. Mas se você seguir tudo isso, no segundo encontro ela chega primeiro. De escavadeira. Uma rosa, de quarenta toneladas, modelo Cavadora 4000.

- **Pronúncia:** "Cavadora 3000" / "4000" vão para a voz escritos por extenso ("Cavadora três mil" / "quatro mil").
- **Efeitos:** motor e esteira da escavadeira, buzina de navio (grave e longa), amassado de metal, hélice do helicóptero, violão sertanejo curtinho (sintetizado), "tum" da lagosta, moedas tilintando, papel desdobrando, buzina final.

## 5. Critérios de aceite

- [x] Absurdo por especificidade (tamanho, peso, modelo, nome, quantidade)
- [x] Sem samambaia e sem ex; abertura com "Então nunca faça…"
- [x] 5 "nunca faça", termos pomposos, reviravolta que volta na dica 1
- [x] Marcas inventadas (nenhuma empresa real)
- [x] Guia do canal: voz Will – Deep v4, termos amarelos acima das cabeças, nada cobrindo rosto, 1,1×
- [ ] Fase 2: voz, render, conferência
