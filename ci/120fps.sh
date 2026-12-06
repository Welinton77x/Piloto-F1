#!/usr/bin/env bash
# Converte um vídeo para 1080p a 120 fps com interpolação de movimento (quadros novos, não duplicados).
# Uso: bash ci/120fps.sh <video_entrada> <video_saida.mp4>
# O vídeo é dividido em partes processadas em paralelo (uma por núcleo de CPU).
set -euo pipefail
IN="$1"; OUT="$2"
JOBS="${JOBS:-$(nproc)}"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$IN" | tr x ' ')
DUR="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")"
# Horizontal -> 1920x1080, vertical -> 1080x1920, sem distorcer.
if [ "$W" -ge "$H" ]; then TW=1920; TH=1080; else TW=1080; TH=1920; fi
SCALE="scale=${TW}:${TH}:force_original_aspect_ratio=decrease:flags=lanczos,scale=trunc(iw/2)*2:trunc(ih/2)*2"
INTERP="minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
# Vídeo menor que 1080p: interpola antes de aumentar (mais rápido). Maior: reduz antes.
if [ $((W*H)) -lt $((TW*TH)) ]; then VF="${INTERP},${SCALE}"; else VF="${SCALE},${INTERP}"; fi

# Partes de pelo menos 4 s, uma por núcleo.
N=$(awk -v d="$DUR" -v j="$JOBS" 'BEGIN{n=int(d/4); if(n<1)n=1; if(n>j)n=j; print n}')
SEG=$(awk -v d="$DUR" -v n="$N" 'BEGIN{printf "%.3f", d/n}')
echo "Duração ${DUR}s | ${W}x${H} -> ${TW}x${TH} @120fps | ${N} partes em paralelo"

for i in $(seq 0 $((N-1))); do echo "$i"; done | xargs -P "$N" -I{} bash -c '
  i={}; ss=$(awk -v i="$i" -v s="'"$SEG"'" "BEGIN{printf \"%.3f\", i*s}")
  extra=(); [ "$i" -lt $(('"$N"'-1)) ] && extra=(-t '"$SEG"')
  ffmpeg -hide_banner -loglevel error -y -ss "$ss" -i "'"$IN"'" "${extra[@]}" -an \
    -vf "'"$VF"',format=yuv420p" -r 120 -fps_mode cfr \
    -c:v libx264 -preset slow -crf 17 -profile:v high -level:v 5.1 -g 240 -keyint_min 120 \
    "'"$TMP"'/p$(printf %03d "$i").mp4" && echo "  parte $((i+1))/'"$N"' ok"
'

for f in "$TMP"/p*.mp4; do echo "file '$f'"; done > "$TMP/lista.txt"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$IN" | grep -q .; then
  ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$TMP/lista.txt" -i "$IN" \
    -map 0:v -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
else
  ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$TMP/lista.txt" -c copy -movflags +faststart "$OUT"
fi
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of default=nw=1 "$OUT"
