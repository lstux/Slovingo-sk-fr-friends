# Zajko Rally 🦊🐰 (ODROID-GO)

Le portage pour l'ODROID-GO (320 x 240, ESP32) du jeu de rallye `web-games/zajko-rally`, en **pseudo-3D**. Première
spéciale : **Cesta slobody**, au pied des Hautes Tatras.

Même route, même conduite, mêmes annonces d'Andrea, mêmes arbres aux mêmes endroits que le jeu web : tout est tiré de son
code et de ses images par `tools/build_assets.py`. Le robot de test fait le même temps dans les deux jeux, au centième près.

## Commandes

| bouton | action |
|---|---|
| gauche / droite | tourner |
| A (ou haut) | gaz |
| B | frein à main : en tournant, lance un dérapage ; garder A pour le tenir, contre-braquer pour l'arrêter |
| bas | frein |
| SELECT | radio : morceau suivant, puis éteinte ; sur l'écran titre : affiche les images par seconde |
| START | pause |
| VOLUME | volume du son |
| MENU (tenir 1 s) | retour au lanceur d'origine |

« Plyn : sám » sur l'écran titre : la voiture accélère toute seule.

## Installer

`ZajkoRally.fw` est dans les *Artifacts* du workflow GitHub Actions « Zajko Rally (ODROID-GO) ». Le copier dans
`/odroid/firmware/` sur la carte SD, éteindre, puis allumer en tenant **B**. Pour compiler : `pio run` ; en USB :
`pio run -t upload` (remplace le firmware d'origine, voir `../zajko-run/README.md`).

## Comment c'est fait

- `src/game/sim.cpp` : la conduite, portage de `js/sim.js`.
- `src/game/render.cpp` : la route projetée en perspective puis remplie ligne par ligne ; le décor en images déjà réduites
  (moitié, quart...), choisies selon la distance ; huit niveaux de brume calculés d'avance. Si la console ralentit
  (plus de 42 ms par image), le décor lointain s'allège tout seul.
- `src/game/audio.cpp` : la radio (les six morceaux du jeu web, en quatre voix), les effets et le moteur.
- `src/game/gen/` : données générées, commitées (compiler ne demande ni node ni Python). À refaire après un changement
  d'image ou de route : `python3 tools/build_assets.py`. Les planches casquées `pilot` et `kopilot` seront prises toutes seules.
- `sim/` : le jeu sur PC, `make -C sim && ./build/sim --at 20,45 --out /tmp/z` (options `--mode 0..2`, `--pirate`,
  `--slepy`, `--wav`). Avec `make -C sim FLAGS=-DPERF`, il estime le temps par image sur la console.

## À faire

- Essai sur la vraie console : fluidité, son du petit haut-parleur, taille des textes.
- Les six autres spéciales. L'ESP32 ne voit que 4 Mo de données à la fois : les images de chaque spéciale iront sans doute
  dans une partition à part, ouverte au chargement.
- Slovaque à faire relire par un natif, comme le reste.
