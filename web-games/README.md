# Zajko — versions web (HTML / JavaScript)

Les jeux de la console ESP32 / Odroid-Go et leurs grands frères, jouables dans un navigateur :

| jeu | page |
|---|---|
| **Zajko Run** (plateformes) | `zajko-run/index.html` |
| **Zajko Quest** (aventure et cours de slovaque, chapitres 1 à 3) | `zajko-quest/index.html` |
| **Zajko — point-and-click** (aperçu : le tram de Košice, décors peints, énigmes de slovaque) | `aventure/index.html` |
| **Zajko Rally** (rallye, récompense du cours adulte) | `zajko-rally/index.html` |
| **Na výlete so zajačicou** (balade et rallye 3D dans huit coins de Slovaquie, en alpha, en ligne sous `games/rallye/`) | `zajko-vylet/index.html` |
| **Orol** (vol arcade : un aigle au-dessus des Tatras, radio du renard et de la hase ; essai, sans lien depuis les autres pages, prévu pour le cours adulte) | `orol/index.html` |

Et deux pages autour des jeux :

- `zajko-run-editeur/` : l'éditeur de niveaux de Zajko Run. La carte est dessinée par le moteur du jeu lui-même ; les
  niveaux sont gardés dans le navigateur (le jeu web les propose à gauche du premier niveau) et sortent en `.txt` ;
- `odroid/` : installer le [launcher](../esp32/launcher/) sur l'ODROID-GO depuis le navigateur. Le catalogue et les
  fichiers compilés y sont ajoutés à la publication du site.

Fichiers statiques, sans serveur ni compilation : ouvrir `index.html` (le lanceur), ou publier le
dossier tel quel (GitHub Pages...). Les scripts sont classiques (pas de modules), ça marche aussi
en `file://`.

## Fidélité

Le code de jeu est un **portage ligne à ligne** du C++ du firmware (`esp32/zajko-run`,
`esp32/zajko-quest`) : même logique à 60 Hz, mêmes images, polices, niveaux, cartes, textes du cours,
même synthé audio (22 050 Hz, entiers), même rendu 320 × 240 en RGB565 par bandes de 40 lignes.
Zajko Run reproduit même l'arithmétique `float` 32 bits du firmware (`Math.fround`).

Les images, niveaux, cartes et textes ne sont **pas recopiés à la main** : ils sont lus dans les
fichiers que le firmware embarque (`src/game/gen/*.inc`). Quand les jeux ESP32 évoluent, on
régénère les données et la version web suit.

## Suivre les jeux ESP32

Après avoir régénéré les assets côté ESP32 (`tools/build_assets.py`, `tools/build_course.py`) :

```sh
python3 web-games/tools/export_run.py          # images, polices, niveaux de Zajko Run
python3 web-games/tools/export_quest.py        # images, cartes, cours et scènes de Zajko Quest
python3 web-games/tools/export_audio.py run    # musique et effets (parse audio.cpp)
python3 web-games/tools/export_audio.py quest
```

Si la **logique** change (`game.cpp`, `world.cpp`, `dialog.cpp`, `story.cpp`, `chapterN.cpp`...), il
faut reporter le changement dans `zajko-*/js/` (même découpage de fichiers et mêmes noms que le C++,
pour retrouver facilement l'endroit). Un nouveau chapitre de Quest demande en plus ses fonctions
`chN...` dans `zajko-quest/js/game.js`.

## Vérifier que la version web reste identique

Les tests rejouent les mêmes scénarios dans le simulateur C++ du firmware et dans la version web
(Node, sans navigateur), puis comparent le journal des événements, chaque capture d'écran (PPM)
et le son (WAV) octet par octet :

```sh
web-games/tests/compare_run.sh      # Zajko Run : 4 niveaux, robot, Andrea, trajectoires image par image
web-games/tests/compare_quest.sh    # Zajko Quest : chapitres 1 à 3 (dont la chute dans la gorge et le rappel d'objectif), choix, menus, sauvegarde, reprise
node web-games/tests/browser_page.js zajko-quest /tmp/captures   # la vraie page dans Chromium (Playwright)
```

```sh
node web-games/tests/niveaux_test.js     # format des niveaux : les 12 du jeu passent sans rien perdre
node web-games/tests/editeur_test.js     # l'éditeur dans Chromium (Playwright)
```

Il faut `g++`, `node` (≥ 18) et, pour le dernier, `playwright`. Résultat attendu : « 0 lignes
différentes, 0 captures différentes, son ok ». Les simulateurs `tests/sim_run.js` et
`tests/sim_quest.js` ont la même ligne de commande que ceux du firmware (`--script`, `--bot`,
`--auto`, `--shots`, `--wav`, `--save`...).

## Commandes

| | clavier | manette | écran tactile |
|---|---|---|---|
| croix | flèches, WASD | croix, stick | croix |
| A (sauter, valider) | Espace, K | A, Y | A |
| B (courir, annuler) | Maj, J, X | B, X | B |
| Start | Entrée, P | Start | START |
| Select | Tab, C, Retour arrière | Select | SELECT |
| volume | V | L, R | VOL |

Les boutons tactiles n'apparaissent que sur un écran tactile. Les touches suivent la position
physique (clavier AZERTY compris).

## Différences avec la console

- **Sauvegarde** : `localStorage` du navigateur (la console utilise la NVS). Zajko Quest garde le
  même bloc de 68 octets que le firmware (même somme de contrôle).
- **Volume** : 2 au premier lancement (la console démarre muette) ; il est mémorisé. Le son démarre
  au premier appui ou toucher (règle des navigateurs).
- **MENU** (retour au lanceur de la console) : remplacé par le lien « Jeux ».
- Pas de carte SD : les niveaux de l'éditeur sont gardés dans le navigateur, le cours de Quest est embarqué.
