# Zajko Run : prompts des retouches

*Généré par `tools/prompts_worlds.py` : modifier le script, pas ce fichier.*

Zajko Run, nouvelles images : retouches. Conception : docs/Run-conception.md.

• Deux planches seulement, après la revue du 23 décembre : tout le reste était déjà peint ou se corrige dans le jeu.
• Une seule conversation ChatGPT pour tout le monde, dans l'ordre des numéros ; le style du monde 1 sert de modèle (garde la même conversation que le monde 1 si tu peux).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les planches sont en 3072×1024, 4 colonnes × 2 lignes : le jeu découpe les cases dans l'ordre (de gauche à droite, ligne du haut puis ligne du bas).

## 1. Le coursier en trottinette : `art/sources/kolobezka_v2_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/49.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/49.jpg)). 1 = la planche actuelle du renard en trottinette (rangée du haut : les poses et la trottinette seulement, PAS l'animal).

```
Use the attached sheet only for the POSES of its top row, the scooter and the drawing style. Do NOT draw a fox: the hero of the game is a fox and the player confuses them. Do not copy the numbers or the dark bands of the reference sheet. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing LEFT, always at the SAME scale, the wheels on the same baseline near the bottom of each cell.
The character: a young WILD BOAR food courier, stocky, dark brown bristly fur, pink-beige snout, small tusks, a round bright RED helmet, a lime GREEN jacket, black trousers, a big square WHITE delivery bag with no logo on his back. He must look very different from a fox: no orange fur, no bushy tail, no blue clothes, no yellow bag.
1 riding an electric kick scooter very fast, crouched over the handlebar, determined;
2 the same, the scooter jumping over a bump, both wheels off the ground;
3 ringing his bell, mouth wide open, shouting;
4 fallen on his bottom, dazed, little spirals above his head, the scooter lying next to him, all in one compact drawing;
5 to 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : un **sanglier**, sans rien de roux ni de bleu ; casque rouge ; tourné vers la **gauche** ; cases 5 à 8 vides.

## 2. Corbeau posé, cachettes et fil électrique : `art/sources/retouches_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/50.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/50.jpg)). 1 = la planche des Tatras (rangée du bas : le corbeau, pour garder exactement le même).

```
The attached sheet shows a black raven in its bottom row: draw EXACTLY the same raven for cells 1 and 2. Ignore the other drawings. Do not copy the numbers or the dark bands of the reference sheet. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Everything is seen exactly from the side, standing on the same baseline near the bottom of each cell.
1 the RAVEN perched, standing on its two feet, wings folded along the body, head slightly tilted, watching, facing right, with a thin lighter blue-grey edge so that it reads against a dark mountain;
2 the same RAVEN knocked out, lying on its back, feet in the air, eyes as spirals;
3 a big mountain ROCK to hide behind, wider than tall (5:4), irregular angular granite block in grey with two or three flat faces, a little moss on top, NOT round, no pattern of cells;
4 a castle garden STONE PLANTER to hide behind, wider than tall (5:4), pale carved stone box with a dense trimmed green hedge on top;
5 a short piece of thick black electric CABLE, perfectly horizontal, crossing the whole width of the cell, with a bright yellow and white electric ARC crackling above it;
6 the same cable at the same place, the electric arc in another shape, so that 5 and 6 loop;
7 and 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le corbeau **ailes repliées** ; le rocher **anguleux**, pas rond ; le câble **bien horizontal** et à la même hauteur en 5 et 6 ; cases 7 et 8 vides.
