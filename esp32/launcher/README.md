# Zajko Launcher 🎮 (ODROID-GO)

Remplace le firmware d'origine de l'ODROID-GO. Il est écrit de zéro pour ESP-IDF 5, mais suit le format et le
comportement de [odroid-go-firmware](https://github.com/OtherCrashOverride/odroid-go-firmware) : les `.fw`
existants s'installent tels quels. En plus, il télécharge les jeux d'un **catalogue en ligne** (https).

| bouton | action |
|---|---|
| haut / bas, gauche / droite | choisir un jeu, changer de page |
| A | lancer (installe d'abord en flash si ce n'est pas le jeu en place) |
| START | catalogue |
| SELECT | effacer le `.fw` de la carte ; dans le catalogue : changer de Wi-Fi |
| MENU | reprendre le jeu installé |
| B tenu à l'allumage | revenir au launcher depuis n'importe quel jeu |

La dernière ligne de la liste, **Manette Bluetooth**, change la console en manette sans fil (voir plus bas).

## Installer

Depuis [la page de flash](https://lstux.github.io/Slovingo-sk-fr-friends/games/odroid/) (Chrome ou Edge, sur un
ordinateur), ou avec `pio run -t upload`. Pense à **sauvegarder la flash avant** si tu veux pouvoir remettre le
firmware d'origine : `esptool.py --baud 460800 read_flash 0 0x1000000 odroid-go.bin`.

Les sauvegardes des jeux sont gardées (partition `nvs`, à la même place), sauf si on demande l'effacement complet.

## La carte SD

```
/odroid/firmware/*.fw      les jeux (copiés à la main ou téléchargés)
/odroid/launcher.txt       facultatif :  wifi=…   motdepasse=…   catalogue=https://…
/odroid/launcher/          état des téléchargements
/zajko-run/*.txt           niveaux de Zajko Run dessinés dans l'éditeur
```

Sans `wifi=`, la console crée un réseau « Zajko-Launcher » et affiche un code à scanner : on choisit le Wi-Fi
depuis le téléphone, il est gardé dans la console. Le mot de passe y est stocké en clair, comme dans tout ESP32
sans chiffrement de la flash.

## Le catalogue

`catalogue.json` (ici) est **tenu à la main** ; à chaque publication du site, `tools/catalogue.py` calcule tailles
et empreintes et écrit `games/odroid/catalogue.json`. Ajouter un jeu :

- compilé dans ce repo : son workflow joint le `.fw` à la release `odroid-go`, et l'entrée donne `"asset": "MonJeu.fw"` ;
- publié ailleurs : `"url": "https://…/MonJeu.fw"`. Si ce fichier change, relancer le workflow GitHub Pages.

Le launcher signale « mise à jour » quand l'empreinte du catalogue diffère de celle du fichier téléchargé.
Seul https est accepté, certificats vérifiés ; un fichier incomplet ou différent n'arrive jamais dans la liste.

Un jeu qui veut revenir au launcher choisit la partition `factory` et redémarre (voir `backToLauncher()` dans
`../zajko-run/src/main_odroid_idf.cpp`) : c'est la règle du firmware d'origine.

## Manette Bluetooth

A sur « Manette Bluetooth » : la console redémarre en manette et y reste, même éteinte et rallumée. Sur l'ordinateur ou le
téléphone, ajouter l'appareil **Zajko Pad**. On en sort en tenant MENU deux secondes, ou B à l'allumage.

- C'est une manette BLE (profil HID) : Windows, Linux, macOS, Android. Pas iPhone ni iPad, pas les consoles de salon.
- Croix : stick gauche tout ou rien et chapeau. Boutons : A 1, B 2, VOLUME 7, SELECT 11, START 12, MENU (appui court) 13.
- Trois appareils gardés au plus ; le plus ancien laisse sa place. Les clés sont dans `nvs`, avec les sauvegardes des jeux.
- Le Wi-Fi et le Bluetooth ne tiennent pas ensemble en mémoire vive, d'où les redémarrages (`src/bt.cpp`, `src/net.cpp`).
- Après un plantage, la console revient au launcher plutôt que de redémarrer en boucle.
- Zajko Run et le rallye, sur le web, reconnaissent ces boutons. Le navigateur ne voit la manette qu'après un premier appui.

`src/core/pad.h` contient la description HID et le rapport, testés sur PC : `make -C sim pad`.

## Flash (16 Mo)

`0x10000` launcher (1,94 Mo) · `0x200000` → fin : le jeu, 14 Mo au plus (15 avec le firmware d'origine). La table de
partitions est réécrite à chaque installation, avec sa somme MD5 : les `.fw` compilés avec Arduino démarrent aussi.
`utility.bin` du firmware d'origine n'est pas repris.

## Images

`art/*_src.png` : les images peintes (prompts dans `art/PROMPTS.md`). `python3 tools/images.py` les convertit : le fond de
l'écran pour le launcher, la vignette 86 × 48 pour le `.fw` de Zajko Run et le catalogue.

## Organisation et tests

```
src/core/     écrans, .fw, catalogue : portable, sans ESP-IDF
src/main.cpp  écran, boutons, carte SD, flash
src/net.cpp   Wi-Fi, https, page de réglage
sim/          le même launcher sur PC, avec une fausse flash
```

```sh
make -C sim && python3 sim/test.py captures     # il faut libcjson-dev
```

Le test couvre l'installation, les fichiers abîmés ou piégés, la coupure réseau, la mauvaise empreinte, et vérifie
que ni le launcher ni les sauvegardes ne sont touchés.
