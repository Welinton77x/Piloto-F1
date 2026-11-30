# production-status — "Primeiro dia na academia? Então nunca faça essas 5 coisas"

- **Fase:** CONCLUÍDO (v2, 2026-11-30): personal e coral refeitos no estilo do Professor; fala final "Se quiser saber mais dicas, segue o Professor. Até o Valdemar já segue."
- **Roteiro:** v1.1 aprovado ("Pode fazer, eu aprovo"), sem "modelo Cavaleiro 2000".
- **Voz:** ElevenLabs Will – Deep v4 (s50/sim75), 11 falas, 84,1 s; tempos por palavra em `src/data/timing.json`.
- **Render:** 2977 frames (99,2 s, com a fala final s12) → acelerado 1,10× (padrão do canal) → **90,0 s**.
- **Entregas:** `final/academia-musica-baixa.mp4` (música ~29 dB abaixo da voz) e `final/academia-sem-musica.mp4`; −14,7 LUFS, pico ≤ −2,4 dBFS.
- **Cenário:** academia com forro + luminárias (dentro) e laje com mureta (fora); padaria com telhado de duas águas; estacionamento G2.
- **Conferência:** quadros de cada cena revisados (nada cobrindo rostos, termos acima das cabeças). Áudio não ouvido pelo agente.
