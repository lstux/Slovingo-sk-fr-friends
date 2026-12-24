# Launcher ODROID-GO : prompts des images

*Généré par `tools/prompts.py` : modifier le script, pas ce fichier.*

Trois images pour habiller le launcher de l'ODROID-GO, et un modèle pour les jeux à venir.

• Une seule conversation ChatGPT, dans l'ordre : le style suit d'une image à l'autre.
• L'image à joindre s'ouvre avec le bouton « Ouvrir la référence » de chaque carte.
• L'écran de la console fait 320 × 240 points et la vignette 86 × 48 : tout ce qui est petit disparaît.
• Aucun texte dans les images : le launcher l'écrit lui-même.
• Quand c'est prêt, envoie les images à Claude dans la conversation : il les réduit, les pose dans le launcher et te montre le résultat.

## 1. Le fond d'écran, avec Gab et Andrea : `art/fond_src.png` (illustration 4:3, image pleine)

**À joindre** : `docs/illustrations/planche-heros.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/docs/illustrations/planche-heros.jpg)). La planche des personnages. **Seuls Gab (le renard) et Andrea (la hase) servent** ; l'ours et la marmotte sont à ignorer.

```
The attached sheet shows several characters. Use ONLY the first two: the fox Gab (royal blue hoodie, yellow backpack, navy jeans, white and blue sneakers, big bushy tail with a cream tip) and the hare Andrea (grey-brown fur, very long upright ears with black tips, slim and tall, green T-shirt, yellow shoulder bag, denim shorts, red sneakers). Draw EXACTLY the same two characters. Do not draw the bear or the marmot.

Draw the wallpaper of the menu of a small handheld game console, landscape 4:3 (1536x1152 pixels). A list of games with white text will be written on top of it, so most of the picture must stay DARK, calm and almost empty.

Night, on the roof of an old house in Košice, Slovakia. Gab and Andrea sit side by side on the ridge of the roof, seen from the front, in the BOTTOM RIGHT corner of the picture. They are small: together they fill about the right half of the width and the lower 40% of the height, ears included. Gab holds a small plain handheld game console in both hands and plays with his tongue sticking out, completely absorbed. Andrea leans towards him to look at the screen, one eyebrow raised, a small amused smile, mouth closed. The screen of the console, which we do not see, lights their faces with a warm orange glow: it is the only bright spot of the picture.

Everything else is quiet: a plain deep navy blue night sky, almost black at the top, with only a few faint stars; very low at the bottom left, the dark, barely visible silhouettes of roofs and of the cathedral of Košice. No moon, no clouds, no bright windows, nothing light in the upper half or on the left side.

It will be shrunk to 320x240 pixels: simple shapes, thick outlines, no tiny details. No logo and no brand on the console.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : tout le **haut et la gauche très sombres et vides** (la liste des jeux s'y écrit) ; les deux héros **en bas à droite et assez petits** ; Andrea bouche fermée ; aucune marque sur la console.

## 2. La vignette de Zajko Run : `art/zajko-run_src.png` (vignette 16:9, image pleine)

**À joindre** : `esp32/zajko-run/art/refs/18.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/esp32/zajko-run/art/refs/18.jpg)). 1 = les héros (Gab seulement), 2 = le style, 3 = la forme du tram. À la suite de l'image 1, dans la même conversation.

```
The attached reference sheet contains numbered images: image 1 gives the exact look of the fox Gab, image 2 the drawing style, image 3 the shape and colours of the tram. Do not copy the numbers or the dark bands of the reference sheet.

Draw the thumbnail of a platform game called Zajko Run, in the same drawing style as before. Landscape 16:9 (1536x864 pixels), a full picture right to the edges, no frame, no rounded corners.

EXACTLY the same fox Gab (orange fur, royal blue hoodie, yellow backpack, navy jeans, white and blue sneakers, big bushy tail with a cream tip), alone, seen from the side, running fast towards the RIGHT on the flat roof of a red and cream tram. He is BIG: from his ears to his sneakers he fills about 85% of the height of the picture. Huge happy grin, one knee up, arms swinging, tail flying behind him, a few speed lines.
Under his feet, only the roof and a strip of the red and cream side of the tram along the bottom of the picture. Behind him, a clear light blue sky and the very simple, pale silhouette of a gothic cathedral on the left. Nothing else.

This picture will be shrunk to a TINY thumbnail, only 86x48 pixels: ONE big subject, a strong readable silhouette, thick outlines, very few big shapes, bright clear colours, strong contrast between the subject and the background. No small details.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : **Gab très grand et reconnaissable** même en plissant les yeux ; ciel clair derrière lui ; rien de coupé en haut des oreilles ; **aucun texte** (le launcher écrit le nom à côté).

## 4. La vignette de la manette Bluetooth : `art/manette_src.png` (vignette 16:9, image pleine)

**À joindre** : À la suite de la vignette de Zajko Run, dans la même conversation. Elle remplace le petit dessin provisoire de la dernière ligne de la liste.

```
Now draw another thumbnail of the same series: same drawing style, same thickness of outlines, same way of filling the picture as the Zajko Run thumbnail. Landscape 16:9 (1536x864 pixels), a full picture right to the edges, no frame, no rounded corners.

Close-up of a small white handheld game console, seen from the front, held firmly by the two orange paws of the fox Gab, with the cuffs of his royal blue hoodie visible at the bottom left and right corners. The console is wider than tall, with rounded corners: a black cross-shaped direction pad on the left, a dark blank screen in the middle, two round orange buttons on the right. It is BIG: it fills about 80% of the width. From its top edge, three simple thick white curved radio waves go up, to show that it is a wireless controller. Gab's face is not visible.
Plain warm yellow background, nothing else. No logo, no brand and no letters on the console or its buttons.

This picture will be shrunk to a TINY thumbnail, only 86x48 pixels: ONE big subject, a strong readable silhouette, thick outlines, very few big shapes, bright clear colours, strong contrast between the subject and the background. No small details.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : on comprend **« manette sans fil »** en un coup d'œil ; écran **vide** ; aucune lettre sur les boutons ; fond jaune, bien différent du bleu de Zajko Run.

## 3. Modèle pour le prochain jeu : `art/<id-du-jeu>_src.png` (vignette 16:9, image pleine)

**À joindre** : **À garder pour plus tard** : rien à générer aujourd'hui. À la suite de la vignette 2, dans la même conversation, pour que toutes se ressemblent. Remplace la phrase entre crochets.

```
Now draw the thumbnail of another game, as part of the same series: same drawing style, same thickness of outlines, same way of filling the picture as the Zajko Run thumbnail. Landscape 16:9 (1536x864 pixels), a full picture right to the edges, no frame, no rounded corners.

[Describe the scene here in one or two sentences: ONE big character or object, what it is doing, and a very simple background in one main colour.]

The main subject fills about 85% of the height. The main colour of the background is clearly different from the light blue of the Zajko Run thumbnail, so that the games are easy to tell apart in a list.

This picture will be shrunk to a TINY thumbnail, only 86x48 pixels: ONE big subject, a strong readable silhouette, thick outlines, very few big shapes, bright clear colours, strong contrast between the subject and the background. No small details.

Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : une couleur de fond **différente des autres vignettes** ; un seul sujet, très grand ; aucun texte.
