# Zajko Run : prompts des images du monde 3 (Vysoké Tatry)

*Généré par `tools/prompts_worlds.py` : modifier le script, pas ce fichier.*

Zajko Run, nouvelles images du monde 3 (Vysoké Tatry). Conception : docs/Run-conception.md.

• Le monde 3 : les Tatras, de jour (3-1) puis la nuit d'orage (3-2). La nuit et les éclairs sont dessinés par le jeu.
• Une seule conversation ChatGPT pour tout le monde, dans l'ordre des numéros ; le style du monde 1 sert de modèle (garde la même conversation que le monde 1 si tu peux).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les planches sont en 3072×1024, 4 colonnes × 2 lignes : le jeu découpe les cases dans l'ordre (de gauche à droite, ligne du haut puis ligne du bas).

## 1. Au-dessus des nuages : `art/sources/tatry_daleko_src.png` (fond lointain 3:1, image pleine)

**À joindre** : `art/refs/28.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/28.jpg)). 1 = la cabane des Tatras dans le point & click (la lumière et les couleurs).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet. Do not draw characters.

Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): high above the clouds in the Tatra mountains at the end of a bright, cold afternoon: jagged grey granite peaks in layers, a sea of soft clouds below, a few patches of old snow, a hint of a gathering storm far on the right. The upper half is mostly sky, the lower part is calm and low-contrast so that characters stay readable in front. No characters, no text. The left and right edges must join perfectly: the image repeats endlessly side by side.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les sommets **découpés**, des couleurs froides **mais claires**, les bords gauche et droit **qui se raccordent**.

## 2. Éboulis, pins et paroi : `art/sources/tatry_mid_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/29.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/29.jpg)). 1 = l'intérieur de la cabane (seulement pour la palette du bois et de la pierre).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): a high-mountain slope: scree of grey boulders, a few twisted mountain pines (kosodrevina), a steep granite wall on the right half and a flat rocky shelf on the left half. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : un décor **horizontal**, pas de sol, la paroi **sans fissure énorme** (on doit voir Gab devant), même style que le monde 2.

## 3. La planche des blocs du monde 3 : `art/sources/tatry_zem_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/24.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/24.jpg)). 1 = la planche des blocs du monde 1 (la disposition seulement).

```
Use the attached sheet only for the LAYOUT of the grid (one tile per cell, same order). Do not copy its content or its drawing. Do not copy the numbers or the dark bands of the reference sheet.

Create a tile sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Every drawing is a flat SQUARE tile (or a long flat plank for cell 6), seen exactly from the front, filling its cell almost entirely, so the tiles can be placed side by side. World theme: high Tatra mountains, granite and alpine grass.
1 top of the ground: short yellowish alpine grass with a few tiny flowers on top of grey granite;
2 plain earth below the ground: grey gravel and stones;
3 solid stone block: big grey granite with white mineral veins;
4 a bonus crate with a yellow star on it, carved in a wooden crate with metal corners;
5 the same crate, empty and used, dull and grey;
6 a long thin ledge: a flat slab of rock with a thin edge;
7 a row of spikes sticking up from a base: a row of sharp pointed granite shards;
8 a cracked, crumbling block: slate-like rock breaking apart with dark cracks.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **8 cases dans l'ordre**, le granit **pas trop sombre**, chaque bloc **plein et carré**.

## 4. Chamois et corbeau : `art/sources/tatry_ennemis_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/30.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/30.jpg)). 1 = le chamois et le geai du point & click (le style, les couleurs).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 4: a CHAMOIS (mountain goat-antelope with short hooked horns): 1 scratching the ground with a front hoof; 2 head up, alert, ears straight; 3 charging, head down, legs stretched; 4 hit, dizzy, on its knees.
5 to 7: a RAVEN, black, shiny, big beak: 5 flying with wings up; 6 wings down; 7 diving fast, wings back.
8 a blob of thick brown MUD with small stones, splashing.
The chamois is about as big as the fox, the raven half its size.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le chamois **identique** sur les 4 images, le corbeau **bien noir avec des contours clairs**, la boue **sans vert**.

## 5. Le gardien du refuge et le monsieur au sourire : `art/sources/tatry_pnj_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/31.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/31.jpg)). 1 et 2 = le gardien du refuge, 3 et 4 = le monsieur au sourire (point & click).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 3: the HUT KEEPER of the adventure: 1 standing, 2 talking, 3 pointing to the sky.
4 to 6: the SMILING MAN of the adventure, holding a long TORCH in his right hand: 4 standing, 5 the same, a bit leaning, 6 holding the torch up. The torch has a dark stick and NO flame (the game draws the flame).
7 a PHOTO, seen from the front, a landscape with no readable detail, a white border (evidence item).
8 a BUSINESS CARD, white with a thin dark line, no text, seen from the front (evidence item).

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les deux hommes **bien reconnaissables**, la torche **sans flamme**, la photo et la carte **sans aucun texte**.

## 6. Courants d'air, rafales, rochers : `art/sources/tatry_objets_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/30.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/30.jpg)). Pas de référence particulière.

```
A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 to 3: an UPDRAFT column of rising air, tall and thin, made of three or four soft curved white-blue wind streaks with a few floating light feathers, three slightly different frames so that they loop.
4 and 5: a horizontal WIND GUST, long white-blue streaks with a swirl at the end, two different frames.
6 a big round-ish boulder of grey granite;
7 a small jagged falling rock;
8 a mud wave, a thick brown wall of mud with a foamy top, seen from the side.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le courant d'air **lisible même tout petit**, les rafales **sans contour noir épais**, la vague de boue **bien brune**.

## 7. La cabane de montagne : `art/sources/tatry_chata_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/28.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/28.jpg)). 1 = la cabane dans le point & click.

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 a mountain HUT of wood and stone with a steep roof, one lit window, seen from the front, as wide as its cell, ground line at the bottom;
2 the same hut, the window dark;
3 a wooden signpost with three blank arrows;
4 a hanging LANTERN, unlit;
5 the same lantern, lit, warm glow;
6 a small stack of firewood;
7 a rock cairn (three stacked stones);
8 a small alpine flower patch.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la cabane **entière dans sa case**, les deux lanternes **identiques sauf la lumière**, rien d'écrit sur les panneaux.

## 8. Retouche : le chamois sauvage : `art/sources/tatry_kamzik_src.png` (planche 4×1, fond vert)

**À joindre** : `art/refs/38.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/38.jpg)). 1 = les bêtes du monde 2 (le style seulement : des animaux, pas des personnages habillés).

```
Use the attached image only for the drawing style: real ANIMALS, not dressed characters. Do not copy its content. Do not copy the numbers or the dark bands of the reference sheet.

A very wide image in 3:1 format (3072x1024 pixels) with FOUR drawings side by side in one row, equal spacing, nothing touching the borders. A WILD CHAMOIS, a real mountain animal on four legs: NO clothes, NO backpack, NO accessories, brown summer coat, pale face with a dark stripe across the eyes, short black hooked horns. Seen exactly from the SIDE, facing RIGHT, same scale and same baseline in the four drawings:
1 scratching the ground with a front hoof, head low, a few small stones flying;
2 head up, alert, ears straight;
3 charging, head down, horns forward, legs stretched in a gallop;
4 hit and dizzy, kneeling on its front legs, eyes closed. NO stars, NO lines around it.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : un **vrai chamois** à quatre pattes, **sans vêtements ni sac**, le même animal dans les 4 images, pas d'étoiles.
