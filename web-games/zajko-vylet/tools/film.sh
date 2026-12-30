#!/bin/sh
# film/<region>/0000.jpg... -> art/film/<region>.mp4 (boucle fondue) et .webp (premiere image). Usage : tools/film.sh dossier_film
D=$1; O=$(dirname "$0")/../art/film; mkdir -p "$O"
for m in spis or tn ba ke kez; do
  N=$(ls "$D/$m" | wc -l); F=18; L=$((N-F)); T=$(awk "BEGIN{print ($L-$F)/24}"); X=$(awk "BEGIN{print $F/24}")
  # les 18 dernieres images fondent dans les 18 premieres : la boucle ne saute pas
  ffmpeg -loglevel error -y -framerate 24 -i "$D/$m/%04d.jpg" -filter_complex "[0]split[a][b];[a]trim=start_frame=$F,setpts=PTS-STARTPTS[m];[b]trim=end_frame=$F,setpts=PTS-STARTPTS[d];[m][d]xfade=transition=fade:duration=$X:offset=$T,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -preset slow -crf 25 -profile:v high -movflags +faststart "$O/$m.mp4"
  ffmpeg -loglevel error -y -i "$O/$m.mp4" -frames:v 1 -quality 84 "$O/$m.webp"
done; ls -la "$O"
