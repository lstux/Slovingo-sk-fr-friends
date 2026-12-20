# Zajko Run : prompts des nouvelles images (monde 1)

*Généré par `tools/prompts_v2.py` : modifier le script, pas ce fichier.*

Zajko Run, nouvelles images peintes (20 déc. 2026). Conception : docs/Run-conception.md, section 8.

• Commence par l'essai graphique : les images 1 à 6 suffisent pour habiller le niveau 1-1 et décider. Ne fais pas la suite avant qu'on ait regardé le résultat dans le jeu, sur le web et sur la console.
• Une seule conversation ChatGPT, dans l'ordre des numéros : le style suit d'une image à l'autre.
• Une seule image à joindre à chaque fois : le bouton « Ouvrir la référence » de la carte l'affiche en entier, prête à enregistrer ou à copier.
• Les décors sont neufs : ceux du point & click servent seulement de modèle pour le style et la lumière.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets (il y a du vert dans les arbres).
• Chaque image sert deux fois : fine sur le web, réduite pour la console. D'où les silhouettes simples et les contours épais.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les cinq autres mondes auront leurs prompts ici, une fois l'essai validé.


# Essai graphique (le niveau 1-1)

## 1. Gab : la course et le saut : `art/sources/gab_beh_src.png` (planche de poses, fond vert)

**À joindre** : `art/refs/01.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/01.jpg)). 1 = Gab dans le cours (ses vêtements, ses couleurs), 2 = Gab dans le point & click (le style).

```
The attached reference sheet shows the same character, the fox Gab: image 1 gives his exact look, image 2 the drawing style. Draw EXACTLY the same fox: orange fur, royal blue hoodie, yellow backpack, navy jeans, white sneakers, big bushy tail with a cream tip. Do not copy the numbers or the dark bands of the reference sheet.

Create a sprite sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 6: one complete RUNNING cycle in six frames, in order, so that playing 1-2-3-4-5-6-1 loops smoothly: 1 right foot touches the ground in front; 2 body low, weight on the right leg; 3 right leg pushing, left knee coming forward; 4 left foot touches the ground in front; 5 body low, weight on the left leg; 6 left leg pushing, right knee coming forward. Arms swing opposite to the legs, the tail flows behind, the body leans forward a little.
7 jumping UP: one arm raised, one knee up, looking up, tail down;
8 FALLING: arms spread for balance, legs apart, ears and tail lifted by the air.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **jambes alternent** vraiment (1 et 4 ne sont pas la même jambe), Gab est **à la même taille** dans les 8 cases, rien ne touche les bords.

## 2. Košice au loin : `art/sources/kosice_daleko_src.png` (fond lointain 3:1, image pleine)

**À joindre** : `art/refs/02.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/02.jpg)). 1 = la place dans le point & click, 2 = l'illustration du cours. Pour la lumière et les couleurs seulement.

```
Use the attached images only for the colours, the light and the drawing style. Do not copy their content, do not draw characters. Do not copy the numbers or the dark bands of the reference sheet.

Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the sky over the Slovak city of Košice on a very hot summer afternoon. The upper half is only sky: warm pale blue turning to soft yellow near the horizon, two or three light clouds. In the lower half, far away, the skyline: red tiled roofs, the dark silhouette of the gothic St Elisabeth cathedral with its one tall tower, the slim Urban tower, a few church domes, and behind them low blue-green hills. Everything is PALE, hazy and low in contrast, because game characters will run in front of it.
The left and right edges must join perfectly: the image repeats endlessly side by side. Keep the cathedral near the centre.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les couleurs **pâles** (sinon on ne verra plus Gab), les bords gauche et droit **qui se raccordent**, beaucoup de ciel en haut.

## 3. Rue Hlavná, première moitié : `art/sources/hlavna_a_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/03.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/03.jpg)). 1 = le style du décor, 2 = la vraie rue Hlavná, 3 = le théâtre, 4 = la cathédrale (elle servira pour l'image 7).

```
The attached reference sheet contains numbered images: image 1 gives the drawing style and the colours; images 2 and 3 are the real places. Do not draw characters. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE background layer of a side-scrolling platform game: a very wide strip in 3:1 format (3072x1024 pixels). Seen exactly from the front, at street level, with NO perspective: every building faces the viewer flat, all standing on the same straight horizontal line. The buildings fill the lower two thirds of the image; the street itself is NOT drawn: the bottom edge of the image is the foot of the buildings.
From left to right, the main street (Hlavná) of Košice, Slovakia: a round green chestnut tree; three tall old town houses with pastel fronts (cream, pale pink, light green), rows of windows, red tiled roofs; a café with a striped awning; the State Theatre of image 3, cream-coloured with its green copper dome and arched windows; two more pastel houses; a round green chestnut tree, the same as on the left.
Soft, slightly faded colours, less contrast than the characters of the game. No climbable-looking ladders, stairs or balconies.
Everything above the roofs is one flat, uniform pure magenta colour (#FF00FF), no gradient, no clouds. Do not use magenta or strong pink on the buildings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les façades **bien à plat** (pas de rue en fuite), le bas de l'image au pied des maisons, le **magenta uni** au-dessus des toits, un arbre à chaque bout.

## 4. Le sol et les blocs : `art/sources/kosice_zem_src.png` (planche de matières, fond magenta)

À la suite (rien à joindre).

```
Same drawing style and colours as the street you just drew. Create a sheet of building pieces for the ground and platforms of a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. All seen exactly from the SIDE, flat, with straight horizontal and vertical edges, like pieces of a construction set.
1 a SQUARE piece of street seen from the side: a thin layer of light grey cobblestones on top, packed earth below; the left and right edges must join so that it repeats;
2 a SQUARE piece of plain brown earth with a few stones, which repeats in every direction;
3 a SQUARE block of pale cut stone with a carved frame, very solid;
4 a SQUARE wooden crate decorated with a big red gingerbread heart with white icing (a Slovak medovník), no text;
5 the same crate, faded and empty, clearly already used;
6 a LONG low stone balustrade with small columns and a flat top to walk on, about five times wider than high, with a clean left end, a middle that repeats, and a clean right end;
7 a SQUARE roadworks obstacle: sharp broken iron bars standing up from a low yellow and black striped base, clearly dangerous;
8 a SQUARE piece of dry cracked street, pale beige, deep cracks, clearly about to collapse.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : des **carrés bien droits** (pas de vue de trois quarts), la caisse pleine et la caisse vide **faciles à distinguer**, les barres (7) clairement dangereuses.

## 5. Le tram : `art/sources/elektricka_src.png` (objet 3:1, fond magenta)

**À joindre** : `art/refs/05.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/05.jpg)). 1 = l'ancien tram du jeu (la forme), 2 = le style du décor.

```
The attached reference sheet contains numbered images: image 1 gives the shape of the tram, image 2 the drawing style. Do not copy the numbers or the dark bands of the reference sheet.

Draw ONE old red and cream Košice tram for a side-scrolling platform game, in a very wide image in 3:1 format (3072x1024 pixels). Seen EXACTLY from the side, perfectly horizontal, facing RIGHT, whole, centred, filling about 80% of the width. The ROOF is long and completely FLAT, because characters walk on it: nothing on it except one thin diamond-shaped pantograph near the right end. Red lower half, cream upper half, a row of big windows with blue-grey glass, a folding door near the right end, one round headlight, dark wheels. Nobody inside. No number, no advertising, no company name.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le **toit parfaitement plat** et dégagé, le tram de **profil strict**, aucun numéro.

## 6. Les pigeons : `art/sources/holuby_src.png` (planche de poses, fond vert)

**À joindre** : `art/refs/06.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/06.jpg)). 1 = les pigeons du point & click, 2 = Gab (le style).

```
The attached reference sheet contains numbered images: image 1 shows the pigeons, image 2 the drawing style. Do not copy the numbers or the dark bands of the reference sheet.

Draw ONE plump grey city pigeon with a grumpy face, an enemy in a side-scrolling platform game: bigger and funnier than a real one, dark outline, purple and green shine on the neck, orange feet. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Always the SAME pigeon, at the SAME scale, seen from the side, facing RIGHT.
1 and 2: walking on the ground, left foot forward, then right foot forward, same baseline;
3 perched, still, watching the ground below with a suspicious look;
4 on alert: neck stretched, eyes wide open, feathers ruffled;
5 flying, wings UP; 6 flying, wings DOWN, body in the same place as in 5;
7 DIVING: body pointing down and to the right at 45 degrees, wings folded back, very determined;
8 knocked out: lying on its back on the ground, feet up, eyes as little spirals.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : **le même pigeon** partout, le **plongeon** (7) bien différent du vol, pas de vert du fond sur le cou.


# Suite du monde 1

## 7. Rue Hlavná, deuxième moitié : `art/sources/hlavna_b_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/03.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/03.jpg)). **La même référence que l'image 3**, et à la suite si possible : c'est l'autre moitié de la rue. 4 = la cathédrale.

```
Now draw the SECOND HALF of exactly the same street, which continues the first strip on its right: same style, same colours, same scale, same height of the buildings, same 3:1 format (3072x1024 pixels). Seen exactly from the front, at street level, with NO perspective: every building faces the viewer flat, all standing on the same straight horizontal line. The bottom edge of the image is the foot of the buildings. Do not draw characters. Do not copy the numbers or the dark bands of the reference sheet.
From left to right: the round green chestnut tree that ended the first strip; two pastel town houses; the slim grey Urban tower with its pointed roof; the great gothic St Elisabeth cathedral of image 4, seen from its long side: grey stone, tall pointed windows, a steep roof of coloured tiles in a diamond pattern, one tall tower; a small park with a bench and two trees; one last pastel house; the round green chestnut tree that begins the first strip.
Soft, slightly faded colours. Everything above the roofs is one flat, uniform pure magenta colour (#FF00FF). Do not use magenta or strong pink on the buildings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la **même échelle** que l'image 3, la cathédrale reconnaissable et **pas noire**, les arbres des deux bouts identiques à ceux de l'image 3.

## 8. Andrea : la course et le saut : `art/sources/andrea_beh_src.png` (planche de poses, fond vert)

**À joindre** : `art/refs/08.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/08.jpg)). 1 = Andrea dans le cours, 2 = Andrea dans le point & click.

```
The attached reference sheet shows the same character, the hare Andrea: image 1 gives her exact look, image 2 the drawing style. Draw EXACTLY the same hare: grey-brown speckled fur, very long upright ears with black tips, long thin legs, mint green T-shirt, yellow shoulder bag, denim shorts, red sneakers. She is a HARE, slim and tall, not a round rabbit. Do not copy the numbers or the dark bands of the reference sheet.

Create a sprite sheet for a side-scrolling platform game, with exactly the same layout as Gab's running sheet. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 6: one complete RUNNING cycle in six frames, in order, looping smoothly: 1 right foot touches the ground in front; 2 body low, weight on the right leg; 3 right leg pushing, left knee coming forward; 4 left foot touches the ground in front; 5 body low, weight on the left leg; 6 left leg pushing, right knee coming forward. Long elegant strides, ears flowing back.
7 jumping UP: both legs stretched, ears flat back;
8 FALLING: knees bent, arms open, ears lifted.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows. The T-shirt stays mint green, clearly paler than the background.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : une **vraie hase** (longues pattes, oreilles à pointe noire), le T-shirt qui **ne se confond pas** avec le fond, la même taille partout.

## 9. Gab : attendre, tomber, gagner : `art/sources/gab_pozy_src.png` (planche de poses, fond vert)

**À joindre** : `art/refs/01.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/01.jpg)). La même référence que l'image 1.

```
EXACTLY the same fox Gab as in the attached reference sheet. Do not copy the numbers or the dark bands of the reference sheet. A second sprite sheet, same layout and same scale as his running sheet. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 4: an IDLE loop, standing still, calm breathing: 1 normal; 2 chest slightly up; 3 normal, tail swaying to the other side; 4 chest slightly down. Very small differences, feet never move;
5 HURT: thrown backwards, eyes shut, arms up, off balance;
6 VICTORY: fist raised, big smile; 7 VICTORY: jumping on the spot with both arms up;
8 LANDING: crouched low, knees bent, one hand touching the ground.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les cases 1 à 4 **presque identiques** (sinon il tremble à l'arrêt), les pieds au même endroit.

## 10. Gab et Andrea : grimper, planer, tenir sur le tram : `art/sources/spolu_akcie_src.png` (planche de poses, fond vert)

**À joindre** : `art/refs/10.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/10.jpg)). 1 = les deux héros, 2 et 3 = leurs mouvements d'échelle.

```
The attached reference sheet shows the fox Gab and the hare Andrea: image 1 gives their exact look, images 2 and 3 show them climbing. Draw EXACTLY the same characters. Do not copy the numbers or the dark bands of the reference sheet.

A sprite sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Same scale as their running sheets.
Row 1: 1 Gab seen from BEHIND, climbing: left hand and right foot up; 2 the same, right hand and left foot up (do NOT draw the ladder); 3 Gab from the side, facing right, surfing on a moving roof: knees bent, arms spread for balance, tail out; 4 the same, leaning the other way.
Row 2: 5 Andrea seen from BEHIND, climbing: left hand and right foot up; 6 the same, right hand and left foot up (no ladder); 7 Andrea from the side, facing right, GLIDING down: her two long ears spread wide like a parachute, arms open, legs trailing, very calm; 8 the same, ears a little higher.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : **pas d'échelle** dessinée, les oreilles d'Andrea **en parachute** (7 et 8), les deux héros à la même échelle que leurs courses.

## 11. Andrea : attendre, tomber, gagner : `art/sources/andrea_pozy_src.png` (planche de poses, fond vert)

**À joindre** : `art/refs/08.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/08.jpg)). La même référence que l'image 8.

```
EXACTLY the same hare Andrea as in the attached reference sheet. Do not copy the numbers or the dark bands of the reference sheet. A second sprite sheet, same layout and same scale as her running sheet. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Full body, seen exactly from the SIDE, facing RIGHT, always at the SAME scale, the feet (or the lowest foot) on the same baseline near the bottom of each cell.
1 to 4: an IDLE loop, standing still, arms crossed, calm breathing, very small differences, feet never move: 1 normal; 2 chest slightly up; 3 normal, one ear twitching; 4 chest slightly down;
5 HURT: thrown backwards, eyes shut, ears flying;
6 VICTORY: a small satisfied smile, thumb up; 7 VICTORY: the same, one ear folded, winking;
8 reading a book held UPSIDE DOWN, pretending to be very interested (blank cover, no letters).

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows. The T-shirt stays mint green, clearly paler than the background.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : une Andrea **sobre** (elle est contente « à l'intérieur »), le livre **à l'envers** sans texte.

## 12. Le parc et la fontaine à sec (niveau 1-2) : `art/sources/park_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/12.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/12.jpg)). 1 = la vraie fontaine, 2 = l'illustration du cours, 3 = la terre craquelée.

```
The attached reference sheet contains numbered images: image 2 gives the drawing style and the mood; images 1 and 3 are real photos. Do not draw characters. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE background layer of a side-scrolling platform game: a very wide strip in 3:1 format (3072x1024 pixels). Seen exactly from the front, at street level, with NO perspective: every building faces the viewer flat, all standing on the same straight horizontal line. The scenery fills the lower two thirds; the bottom edge of the image is the ground line.
The park in front of the theatre of Košice during a long drought: trees with yellow, thirsty leaves; dry beige grass; the cream State Theatre with its green dome behind the trees; in the centre the big round stone basin of the singing fountain, completely EMPTY and dry, with its metal nozzles sticking out; benches; a closed ice-cream stand with its shutter down; yellow trees again at the right end, the same as at the left end so that the strip repeats.
Hot, dusty, slightly faded colours. Everything above the trees and roofs is one flat, uniform pure magenta colour (#FF00FF). No magenta or strong pink on the scenery.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la fontaine **vide**, les arbres jaunes **aux deux bouts**, le magenta uni au-dessus.

## 13. Le quai de la gare (niveau 1-2) : `art/sources/nastupiste_src.png` (décor 3:1, fond magenta)

**À joindre** : `art/refs/13.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/13.jpg)). 1 = l'illustration du quai, 2 = la gare du point & click.

```
The attached reference sheet contains numbered images: use them for the drawing style, the colours and the mood. Do not draw characters. Do not copy the numbers or the dark bands of the reference sheet.

Draw the MIDDLE background layer of a side-scrolling platform game: a very wide strip in 3:1 format (3072x1024 pixels). Seen exactly from the front, at street level, with NO perspective: every building faces the viewer flat, all standing on the same straight horizontal line. The scenery fills the lower two thirds; the bottom edge of the image is the platform floor line.
A long railway platform in Košice on a hot day: a cream station building with arched windows and a round clock without hands or numbers; a long platform roof on iron columns; a blank departure board; benches, a drinks machine, a luggage trolley, potted plants; the same iron column at the left end and at the right end, so that the strip repeats. No train.
Soft, slightly faded colours. Everything above the roofs is one flat, uniform pure magenta colour (#FF00FF). No magenta or strong pink on the scenery.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : **pas de train** (il est à part, image 14), l'horloge et le tableau **vides**, une colonne à chaque bout.

## 14. Le train à attraper (niveau 1-2) : `art/sources/vlak_src.png` (objets, fond magenta)

À la suite de l'image 13 (rien à joindre).

```
Same drawing style. Draw a Slovak regional train for a side-scrolling platform game, in a very wide image in 3:1 format (3072x1024 pixels) with TWO rows, one vehicle per row, both seen EXACTLY from the side, perfectly horizontal, at the same scale, with the same roof height. Characters run on the ROOFS, so the roofs are long and completely FLAT, with nothing on them.
TOP ROW: a passenger carriage, blue below and white above, a row of big windows, a door at each end, a coupling at each end; it can be repeated side by side.
BOTTOM ROW: the LAST carriage of the train, same colours, with an open rear platform and a handrail on its LEFT end, two red tail lights.
No number, no company name, nobody inside.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les deux wagons à la **même hauteur**, les toits **plats**, la plateforme ouverte **à gauche**.

## 15. La trottinette et les guêpes : `art/sources/nepriatelia_src.png` (planche de poses, fond vert)

**À joindre** : `art/refs/06.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/06.jpg)). La même référence que l'image 6 (pour le style).

```
Same drawing style as the pigeons and the fox of the attached sheet. Do not copy the numbers or the dark bands of the reference sheet. Two more funny enemies for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn.
Row 1, a red squirrel in a hurry, with sunglasses and a delivery bag, on an electric scooter, seen from the side, facing LEFT: 1 riding, leaning forward; 2 the same, bouncing a little higher, tail up; 3 ringing the bell with one hand, mouth open; 4 fallen: sitting on the ground next to the tipped-over scooter, dizzy.
Row 2, a big round wasp, yellow and dark brown, with an angry face, seen from the side, facing RIGHT: 5 wings up; 6 wings down, body in the same place; 7 the same wasp pointing its sting forward; 8 knocked out, falling on its back, wings crumpled.
No text on the bag.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : la trottinette **vers la gauche**, la guêpe **vers la droite**, un écureuil **différent de Ján** (pas de T-shirt orange ni de casquette).

## 16. Les objets de la rue : `art/sources/predmety_src.png` (planche d'objets, fond magenta)

À la suite (rien à joindre).

```
Same drawing style. Create an object sheet for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Everything seen exactly from the SIDE, standing on the same baseline.
1 a tall old street lamp, switched OFF; 2 the same lamp, same size, glowing with a warm yellow light;
3 a tram stop pole with an empty round sign and a tiny roof;
4 a wooden park bench;
5 a long flower box with red geraniums;
6 a WIDE flat hanging platform of wooden planks held by four short ropes, like a builder's lift, about four times wider than high;
7 a thick metal spring with a round red cushion on top, stretched high; 8 the same spring, squashed flat.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings. The geraniums are clearly RED, not pink.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les deux lampadaires **identiques** sauf la lumière, la plateforme **bien plate**, le panneau d'arrêt **vide**.

## 17. À ramasser, et les effets : `art/sources/zbierka_src.png` (planche d'objets, fond vert)

À la suite (rien à joindre).

```
Same drawing style. Create a sheet of small pick-up items and effects for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, nothing touching the cell borders, no cell borders drawn. Each one big and centred in its cell.
1 a medovník: a red gingerbread heart with white icing dots around the edge, seen from the front, no text; 2 the same heart turned three quarters; 3 the same heart seen edge-on, thin;
4 a small yellow paper tram ticket with a punched hole and a red stripe, blank;
5 an official sheet of paper with a round blue stamp and grey lines, nothing readable;
6 a plastic bottle of water with a blue cap;
7 a little puff of beige dust; 8 a bright yellow four-pointed sparkle.

These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure green colour (#00FF00) everywhere, no gradient, no floor, no shadows. No green on the items.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le cœur de pain d'épices **sans texte**, ses trois vues à la **même hauteur**, rien d'écrit sur le papier.

## 18. L'écran titre : `art/sources/titul_src.png` (illustration 4:3)

**À joindre** : `art/refs/18.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/18.jpg)). 1 = les héros, 2 = le tram du cours, 3 = la forme du tram.

```
The attached reference sheet contains numbered images: image 1 gives the exact look of the two heroes (the fox Gab and the hare Andrea), image 2 the drawing style, image 3 the shape of the tram. Do not copy the numbers or the dark bands of the reference sheet.

Draw the title picture of a platform game, landscape 4:3 (1536x1152 pixels): a red and cream tram rushing along the main street of Košice in golden evening light, seen from the side and slightly from below. On its roof, Gab running to the right, arms out, half laughing, half panicking; just behind him Andrea, perfectly calm, hands in the pockets of her shorts. Two grumpy pigeons diving after them. In the background, the cathedral and pastel houses. Lots of movement: flying leaves, speed. Keep the upper third of the picture simple (sky only): the title will be placed there.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le **tiers du haut dégagé** (le titre s'y place), Gab affolé et Andrea **très calme**, les vêtements exacts.


# Retouches du monde 1 (après l'essai dans le jeu)

## 19. Le train : locomotive et wagons plus hauts : `art/sources/vlak_b_src.png` (objets 3:1, fond magenta)

**À joindre** : `art/refs/19.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/19.jpg)). 1 = les deux wagons actuels (le style et les couleurs). Dans le jeu, les wagons sont trop longs et bas : on les veut plus hauts.

```
The attached image shows two blue and cream passenger carriages in the drawing style to keep. Do not copy its proportions: draw the SAME kind of train, but with TALLER and shorter carriages, for a side-scrolling platform game. A very wide image in 3:1 format (3072x1024 pixels), three vehicles stacked in three rows of equal height, each one whole, centred, seen EXACTLY from the side, perfectly horizontal, with the buffers at both ends, all at the SAME scale and each about 2.6 times longer than high (wheels included).
Row 1: an old DIESEL LOCOMOTIVE facing RIGHT, the same blue and cream colours with a red front, a cab with a window, a headlight on the right. Its ROOF is completely flat and bare, because characters walk on it: no pantograph, no pipes on the roof.
Row 2: a passenger carriage with seven windows, a door at each end, a long FLAT bare roof.
Row 3: the LAST carriage: the same, but the left end is an open rear platform with a railing and two small red lamps.
Same height of roof in the three rows. These drawings are for a fast platform game and will also be shrunk to tiny sprites: strong readable silhouettes, thick outlines, big simple shapes, no tiny details. Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no floor, no shadows. Do not use magenta or pink on the drawings.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le **toit plat et vide** des trois véhicules, la même hauteur de toit, une locomotive **tournée vers la droite**, rien d'écrit.

## 20. Le ciel du 1-2 : la sécheresse : `art/sources/sucho_daleko_src.png` (fond lointain 3:1, image pleine)

**À joindre** : `art/refs/20.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/20.jpg)). 1 = le fond lointain du 1-1 (le style et la pâleur). Même format, mais chaud, sec et poussiéreux.

```
Use the attached image only for the drawing style and the pale, hazy mood. Do not copy its content, do not draw characters. Do not copy the numbers or the dark bands of the reference sheet.

Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): the sky over the Slovak city of Košice at the end of a long, dry summer. The upper half is only sky: a pale, almost white-yellow, burning sky with a huge pale sun low in the haze and almost no cloud, turning dusty beige and soft orange near the horizon. In the lower half, very far away and very hazy: the pale grey skyline of the city (domes, the slim tower, the cathedral spire, a few chimneys) and low dry golden-brown hills behind. Everything is PALE, hazy and low in contrast, because game characters will run in front of it.
The left and right edges must join perfectly: the image repeats endlessly side by side.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les couleurs **pâles et chaudes** (plus sèches que le 1-1), le soleil **sans texte**, les bords gauche et droit **qui se raccordent**.
