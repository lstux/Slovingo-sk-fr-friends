# Zajko Run : prompts des images du monde 2 (Slovenský raj)

*Généré par `tools/prompts_worlds.py` : modifier le script, pas ce fichier.*

Zajko Run, nouvelles images du monde 2 (Slovenský raj). Conception : docs/Run-conception.md.

• Marcher, sauter, grimper : le monde 2 dans le Paradis slovaque, de jour (2-1) puis le soir (2-2).
• Une seule conversation ChatGPT pour tout le monde, dans l'ordre des numéros ; le style du monde 1 sert de modèle (garde la même conversation que le monde 1 si tu peux).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les planches sont en 3072×1024, 4 colonnes × 2 lignes : le jeu découpe les cases dans l'ordre (de gauche à droite, ligne du haut puis ligne du bas).

## 1. Le ciel du Paradis slovaque : `art/sources/raj_daleko_src.png` (fond lointain 3:1, image pleine)

**À joindre** : `art/refs/21.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/21.jpg)). 1 = le décor du point & click (la lumière et les couleurs seulement).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet. Do not draw characters.

Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): a hot, bright summer sky over the Slovak Paradise national park: far blue-green forested hills in layers of mist, a pale limestone ridge, soft white clouds, light haze. The upper half is mostly sky, the lower part is calm and low-contrast so that characters stay readable in front. No characters, no text. The left and right edges must join perfectly: the image repeats endlessly side by side.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : des couleurs **pâles** (pour voir les personnages), des collines floues, les bords gauche et droit **qui se raccordent**.

## 2. Sous-bois et gorge : `art/sources/raj_foret_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/22.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/22.jpg)). 1 = la forêt et le rocher aux aigles dans le point & click (le style, pas le contenu).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): a lively forest of tall spruces and beeches with a narrow limestone gorge on the left half and a rocky cliff with a small waterfall on the right half, ladders and wooden walkways are NOT drawn. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : un décor **horizontal continu**, pas de sol, les arbres **tous posés sur la même ligne**, fond magenta bien uni.

## 3. Le lac au soir et la hutte : `art/sources/raj_soir_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/23.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/23.jpg)). 1 = le lac dans le point & click (la lumière du soir).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the same national park at the end of the day, warm golden evening light: a calm lake with reeds, a beaver lodge (a dome of branches) and a small beaver dam, spruces and rocks around. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : une lumière **dorée de fin de journée**, la hutte de castor **bien lisible**, le même style que l'image précédente.

## 4. La planche des blocs du monde 2 : `art/sources/raj_zem_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/24.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/24.jpg)). 1 = la planche des blocs du monde 1 (la disposition seulement, pas le dessin).

```
Use the attached sheet only for the LAYOUT of the grid (one tile per cell, same order). Do not copy its content or its drawing. Do not copy the numbers or the dark bands of the reference sheet.

Create a tile sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Every drawing is a flat SQUARE tile (or a long flat plank for cell 6), seen exactly from the front, filling its cell almost entirely, so the tiles can be placed side by side. World theme: a Slovak national park, wet limestone and moss.
1 top of the ground: mossy grass on top of grey limestone;
2 plain earth below the ground: dark brown earth with roots and small stones;
3 solid stone block: pale grey-blue limestone with a few cracks;
4 a bonus crate with a yellow star on it, made of light wood planks;
5 the same crate, empty and used, dull and grey;
6 a long thin ledge: a split log with bark, flat on top;
7 a row of spikes sticking up from a base: thorny branches and sharp splinters of dead wood;
8 a cracked, crumbling block: limestone breaking into pieces with dark cracks.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **8 cases dans l'ordre**, chaque bloc **carré et plein** (rien ne dépasse), le dessus de la case 1 **bien net**.

## 5. Grenouille, chauve-souris, rocher, tronc : `art/sources/raj_ennemis_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/25.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/25.jpg)). 1 = les bêtes du point & click (grenouille, héron, chamois) pour le style.

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 a green FROG sitting, alert; 2 the same frog jumping, legs stretched, mouth open; 3 the same frog squashed flat and dizzy (hit);
4 a small BAT with wings up; 5 the same bat with wings down; 6 the same bat upside down and dizzy (hit);
7 a big round BOULDER of grey rock with moss; 8 a single rolling LOG, seen from its side, bark and a light cut end.
The frog is about half the size of the fox, the bat smaller, the boulder as big as the fox.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : chaque bête **lisible en silhouette**, la grenouille identique dans les 3 cases, le rocher et le tronc **sans magenta**.

## 6. Troncs qui roulent, radeau, pierres : `art/sources/raj_objets_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/25.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/25.jpg)). Pas de référence particulière : même style que la planche précédente.

```
A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 to 4: ONE round log rolling, seen from the front-side, in four rotation steps of a quarter turn each, so that 1-2-3-4-1 loops (bark, a light cut end, a knot that moves from one frame to the next), same size in the four cells;
5 and 6: a small falling rock, two different jagged shapes;
7 a long floating LOG used as a raft, flat on top, seen from the side;
8 a short rope ladder piece hanging straight down, with two wooden rungs visible.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **4 étapes du tronc** bouclent bien, la case 7 est **plate sur le dessus**, rien de vert vif (on le confondrait avec le fond).

## 7. Le castor et sa queue : `art/sources/raj_bobor_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/26.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/26.jpg)). 1 = le castor dans le point & click, 2 = ses poses (le style et les couleurs).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
The BEAVER of the game (the one in the red checked shirt), standing, as tall as the fox:
1 and 2 standing still, breathing (two slightly different frames); 3 talking, one paw raised; 4 hit and surprised.
5 to 7: the BEAVER'S FLAT TAIL only, big, seen from the side, lying on the ground: 5 tail down and flat; 6 tail lifted high, ready to slap; 7 tail flattened and dented after a hit.
8 a beaver TWIG: a piece of dam made of crossed branches.
Seen from the SIDE, facing RIGHT, same scale.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le castor **identique** dans les 4 poses, la queue **bien plate et large**, la case 8 sur fond vert aussi.

## 8. Pán Orol, la page du registre et la hutte : `art/sources/raj_orol_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/27.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/27.jpg)). 1 = pán Orol et le registre dans le point & click.

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 4: PÁN OROL, the eagle man of the adventure, as tall as Gab's father: 1 standing, 2 talking, 3 pointing up, 4 worried.
5 a single sheet of PAPER from a register, creased, with blank lines (no text), seen from the front, evidence item.
6 a plastic water BOTTLE, nearly empty, seen from the front.
7 a wooden signpost with three blank arrows pointing right, seen from the front.
8 a small mountain HUT of wood and stone with a steep roof, seen from the side, small enough to fit entirely inside its cell.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : Orol **reconnaissable** (même tenue que dans le point & click), la page **sans texte**, la hutte **entière** dans sa case.

## 9. Retouche : grenouille, fougère, souche, panneau, empreinte : `art/sources/raj_retouche_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/38.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/38.jpg)). 1 = ta planche des bêtes du monde 2 : la même grenouille, mais seule.

```
The attached sheet shows the FROG of the game (top row): draw EXACTLY the same frog, but alone. Do not copy the numbers or the dark bands of the reference sheet.

A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 to 3: the same green FROG, alone, NO rock, NO water, NO splash, NO stars, standing on nothing (its feet on the baseline): 1 sitting, alert; 2 jumping, legs stretched, mouth open; 3 squashed flat and dizzy, eyes closed.
4 a big FERN bush, seen from the side;
5 an old tree STUMP with roots and a small red mushroom;
6 a wooden SIGNPOST: a thin pole with two blank arrow boards pointing right;
7 the SAME signpost with a red ribbon tied at the top, flying in the wind (it means: checkpoint reached);
8 a square patch of mud seen from above with the deep print of a big machine's tyre track across it (evidence item, no text).
Seen from the SIDE, facing RIGHT, same scale for the three frogs.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la grenouille **sans rocher ni eau ni étoiles**, les deux panneaux **identiques sauf le ruban**, aucun rose sur les dessins.

## 10. Retouche : le castor qui donne le coup de queue : `art/sources/raj_chvost_src.png` (3 images côte à côte, fond vert)

**À joindre** : `art/refs/39.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/39.jpg)). 1 = ta planche du castor : le même castor, accroupi.

```
The attached sheet shows the BEAVER of the game: draw EXACTLY the same beaver (red checked shirt, belt with pouch). Do not copy the numbers or the dark bands of the reference sheet.

A very wide image in 3:1 format (3072x1024 pixels) with THREE drawings side by side, equal spacing, nothing touching the borders. The same beaver CROUCHING low on all fours, seen exactly from the SIDE, facing RIGHT, his big flat tail behind him on the LEFT, same scale and same baseline in the three drawings:
1 waiting, tail lying flat on the ground behind him;
2 the tail lifted high above his back, ready (a signal);
3 the tail slapped down hard on the ground, with a few short motion lines, the beaver grinning.
The tail must stay attached to the beaver in the three drawings.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le castor **accroupi et tourné vers la droite**, la queue **attachée** et à gauche, la même taille dans les trois images.
