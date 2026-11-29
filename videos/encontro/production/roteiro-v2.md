# Roteiro v2 — "Vai sair com a namorada pela primeira vez? Nunca faça essas 5 coisas"

Origem: v1 (sem sentido, com samambaia e ex) arquivada em `roteiro-v1.md`. O usuário pediu: "Faz mais sentido, sem samambaia e sem ex". Status: **AGUARDANDO APROVAÇÃO**.

**O que muda da v1 para a v2:**
- Situações reconhecíveis de primeiro encontro (atraso, perfume demais, celular, conta, despedida), só exageradas para ficar engraçado.
- Sem samambaia, sem ex.
- Os termos pomposos continuam: "PERFUME DE ALCANCE REGIONAL" e "ENCONTRO CORPORATIVO".
- O final volta na dica 1.

## 1. Briefing

| Item | Definição |
| --- | --- |
| Formato | Vertical 1080 × 1920, 30 fps. ~64 s na voz normal → **~58 s no ritmo final 1,1×** |
| Voz | ElevenLabs **Will – Deep** (`CstacWqMhJQlnfLPxRG4`), `eleven_v4`, stability 0.50, similarity 0.75. ~780 caracteres: **gasta créditos; a aprovação autoriza** |
| Personagens | **Professor** (o "você"; boca parada, só expressões); **namorada** (bonequinha: cabelo comprido castanho, vestido vermelho; expressões feliz/surpresa/brava); **garçom** (gravata-borboleta, bigode) |
| Cenários | **Quarto** (espelho), **calçada na porta da casa dela** (fachada, porta, poste, relógio de rua), **restaurante** (mesa com toalha xadrez, vela, janela) |
| Tela | Legenda palavra a palavra; selos **"NUNCA #1…#5"** em amarelo (somem em ~2,4 s); termos pomposos **grandes, amarelos, contorno preto, acima das cabeças**; pílulas e documentos falsos **no alto**, nada cobrindo rostos; card **@professorpowerguido** |
| Áudio | Música bem baixa + versão sem música; efeitos sintetizados; final **1,1×** |

## 2. Tabela cronológica (estimativa na voz normal; os cortes seguem a voz depois de gerada)

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:06:00 | 0 - 180 | Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas. | O Professor se arruma no espelho, ajeitando a gravata e penteando o cabelo maluco. | Espelho; pente. | Braço penteia (seno); câmera aproxima. | Título "Vai sair com a **namorada**?" no alto.<br>Contador "5 COISAS" no alto. |
| 00:06:00 - 00:14:24 | 180 - 444 | Primeiro: nunca chegue atrasado. Mas também não chegue três horas antes e fique encarando a porta dela da calçada. | Calçada na porta da casa: o Professor **sentado no meio-fio, encarando a porta**, sem piscar; o **relógio de rua** gira rápido (3 horas passam), o céu escurece, um passarinho pousa na cabeça dele. A namorada abre a porta e leva um susto. | Fachada; porta; relógio de rua; passarinho. | Ponteiros do relógio giram (3 voltas); céu: azul → laranja; passarinho pousa (spring); porta abre (rotY 0 → 70°, spring) no fim. | **NUNCA #1** no alto.<br>Pílula "● 3 HORAS ANTES" laranja no alto.<br>Legenda: "atrasado" e "porta" em amarelo. |
| 00:14:24 - 00:22:12 | 444 - 672 | Segundo: nunca exagere no perfume. Se o garçom precisar abrir a janela do restaurante, foi demais. | Restaurante: o Professor chega envolto numa **nuvem de perfume rosa**; a vela da mesa apaga; o garçom tosse e **abre a janela**, abanando com o cardápio. | Nuvem rosa (partículas); vela; janela que abre; cardápio. | Nuvem segue o Professor (20 partículas); chama da vela some (escala 1 → 0); janela abre (rotY, spring) na palavra "janela"; garçom abana (seno). | **NUNCA #2** no alto.<br>Legenda: "perfume" e "janela" em amarelo. |
| 00:22:12 - 00:26:12 | 672 - 792 | Isso é conhecido como perfume de alcance regional. | Plano aberto: a nuvem rosa sai pela janela e se espalha pela cidade; prédios lá fora "fecham as janelas". | Nuvem rosa grande do lado de fora. | Nuvem cresce para fora (escala 1 → 4); janelinhas dos prédios apagam uma a uma. | **Termo grande amarelo acima das cabeças**: "PERFUME DE ALCANCE REGIONAL". |
| 00:26:12 - 00:34:24 | 792 - 1044 | Terceiro: nunca fique no celular. Se ela estiver contando algo e você responder "kkk" em voz alta, já era. | A namorada contando algo, empolgada (gesticulando); o Professor olhando o celular com a luz da tela no rosto. Na palavra "kkk" aparece a pílula; corte para ela de braços cruzados, brava. | Celular com tela acesa. | Braços da namorada gesticulam (seno); tela do celular brilha no rosto dele; corte seco em "já era". | **NUNCA #3** no alto.<br>Pílula "● KKK" vermelha no alto.<br>Legenda: "celular" e "kkk" em amarelo. |
| 00:34:24 - 00:42:00 | 1044 - 1260 | Quarto: nunca peça o prato mais caro do cardápio e depois diga que esqueceu a carteira. | O garçom traz uma **lagosta gigante** que ocupa a mesa toda; o Professor abre a carteira e **saem mariposas** voando. | Lagosta 3D (bem maior que o prato); carteira; mariposas. | Lagosta chega deslizando (spring); carteira abre (rotY); 8 mariposas saem voando (`random(seed)`). | **NUNCA #4** no alto.<br>**Documento falso no alto**: "CARTEIRA · Saldo: 3 mariposas". |
| 00:42:00 - 00:50:00 | 1260 - 1500 | Quinto: nunca termine a noite com um aperto de mão dizendo: foi um prazer fazer negócios com você. | Na porta da casa dela, à noite: o Professor estende a mão **em pose de reunião**; ela olha a mão, sem acreditar. Ele entrega um **cartão de visita**. | Cartão de visita. | Braço estende (spring); cartão aparece (pop). | **NUNCA #5** no alto.<br>Pílula "● FOI UM PRAZER FAZER NEGÓCIOS" vermelha no alto.<br>**Documento falso no alto**: "CARTÃO DE VISITA · Professor · Encontros & Negócios". |
| 00:50:00 - 00:53:18 | 1500 - 1608 | Isso é chamado de encontro corporativo. | Os dois parados na porta, ela de braços cruzados; o Professor sorri, achando que foi ótimo. | — | Câmera recua devagar. | **Termo grande amarelo acima das cabeças**: "ENCONTRO CORPORATIVO". |
| 00:53:18 - 01:03:27 | 1608 - 1917 | Agora, se você fizer o contrário de tudo isso, no segundo encontro quem vai chegar três horas antes é ela. | Volta na dica 1: agora é **a namorada sentada no meio-fio na porta do Professor**, encarando a porta; o relógio de rua gira; o passarinho pousa na cabeça dela. O Professor abre a porta, surpreso. Card de seguir. | Mesma calçada (porta do Professor); relógio; passarinho. | Ponteiros giram; passarinho pousa; porta abre (spring); card entra (spring) e vira "Seguindo ✓". | Pílula "● 3 HORAS ANTES" laranja no alto (agora com ela).<br>Card "@professorpowerguido" no alto. |

**Soma estimada:** 1917 frames = 63,9 s na voz normal (≈ 58 s no 1,1×).

## 3. Dados (Remotion)

`production/scene-plan.ts` (v2) tem as 9 cenas.

**Reaproveitado:** o motor dos vídeos anteriores (Professor, cortes pela voz, legendas, pílulas, termos amarelos, documentos falsos, render, versões 1,1× e sem música). O garçom é o modelo do barbeiro, com colete preto.

**Novo:**
- quarto com espelho, calçada com fachada e relógio de rua, restaurante;
- namorada;
- nuvem de perfume;
- celular;
- lagosta;
- carteira com mariposas;
- cartão de visita;
- passarinho.

## 4. Áudio

**Narração completa (~136 palavras):**
Vai sair com a namorada pela primeira vez? Então nunca faça essas cinco coisas. Primeiro: nunca chegue atrasado. Mas também não chegue três horas antes e fique encarando a porta dela da calçada. Segundo: nunca exagere no perfume. Se o garçom precisar abrir a janela do restaurante, foi demais. Isso é conhecido como perfume de alcance regional. Terceiro: nunca fique no celular. Se ela estiver contando algo e você responder "kkk" em voz alta, já era. Quarto: nunca peça o prato mais caro do cardápio e depois diga que esqueceu a carteira. Quinto: nunca termine a noite com um aperto de mão dizendo: foi um prazer fazer negócios com você. Isso é chamado de encontro corporativo. Agora, se você fizer o contrário de tudo isso, no segundo encontro quem vai chegar três horas antes é ela.

- **Pronúncia:** "kkk" vai para a voz escrito como "cá cá cá"; a legenda mostra "kkk".
- **Efeitos:** tique-taque acelerado, piu do passarinho, porta rangendo, borrifo de perfume, tosse, janela abrindo, notificação, "tum" da lagosta, mariposas (bater de asas), "plim" do cartão.

## 5. Critérios de aceite

- [x] Mais sentido: situações reais de primeiro encontro, só exageradas
- [x] Sem samambaia e sem ex
- [x] 5 "nunca faça", termos pomposos, volta na dica 1 no final
- [x] Guia do canal: voz Will – Deep v4, termos amarelos acima das cabeças, nada cobrindo rosto, 1,1×
- [ ] Fase 2: voz, render, conferência
