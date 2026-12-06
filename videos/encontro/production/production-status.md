# production-status — "Vai sair com a namorada pela primeira vez? Nunca faça essas 5 coisas"

- **Fase:** 2 — **CONCLUÍDO** (2026-11-29).
- **Aprovação:** roteiro v4 (1:30) APROVADO pelo usuário em 2026-11-29 ("Ok, eu aprovo"). Créditos ElevenLabs para a narração autorizados.
- **Roteiro:** v4 (2026-11-29), `production/roteiro.md` + `production/scene-plan.ts` (14 cenas, estimativa 3155 frames / 105,2 s na voz normal; acelerar no fim para **1:30 exato**, entre 1,1× e 1,17×). Histórico: v1 sem sentido (samambaia/ex) → v2 mais sentido → v3 absurdo por especificidade → v4 com 1:30 (pedido do usuário), uma consequência a mais por "nunca faça" e Roberto de smoking no final.
- **Padrão:** `videos/GUIA-DO-CANAL.md` — voz Will – Deep (`eleven_v4`, 0.5/0.75), sem sentido, sem fato real, termos pomposos amarelos acima das cabeças, nada cobrindo rostos, ritmo final 1,1×, música baixa + versão sem música, card @professorpowerguido.
- **Fase 2 (planejado):** reaproveitar o motor de `videos/prova`; cenários novos (quarto com espelho, fachada da casa, restaurante); personagens novos (namorada, garçom); props (nuvem de perfume, celular, lagosta, carteira com mariposas, cartão de visita, passarinho, relógio de rua). Legenda: "cá cá cá" (voz) aparece como "kkk".

## Entrega
- `final/encontro-musica-baixa.mp4` e `final/encontro-sem-musica.mp4`: **90,0 s exatos**, H.264 1080×1920, 30 fps, 2700 frames, −14,7 LUFS, pico −2,9/−2,8 dBFS.
- Render na voz normal: 3193 frames (106,45 s); acelerado **1,1828×** (setpts + atempo, tom preservado) para fechar 1:30 — um pouco acima do 1,17× estimado no roteiro, porque a voz real saiu mais lenta.
- Narração: 14 falas, Will – Deep (`eleven_v4`, 0.5/0.75), gerada uma vez; legenda mostra "Cavadora 3000/4000" (voz fala por extenso).
- Ajustes técnicos (mesmo conteúdo): escavadeiras menores e ao lado da casa, espelhadas para os vidros ficarem para a câmera, cabine de vidro para ver quem dirige; escavadeira amarela sai de cena depois da terraplanagem (não tapa as cenas seguintes); tablet do Roberto abaixado; termos pomposos com tamanho automático (TERRAPLANAGEM cortava) — só a cena s3 foi re-renderizada e encaixada.
- Verificado: `tsc --noEmit`; stills revisados e corrigidos; quadros extraídos do MP4 conferidos; nenhum segundo silencioso. Não verificado: audição.
