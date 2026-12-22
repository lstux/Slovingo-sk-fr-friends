# Zajko Run : prompts des images du monde 5 (Datacentrum)

*Généré par `tools/prompts_worlds.py` : modifier le script, pas ce fichier.*

Zajko Run, nouvelles images du monde 5 (Datacentrum). Conception : docs/Run-conception.md.

• Le monde 5 : le data center, journée portes ouvertes (5-1) puis salle des pompes (5-2). Les faisceaux des caméras et les jets de vapeur sont dessinés par le jeu.
• Une seule conversation ChatGPT pour tout le monde, dans l'ordre des numéros ; le style du monde 1 sert de modèle (garde la même conversation que le monde 1 si tu peux).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les planches sont en 3072×1024, 4 colonnes × 2 lignes : le jeu découpe les cases dans l'ordre (de gauche à droite, ligne du haut puis ligne du bas).

## 1. Le ciel de la zone industrielle : `art/sources/data_daleko_src.png` (fond lointain 3:1, image pleine)

**À joindre** : `art/refs/40.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/40.jpg)). 1 = la salle des serveurs dans le point & click (la lumière et les couleurs).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet. Do not draw characters.

Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the sky over an industrial zone at the edge of a Slovak city at the end of the afternoon: a cold blue-grey sky with thin clouds, far away a few flat buildings, cooling towers with a little steam, power lines, a distant tower. Cool, clean, a little cold. The upper half is mostly sky, the lower part is calm and low-contrast so that characters stay readable in front. No characters, no text. The left and right edges must join perfectly: the image repeats endlessly side by side.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : des tons **bleu froid**, des silhouettes **plates et lointaines**, les bords **qui se raccordent**.

## 2. La salle des serveurs (5-1) : `art/sources/data_hala_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/40.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/40.jpg)). 1 = la salle des serveurs dans le point & click (le style seulement).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the inside of a big data centre hall seen from the side: long rows of tall server cabinets all along the wall, little green, amber and blue lights, cable trays running overhead, a few glass doors, a large wall clock. Clean, cold, open-day look. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les baies **alignées sur la même ligne**, les petites lumières **lisibles**, pas de personnage, fond magenta uni.

## 3. La salle des pompes (5-2) : `art/sources/data_cerpadla_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/41.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/41.jpg)). 1 = la salle des pompes dans le point & click (le style seulement).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the pump room under a data centre: big blue pumps on concrete bases, thick pipes in different colours with valve wheels, a huge ventilation fan behind a grille, a pressure gauge on the wall, a hazard stripe at the bottom of the wall. Loud, damp and technical. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les tuyaux **bien lisibles mais pas trop contrastés**, un grand ventilateur **visible**, rien dans le ciel.

## 4. La planche des blocs du monde 5 : `art/sources/data_zem_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/24.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/24.jpg)). 1 = la planche des blocs du monde 1 (la disposition seulement).

```
Use the attached sheet only for the LAYOUT of the grid (one tile per cell, same order). Do not copy its content or its drawing. Do not copy the numbers or the dark bands of the reference sheet.

Create a tile sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Every drawing is a flat SQUARE tile (or a long flat plank for cell 6), seen exactly from the front, filling its cell almost entirely, so the tiles can be placed side by side. World theme: a data centre, raised floor and technical rooms.
1 top of the ground: grey raised-floor tile with a thin light edge and a small slot;
2 plain earth below the ground: dark concrete slab with a pipe duct;
3 solid stone block: grey metal wall panel with rivets;
4 a bonus crate with a yellow star on it, a blue plastic crate with a handle, stackable;
5 the same crate, empty and used, dull and grey;
6 a long thin ledge: a flat metal cable tray with small holes;
7 a row of spikes sticking up from a base: a row of orange-red hazard spikes on a metal base, like a cable cutter;
8 a cracked, crumbling block: a floor tile with cracks, about to fall.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **8 cases dans l'ordre**, le dessus du sol **net**, chaque bloc **carré et plein**.

## 5. Robot aspirateur, caméra, baie serveur : `art/sources/data_ennemis_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/42.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/42.jpg)). 1 = le robot aspirateur et la caméra de surveillance dans le point & click (design et couleurs).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 and 2: a ROBOT VACUUM CLEANER, round, seen exactly from the side, wide and flat, with two small spinning red brushes in front: 1 and 2 are two different frames of the brushes so that they loop;
3 and 4: a CEILING SECURITY CAMERA hanging from a short mount, seen from the side, looking down-left: 3 calm, a small grey light; 4 alert, the little light glowing red;
5: a tall SERVER CABINET seen from the front, dark metal, rows of tiny lights, big enough to hide a fox behind;
6 to 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le robot **plus large que haut**, la caméra **lisible en 16 px**, la baie **pleine et rectangulaire**, cases 6 à 8 vides.

## 6. Le drone, 5 poses : `art/sources/data_dron_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/43.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/43.jpg)). 1 = les ventilateurs du point & click (le style seulement).

```
A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1: a small four-rotor DRONE with a little camera, hovering, seen from the front-side, facing left;
2 and 3: the same drone flying, rotors blurred, two frames so they loop;
4: the same drone diving, tilted forward, camera pointing down;
5: the same drone hit and dizzy, one rotor bent, a little spark.
Same size and same position in every cell. 6 to 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le drone **identique** dans les 5 poses, les rotors **flous seulement** en 2 et 3, cases 6 à 8 vides.

## 7. L'hôtesse, Marek et les preuves : `art/sources/data_pnj_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/44.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/44.jpg)). 1 = Marek, Marek qui montre du doigt, Marek et son téléphone, et Katka (point & click).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 and 2: a young HOSTESS of the data centre open day, in a company polo shirt and a lanyard, smiling: 1 standing with a tray of lemonade glasses; 2 holding out one glass.
3 and 4: MAREK of the adventure, now in a grey work jacket: 3 standing; 4 pointing right.
5 and 6: leave empty.
7 a small DELIVERY SLIP, a rectangle of paper with a few blurry lines and a stamp, no readable text (evidence);
8 a small PHOTO of a round pressure gauge with a needle in the red, no text (evidence).

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : l'hôtesse **reconnaissable dans les deux poses**, Marek **identique à celui du point & click**, les deux preuves **sans texte lisible**.

## 8. Retouche : sol et sous-sol du monde 5 : `art/sources/data_zem_v2_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/24.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/24.jpg)). 1 = la planche des blocs du monde 5 que tu viens de générer (reste dans la même conversation).

```
Redraw only two tiles of the tile sheet you just made, with the same style, outline and colours. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Each tile is a perfect SQUARE seen exactly from the front, flat, NO perspective, no visible top face, straight vertical left and right sides, filling its cell almost entirely:
1: TOP OF THE GROUND: a grey raised-floor slab: a thin light edge along the top, then plain grey panel. Its left and right edges must join perfectly when copies are placed side by side;
2: UNDERGROUND: a calm plain dark concrete slab, very little detail, with one thin straight horizontal duct going from the left edge to the right edge. It must repeat in all directions without seams;
3 to 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : deux carrés **vus de face**, bords **bien droits**, le sous-sol **sobre**, cases 3 à 8 vides.
