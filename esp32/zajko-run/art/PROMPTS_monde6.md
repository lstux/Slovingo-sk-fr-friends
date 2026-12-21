# Zajko Run : prompts des images du monde 6 (Bratislava)

*Généré par `tools/prompts_worlds.py` : modifier le script, pas ce fichier.*

Zajko Run, nouvelles images du monde 6 (Bratislava). Conception : docs/Run-conception.md.

• Le monde 6 : Bratislava, sur les toits des trams au crépuscule (6-1) puis la course contre la montre jusqu'au château (6-2). Le compte à rebours, les fils du tram et les faisceaux des projecteurs sont dessinés par le jeu.
• Une seule conversation ChatGPT pour tout le monde, dans l'ordre des numéros ; le style du monde 1 sert de modèle (garde la même conversation que le monde 1 si tu peux).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les planches sont en 3072×1024, 4 colonnes × 2 lignes : le jeu découpe les cases dans l'ordre (de gauche à droite, ligne du haut puis ligne du bas).

## 1. Le ciel de Bratislava, fin de journée : `art/sources/bratislava_daleko_src.png` (fond lointain 3:1, image pleine)

**À joindre** : `art/refs/45.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/45.jpg)). 1 = la rue de Bratislava et la vieille ville dans le point & click (la lumière et les couleurs).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet. Do not draw characters.

Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the sky over Bratislava at the end of the day, just after sunset: a warm pink and orange sky going to violet at the top, long thin clouds, far away the silhouette of the old town with the castle on its hill, the Danube bridge with its tower, a few distant tower blocks, a thin river of lights. Warm, soft, a little nostalgic. The upper half is mostly sky, the lower part is calm and low-contrast so that characters stay readable in front. No characters, no text. The left and right edges must join perfectly: the image repeats endlessly side by side.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le ciel **rose et orange**, les silhouettes **lointaines et plates**, les bords **qui se raccordent**.

## 2. Les toits de la ville (6-1) : `art/sources/bratislava_mid_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/45.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/45.jpg)). 1 = la rue et la vieille ville dans le point & click (le style seulement).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the rooftops of Bratislava old town at dusk seen from the tram line: pastel facades with red-tile roofs and chimneys, a church tower, tram overhead wires and poles, a few lit windows, a street lamp, a tram stop shelter. Warm, tidy, evening light. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les façades **alignées sur la même ligne**, les fils du tram **fins**, rien dans le ciel, fond magenta uni.

## 3. Le château la nuit (6-2) : `art/sources/hrad_mid_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/46.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/46.jpg)). 1 = la terrasse au-dessus du Danube dans le point & click (le style seulement).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the castle terrace of Bratislava by night: a long stone balustrade with warm lamps, the white castle with its four towers lit up, trees in the dark, the city lights below and a floodlit bridge in the distance. Deep blue and gold, calm and a little tense. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la balustrade **sur la même ligne**, le château **lisible mais pas trop contrasté**, un ciel **vide**.

## 4. La planche des blocs du monde 6 : `art/sources/bratislava_zem_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/24.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/24.jpg)). 1 = la planche des blocs du monde 1 (la disposition seulement).

```
Use the attached sheet only for the LAYOUT of the grid (one tile per cell, same order). Do not copy its content or its drawing. Do not copy the numbers or the dark bands of the reference sheet.

Create a tile sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Every drawing is a flat SQUARE tile (or a long flat plank for cell 6), seen exactly from the front, filling its cell almost entirely, so the tiles can be placed side by side. World theme: Bratislava, tram roofs, old town terraces and castle stone.
1 top of the ground: red-brown clay roof tile row with a thin light edge, like a tram roof;
2 plain earth below the ground: dark brick and mortar wall;
3 solid stone block: pale grey cut stone block, like castle masonry;
4 a bonus crate with a yellow star on it, a wooden crate with a metal band, stackable;
5 the same crate, empty and used, dull and grey;
6 a long thin ledge: a thin iron balcony rail with small round bars;
7 a row of spikes sticking up from a base: a row of black iron railing spikes on a stone base;
8 a cracked, crumbling block: a slate roof tile with cracks, about to fall.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **8 cases dans l'ordre**, le dessus **net**, chaque bloc **carré et plein**.

## 5. La mouette et le projecteur : `art/sources/bratislava_ennemis_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/47.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/47.jpg)). 1 = les pigeons du point & click (le style, la taille). Pour le projecteur, la caméra de la carte du monde 5 sert de modèle.

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 to 3: a SEAGULL flying, seen exactly from the side, facing left, grey and white with yellow beak and legs, 3 frames of the wing beat so that they loop (wings up, middle, down);
4 and 5: a small STAGE SPOTLIGHT hanging from a short mount, seen from the side, looking down-left: 4 calm, a dim yellow glass; 5 alert, the glass bright white;
6 to 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la mouette **identique** sur les 3 images, le projecteur **lisible en 16 px**, cases 6 à 8 vides.

## 6. Le monsieur au sourire, Gab et les preuves : `art/sources/bratislava_pnj_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/48.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/48.jpg)). le monsieur au sourire, Gab, le carnet vert et la boîte de relevés (point & click).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 and 2: the SMILING MAN of the adventure, in his grey suit, running toward the right with a big fixed smile, arms swinging: 1 and 2 are the two steps of the run, so that they loop. No torch.
3 and 4: GAB of the adventure: 3 standing, relaxed; 4 laughing with one arm raised.
5 a small GREEN NOTEBOOK, closed, seen from the front, with an elastic band, no text (evidence);
6 a small CARDBOARD BOX of old measurements, with a little label and no readable text (evidence);
7 and 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le monsieur **reconnaissable en course**, Gab **identique à celui du point & click**, le carnet et la boîte **sans texte lisible**.
