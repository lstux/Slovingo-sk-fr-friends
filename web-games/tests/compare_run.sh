#!/bin/bash
# Compare la version web de Zajko Run au simulateur C++ du firmware (meme robot, memes entrees) :
# etat du joueur a chaque image, captures d'ecran et son. Usage : compare_run.sh [dossier de travail]
#
# Le simulateur C++ est compile ici avec un volume non nul (sinon son WAV est muet).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../.." && pwd)"
W="${1:-/tmp/zajko_compare_run}"
mkdir -p "$W"
sed -e "s#\"../src/game/game.h\"#\"$REPO/esp32/zajko-run/src/game/game.h\"#" \
    -e 's#static Game game;#static Game game; audio.setVolume(2);#' \
    "$REPO/esp32/zajko-run/sim/sim.cpp" > "$W/sim_patched.cpp"
g++ -std=c++17 -O1 -ffp-contract=off -o "$W/sim_c" "$W/sim_patched.cpp" "$REPO"/esp32/zajko-run/src/game/*.cpp
status=0
run() {   # nom, options...
  local name="$1"; shift
  rm -rf "$W/$name"; mkdir -p "$W/$name/c" "$W/$name/j"
  ZR_TRACE=1 "$W/sim_c" "$@" --out "$W/$name/c" > "$W/$name/c.txt"
  ZR_TRACE=1 node "$HERE/sim_run.js" "$@" --out "$W/$name/j" > "$W/$name/j.txt"
  local d=$(diff "$W/$name/c.txt" "$W/$name/j.txt" | wc -l)
  local bad=0 n=0
  for f in "$W/$name"/c/*.ppm; do
    n=$((n+1)); cmp -s "$f" "$W/$name/j/$(basename "$f")" || { bad=$((bad+1)); echo "   difference : $name/$(basename "$f")"; }
  done
  local wav=ok
  if [ -f "$W/$name/c/audio.wav" ]; then cmp -s "$W/$name/c/audio.wav" "$W/$name/j/audio.wav" || wav=DIFFERENT; else wav=-; fi
  echo "$name : trace $d lignes differentes, captures $bad/$n differentes, son $wav"
  [ "$d" = 0 ] && [ "$bad" = 0 ] && [ "$wav" != DIFFERENT ] || status=1
}
for L in 1 2 3 4 5 6 7 8; do
  run "bot_niveau$L" --bot --level $L --frames 7000 --every 250 --wav
done
# nouveaux niveaux : parcours complets sans faute (sim/solve.cpp), dans les deux modes
for P in "$HERE"/parcours_?-?_*.txt; do
  n=$(basename "$P" .txt); w=${n#parcours_}; m=${w#*_}; w=${w%%_*}
  L=$(( (${w%-*} - 1) * 2 + ${w#*-} )); N=$(sed -n 's/^# fin //p' "$P")
  opt=""; [ $m = tazke ] && opt="--tazke"; [ $m = facile ] && opt="--facile"
  run "$n" --level $L $opt --script "$P" --frames $((N + 220)) --every 60 --wav
  grep -q "etat 2 -> 5" "$W/$n/c.txt" || { echo "   $n : l'arrivee n'est plus atteinte, relancer sim/solve"; status=1; }
done
run "train_rate" --level 2 --script "$HERE/train_rate.txt" --start-x 3830 --start-y 288 --frames 1500 --every 60 --wav
run "lampe" --level 6 --script "$HERE/lampe.txt" --start-x 1290 --start-y 288 --frames 1100 --every 50 --wav
run "boue" --level 6 --script "$HERE/boue.txt" --start-x 3030 --start-y 288 --frames 700 --every 50 --wav
run "crue" --level 8 --script "$HERE/crue.txt" --start-x 480 --start-y 2176 --frames 900 --every 50 --wav
run "bot_tazke" --bot --level 1 --tazke --frames 6000 --every 250
run "bot_facile" --bot --level 1 --facile --frames 6000 --every 250
run "bot_andrea2" --bot --level 2 --andrea --frames 5000 --every 250
run "bot_andrea6" --bot --level 6 --andrea --frames 5000 --every 250
# niveaux de l'utilisateur (dossier de la carte SD) : un vrai niveau relu du texte, puis un fichier abime
mkdir -p "$W/sd" "$W/sd_abime"
cp "$REPO/esp32/zajko-run/levels/1-1_kosice.txt" "$W/sd/b_mien.txt"
cp "$REPO/esp32/zajko-run/levels/5-2_cerpadla.txt" "$W/sd/c_nuit.txt"
sed 's/^theme:.*/theme: mars/' "$REPO/esp32/zajko-run/levels/2-1_raj.txt" > "$W/sd_abime/casse.txt"
run "perso" --sd "$W/sd" --bot --frames 5000 --every 250 --wav
run "perso_abime" --sd "$W/sd_abime" --bot --frames 400 --every 100
printf '10 12 L\n40 42 L\n60 62 R\n90 92 S\n300 700 R\n' > "$W/titre.txt"
run "perso_titre" --sd "$W/sd" --level 1 --script "$W/titre.txt" --frames 700 --every 20
exit $status
