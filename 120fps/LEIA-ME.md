# Conversor 120 fps / 1080p

1. No GitHub, abra a pasta **`120fps/entrada/`** → **Add file → Upload files** → arraste seu vídeo (mp4, mov, mkv...) → **Commit**.
2. A ação **"Converter 120fps"** começa sozinha (aba **Actions**).
3. Quando terminar, o vídeo pronto aparece em **`120fps/saida/<nome>_1080p120.mp4`**
   e também para baixar em Actions → execução → **Artifacts**.

Limites do GitHub: upload pelo site até 25 MB; por git até 100 MB.
Vídeos maiores: mande direto no chat do Claude que ele converte com o mesmo script (`ci/120fps.sh`).
