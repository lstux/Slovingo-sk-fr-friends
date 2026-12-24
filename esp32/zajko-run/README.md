# Zajko Run 🦊 (ODROID-GO)

Un jeu de plateforme dans l'univers de [Zajko Friends](https://github.com/lstux/Slovingo-sk-fr-friends) :
le renard traverse la Slovaquie de Košice à Bratislava, et Andrea peut prendre sa place. Ici, pas de leçon : c'est un pur jeu
d'action à la Mario / Sonic, avec le slovaque juste en décor (panneaux, « Stlač START »,
« Ahoj! To si ty? » d'Andrea à l'arrivée).

**Le jeu est en cours de réécriture** sur l'histoire « Circuit fermé » : voir `docs/Run-conception.md`. Les mondes 1
à 4 sont faits, avec des images provisoires.

Niveau 1 : **Košice, rue Hlavná**. Les trottinettes, les toits, le **tram express** au-dessus du chantier, la tour de
la cathédrale, des **pigeons qui plongent**, des guêpes, une **pièce à conviction** bien cachée et des
**medovníky** (cœurs en pain d'épices) à ramasser. 50 medovníky = une vie. Fini en normal, il s'ouvre en mode
***Ťažké*** (haut / bas sur l'écran titre).

Les niveaux suivent l'ordre du cours.

Niveau 2 : **Nula litrov**. Le parc de Košice à sec : le **sol** s'effondre, l'**étang de boue** ne se passe qu'en
planant avec Andrea, les **buses** de la fontaine propulsent (A maintenu pour monter plus haut). Puis la gare : le
**train** démarre, il faut le rattraper, sauter sur son toit et remonter jusqu'à la locomotive.

Niveau 2-1 : **Suchá Belá**. Échelles, **grenouilles**, et la tour où les **rondins** dévalent d'étage en étage.
Deux chemins : en haut pour qui sait planer, en bas pour les prudents. Pán Orol à l'arrivée.

Niveau 2-2 : **Bobria hrádza**, le soir. Les **castors** propulsent d'un coup de queue, les **chauves-souris** plongent,
et le torrent se descend sur un **tronc**.

Niveau 3-1 : **Nad oblakmi**. Des **chamois** qui chargent, des **corbeaux** qui volent les medovníky, une paroi à
grimper, puis un grand vol d'Andrea dans les **courants d'air**. Le gardien du refuge à l'arrivée.

Niveau 3-2 : **Búrka**, la nuit d'orage. Les éclairs montrent le chemin, la **lampe** du monsieur au sourire balaie le
sol (on se cache derrière les rochers), puis la **coulée de boue** nous poursuit jusqu'au matin.

Niveau 4-1 : **Suchý potok**. Des **moutons** trampolines, des **coqs** qui nous courent après, des plaques OPTIKA à ouvrir,
et dessous des tuyaux, leur **courant**, une **vanne** et ses grilles. Katka à l'arrivée.

Niveau 4-2 : **Povodeň**, tout en hauteur (40 x 176 cases). L'**eau monte**, **Maťo** nous lance de toit en toit, et cinq
**canetons** à ramener. Marek à l'arrivée.

**Andrea** (la lapine) rejoint la partie à l'arrivée du niveau 1 (« Ahoj! To si ty? »). À partir du
niveau 2, les deux avancent ensemble : le personnage non contrôlé suit le trace du premier, avec un
petit retard. **SELECT** (en jeu) passe de l'un à l'autre. Chacun a sa capacité : le renard court plus
vite, Andrea **plane** en tombant (tenir A : chute lente, ses oreilles en parachute).

Un coup qui tue le personnage contrôlé le fait basculer sur l'autre, sans perdre de vie : le premier
revient au bout de 6 secondes, à côté de celui qui court. Les vies et les medovníky sont communs ;
si les deux sont tombés, on perd une vie comme d'habitude.

La progression est sauvegardée (niveaux débloqués, meilleur temps et medovníky par niveau) ;
sur l'écran titre, gauche/droite choisit le niveau. Le personnage actif n'est pas sauvegardé : on repart du renard.

## Commandes

| bouton | action |
|---|---|
| croix | se déplacer, monter/descendre une échelle |
| A | sauter (tenir pour sauter plus haut, rebondir plus haut sur un ennemi ou un ressort) |
| B | courir (indispensable pour le grand trou) |
| START | pause |
| SELECT (en jeu, à partir du niveau 2) | changer de personnage : renard ou Andrea |
| SELECT (en pause) | retour à l'écran titre |
| VOLUME | volume (5 niveaux) |
| MENU (tenir 1 s) | retour au lanceur du firmware d'origine |

## Jouer à ses propres niveaux

L'[éditeur](https://lstux.github.io/Slovingo-sk-fr-friends/games/zajko-run-editeur/) (`web-games/zajko-run-editeur`)
dessine un niveau et l'enregistre en `.txt`, au format de `levels/`. Pose le fichier dans le dossier **`zajko-run/`** de
la carte SD (40 fichiers au plus) : sur l'écran titre, **gauche** depuis le premier niveau. Si le fichier a un défaut,
la raison s'affiche à la place de son nom. Ces niveaux ne touchent pas à la sauvegarde. La carte est lue au démarrage
du jeu. Lecture : `src/game/level_text.cpp` (console) et `web-games/zajko-run/js/niveau.js` (web), mêmes règles.
L'environnement Arduino n'a pas la carte SD.

## Installer sur la console

Le plus simple : le [Zajko Launcher](../launcher/), qui télécharge le jeu tout seul. Avec le firmware d'origine :


1. Récupérer `ZajkoRun.fw` : dans les *Artifacts* du workflow GitHub Actions
   « Zajko Run (ODROID-GO) » (artefact `ZajkoRun-odroid-go`), ou en compilant (ci-dessous).
2. Le copier dans `/odroid/firmware/` sur la carte SD.
3. Éteindre, puis allumer en tenant **B** : choisir *Zajko Run*, valider avec START.

## Compiler

```sh
pio run                 # env odroid-go-idf (par défaut) : .pio/build/odroid-go-idf/ZajkoRun.fw
pio run -t upload       # flasher en USB (remplace le firmware d'origine, voir plus bas)
```

Deux environnements PlatformIO :

- **`odroid-go-idf`** (par défaut) : ESP-IDF 4.4, sans somme MD5 dans la table de partitions.
  C'est celui qui démarre depuis le `.fw` installé par le lanceur d'origine.
- **`odroid-go`** : Arduino. Il fonctionne en flashage USB, mais plante au démarrage depuis le
  `.fw` (« No MD5 found in partition table ») : la bibliothèque Arduino précompilée exige la somme MD5.

Le `.fw` est fabriqué après le build par `scripts/make_fw.py` → `tools/mkfw.py`
(portage Python de l'outil `mkfw` d'origine).

Le flashage USB remplace la table de partitions du lanceur d'origine : pour le retrouver,
réécrire une sauvegarde complète de la flash (`esptool.py write_flash 0x0 sauvegarde.bin`).
Faire cette sauvegarde avant tout `pio run -t upload`.

## Organisation

```
src/main_odroid_idf.cpp   matériel (ESP-IDF) : écran (LovyanGFX, DMA par bandes), boutons, son (DAC)
src/main_odroid.cpp   matériel (Arduino, flashage USB seulement)
src/game/             le jeu, sans Arduino : physique, ennemis, tram, états, rendu, synthé
src/game/gen/         données générées (images, polices, niveaux) : ne pas éditer
levels/*.txt          niveaux en texte (légende en tête de fichier)
art/                  images sources (PNG) ; art/PROMPTS.md pour les remplacer par des images IA
tools/                générateurs et convertisseurs (Python 3 + Pillow, numpy, matplotlib)
sim/                  simulateur PC : même code de jeu, captures PPM et son WAV
```

Le rendu compose l'écran par bandes de 320 × 40 dans deux petits tampons, envoyés par DMA
pendant qu'on calcule la bande suivante : pas besoin d'un tampon d'écran complet. La logique
tourne à 60 Hz fixes, l'affichage autour de 30 images/s.

## Modifier

- **Un niveau** : éditer `levels/1-1_kosice.txt` (caractères expliqués en tête), puis
  `python3 tools/build_assets.py`. Les fichiers sont joués dans l'ordre de leur nom (`5-1_xxx.txt` serait le suivant).
- **Les graphismes** : voir `art/PROMPTS.md` (prompts Gemini / ChatGPT, état de chaque
  image, puis `tools/import_ai.py` pour les importer ; les images IA d'origine sont gardées
  dans `art/sources/`). Tous les graphismes viennent maintenant de Gemini (sauf les icônes du HUD).
  Les générateurs provisoires (`tools/make_placeholder_art.py`, `tools/make_sprites.py`) restent
  pour de nouveaux niveaux ; `make_placeholder_art.py` écrase les images importées.
  Les images provisoires de Sucho, Raj et Tatry viennent de `make_placeholder_levels.py` et
  `make_placeholder_raj.py`, qui ne touchent jamais une image IA importée.
- **Les graphismes** : Andrea a une planche de cases 48×48 (`art/sprites/rabbit_48x48.png`),
  même format que le renard : 7 lignes (idle, run, jump, fall, hurt, win, climb).
- **Les secrets** : `x` = faux mur (dessiné comme le sol, on le traverse ; les cases voisines forment un
  seul passage, révélé en y entrant), `O` = medovník dans un faux mur, `u` = bloc caché (invisible,
  se révèle en le cognant par en dessous : 5 medovníky). Le compteur « Tajomstvá n/total » s'affiche
  à la fin du niveau et le meilleur score est sauvegardé avec la progression (sauvegarde v4 :
  les anciennes sauvegardes sont ignorées). Le simulateur accepte `--after N` (continue N images après l'arrivée).
- **La physique** : constantes en tête de `src/game/game.cpp` (vitesse, gravité, saut...).

## Tester sur PC

```sh
make -C sim
build/sim --bot --every 120 --out /tmp/zr          # le robot joue, une capture toutes les 2 s
build/sim --level 2 --andrea --bot --out /tmp/zr   # niveau 2 : Andrea est le personnage actif, le renard la suit
build/sim --bot --start-x 2950 --out /tmp/zr       # démarre près de l'arrivée
build/sim --level 1 --tazke --bot --out /tmp/zr    # mode difficile
make -C sim solve && build/solve 1 0 300 -1 0      # prouve qu'un niveau se termine sans un coup (voir sim/solve.cpp)
build/sim --level 2 --start-x 1300 --start-y 272 --script s.txt --out /tmp/zr   # niveau 2, position donnée
build/sim --sd mes_niveaux --bot --out /tmp/zr      # le premier .txt du dossier, comme depuis la carte SD
build/sim --save /tmp/zr.sav ...                    # sauvegarde dans un fichier
build/sim --script mon_script.txt --wav --out /tmp/zr
```

Un script liste des plages d'images et des boutons (`100 102 S` = START des images 100 à 102,
`260 330 RB` = droite + B), et `shot 318` pour une capture.

## Crédits

Personnages : renard et lapine de Slovingo / MathPulse. Musique « Hlavná » : air original
(ré majeur, quarte augmentée à la manière des chants slovaques, rythme de polka).
Polices : DejaVu Sans (licence Bitstream Vera) et Poppins (SIL OFL), converties en bitmaps.
