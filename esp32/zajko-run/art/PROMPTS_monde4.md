# Zajko Run : prompts des images du monde 4 (Údolie)

*Généré par `tools/prompts_worlds.py` : modifier le script, pas ce fichier.*

Zajko Run, nouvelles images du monde 4 (Údolie). Conception : docs/Run-conception.md.

• Le monde 4 : le village de la vallée, sécheresse (4-1) puis crue (4-2). L'eau animée est un objet à part.
• Une seule conversation ChatGPT pour tout le monde, dans l'ordre des numéros ; le style du monde 1 sert de modèle (garde la même conversation que le monde 1 si tu peux).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les planches sont en 3072×1024, 4 colonnes × 2 lignes : le jeu découpe les cases dans l'ordre (de gauche à droite, ligne du haut puis ligne du bas).

## 1. Le ciel de la vallée : `art/sources/udolie_daleko_src.png` (fond lointain 3:1, image pleine)

**À joindre** : `art/refs/32.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/32.jpg)). 1 = le village dans le point & click (la lumière et les couleurs).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet. Do not draw characters.

Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the sky over a quiet Slovak mountain valley village at the end of a dry day: soft green hills in layers, a distant church steeple, pale haze, a few small clouds. A feeling of waiting and silence. The upper half is mostly sky, the lower part is calm and low-contrast so that characters stay readable in front. No characters, no text. The left and right edges must join perfectly: the image repeats endlessly side by side.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : des couleurs **douces et pâles**, un clocher **tout petit au loin**, les bords **qui se raccordent**.

## 2. Le village et le ruisseau à sec : `art/sources/udolie_mid_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/33.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/33.jpg)). 1 = le village et le ruisseau dans le point & click (le style seulement).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): a Slovak village street: small houses with steep roofs, wooden fences, a stone bridge over a DRY stream bed with only a little mud in it, a well, hay stacks. Calm, afternoon. Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal line along the bottom. It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. Do not draw the ground in front, no characters, no text.

Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le ruisseau **vraiment à sec**, les maisons **toutes posées sur la même ligne**, pas de personnage.

## 3. La paroi de la vallée (niveau vertical) : `art/sources/udolie_paroi_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/33.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/33.jpg)). 1 = le village (la palette).

```
Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE decor layer for a level that climbs UP, a very wide image in 3:1 format (3072x1024 pixels): the stone wall of a valley seen from the front at dusk, rocks and old retaining walls with climbing plants, a few ledges, drainage pipes and rusty grilles sticking out. The sky area stays empty. No characters, no text. Keep it simple and low-contrast. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : une paroi **sans trop de détails**, des tuyaux **bien visibles** mais pas contrastés, fond magenta uni.

## 4. La planche des blocs du monde 4 : `art/sources/udolie_zem_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/24.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/24.jpg)). 1 = la planche des blocs du monde 1 (la disposition seulement).

```
Use the attached sheet only for the LAYOUT of the grid (one tile per cell, same order). Do not copy its content or its drawing. Do not copy the numbers or the dark bands of the reference sheet.

Create a tile sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Every drawing is a flat SQUARE tile (or a long flat plank for cell 6), seen exactly from the front, filling its cell almost entirely, so the tiles can be placed side by side. World theme: a Slovak village and its water works, cobblestones and old pipes.
1 top of the ground: cobblestone path with a little dried earth on top;
2 plain earth below the ground: packed dry earth with small stones;
3 solid stone block: old stone wall block with mortar lines;
4 a bonus crate with a yellow star on it, painted blue, with metal corners;
5 the same crate, empty and used, dull and grey;
6 a long thin ledge: a flat wooden plank on iron brackets;
7 a row of spikes sticking up from a base: a row of rusty metal spikes on a pipe base;
8 a cracked, crumbling block: an old stone block breaking apart.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **8 cases dans l'ordre**, les pavés **nets sur le dessus**, chaque bloc **carré et plein**.

## 5. Mouton, coq : `art/sources/udolie_ennemis_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/34.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/34.jpg)). 1 = les moutons et le coq du point & click (le style, les couleurs).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 3: a woolly SHEEP: 1 walking calmly, 2 head down charging, 3 hit and dizzy, sitting.
4 to 7: a ROOSTER, big comb, tall tail: 4 standing proud; 5 crowing, beak open; 6 jumping with wings spread; 7 hit, feathers flying.
8 a single LOST SHEEP bell, seen from the front, brass, a small cord.
The sheep is a bit smaller than the fox but wide, the rooster half the fox's size.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le mouton **lisible tout petit**, le coq **identique** dans les 4 poses, la cloche **sans vert**.

## 6. Plaque OPTIKA, vanne, grille, caneton : `art/sources/udolie_objets_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/35.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/35.jpg)). 1 = la plaque OPTIKA, un caneton, un seau et une échelle dans le point & click.

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 a round MANHOLE COVER seen from above, flattened, with a plain circular plate in its middle where a name could be (no text);
2 a VALVE wheel on a short vertical pipe, red wheel, closed;
3 the same valve, wheel turned, open, a tiny water drop;
4 a vertical metal GRILLE of thin bars, rusty;
5 and 6: a yellow DUCKLING, tiny, seen from the side facing right: 5 standing, 6 hopping;
7 a long wooden PLANK, thick, seen from the side;
8 a short wooden fence piece.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les deux canetons **identiques sauf la pose**, la plaque **sans texte**, la vanne **ouverte et fermée bien différentes**.

## 7. Les buses, l'eau qui monte : `art/sources/udolie_eau_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/35.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/35.jpg)). Pas de référence particulière.

```
A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
1 to 4: a vertical NOZZLE on the ground, a short thick pipe with a cap: 1 off and dry; 2 sputtering, a few drops; 3 and 4 spraying a tall jet of water and steam straight up, two different frames so that they loop.
5 a short arrow-like set of WATER CURRENT streaks flowing to the right, blue-white;
6 to 8: FLOOD water seen from the side, a block of murky blue-brown water with a foamy, wavy top, three different frames of the wave so that they loop.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le jet **lisible tout petit**, la vague **qui boucle** de 6 à 8, l'eau **opaque** (pas transparente).

## 8. Maťo, Katka, Marek et les preuves : `art/sources/udolie_pnj_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/36.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/36.jpg)). 1 à 3 = Maťo, Katka, Marek, et Katka qui filme (point & click).

```
The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, colours and clothes, simplified for a platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 and 2: MAŤO of the adventure, a boy, standing with a long plank in his hands: 1 standing, 2 pushing the plank.
3 and 4: KATKA of the adventure: 3 standing, 4 holding her phone out.
5 and 6: MAREK of the adventure: 5 standing, 6 shrugging.
7 a PHONE seen from the front, the screen showing a blurry photo of a pipe, no text (evidence);
8 a short piece of GREY PIPE with a small crack and a drop, seen from the side (evidence).

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les trois personnages **reconnaissables**, le téléphone **sans texte**, la case 8 **entière**.

## 9. Retouche : le mouton sauvage : `art/sources/udolie_mouton_src.png` (planche 4×2, fond vert)

**À joindre** : `art/refs/34.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/34.jpg)). 1 = le coq et les moutons du point & click : ne garde que le STYLE de dessin, surtout pas la mamie-mouton.

```
Use the attached image(s) only for the drawing style (outline, colours, shading). Do not copy the grandmother sheep.

A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
Draw a REAL ANIMAL, a woolly SHEEP on four legs, like a farm sheep, NOT a human and NOT a granny: no clothes, no glasses, no bag, no standing on two legs. Thick cream-white wool, a dark grey-brown face and legs, small ears. Seen exactly from the side, FACING RIGHT in all three drawings, wide and low, same size and same ground line:
1 walking calmly;
2 charging, head down, legs stretched, a few speed lines;
3 hit and dizzy, standing but wobbly, little stars above its head (still facing right, still on four legs).
Cells 4 to 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : un **vrai mouton à quatre pattes**, **sans vêtement**, les 3 poses **tournées vers la droite**, plus large que haut.

## 10. Retouche : les jets de vapeur : `art/sources/udolie_jets_src.png` (planche 4×2, fond magenta)

**À joindre** : `art/refs/35.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/35.jpg)). Pas de référence particulière (le tuyau OPTIKA donne la couleur).

```
A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
A vertical STEAM PIPE standing on the ground, seen exactly from the side, the same pipe in the four drawings, centred in its cell: a short thick pipe with a flange at the bottom and a cap on top. The jet always stays in the middle third of the cell.
1 off and dry, closed cap;
2 sputtering, a few water drops and a tiny puff of WHITE steam;
3 and 4 a tall narrow jet of hot water and steam shooting straight up, two different frames so that they loop.
IMPORTANT: the steam must be pure WHITE and LIGHT GREY only. No pink, no purple, no magenta, no violet tones anywhere in the steam, the drops or the splashes.
Cells 5 to 8: leave empty.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la vapeur **blanche ou gris clair, aucune trace de rose**, le jet **étroit et centré**, le même tuyau dans les 4 cases.
