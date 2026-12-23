# Jeu v2 « Circuit fermé » : prompts du prologue et du chapitre 1 (16 nov. 2026)

Conception : `docs/Jeu-conception-v2.md`. **On garde les décors du 11 nov.** (`gare_wide`, `tram_wide`, `rue_wide`, `zahrada_wide`,
`rano_wide`) et les planches de Gab, Andrea et du contrôleur : ils collent à la v2. Ce qui est nouveau (kiosque, chat, figurants,
objets, animations) se fait en **planches séparées sur fond vert**, posées par-dessus les décors : on ne redessine aucun décor, donc
aucune zone à refaire.

Règles communes : planche 3:1 (3072 x 1024), cases égales, rien qui touche le bord des cases, fond vert pur `#00FF00` sans ombre,
pas de vert sur les éléments, aucun texte. Les figurants ont **2 poses** (côte à côte, même taille, mêmes pieds). Découpage ensuite
par script (`tools/`). Ordre conseillé : 1 → 5, **tout dans la même conversation ChatGPT** (le style suit d'une planche à l'autre).

---

## 1. Objets de la gare : `sources/objets_gare_src.png`

**À joindre** : `sources/gare_wide_src.png` (le décor où ils iront : même style, même lumière).

```
Use the attached image (a railway station hall) as the reference for the drawing style and the light (same clean ink lines, flat colours with soft cel shading, bright afternoon light). Do not copy its content.

Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, seen from the side and slightly from the front as in the station hall:
1 a small station newspaper and snack kiosk, seen from the front: a wooden and glass booth with a counter window, shelves with bottles of water, sweets and folded newspapers, a small awning on top (no readable text, no logos);
2 a photo booth: a tall grey box with a short curtain hanging in front of the seat and a small slot on the side (no text);
3 a small closed ticket window with its metal roller shutter pulled down (no text);
4 a plastic bottle of still water with a blue cap, full, standing;
5 a banknote seen from the front, as an inventory icon (orange-brown, a simple window drawing, no readable text or numbers);
6 three coins in a small pile, seen slightly from above, as an inventory icon (no readable text or numbers);
7 the same bottle of water, lying, as an inventory icon;
8 the same bottle of water, empty and crumpled, as an inventory icon.

Background: one flat, uniform pure green colour (#00FF00) everywhere, with no gradient, no floor, no shadows, no texture. Do not use this green anywhere on the objects.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : le kiosque assez grand pour qu'on y voie les bouteilles ; aucun mot écrit nulle part.

## 2. Figurants de la gare : `sources/figurants_gare_src.png`

**À la suite** (même conversation). Sinon, joindre `sources/gab_sheet_src.png` (style des personnages du jeu).

```
In exactly the same drawing style as the game characters, create a sheet of background characters (extras) for the station hall: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells. Anthropomorphic animals in the same cartoon style as the fox and the hare of the game (clothes, standing on two legs), drawn full body, all at the same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn. Each extra has TWO poses, side by side, same size, same position of the feet:
Row 1, cells 1-2: a middle-aged raccoon woman, kiosk seller, apron over a striped shirt, seen from the front from the waist up as if behind a counter: (1) holding out an open hand with a friendly smile, (2) turning slightly to put something on a shelf behind her.
Row 1, cells 3-4: a tall young stag in a suit and tie, pulling a rolling suitcase, seen from the side facing RIGHT: (3) walking in a hurry, (4) stopped, looking at his wristwatch.
Row 2, cells 5-6: an old sheep lady with glasses and a cardigan, sitting on an invisible bench, a handbag on her knees: (5) asleep, head tilted, eyes closed, (6) one eye open, a finger raised to her lips ("shh!").
Row 2, cells 7-8: two grey city pigeons together on the ground: (7) pecking at the floor, (8) both taking off, wings open.

Background: one flat, uniform pure green colour (#00FF00) everywhere, with no gradient, no floor, no shadows. Do not use this green anywhere on the characters.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading. No text, no letters, no numbers, no labels, no watermark.
```

## 3. Figurants du chapitre 1 : `sources/figurants_ch1_src.png`

**À la suite.**

```
Same style, same rules (3:1, 4 columns x 2 rows, two poses per extra, same scale and baseline, pure green #00FF00 background, no text). New extras for the tram and the street:
Row 1, cells 1-2: an old goat grandmother (babička) with a flowered headscarf and a long skirt, sitting on an invisible tram seat, a HUGE overfilled shopping bag at her feet with leeks and bread sticking out: (1) knitting, (2) glaring sideways with suspicion.
Row 1, cells 3-4: a teenage lynx boy in a T-shirt and big headphones, standing, holding a tram pole: (3) nodding his head to the music, eyes closed, (4) still, bored, looking at his phone.
Row 2, cells 5-6: a big fat ginger domestic cat (a real cat on four legs, not dressed, not standing): (5) curled up asleep in a round shape, as if lying on top of a flower pot, (6) the same, one eye open, annoyed.
Row 2, cells 7-8: an elderly hedgehog man with a straw hat and braces, holding a metal watering can: (7) shaking the empty watering can upside down, puzzled, (8) sighing, shoulders down, the watering can hanging.
```

**Puis, à la suite** (le chat qui boit, pour la fin de l'énigme) :

```
Same cat, same style, pure green background, two cells side by side in a 2:1 image: (1) the cat walking away calmly to the right, tail up, (2) the cat drinking from a bowl on the ground, seen from the side (draw the bowl too, a simple blue metal pet bowl).
```

## 4. Objets du chapitre 1 : `sources/objets_ch1_src.png`

**À la suite.** Sinon, joindre `sources/rue_wide_src.png`.

```
Same style, same rules (3:1, 4 columns x 2 rows, ONE object per cell, pure green #00FF00 background, no text):
1 a yellow tram ticket validator box mounted on a short piece of yellow pole (the same kind as in the tram background), front view;
2 a big woven shopping bag, overfilled, with leeks and a loaf of bread sticking out;
3 a simple blue metal pet bowl on the ground, EMPTY and dry, seen from the side and slightly from above;
4 the same bowl FULL of water;
5 four flat grey stepping stones laid in a gentle curve on the ground, seen from the side and from slightly above, with NO grass around them (only the stones);
6 a long strip of light grey gravel path seen from the side and slightly from above, flat on the ground, with no grass around it;
7 a small white motion sensor box, the kind fixed under a garden lamp, front view;
8 a ballpoint pen as an inventory icon.
```

À vérifier : les pierres et le gravier sans herbe (sinon le vert du fond se mélange) ; le composteur du même jaune que dans le tram.

## 5. Animations d'ambiance : `sources/ambiance_ch1_src.png`

**À la suite.** Petits éléments en 2 ou 3 images, que le jeu fait alterner. Le reste est animé par le jeu lui-même : aiguilles de
l'horloge, tableau des départs, ville derrière les vitres du tram, lucioles, scintillement des étoiles, air chaud qui tremble.

```
Same style, same rules (3:1, 4 columns x 2 rows, pure green #00FF00 background, no text). Small animation frames for a 2D game, each element at the same size and position in its successive frames:
Cells 1-3: a soft white puff of steam, in three stages (small and dense, bigger, large and fading).
Cells 4-5: a white towel hanging on a clothesline peg (draw only the towel and a short piece of line), (4) hanging still, (5) lifted by the wind.
Cells 6-7: a blackbird on the ground, side view, (6) standing, (7) hopping with its feet off the ground.
Cell 8: a small night moth with pale wings open, seen from above.
```

---

## Après la génération

Dépose les images dans `web-games/aventure/art/sources/` sous les noms indiqués : je fais le découpage et le détourage, puis je les
place dans les scènes. Si une planche déborde ou si un figurant change de taille entre ses deux poses, on la refait seule.

---

# Chapitre 2 « Zéro litre » (16 nov. 2026)

On réutilise : `rano_wide` (jardin du matin), `fontana_wide` (la rue à la fontaine vide : une façade devient le bureau), `obj_auto`
(voiture noire), les planches du monsieur au sourire (`pan_*`) et de la guichetière (`pokladnicka_*`, la dame du guichet). Le cadre du
téléphone d'Andrea et le sommaire du dossier sont dessinés par le jeu. Nouvelle conversation ChatGPT, puis tout **à la suite**.

## 6. Le bureau de l'environnement : `sources/urad_wide_src.png` (décor 3:1)

**À joindre** : `sources/gare_wide_src.png` (style des décors du jeu).

Disposition, de gauche à droite (le chemin du joueur) : porte d'entrée vitrée, borne à tickets de numéro, rangée de chaises
d'attente, tableau lumineux au mur, horloge, long couloir qui part vers le fond, un seul guichet ouvert (vitre + comptoir), deux
guichets fermés (store baissé), une plante, une fontaine à eau vide. Pas de personnages : la dame du guichet est un sprite.

```
Use the attached image (a railway station hall) only as the reference for the drawing style (same clean ink lines, flat colours with soft cel shading, colours and level of detail); do not copy its content.

Scene: the waiting room of a small, old-fashioned regional environment office in Kosice, Slovakia, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the side, late morning, hot summer day (a bit stuffy: closed blinds letting in stripes of sunlight, a ceiling fan). From left to right: a glass entrance door with a push bar; a small grey ticket dispenser on a pole (a machine that gives queue numbers, with one big round button); a row of six worn plastic waiting chairs against the wall; above them, a dark rectangular electronic display panel on the wall (blank, no numbers); a round wall clock without numbers; a long corridor going away into the background with closed office doors; then three service counters side by side: the first one OPEN (a glass window with a small opening at the bottom and a wooden counter, a desk lamp and piles of folders behind it), the other two CLOSED with their roller blinds pulled down; a big potted plant with drooping leaves; and on the far right an office water cooler with an EMPTY upside-down water bottle. Beige walls, green linoleum floor, old radiators, a ceiling fan in the middle of the room. The room is EMPTY (no people, no animals). The lower third of the picture (the linoleum floor) stays clear and empty, because characters will walk there. No text, no letters, no numbers, no signs with writing, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures or reflections. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : le guichet ouvert bien distinct des deux fermés ; la borne et le tableau lumineux visibles ; aucun chiffre ni mot écrit.

## 7. Figurants du bureau : `sources/figurants_ch2_src.png`

**À la suite.** Sinon, joindre `sources/gab_sheet_src.png`.

```
In exactly the same drawing style as the game characters (anthropomorphic animals, same cartoon style as the fox and the hare), create a sheet of background characters (extras) for this waiting room: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, all at the same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. Each extra has TWO poses side by side; in each pair the two poses keep exactly the same size, position and props (nothing added or removed between the two cells).
Row 1, cells 1-2: a middle-aged beaver man in a short-sleeved shirt and tie, sitting on an invisible chair, a folded newspaper with a crossword on his knee: (1) writing with a pen, concentrated, (2) chewing his pen, looking up, thinking.
Row 1, cells 3-4: a young mother squirrel standing next to a baby stroller (pram) with a hood: (3) gently rocking the stroller, (4) looking impatiently at her wristwatch.
Row 2, cells 5-6: a big badger workman in blue work overalls, sitting on an invisible chair, arms crossed: (5) asleep, head down, (6) the same, snoring with his mouth open (draw no "Z" letters).
Row 2, cells 7-8: a delivery stork in a brown uniform and cap, standing, holding a big cardboard box: (7) holding the box, (8) wiping his forehead with one hand, the box under the other arm.
```

## 8. Objets du chapitre 2 : `sources/objets_ch2_src.png`

**À la suite.**

```
Same style, same rules (3:1, 4 columns x 2 rows, ONE object per cell, centred, pure green #00FF00 background, nothing touching the cell borders, no text, no numbers):
1 a small paper queue ticket, as an inventory icon (a white slip with a blank space where the number would be);
2 a huge closed grey cardboard file folder, very thick (hundreds of pages), tied with a cloth strap, lying on a counter (seen from the front);
3 the same file OPEN, pages fanned, with coloured paper tabs sticking out of the side (red, blue, yellow, green), no readable text;
4 a ballpoint pen attached to a small metal chain and a little stand, as on a post office counter;
5 a metal bucket, empty, standing;
6 an old garden water tap on a short pipe, front view;
7 a big round office wall clock with a white face and black hands but NO numbers;
8 a tram ticket seen from the back, with a handwritten scribble in blue ink that is NOT readable (just a squiggle), as an inventory icon.
```

## 9. Les photos du téléphone d'Andrea : `sources/fotky_src.png`

**À la suite.** Cinq petites photos (le jeu les met dans le cadre du téléphone et les fait remettre dans l'ordre).

```
Same drawing style. Create a sheet of FIVE small square pictures side by side in a single row (5:1 format, 3200x640 pixels), each a separate square picture with a thin white border like a phone photo, all showing the SAME place: a small mountain stream behind a Slovak village under the Tatras, with the same big rock and the same birch tree on the right bank, seen from the same point of view. No people, no animals, no text, no numbers, no dates.
1 spring: the stream full of clear rushing water, green grass, flowers;
2 summer: the stream a little lower, but still flowing;
3 the same view, and far away in the valley behind, a construction site with a crane and a fence;
4 the same view, behind, a big new grey windowless building with a green wave painted on its wall, where the construction site was;
5 the stream completely DRY: cracked mud and pale stones, yellow grass, the grey building still behind.
```

## 10. Animations du chapitre 2 : `sources/ambiance_ch2_src.png`

**À la suite.**

```
Same style, same rules (3:1, 4 columns x 2 rows, pure green #00FF00 background, no text). Small animation frames for a 2D game, each element at the same size and position in its successive frames:
Cells 1-3: a ceiling fan seen from below and from the side, three frames of its blades turning (the blades at three different angles).
Cells 4-5: a garden sprinkler on the grass, (4) spitting a weak little jet of water, (5) dry, a single drop falling.
Cells 6-7: a wasp in flight, side view, (6) wings up, (7) wings down.
Cell 8: a fallen green apple on the ground, with a small bite mark.
```

---

# Chapitre 3 « Le registre » (17 nov. 2026)

**Décors de la v1 vérifiés** :
- `raj_foret_wide` (forêt et ruisseau) : **gardé**. Le bâton, la pomme de pin, le champignon et la flèche tombée sont des objets posés par-dessus.
- `raj_rokle_wide` (gorge) : **gardé**. L'énigme s'adapte au dessin : échelle 1 qui monte, passerelle, échelle 2 qui descend près de la
  cascade (mouillée), échelle 3 vers la corniche vide (cul-de-sac), corde pendante (piège).
- `raj_orol_wide` (clairière au rocher) : **plus utilisé**, il n'y a pas de cabane. Remplacé par `raj_chata_wide` (n° 11).
- `raj_bivouac` : Gab et Andrea y sont dessinés, il devient l'**image de la cinématique du soir** (« Spi. »). Le lac du jour est nouveau
  (`raj_jazero_wide`, n° 12).

On réutilise aussi : les poses de pán Orol (`orol_*`, 17 poses), l'écureuil (`veverica_a/b`). Nouvelle
conversation ChatGPT, puis tout **à la suite**, dans l'ordre 11 → 18.

## 11. La cabane de pán Orol : `sources/raj_chata_wide_src.png` (décor 3:1)

**À joindre** : `sources/raj_orol_wide_src.png` (même parc, même style : la cabane est dans cette clairière).

Disposition, de gauche à droite : le haut de l'échelle de la gorge (arrivée), le sentier, la cabane du garde avec sa véranda (banc,
petite table, théière), le toit bas (le geai y range ses glands), la niche du teckel, le mât et son drapeau, un tas de bois, le grand
rocher et les Tatras au fond. Pas de personnages.

```
Use the attached image (a clearing in the Slovak Paradise national park) as the reference for the drawing style, the colours and the light; the new scene is in the same clearing, a bit further on.

Scene: the small log cabin of an old park ranger in the Slovak Paradise national park, Slovakia, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, hot dry summer afternoon, warm light, calm atmosphere. From left to right: on the far left, the pale limestone edge of the gorge with the top of a steel ladder sticking out (where the characters arrive), and a path of flat stones; a sunny grassy clearing; in the middle, a small, old, cosy wooden ranger cabin with a LOW roof covered with wooden shingles (low enough that a bird on it is close to the ground), a small window with geranium boxes, a front door, and a covered porch with a wooden bench, a small round table with a teapot and two enamel mugs, and a pair of binoculars hanging on a nail; next to the cabin, a small wooden dog kennel with an old blanket in it; a tall wooden flagpole with a plain green flag with a simple white fir-tree shape (no letters); a neat pile of chopped firewood with an axe stuck in a log; a rain barrel that is completely EMPTY and dry; on the right, the large flat-topped limestone boulder of the clearing, spruces and beeches around, and far away, slightly hazy, the dark blue High Tatras with a little snow on the highest peaks. The scene is EMPTY (no people, no animals). The lower third of the picture, along the whole width, stays clear and uncluttered (grass and path), because characters will walk there. No text, no letters, no numbers, no signs with writing, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures or reflections. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : la véranda (banc + table + théière) assez grande pour y asseoir l'aigle ; le toit bas ; le drapeau sans lettres ; le
tonneau vide.

## 12. Le lac des castors : `sources/raj_jazero_wide_src.png` (décor 3:1)

**À la suite.**

Disposition, de gauche à droite : le sentier qui arrive de la forêt, la rive avec un cercle de pierres pour le feu (le bivouac du
soir), le lac calme, **le barrage des castors** avec un **déversoir** bien visible (un creux où l'eau passe par-dessus en petite
cascade), le ruisseau qui repart en aval à droite, la hutte des castors, des roseaux. L'énigme de la pomme de pin suit ce trajet :
l'eau doit visiblement aller du lac, par le déversoir, jusqu'au ruisseau.

```
Now, in exactly the same drawing style, draw the next scrolling background of the game: a small beaver pond in a forest valley of the Slovak Paradise national park, on the same hot dry summer afternoon, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front and slightly from above, warm light, calm atmosphere. From left to right: on the far left, a forest path arriving between spruces (where the characters arrive); a grassy bank with a ring of stones for a campfire (cold, no fire) and a flat log to sit on; then a calm, clear pond reflecting the sky and the trees, with lily pads and a few reeds; in the middle-right, a long BEAVER DAM made of sticks, branches and mud across the stream, clearly visible, with ONE obvious low notch in the middle (a spillway) where the water flows over the dam in a small shining cascade; to the right of the dam, the stream continues downstream, lower, narrower but still flowing, between stones, and goes off the picture on the right; a dome-shaped beaver lodge of sticks and mud in the pond, near the dam; a gap in the dam beside the spillway where one branch is clearly missing; gnawed tree stumps with pointed tops on the bank; tall reeds and a flat stone in the shallow water on the far right. Pale limestone cliffs and spruce forest in the background. The scene is EMPTY (no people, no animals). The lower third of the picture keeps a clear walkable bank on the left and along the front edge of the pond, because characters will walk there. No text, no letters, no numbers, no signs, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures or reflections. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : on voit d'un coup d'œil que l'eau **passe** par-dessus le barrage (déversoir + ruisseau en aval) ; le trou d'une branche
dans le barrage ; le cercle de pierres sur la rive gauche.

## 13. Le castor : `sources/bobor_hradza_sheet_src.png` (planche de poses)

**À la suite.** Sinon, joindre `sources/gab_sheet_src.png` (style des personnages).

Attention : le monsieur aux mots croisés du chapitre 2 est déjà un castor (chemise, cravate, lunettes). Celui-ci doit se reconnaître
au premier coup d'œil : plus vieux, plus trapu, sauvage, en tenue de chantier.

```
In exactly the same drawing style as the game characters (anthropomorphic animals, same cartoon style as the fox and the hare), create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, the SAME character in every cell, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
The character: an old, stocky, grumpy wild beaver who builds and repairs his dam, slightly wet brown fur, grey whiskers, big bushy eyebrows, two big orange teeth, a broad flat tail; he wears an old checked flannel shirt with rolled-up sleeves, unbuttoned, and a leather tool belt with a wooden mallet; no glasses, no tie (he must look very different from a beaver office worker).
Poses:
1 standing, arms crossed, frowning, saying "No!" firmly;
2 talking, one hand open, still suspicious;
3 seen from the side facing LEFT, kneeling, hitting a stick with his wooden mallet (repairing a dam, the dam itself not drawn);
4 the same kneeling position, head raised, looking up suspiciously;
5 holding a long straight wooden stick in both hands, sniffing and tasting it with his teeth, one eye closed;
6 holding the same stick under one arm, giving a small satisfied nod;
7 standing, pointing to the RIGHT with his whole arm, explaining;
8 swimming, only his head, shoulders and tail above a few lines of water (the water drawn as simple blue lines only at his waist).
```

À vérifier : il ne ressemble pas au castor à cravate ; le même bâton en 5 et 6.

## 14. Figurants du chapitre 3 (1) : `sources/figurants_ch3_src.png`

**À la suite.**

```
In exactly the same drawing style as the game characters, create a sheet of background characters (extras): 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, all at the same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. Each extra has TWO poses side by side; in each pair the two poses keep exactly the same size, position and props (nothing added or removed between the two cells).
Row 1, cells 1-2: a couple of hedgehog hikers (a man and a woman) with backpacks, walking sticks and a big unfolded paper map between them (no readable writing on it): (1) both reading the map, (2) both turning the map upside down, puzzled.
Row 1, cells 3-4: a family of chamois hikers (a father, a mother and a small kid chamois) with small backpacks, very relaxed, seen from the front as if climbing down an invisible ladder, hands and hooves on invisible rungs one above the other: (3) the father looking down, (4) the father turned towards us, waving cheerfully with one hand, the others still climbing.
Row 2, cells 5-6: a Eurasian jay (a real bird, not dressed: pinkish-brown body, blue and black striped wing patch, black moustache), standing on a roof edge (the roof not drawn), an acorn in its beak: (5) posing proudly, (6) bent down, hiding the acorn under its foot.
Row 2, cells 7-8: an old fat dachshund dog (a real dog on four legs, not dressed, grey muzzle), lying on an old blanket: (7) asleep, (8) one eye open, wagging its tail.
```

## 15. Figurants du chapitre 3 (2) : `sources/figurants_ch3b_src.png`

**À la suite.** Pour l'aigle, joindre `sources/orol_sheet_src.png` (il doit être identique à ses autres poses).

```
Same style, same rules (3:1, 4 columns x 2 rows, two poses per pair, same scale and baseline inside each pair, pure green #00FF00 background, no text):
Row 1, cells 1-2: a grey heron (a real bird, not dressed) standing in the shallow water (only a few blue lines of water at its feet): (1) perfectly still, neck folded, (2) neck stretched up, swallowing a small fish.
Row 1, cells 3-4: two small beaver kids swimming together in a circle, only heads, backs and tails above a few blue lines of water: (3) one behind the other, (4) the same, one splashing the other with its tail.
Row 2, cells 5-6: the old eagle park ranger of the attached sheet (exactly the same character: brown feathers, ranger hat, green vest with a fir-tree badge), SITTING on an invisible bench, seen from the front: (5) drinking from an enamel mug held in both wings, eyes half closed, (6) lowering the mug onto an invisible table, one eyebrow raised, looking at us with suspicion.
Row 2, cells 7-8: a small green frog (a real frog, not dressed) sitting on a wet mossy stone (the stone included, the same in both cells): (7) sitting calmly, (8) croaking, its throat puffed up like a balloon.
```

La grenouille sur sa pierre remplace `obj_zaba` dans la gorge (elle a maintenant deux poses).

## 16. Objets du chapitre 3 : `sources/objets_ch3_src.png`

**À la suite.**

```
Same style, same rules (3:1, 4 columns x 2 rows, ONE object per cell, centred, pure green #00FF00 background, nothing touching the cell borders, no text, no numbers):
1 a long, straight, sturdy wooden stick (a branch with the bark on, one small twig stub), lying on the ground, seen from the side;
2 the same stick, standing diagonally, as an inventory icon;
3 a spruce cone lying on the ground;
4 the same cone, as an inventory icon;
5 a fallen wooden hiking trail sign: a pointed arrow-shaped board with a painted red-white-red stripe mark (no writing), lying in the grass;
6 a red mushroom with white dots (fly agaric) in a little tuft of moss;
7 a big, old, thick register book with a worn green cloth cover and leather corners, closed, lying on a table, seen from the front and slightly above;
8 the same register book OPEN, seen exactly from above, two pages with faint ruled lines and columns but EMPTY (no writing at all), a ribbon bookmark.
```

## 17. L'escalade dans le noir : `sources/prises_ch3_src.png`

**À la suite.** Le jeu met l'écran presque noir et ne laisse voir qu'un halo : ces images apparaissent dedans.

```
Same style, same rules, but a 3:1 sheet of 3 columns x 2 rows of equal cells, ONE element per cell, centred, pure green #00FF00 background, no text:
1 a steel climbing staple bolted into pale limestone (a small square patch of rock around it), seen from the front;
2 a horizontal steel ladder rung with a bit of the two side rails, seen from the front;
3 a thick tree root forming a loop out of the rock (small patch of rock around it);
4 a rock knob covered in wet green moss, shining with water drops (slippery);
5 two fox paws (orange fur, black "socks") gripping a horizontal steel ladder rung tightly, seen from behind, as if we were the climber;
6 the same two fox paws, one gripping the rung, the other paw open in the air, groping for the next hold.
```

## 18. Animations du chapitre 3 : `sources/ambiance_ch3_src.png`

**À la suite.**

```
Same style, same rules (3:1, 4 columns x 2 rows, pure green #00FF00 background, no text). Small animation frames for a 2D game, each element at the same size and position in its successive frames:
Cells 1-2: a small yellow brimstone butterfly in flight, side view, (1) wings up, (2) wings down.
Cells 3-4: the plain green flag with a white fir-tree shape on the top of its pole (only the top of the pole), (3) waving to the left, (4) waving the other way.
Cells 5-6: thin wisps of white steam rising from a mug (the mug not drawn, only the steam), two different shapes.
Cell 7: a single falling beech leaf, yellow-green, slightly curled.
Cell 8: a set of concentric ripples on water, seen in perspective, white and light blue lines only.
```

## Après la génération (chapitre 3)

8 générations. Dépose-les dans `web-games/aventure/art/sources/` sous les noms indiqués ; je découpe, je détoure et je place. Les
décors 11 et 12 sont les plus importants : si l'un d'eux rate (cabane sans véranda, barrage où l'eau ne passe pas), on le refait
avant les planches.

---

# Chapitre 4 « L'orage » (17 nov. 2026)

Tout est nouveau : aucun décor de la v1 ne sert. **Nouvelle conversation ChatGPT**, tout à la suite, dans l'ordre 19 → 28.

Choix faits pour limiter les images :
- **La salle dans le noir** n'est pas une deuxième image : le jeu assombrit la salle éclairée et garde un halo autour de Gab.
- **Les étiquettes des tiroirs** (*Soľ, Sponky, Špagát, Sviečky*) et le numéro de la carte de visite sont écrits par le jeu : les images
  ont des étiquettes **vides**.
- **Le mur de photos** : le décor montre de petits cadres ; en gros plan, le jeu affiche les trois photos de la planche 27 (vallée
  normale, avec la tranchée, avec la cicatrice verte) et fait les 20 étés en variant la lumière et la neige.
- **Le pull de Gab** : Gab porte déjà un sweat. Le gag du froid devient « les chaussettes en laine » (il en prend une paire sur la corde
  à linge), sans changer ses planches.
- **Le sac d'Andrea** est son sac jaune (celui de sa planche), pas un sac vert.
- **La cuisine** est une image de cinématique, avec Gab et Andrea dessinés dedans (comme le bivouac).

## 19. Devant le refuge, le soir : `sources/tatry_chata_vecer_src.png` (décor 3:1)

**À joindre** : `sources/raj_chata_wide_src.png` (pour le style des décors).

Disposition, de gauche à droite : le sentier qui arrive, un grand rocher plat (la marmotte), le petit lac vert, le refuge en pierre
(porte, banc devant, cheminée qui fume, fenêtres éclairées), un tas de bois, les Tatras ; à droite, de gros nuages noirs qui arrivent.

```
Use the attached image (a background of the same game) as the reference for the drawing style, the colours and the level of detail.

Scene: a small old mountain hut made of grey stone with a dark wooden roof, beside a small green mountain lake, high in the High Tatras, Slovakia, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, early evening at the end of a hot summer day. From left to right: on the far left, a stony hiking path arriving between dwarf pines; a large flat grey boulder; the small still lake, deep green, reflecting the peaks; in the middle-right, the stone hut with a heavy wooden door, two small windows with warm yellow light inside, a long wooden bench against the wall beside the door, a stone chimney with a thin line of smoke, a stack of firewood under the roof edge, a few wet hiking boots drying on a stone; behind, the jagged grey peaks of the High Tatras with small patches of old snow. The sky is blue and golden on the left, but on the RIGHT side huge dark storm clouds are arriving over the peaks, heavy and black-blue, the light under them a strange yellow-green. The scene is EMPTY (no people, no animals). The lower third of the picture, along the whole width, stays clear and uncluttered (path, stones, short grass), because characters will walk there. No text, no letters, no numbers, no signs with writing, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures or reflections. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : le banc devant la porte (le monsieur y laisse sa carte), les nuages noirs à droite, le bas dégagé.

## 20. Le même endroit, le matin après l'orage : `sources/tatry_chata_rano_src.png` (décor 3:1)

**À la suite.** Il faut que tout soit à la même place que sur l'image 19 (le jeu passe de l'une à l'autre).

```
Now draw EXACTLY the same scene with exactly the same composition, the same hut, lake, boulder, path and peaks at the same places, but the next morning after a violent night storm: clean washed sky, soft fresh morning light, everything wet and shining, many puddles on the path, small new white waterfalls running down the rocks and the slopes behind the hut, the lake higher and a bit muddy at the edge, broken small branches on the ground, the bench by the door wet and EMPTY, a thin mist rising from the lake. No people, no animals, no text.
```

À vérifier : le refuge, le banc et le lac aux mêmes endroits que sur l'image 19 (sinon je recale par le code, si l'écart est petit).

## 21. La salle du refuge : `sources/tatry_izba_src.png` (décor 3:1)

**À la suite.**

Disposition, de gauche à droite : la porte d'entrée (avec un coffre à bois et un banc à côté), le tableau des fusibles, le mur de
photos (une vingtaine de petits cadres identiques), la fenêtre (rebord avec une boîte d'allumettes), la grande table et ses bancs, le
poêle avec une étagère au-dessus, le buffet à 4 tiroirs à étiquettes vides, la porte de la cuisine avec un passe-plat.

```
Now, in the same drawing style, draw the next scrolling background of the game: the warm main room inside the same old stone mountain hut, evening, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, warm yellow lamplight from a hanging lamp, wooden walls and a wooden floor. From left to right: the heavy wooden front door (closed), with a big wooden wood chest with a lid beside it and a low wooden bench along the wall; a small grey electric fuse box on the wall with a little door; a whole wall section covered with about twenty small identical wooden picture frames in neat rows, each showing the same small green mountain valley landscape (tiny, no details readable); a small window with a deep wooden sill, outside the dark stormy sky, a small matchbox lying on the sill in a little puddle of water; in the middle, a long heavy wooden table with two benches, a pot of tea and one mug on it; a black cast-iron wood stove with a glowing little window, a stovepipe going up, and above it a wooden shelf with a round metal tin box and a kettle; a line of woollen socks drying on a string above the stove; on the right, an old painted wooden dresser with FOUR small drawers in a row, each with a small EMPTY white label card (no writing), and plates on top; on the far right, a wooden door to the kitchen with a small square serving hatch next to it (closed little shutter). The room is EMPTY (no people, no animals). The lower third along the whole width is open floor (characters walk there). No text, no letters, no numbers on anything, no logos.
```

À vérifier : les 4 étiquettes vides et bien visibles, la boîte en fer sur l'étagère, la boîte d'allumettes sur le rebord, le passe-plat.

## 22. Le gardien du refuge : `sources/chatar_sheet_src.png` (planche de poses)

**À la suite. À joindre** : `sources/pan_sheet_src.png` (les humains de ce jeu).

```
Use the attached image (a sprite sheet of a man in a suit) as the reference for how humans are drawn in this game: very simple cartoon shapes, flat colours, small simple eyes, few lines on the face. Create a character pose sheet in the same style: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, the SAME character in every cell, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
The character: the keeper of a mountain hut, an old man around seventy, big and broad, grey beard, bushy grey eyebrows, red cheeks, a thick cream cable-knit wool sweater, brown corduroy trousers, heavy mountain boots, a good-natured face. He has a bad knee.
Poses, all facing RIGHT: 1 standing, one hand on his knee, looking up at the sky, worried; 2 talking, one hand raised, finger up ("my knee knows"); 3 laughing out loud, head back, belly shaking; 4 holding a small picture frame and showing it; 5 holding a lit candle at chest height (the face lit from below); 6 walking slowly, limping, one hand on the knee; 7 serious, arms crossed, deadpan face; 8 giving a wink, holding two mugs of tea.
```

## 23. Le monsieur au sourire, trempé : `sources/pan_mokry_sheet_src.png` (planche de poses)

**À la suite.** Si la conversation est neuve, rejoindre `sources/pan_sheet_src.png`.

```
Same style, same layout (3:1, 4 columns x 2 rows, same scale, same baseline, pure green #00FF00 background, no text). The character: EXACTLY the smiling man in a dark charcoal suit of the attached sheet (same face, same thin wide smile that never changes, same hair, red tie), but soaked by a storm: wet hair stuck on his forehead, the suit dark with water, water dripping from his sleeves and his nose, little puddles at his feet.
Poses, all facing LEFT: 1 standing at a door, dripping, smiling politely; 2 talking, one palm open, smiling; 3 leaning forward towards someone small, smiling very sweetly, as if testing them; 4 looking around the room with suspicion, still smiling; 5 sitting on an invisible bench, holding a mug of tea in both hands; 6 asleep sitting on an invisible bench, head on his rolled-up jacket, STILL smiling in his sleep (now in shirt and red tie, the jacket rolled under his head); 7 holding out a small white business card between two fingers; 8 shaking water from one hand, annoyed, but smiling.
```

## 24. Figurants du chapitre 4 : `sources/figurants_ch4_src.png`

**À la suite.** Ici, 3 colonnes : **chaque colonne est un figurant**, pose 1 en haut, pose 2 en bas.

```
Same style. A 3:1 sheet (3072x1024 pixels) of 3 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one character: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position.
Column 1: a big old Saint Bernard dog (a real dog on four legs, not dressed), lying on the floor: (top) asleep, (bottom) the same, one ear raised and one eye open, listening to the thunder.
Column 2: two soaked hikers (an anthropomorphic badger and an anthropomorphic goat in wet rain jackets) sitting side by side on an invisible bench, behind an invisible table, cards in their hands: (top) playing cards, concentrated, (bottom) both turned towards the left, looking at a window, frightened by the thunder.
Column 3: a marmot (an anthropomorphic but undressed animal, standing on its hind legs) on a small grey rock (rock included, same in both cells): (top) standing still, watching, (bottom) whistling loudly, mouth open, little sound lines.
```

## 25. Objets du chapitre 4 (1) : le noir et le thé : `sources/objets_ch4_src.png`

**À la suite.**

```
Same style, same rules (3:1, 4 columns x 2 rows, ONE object per cell, centred, pure green #00FF00 background, nothing touching the cell borders, no text, no numbers, no brand names):
1 a white candle in a simple metal candle holder, lit, a small warm flame;
2 a small cardboard matchbox, soaked with water, soft and dark, a few water drops;
3 a round old metal tin box with a lid, closed;
4 a small dry matchbox, closed, as an inventory icon;
5 an old enamel kettle;
6 a single empty enamel mug, as an inventory icon;
7 two steaming enamel mugs of tea side by side on a small piece of wooden table;
8 an old ceramic electric fuse (a small white cylinder with a metal cap).
```

## 26. Objets du chapitre 4 (2) : les traces d'Andrea et la carte : `sources/objets_ch4b_src.png`

**À la suite. À joindre** : `sources/andrea_sheet_src.png` (le sac et les baskets d'Andrea).

```
Same style, same rules (3:1, 4 columns x 2 rows, ONE object per cell, centred, pure green #00FF00 background, no text, no numbers, no logos):
1 the yellow shoulder bag of the hare girl in the attached sheet, lying flat on a bench (the bench not drawn);
2 her red sneakers, soaking wet, standing side by side, a small puddle around them;
3 a plain white business card, slightly bent, EMPTY (no writing, no logo);
4 a pair of thick woollen hiking socks, red and cream, hanging on a short piece of string;
5 a magnifying glass with a wooden handle;
6 a small yellow excavator, seen from the side, drawn very small and simple, like a toy (it will be placed on a photo);
7 a big folded paper map of the Tatras mountains with no writing at all, closed;
8 a small wooden picture frame, empty inside (just the frame).
```

## 27. Les photos du mur : `sources/fotky_chata_src.png`

**À la suite.**

```
Same style. A 3:1 sheet (3072x1024 pixels) of 3 columns x 1 row of equal cells, pure green #00FF00 between the pictures, no text. Each cell contains ONE square landscape picture, the same view three times, exactly the same framing: a wide green mountain valley in summer, seen from above, from a high rock (the edge of a grey rock in the bottom-left corner), meadows and spruce forest on the slopes going down towards a distant plain, the High Tatras peaks on the horizon, small white clouds; far down in the plain, a big grey square industrial building, tiny.
(1) the normal valley.
(2) the same valley, but with ONE long straight brown line of freshly dug earth (a trench) coming down the slope from a wet green marshy area near the top to the grey building in the plain, straight like a ruler, cutting through forest and meadows; next to the trench, near the top, a small yellow excavator gives the scale: the trench is AS WIDE as the excavator.
(3) the same valley one year later: the line is still visible, but green now, like a straight scar of younger, lighter grass.
```

## 28. Animations du chapitre 4 : `sources/ambiance_ch4_src.png`

**À la suite.**

```
Same style, same rules (3:1, 4 columns x 2 rows, pure green #00FF00 background, no text). Small animation frames, each element at the same size and position in its successive frames:
Cells 1-2: a white-yellow lightning bolt, two different zigzag shapes.
Cells 3-4: diagonal rain streaks on a window pane (only the light blue-white streaks and drops, no window frame), two different frames.
Cells 5-6: a small candle flame (only the flame, warm yellow-orange), two shapes.
Cells 7-8: the glowing orange window of a wood stove (only the small fire window with flames), two frames.
```

## 29. La cuisine dans le noir (cinématique) : `sources/tatry_kuchyna_src.png` (16:9)

**À la suite. À joindre** : `sources/gab_sheet_src.png` et `sources/andrea_sheet_src.png`.

```
Using the two attached character sheets (the fox boy and the hare girl), draw a single illustration in 16:9 format (1920x1080 pixels), same drawing style: a small dark kitchen of the mountain hut at night during a storm. The hare girl sits on the wooden floor, her back against a kitchen cupboard, knees up under her chin, holding a steaming enamel mug in both hands, sad and thoughtful. The fox boy sits beside her, holding his own mug, looking at her. The only light: a candle on the floor between them, warm and small, and a cold blue flash of lightning through a small window above them, rain on the glass. Pots and pans hanging on the wall, a shelf with jars. Quiet, intimate mood. No text, no letters, no logos.
```

## Après la génération (chapitre 4)

11 générations (19 → 29). Les décors 19, 20 et 21 sont les plus importants : si le matin (20) ne garde pas la même composition que le
soir, on le refait tout de suite.

---

# Chapitre 5 « Quarante-deux centimètres » (18 nov. 2026)

Le village de Maťo et Katka, jeudi midi. **Nouvelle conversation ChatGPT**, dans l'ordre 30 → 3x. On commence par les trois décors.

Choix faits pour limiter les images :
- **La plaque OPTIKA** : l'image montre une plaque en fer **sans aucune lettre** ; le jeu écrit le mot dessus.
- **Le boîtier de la fibre** (chez Babka) : un tout petit boîtier blanc en plastique au mur de l'entrée, bien visible mais discret.
- **Les figurants** (moutons, brebis coincée, coq, bouc, chien, poules, blaireau au tracteur, Babka, Maťo, Katka) viennent en planches séparées sur fond vert, après les décors.
- **Le bâtiment gris** n'apparaît qu'au loin dans le décor 30 (on le voit sans savoir encore).

## 30. Le ruisseau à sec et le pré : `sources/dedina_potok_wide_src.png` (décor 3:1)

**À joindre** : `sources/rue_wide_src.png` (pour le style et les couleurs d'un décor de village).

Disposition, de gauche à droite : deux maisons de village (une cheminée qui fume), le vieux puits en pierre avec son seau, un banc de bois contre un mur, le lit du ruisseau **à sec** (cailloux, galets, vase craquelée), le vieux pont de pierre bas qui l'enjambe (assez bas pour qu'une brebis puisse s'y coincer dessous), le pré, la bergerie à droite, au loin un grand bâtiment gris.

```
Use the attached image (a background of the same game) as the reference for the drawing style, the colours and the level of detail.

Scene: a small village in the Slovak countryside at noon in the height of a very dry summer, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, bright hard midday sunlight, a pale blue sky with no cloud. From left to right: two small whitewashed village houses with red tile roofs and a stone chimney with a thin line of smoke on the second one, wooden shutters, a few pots of geraniums; an old round stone well with a small wooden roof and a bucket hanging on a rope; a wooden bench against a house wall; then a DRY stream bed running across the picture from the foreground to the background: only pale round stones, pebbles, cracked grey mud and a few dead reeds, absolutely no water; across it a low old stone bridge with a single small arch (low and narrow, just big enough for a sheep to crawl under), with a worn dirt road over it; on the right, a green-yellow meadow with tall dry grass and a few daisies, a wooden fence, and a small wooden sheep barn with a corrugated roof and an open side; on the horizon, soft hills, and far away on the right a large, low, windowless GREY concrete building, tiny and distant, with a small grey chimney. The scene is EMPTY (no people, no animals). The lower third of the picture, along the whole width, stays clear and uncluttered (dirt road, dry stream bed stones, short grass), because characters will walk there. No text, no letters, no numbers, no signs with writing, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures or reflections. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : le lit du ruisseau **vraiment sec** (aucune goutte), le pont bas avec un petit passage dessous, le puits et son seau, le bâtiment gris tout petit au loin, le bas dégagé.

## 31. La cuisine de Babka : `sources/dedina_kuchyna_wide_src.png` (décor 3:1)

**À la suite. À joindre** : `sources/urad_wide_src.png` (pour le style d'un décor d'intérieur).

Disposition, de gauche à droite : l'entrée (patère avec des manteaux, **le petit boîtier blanc de la fibre au mur** et **une prise électrique** juste en dessous), la porte ouverte de la cuisine, la grande table avec nappe à carreaux (une assiette creuse, une cuillère, un pichet) et ses chaises, la fenêtre avec un rideau, une horloge à coucou au mur, le fourneau avec une grosse casserole, le buffet avec des verres et des tasses, une tête de chou sur le plan de travail.

```
Now, in the same drawing style, draw the next scrolling background of the game: the warm kitchen of a Slovak grandmother's old village house, noon, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, soft warm light coming from a window, wooden floor with a woven rug, whitewashed walls with a painted folk-art border. From left to right: a small entrance hall with a wooden coat rack holding two coats and a flat cap, a very small plain WHITE PLASTIC box about the size of a matchbox lid fixed on the wall with a tiny green light and one thin cable going into the wall (a home fibre-optic box, not decorated, easy to overlook), and just below it a white wall electric socket; a wide open doorway into the kitchen; a big wooden table with a red-and-white checked tablecloth, a deep plate, a spoon and a jug on it, and four wooden chairs; a window with a lace curtain, flowerpots on the sill; a wooden cuckoo clock on the wall with two pine-cone weights (no numbers on the dial, no text); a cast-iron cooking stove with a big black pot and a wooden spoon beside it; a wooden cupboard with glass doors showing glasses, mugs and plates, one tall drinking glass standing alone on the shelf edge; a head of green cabbage with big outer leaves on the work surface; a dog's blanket on the floor under the table. The room is EMPTY (no people, no animals). The lower third along the whole width is open floor (characters walk there). No text, no letters, no numbers on anything, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : le petit boîtier blanc de la fibre **très petit mais visible**, la prise juste dessous, le grand verre seul dans le buffet, le chou, la couverture du chien sous la table.

## 32. Derrière la bergerie : `sources/dedina_zadok_wide_src.png` (décor 3:1)

**À la suite. À joindre** : `sources/dedina_potok_wide_src.png` (l'image 30 : même village, même lumière).

Disposition, de gauche à droite : le mur arrière de la bergerie en planches (avec du linge sur une corde), une botte de paille, **la plaque de fer vissée dans le sol, bien au milieu**, des herbes hautes, une clôture, un chemin de terre qui traverse le fond (par où passe le tracteur), les collines, et le toit du village au loin.

```
Now, in the same drawing style, draw the next scrolling background of the game: the quiet back side of the same wooden sheep barn of the village, noon, bright sunlight, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front. From left to right: the weathered grey wooden plank back wall of the sheep barn with a small closed hatch, a clothesline stretched in front of it with a few old shirts and towels hanging; a round hay bale and a rusty metal bucket; in the CENTRE of the foreground, on a patch of trampled earth, a rectangular RUSTY IRON PLATE flush with the ground, about the size of a door mat, held down by four big round bolts, its surface completely EMPTY and smooth (no letters, no numbers, no markings at all), with a little worn path leading to it; tall yellow-green grass, a few wildflowers and thistles around it; further right a low wooden fence and a dirt farm track crossing the middle distance from side to side, wide enough for a tractor; behind, rolling hills, a few red roofs of the village far away, and in the very far distance a small low grey building. The scene is EMPTY (no people, no animals, no vehicles). The lower third of the picture, along the whole width, stays clear and uncluttered (earth, short grass, the iron plate in the middle), because characters will walk there. No text, no letters, no numbers, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures or reflections. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : la plaque de fer **sans aucune lettre** et bien visible au centre, le chemin du tracteur au fond, le linge, le bas dégagé.

## 33. Maťo : `sources/mato_sheet_src.png` (planche de poses)

**Nouvelle conversation ou à la suite.** **À joindre** : `sources/gab_sheet_src.png` (le style des animaux de ce jeu) et `sources/ref_mato_katka.png` (Maťo à gauche : c'est lui, à reproduire).

```
Use the first attached image (a sprite sheet of the fox boy) as the reference for the drawing style: clean ink outlines, flat colours with soft cel shading, same proportions of a young anthropomorphic animal. Use the second attached image: the character on the LEFT (the bear) is Maťo, to be reproduced exactly. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, the SAME character in every cell, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
The character: Maťo, a big, friendly young brown bear of about sixteen, exactly as in the attached image: orange-brown fur, a green-and-orange checked shirt open over a grey T-shirt, olive cargo shorts, dark sneakers, a dark backpack on his back, a warm clumsy face.
Poses, all facing RIGHT: 1 standing, counting on his fingers, lips moving, frowning with effort; 2 scratching his head, lost his count, puzzled; 3 bending forward, both hands gripping an invisible handle at ground level, pulling with all his might, face red, teeth gritted; 4 crouching, the side of his head pressed against the ground, listening; 5 index finger on his lips, eyes wide, saying "shh"; 6 holding a deep plate and a spoon, cheeks full, delighted; 7 both arms up and waving, mouth wide open, very excited, a huge smile; 8 sitting on an invisible chair, patting his round belly with both hands, eyes half closed, "I cannot eat any more".
```

À vérifier : le même ours que sur l'image de référence (chemise à carreaux, sac à dos), même taille et mêmes pieds dans toutes les cases.

## 34. Katka : `sources/katka_sheet_src.png` (planche de poses)

**À la suite. À joindre** : `sources/mato_sheet_src.png` (une fois validée) et `sources/ref_mato_katka.png` (Katka à droite).

```
Same style, same layout (3:1, 4 columns x 2 rows, same scale, same baseline, pure green #00FF00 background, no text). The character: Katka, a young brown marmot girl of about fifteen, exactly as the character on the RIGHT of the second attached image: brown fur, a purple hoodie with white headphones around her neck, grey trousers with turned-up cuffs, lilac sneakers, a bushy tail, a smartphone with a dark case. IMPORTANT: her mouth is SMALL and CLOSED or only slightly open, NO big buck teeth, no beaver teeth visible. Smaller than Maťo.
Poses, all facing RIGHT: 1 standing, looking down at her phone held in both hands, thumbs typing; 2 holding the phone up in front of her, filming, one eye squinting; 3 the phone against her ear, listening carefully; 4 proudly pointing forward with one finger, chin up, a small confident smile; 5 one finger on her lips, the other hand holding the phone with a dark screen (silent mode); 6 holding out the phone with the screen turned towards the viewer, serious; 7 crouching, holding a phone with a charging cable in one hand and reaching forward with the other hand to plug it in; 8 stunned, the phone hanging at her side, wide eyes, small mouth slightly open.
```

À vérifier : **pas de grandes dents** (elles reviennent par défaut), le même sweat violet, le téléphone bien visible.

## 35. Babka Zuzana (la grand-mère de Maťo et Katka) : `sources/babka_dedina_sheet_src.png` (planche de poses)

**À la suite. À joindre** : `sources/mato_sheet_src.png` (une fois validée, pour le style) et `sources/ref_zuzana.png` (Babka Zuzana : c'est elle, à reproduire).

```
Same style, same layout (3:1, 4 columns x 2 rows, same scale, same baseline, pure green #00FF00 background, no text). Use the second attached image: it is Babka Zuzana, to be reproduced exactly. The character: Babka Zuzana, the grandmother of Maťo and Katka, an old SHEEP lady of about eighty, cream-coloured face with floppy ears, a little grey wool under a red flowered headscarf knotted under her chin, small round glasses, a white embroidered blouse with red folk patterns, a dark embroidered vest, a long red skirt and a white apron with red embroidery at the hem, dark shoes. A kind, firm, smiling face. Same costume in every pose.
Poses, all facing RIGHT: 1 stirring a big pot with a long wooden spoon, humming, eyes closed; 2 pointing her wooden spoon at someone, stern but loving, eyebrows up, saying "eat!"; 3 ladling food into a deep white plate that she holds in the other hand; 4 seen from BEHIND (back to the viewer), stirring a pot, apron strings tied in a bow; 5 laughing, one hand on her belly, the other on her apron; 6 holding up a tall drinking glass and looking at it against the light; 7 arms crossed, one eyebrow raised, suspicious, listening; 8 waving goodbye with a dish towel, smiling.
```

À vérifier : bien **la brebis de l'image de référence** (fichu rouge, gilet brodé, tablier), pas la chèvre du tram, et la pose 4 de dos.

## 36. Figurants du chapitre 5 (1) : les moutons : `sources/figurants_ch5_src.png`

**À la suite.** 3 colonnes : **chaque colonne est un figurant**, pose 1 en haut, pose 2 en bas (même taille, mêmes pieds).

```
Same style. A 3:1 sheet (3072x1024 pixels) of 3 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one animal: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position, seen from the side, facing RIGHT. They are REAL sheep on four legs (not dressed, not standing on two legs), cream-coloured wool, small dark faces.
Column 1: a sheep wearing a brass bell on a leather strap round her neck: (top) head down, grazing; (bottom) head up, chewing, looking towards the viewer.
Column 2: an ordinary sheep with a dark brown face and dark legs, no bell: (top) head down, grazing; (bottom) head up, one ear flicking.
Column 3: a big ewe in trouble: (top) legs braced, bleating miserably, a tuft of wool of her back pulled backwards as if caught on something behind her, sad eyes; (bottom) the same sheep, free, delighted, chewing a big green-white cabbage leaf. IMPORTANT: no green on the sheep (the cabbage leaf is pale yellow-white).
```

## 37. Figurants du chapitre 5 (2) : le coq, le bouc, les poules : `sources/figurants_ch5b_src.png`

**À la suite.**

```
Same style, same layout (3:1, 3 columns x 2 rows, each COLUMN one character with 2 poses at the same size and position, pure green #00FF00 background, no text, nothing touching the cell borders), all facing RIGHT.
Column 1: a proud rooster (a real bird on two legs, not dressed), red comb, copper and black feathers, standing: (top) head back, crowing; (bottom) head tilted, looking sideways, beak closed, suspicious.
Column 2: a very old billy goat (an anthropomorphic goat, dressed), grey beard, a flat cap, a brown waistcoat, a walking stick, SITTING on an invisible bench, legs hanging: (top) both hands on the walking stick, looking far away, dreamy; (bottom) the same, one hand raised, talking, eyes half closed, remembering the old days.
Column 3: a group of three hens (real birds, brown and white): (top) all three pecking the ground; (bottom) all three heads up, one of them flapping her wings.
IMPORTANT: no green on the characters.
```

## 38. Figurants du chapitre 5 (3) : le chien et le tracteur : `sources/figurants_ch5c_src.png`

**À la suite.**

```
Same style, same layout (3:1, 3 columns x 2 rows, each COLUMN one subject with 2 poses at the same size and position, pure green #00FF00 background, no text, nothing touching the cell borders), all facing RIGHT.
Column 1: a small shaggy grey dog (a real dog on four legs, not dressed), LYING on the floor: (top) head on his paws, huge begging eyes, looking up; (bottom) chewing happily, eyes closed, cheeks full.
Columns 2 and 3 together (one subject spread on two cells of width): an old small red tractor with big rear wheels, rusty mudguards, a tall thin exhaust pipe, driven by an old anthropomorphic badger in a flat cap and blue overalls, seen from the side: (top row) driving along, the badger looking straight ahead; (bottom row) exactly the same tractor, with a little puff of grey smoke from the exhaust and the badger lifting one hand in greeting. Same position and size in the two rows.
IMPORTANT: no green on the tractor.
```

## 39. Le maire : `sources/starosta_sheet_src.png` (planche de poses)

**À la suite. À joindre** : `sources/pan_sheet_src.png` (le style des humains de ce jeu) et `sources/ref_starosta.jpg` (l'illustration du cours : le maire est l'homme au centre, à reproduire).

```
Use the first attached image (a sprite sheet of a man in a suit) as the reference for how humans are drawn in this game: very simple cartoon shapes, flat colours, small simple eyes, few lines on the face. Use the second attached image: the man in the CENTRE (the one scratching his head, beside the blue car) is the mayor, to be reproduced exactly, but drawn in the simple style of the first image. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, the SAME character in every cell, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
The character: the mayor of a small village, a middle-aged man of about fifty-five, balding with a few grey hairs, a grey moustache, a beige jacket over a cream open-collar shirt, a brown belt, dark brown trousers, brown leather shoes. A warm, always-busy, slightly self-satisfied air. He is NOT a villain: he believes he is helping the village.
Poses, all facing LEFT: 1 standing, arms wide open, a big welcoming smile; 2 the phone against his ear, one finger raised ("one moment, I am going to phone"); 3 pointing proudly behind him with his thumb; 4 patting an invisible shoulder, bending slightly, friendly; 5 walking briskly, briefcase in hand; 6 wiping his forehead with a handkerchief, relieved; 7 shaking an invisible hand with both of his; 8 getting into an invisible car: bending down, one foot lifted.
```

À vérifier : le même homme que dans l'illustration du cours (moustache, veste beige, front dégarni), dans le style simple de la planche du monsieur au sourire.

**La voiture du maire** : dans le cours, c'est une **petite voiture bleu foncé** (vue sur la même illustration). Je m'en servirai pour la cinématique.

## 40. Objets du chapitre 5 : `sources/objets_ch5_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text. Seen from the side and slightly from the front, same clean ink outlines, flat colours and soft cel shading.
1 a big outer cabbage leaf, PALE YELLOW-WHITE with cream veins (no green at all), wavy edges, as an inventory icon;
2 a tall, thin, empty drinking glass, clear glass with a light GREY-BLUE tint and white highlights (no green tint at all), standing;
3 a deep white plate with a blue rim full of Slovak potato dumplings (halušky) with cabbage and a little bacon, a heap, a spoon in it;
4 the same plate, half empty;
5 the same plate, completely empty and clean, the spoon lying in it;
6 a small checked cloth napkin tied in a bundle, a little yellow dumpling peeking out, as an inventory icon;
7 a white phone charger: a short plug, a thin white cable coiled in a loose loop, as an inventory icon;
8 a very small plain white plastic box, the size of a matchbox lid, seen from the front, with two small round sockets and one tiny ORANGE light, one thin cable going out of its side (a home fibre box), as a close-up icon.
IMPORTANT: no green on any object.
```

## 41. La voiture du maire : `sources/auto_starosta_src.png`

**À la suite. À joindre** : `sources/ref_starosta.jpg` (la petite voiture bleue à droite de l'illustration).

```
Same style. A sheet of 3:1 format (3072x1024 pixels), 1 column x 2 rows of equal cells, pure green #00FF00 background, no shadows, no text, nothing touching the cell borders. The small dark blue hatchback car of the attached illustration (same car: dark blue paint, round headlights, a small antenna), seen exactly from the side, facing LEFT, wheels on the same baseline in both cells, same size and position: (top) doors closed, parked; (bottom) exactly the same car with the driver door wide open. No driver, no passengers, no number plate text.
```

## 42. Le site du bâtiment gris : `sources/site_gris_src.png` (16:9)

**À la suite.**

```
Same style, simplified. A single illustration in 16:9 format (1920x1080 pixels): the screen of a smartphone held upright is NOT drawn; instead draw only a clean, flat, modern WEB PAGE filling the whole image, for a grey industrial company: a dull grey header band with a simple abstract logo (a grey square building with a small chimney, no letters), a thin blue gauge icon in the top right, under it a wide EMPTY table with 8 columns and 3 rows of empty cells (thin grey lines, light grey header row, NO numbers and NO text anywhere), under the table a flat blue line chart frame with a straight horizontal line in the middle and no labels, and a grey footer band. Colours: greys, white and one soft blue. No text, no letters, no numbers, no logos, no watermark.
```

## 43. Animations du chapitre 5 : `sources/ambiance_ch5_src.png`

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. Elements that will be placed on top of a game background:
1 a soft curl of white-grey steam rising from a cooking pot, shape A (thin, 3 wisps);
2 the same steam, shape B (the wisps shifted to the right and curling differently);
3 a small carved wooden cuckoo bird sticking out of a tiny open wooden door, beak closed, seen from the front;
4 the same cuckoo, beak wide open, with two small sound lines on each side;
5 a bright yellow butterfly with black-edged wings, wings wide open, seen from the front;
6 the same butterfly, wings half closed;
7 a single clear blue raindrop falling, stretched, with a highlight;
8 three thin blue-grey concentric ripples on water, seen in perspective (flat ellipses).
IMPORTANT: no green anywhere on the elements.
```

# Chapitre 6 « Le portail » (19 nov. 2026)

La vallée sous le village, jeudi soir (inondation, portail, tuyau) et vendredi matin (retour derrière la bergerie). **Nouvelle conversation ChatGPT**, dans l'ordre 44 → 54. On commence par les trois décors.

Choix faits pour limiter les images :
- **La pluie n'est pas dessinée** dans les décors : le jeu l'ajoute (comme dans la salle du refuge), ainsi que le gyrophare et les objets qui dérivent.
- **L'eau de la rue** est une nappe brune unie en bas du décor ; le jeu ajoute devant les personnages une bande d'eau qui monte d'un cran toutes les 30 secondes (on les voit « dans l'eau jusqu'aux genoux »).
- **Le portail** : le décor montre l'ouverture vide entre les deux piliers ; la grille coulissante est un objet à part (planche 52), le jeu la fait glisser.
- **La fenêtre de Marek** : sombre dans le décor ; la fenêtre allumée avec sa silhouette vient dans les animations.
- **Vendredi matin** : pas de nouveau décor, on réutilise `dedina_zadok` ; la plaque recouverte de béton frais est un objet posé par-dessus (planche 52).
- **La voiture de Marek** (le thé, l'allume-cigare) est dans le décor 45, coffre ouvert.
- **Le logo de Zelená vlna** : trois vagues vertes sur le mur gris, comme dans l'illustration `img/illus_06_rura.jpg` du cours.
- Tout le monde **regarde à droite** sur les planches (le jeu retourne lui-même).

## 44. La rue du bas, inondée : `sources/povoden_ulica_wide_src.png` (décor 3:1)

**À joindre** : `sources/dedina_potok_wide_src.png` (style et couleurs d'un décor de ce village) et `img/illus_06_povoden.jpg` (l'illustration du cours : l'ambiance et les maisons).

Disposition, de gauche à droite : la route qui monte, encore au sec, avec la camionnette des pompiers ; puis la rue qui descend dans l'eau : maison 1 (eau au seuil), maison 2 (eau à mi-fenêtre), maison 3 (seul le toit dépasse) ; une cour avec une baignoire en zinc, deux poteaux et une corde à linge ; tout au fond à gauche, sur la butte, le bâtiment gris et son parking éclairé.

```
Use the first attached image (a background of the same game) as the reference for the drawing style, the colours and the level of detail. Use the second attached image (an illustration of the same story) for the place and the mood only (do not draw its characters).

Scene: the lower street of a small Slovak village at dusk during a big flood, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, a heavy dark grey-blue sky, wet colours, soft evening light. From left to right: a road climbing to the left, still dry and shining wet, with a small red fire-brigade van parked on it (no lights on, no text, no numbers); then the street goes down into calm, opaque, MUDDY BROWN flood water. Three small village houses with red tile roofs, at three different water levels: house 1, the water just reaches the doorstep; house 2, a little lower down the street, the water reaches halfway up the ground-floor window; house 3, the lowest, almost drowned, only the tiled roof and the chimney stick out of the water. Between house 1 and house 2, a small yard with a fence half under water, two wooden posts with a sagging clothesline between them (above the water), and an empty old ZINC BATHTUB floating in the yard. Far away in the upper left, on top of a green hill above the flood, a large, low, windowless GREY concrete building with a big empty car park lit by tall lamps, dry. The scene is EMPTY (no people, no animals). The lower third of the picture, along the whole width, is a flat sheet of brown water (few ripples, no objects), because characters will stand there. Do NOT draw rain. No text, no letters, no numbers, no signs with writing, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures or reflections. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : les **trois niveaux d'eau** bien lisibles (seuil, fenêtre, toit), la baignoire et la corde à linge, le bâtiment gris **au sec** sur la butte, pas de pluie dessinée, le bas dégagé.

## 45. Le portail et le parking, la nuit : `sources/brana_parkovisko_wide_src.png` (décor 3:1)

**À la suite. À joindre** : `img/illus_06_rura.jpg` (le bâtiment gris et son logo dans le cours).

Disposition, de gauche à droite : la route mouillée qui arrive de la vallée ; la clôture haute ; **l'ouverture du portail vide** entre deux piliers en béton (la grille vient à part) ; la guérite du gardien, un interphone sur un poteau et **une caméra au-dessus** ; le grand parking sec sous les projecteurs ; une vieille voiture break **coffre ouvert** ; le mur gris du bâtiment avec le logo des trois vagues vertes éclairé par un spot.

```
Now, in the same drawing style, draw the next scrolling background of the game: the entrance of the big grey building of the attached illustration, at NIGHT, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, dark blue night, wet ground shining under tall cold-white floodlights. From left to right: a wet road arriving from the left; a tall dark metal mesh fence; a wide gate OPENING left completely EMPTY between two square concrete pillars (no gate drawn in it, just the metal rail on the ground); just right of it a small grey guard hut with a lit window, and on a short metal post an intercom box with a round button, and a small grey security camera on top of the post pointing towards the gate; then a large, flat, dry asphalt car park with white painted parking lines (no numbers), lit by tall lamps, empty; on it an old grey-blue estate car parked sideways, its rear boot door wide open, a few folded blankets and a thermos inside; on the right, the high windowless grey concrete wall of the building, with a big logo of THREE parallel green wavy stripes (exactly like the attached illustration, no letters) lit from below by a spotlight. The scene is EMPTY (no people, no animals). The lower third along the whole width is open wet asphalt (characters walk there). Do NOT draw rain. No text, no letters, no numbers, no logos other than the three green waves.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : l'ouverture du portail **vide**, la caméra sur l'interphone, la voiture coffre ouvert, les trois vagues vertes **sans lettres**, la nuit éclairée, le bas dégagé.

## 46. Derrière le bâtiment : `sources/za_budovou_wide_src.png` (décor 3:1)

**À la suite. À joindre** : `img/illus_06_rura.jpg` (c'est cette scène, vue en large).

Disposition, de gauche à droite : l'herbe mouillée le long du mur ; le mur arrière gris, **une fenêtre sombre au premier étage**, le logo des trois vagues ; sur le toit, des bouches d'aération d'où monte de la vapeur ; **le gros tuyau** qui sort du mur au ras du sol et déverse son eau sur des pierres ; le ruisseau, puis la rivière gonflée à droite.

```
Now, in the same drawing style, draw the next scrolling background of the game: the BACK of the same big grey building, at night, after the rain, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, dark blue night lit by one cold lamp on the wall. From left to right: wet grass and a gravel strip along the building; the high grey concrete back wall, with a row of small DARK windows on the first floor (all unlit), the same logo of three green wavy stripes on the wall (no letters); on the flat roof, a row of grey ventilation units with white steam rising from them into the night; low on the wall, a big round metal PIPE coming out horizontally, about as wide as a manhole, pouring a thick stream of water onto wet stones, the water running in a small channel to the right; then a grassy bank and, on the far right, a swollen brown river flowing fast, with a few stones and reeds. The scene is EMPTY (no people, no animals). The lower third along the whole width stays clear (grass, gravel, stones, the channel), because characters will walk there. Do NOT draw rain. No text, no letters, no numbers, no logos other than the three green waves.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : le gros tuyau **bien visible au ras du sol**, la vapeur sur le toit, les fenêtres du premier étage **toutes éteintes**, la rivière à droite, le bas dégagé.

## 47. Marek : `sources/marek_sheet_src.png` (planche de poses)

**Nouvelle conversation ou à la suite. À joindre** : `sources/mato_sheet_src.png` (le style des animaux de ce jeu) et `img/illus_08_marek.jpg` (Marek dans le cours : le blaireau assis, à reproduire).

```
Use the first attached image (a sprite sheet of a bear) as the reference for the drawing style: clean ink outlines, flat colours with soft cel shading, same proportions of an anthropomorphic animal. Use the second attached image: the BADGER is Marek, to be reproduced exactly. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, the SAME character in every cell, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
The character: Marek, an adult badger technician of about forty-five, exactly as in the attached image: black-and-white striped face, grey-brown fur, a navy blue work vest with pockets and a small badge clipped on it, a cream shirt with rolled-up sleeves, brown trousers, dark work shoes. A tired, kind face; he sleeps badly.
Poses, all facing RIGHT: 1 running, holding up a big key in one hand, worried; 2 standing, turning a key in an invisible lock, looking over his shoulder; 3 pointing firmly to one side, stern ("the car park, not the building"); 4 pouring tea from a dented thermos into a paper cup; 5 holding out a folded blanket with both hands, a small sad smile; 6 shrugging with both hands open, innocent face ("the gate was broken"); 7 rubbing his eyes with one hand, exhausted; 8 standing very still, hands in his vest pockets, looking down, guilty.
IMPORTANT: no green on the character.
```

À vérifier : le même blaireau que l'illustration (gilet bleu marine, badge, chemise crème), même taille dans toutes les cases.

## 48. Le pompier et le gardien : `sources/hasic_strazca_sheet_src.png` (planche de poses)

**À la suite. À joindre** : `sources/pan_sheet_src.png` (le style des humains de ce jeu) et `sources/starosta_sheet_src.png` (un autre humain déjà validé).

```
Use the attached images as the reference for how humans are drawn in this game: very simple cartoon shapes, flat colours, small simple eyes, few lines on the face. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
TOP ROW, 4 poses of the same man: a firefighter of about thirty-five, a bright YELLOW firefighter jacket with silver reflective stripes, dark trousers, black rubber boots, a red helmet, a short beard, energetic: 1 waving one arm high to call someone ("you four!"); 2 pointing up and to the side, towards a hill; 3 holding a long wooden boat hook (a pole with a metal hook at the end) upright beside him; 4 handing the boat hook forward with one hand, a tired smile.
BOTTOM ROW, 4 poses of the same man: a security guard of about fifty, a grey uniform with a dark cap, a long dark rain poncho over it, a torch on his belt, a heavy, stubborn face: 5 arms crossed, shaking his head ("closed"); 6 one hand raised flat, palm out ("stop"); 7 shrugging, embarrassed, looking away; 8 pressing a button on an invisible box, the gate opening behind him (not drawn).
All facing RIGHT. IMPORTANT: no green on the characters (the yellow jacket stays yellow).
```

À vérifier : la veste **jaune** (pas verte), la gaffe du pompier en pose 3 et 4, le gardien sous son poncho.

*Planche validée le 19 nov. sauf la case 8 (le gardien n'a plus sa moustache) : on ne s'en sert pas, le jeu prend la pose 7 quand le portail s'ouvre.*

## 49. Figurants du chapitre 6 (1) : la souris, les lapins, le chat : `sources/figurants_ch6_src.png`

**À la suite. À joindre** : `img/illus_06_povoden.jpg` (la souris au frigo et la cane du cours).

```
Same style. A 3:1 sheet (3072x1024 pixels) of 3 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one figurant: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position, all facing RIGHT. Anthropomorphic animals, dressed, soaking wet.
Column 1: an old grey mouse lady, small, round glasses, a flowered dress and a cardigan, a headscarf: (top) both hands on her cheeks, panicking ("careful with my fridge!"); (bottom) smiling, holding out a small fridge thermometer with both hands.
Column 2: a family of three brown rabbits (father, mother, a small child) SITTING close together on an invisible roof ridge: (top) all waving their arms for help; (bottom) relieved, hugging each other.
Column 3: a grumpy ginger cat standing on top of a floating wooden wardrobe (the wardrobe is lying on its back, half drawn, as if on water): (top) back arched, fur on end, hissing; (bottom) sitting curled up, sulking, ears flat.
IMPORTANT: no green on the figurants.
```

## 50. Figurants du chapitre 6 (2) : les canards et les sinistrés : `sources/figurants_ch6b_src.png`

**À la suite.**

```
Same style, same layout (3:1, 3 columns x 2 rows, each COLUMN one figurant or group with 2 poses at the same size and position, pure green #00FF00 background, no text, nothing touching the cell borders), all facing RIGHT.
Column 1: a mother duck (anthropomorphic, a red headscarf and an apron, as in the attached illustration), standing in shallow water up to her ankles: (top) flapping her wings, quacking for help; (bottom) calm, counting on her wing tips.
Column 2: a small group of three wet anthropomorphic animals standing close together (a roe deer, a hedgehog, an old wild boar), ordinary clothes, soaked: (top) shivering, arms around themselves; (bottom) the same three wrapped in blankets, holding paper cups of tea with a thin white steam.
Column 3: another group: a hedgehog mother with two small hedgehog children, soaked: (top) huddled together, sad; (bottom) under one big blanket, the children asleep.
IMPORTANT: no green on the figurants; blankets in red, blue and brown.
```

## 51. Objets du chapitre 6 (1) : le sauvetage et la mesure : `sources/objets_ch6_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers. Seen from the side and slightly from the front, same clean ink outlines, flat colours and soft cel shading.
1 an old small white fridge with a rounded top and a chrome handle (an old 1960s model), standing;
2 an old grey ZINC bathtub with a rolled rim, empty, seen from the side, floating (a flat line of brown water at its bottom);
3 the same zinc bathtub floating, with the small white fridge lying inside it and a rope tied to the bathtub handle;
4 a small fridge thermometer: a narrow white plastic case with a glass tube and a red line, a little hook at the top, as an inventory icon (no numbers);
5 a coiled white clothesline rope, as an inventory icon;
6 a long wooden firefighter's boat hook (a pole with a metal hook and point at one end), drawn diagonally across the cell;
7 the same boat hook with the small fridge thermometer tied to its end with the white rope (a measuring pole), drawn diagonally;
8 a wicker basket with four fluffy YELLOW ducklings inside, beaks open, peeping.
IMPORTANT: no green on any object.
```

## 52. Objets du chapitre 6 (2) : le parking et le béton : `sources/objets_ch6b_src.png`

**À la suite. À joindre** : `sources/dedina_zadok_wide_src.png` (la plaque de fer, pour la perspective du béton).

```
Same style, same layout (3:1, 4 columns x 2 rows, one object per cell, pure green #00FF00 background, no shadows, no text, no numbers).
1 a dented metal thermos flask, dark red;
2 a white paper cup full of tea, a thin curl of WHITE steam with a light grey outline;
3 a big folded blanket, red and white checks;
4 a medium folded blanket, plain blue;
5 a small folded blanket, plain yellow;
6 a tall sliding gate panel made of vertical dark grey steel bars with a horizontal bar at the top and at the bottom, seen from the front, filling the whole cell width (it will be moved on the game);
7 a rectangular patch of fresh wet GREY CONCRETE flush with the ground, seen in the same perspective as the iron plate of the attached image (a flat shape lying on the ground), smooth, a little shiny, with a few trowel marks, nothing written;
8 exactly the same concrete patch, with one small clear fox paw print pressed into it near a corner.
IMPORTANT: no green on any object.
```

À vérifier : le béton **dans la même perspective que la plaque** (il va la recouvrir), la grille assez large.

## 53. Animations du chapitre 6 (1) : l'inondation : `sources/ambiance_ch6_src.png`

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. Elements that will be placed on top of a game background:
1 a blue rotating emergency light of a fire van, bright, with blue light rays;
2 the same light, the rays turned the other way and dimmer;
3 a red plastic bucket floating, tilted, a flat line of brown water at its base;
4 a wooden kitchen chair floating on its side, a flat line of brown water;
5 a red-white-blue beach ball floating, a flat line of brown water;
6 a big plume of WHITE steam rising (thick, with a light GREY ink outline), shape A;
7 the same steam plume, shape B (curling the other way);
8 a white water splash where a stream of water hits stones, foamy, with a light grey outline.
IMPORTANT: no green anywhere on the elements; steam and foam are WHITE with grey outlines.
```

## 54. Animations du chapitre 6 (2) : la fenêtre et la caméra : `sources/ambiance_ch6b_src.png`

**À la suite. À joindre** : `sources/za_budovou_wide_src.png` (pour la taille et la forme de la fenêtre) et `sources/marek_sheet_src.png`.

```
Same style, same layout (3:1, 4 columns x 2 rows, one element per cell, pure green #00FF00 background, no text).
1 one small rectangular first-floor window of the attached building, LIT from inside with a warm yellow light, empty;
2 the same lit window with the dark silhouette of the badger Marek standing behind it, looking down;
3 a small grey security camera on a bracket, a tiny WHITE light on;
4 the same camera with a tiny RED light on;
5 a small wisp of white steam rising from a wet blanket (light grey outline), shape A;
6 the same wisp, shape B;
7 a streak of falling water from a big pipe, seen from the side, white and light blue, shape A;
8 the same streak, shape B (the foam shifted).
IMPORTANT: no green anywhere on the elements.
```

## Après la génération (chapitre 6)

Me renvoyer les images ; je les découpe (`python3 tools/cut_v2.py ch6`) et je les range dans `art/`. Les fichiers de référence `img/…` sont les illustrations du cours, à la racine du repo.

# Chapitre 7 « Štyri čerpadlá » (19 nov. 2026)

La route, vendredi midi : le chantier de la nouvelle route, puis la cabine du camion de Ferko. **Une seule conversation ChatGPT pour tout le chapitre**, dans l'ordre 55 → 62 : les images de référence restent disponibles d'un prompt à l'autre. Quand un prompt a des références, c'est **une seule image** à joindre (`sources/refs/NN.jpg`, références numérotées), avec un lien direct pour l'enregistrer depuis le téléphone.

Choix faits pour limiter les images :
- **La cabine n'est pas un décor où l'on marche** : c'est une image fixe 16:9 (comme les illustrations du cours), avec toute la bande **déjà assise** dedans. On clique sur les objets, pas de déplacement. Deux versions de la même image : normale, et « le silence » (après la gaffe de Katka).
- Dans la cabine, **le chien qui hoche la tête, le sapin désodorisant, la boîte sous le siège et le compteur** viennent à part (planches 61-62) : le jeu les anime et écrit les chiffres.
- **Le plan du chantier** (la goutte d'eau qui coule de l'autre côté de la crête) est une image de panneau, sans texte (planche 60).
- **Ferko** est le chauffeur des illustrations du cours (`img/illus_07_kabina.jpg`) ; **le chef de chantier** est l'homme au casque jaune de `img/illus_07_cesta.jpg`.
- Tout le monde **regarde à droite** sur les planches. Rien de vert sur les objets (le sapin désodorisant sera bleu).

## 55. Le chantier de la nouvelle route : `sources/stavba_wide_src.png` (décor 3:1)

**À joindre (une seule image)** : `sources/refs/55.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/55.jpg)) : 1 = un décor du jeu (le style), 2 = l'illustration du cours (le lieu).

Disposition, de gauche à droite : la route neuve qui arrive (asphalte noir tout frais, bas-côtés de gravier) ; la forêt coupée sur la pente (souches) ; un préfabriqué de chantier blanc avec **une grande horloge ronde** au mur et une table à tréteaux devant ; une palette de sacs de ciment ; au fond une pelleteuse jaune à l'arrêt ; à droite, **le camion de Ferko** garé, cabine vers la droite, prêt à partir.

```
The attached reference sheet contains numbered images. Use image 1 (a background of the same game) as the reference for the drawing style, the colours and the level of detail. Use image 2 (an illustration of the same story) for the place only (do not draw its characters). Do not copy the numbers or the dark bands of the sheet.

Scene: a road construction site in a Slovak forest at noon, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, bright midday light after a storm, a few clouds, wet ground. From left to right: a brand-new road arriving from the left, fresh black asphalt with gravel shoulders; on the slope behind it, a cut forest with many tree stumps and a few logs, the green forest still standing higher up; a small white prefab site office (container) with a door and a window, a big round wall clock on its front wall (simple hands, no numbers, only tick marks), a wooden trestle table in front of it; a wooden pallet stacked with paper cement bags (plain, no writing); further back, a yellow excavator standing still, its arm lowered; on the right, a big truck parked on the road, cab on the right side, a closed box trailer, the driver's door closed, ready to leave (no logo, no writing, no number plate text). The scene is EMPTY (no people, no animals). The lower third along the whole width is open ground (asphalt, gravel, packed earth), because characters will walk there. No text, no letters, no numbers, no signs with writing, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients, no photographic textures. Landscape 3:1 format. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : l'**horloge** visible et sans chiffres, la palette de sacs de ciment, le camion **bien entier** à droite, le bas dégagé.

## 56. La cabine du camion : `sources/kabina_src.png` (image fixe 16:9)

**À la suite. À joindre (une seule image)** : `sources/refs/56.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/56.jpg)) : 1 = l'illustration du cours (composition, chauffeur), 2 à 5 = Gab, Andrea, Katka, Maťo dans le jeu.

```
The attached reference sheet contains numbered images. Draw the inside of the truck cab, in the composition of image 1 (camera on the dashboard, looking back at the people sitting in the cab), but with the characters drawn EXACTLY as in the sprite sheets 2 to 5 of the game (do not copy the numbers, the dark bands or the green backgrounds): the fox Gab (blue hoodie), the hare Andrea (green T-shirt, bag strap), the small marmot-like girl Katka (purple hoodie, headphones around her neck, NO big front teeth), the big bear Maťo (green and brown checked shirt). The driver on the right is the bearded man in a cap of image 1 (red checked shirt, brown vest), both hands on the steering wheel, looking at the road.
Landscape 16:9 (1672x941 pixels). From left to right: a side window with a green summer landscape and a road; Andrea, Gab, Katka sitting close together on the bench seat, Maťo squeezed behind them (too big for the cab, head almost touching the roof); the driver at the wheel on the right; a windscreen on the far right showing the road. In the foreground, the dashboard across the whole width: a small EMPTY digital display (no digits), a cigarette-lighter socket, a cup holder with a thermos, and an empty flat spot on the left of the dashboard (something will be placed there). Under the bench, the edge of an old cardboard box is visible. NO air freshener and NO figurine (they will be added separately). Warm, cosy light. Everyone looks happy and chatty.
Style: same clean 2D hand-drawn animated-film style as the reference images. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : **Katka sans grandes dents** (comme dans le jeu), Maťo trop grand pour la cabine, la place vide sur le tableau de bord, l'écran vide, la boîte sous la banquette.

## 57. La cabine, « le silence » : `sources/kabina_ticho_src.png` (image fixe 16:9)

**À la suite, dans la même conversation** (sur l'image 56).

```
Keep this image exactly the same (same framing, same cab, same light, same positions, same size). Change ONLY the faces and attitudes: Gab now turns his head to the side window, arms crossed, hurt and sulky; Andrea looks at Gab, sad and worried; Katka has one hand over her mouth, embarrassed; Maťo looks up at the roof, uncomfortable; the driver keeps his eyes on the road. Nothing else changes.
```

À vérifier : **même cadrage au pixel près** (le jeu passe d'une image à l'autre), seules les attitudes changent.

## 58. Le chef de chantier et Ferko : `sources/stavbyveduci_ferko_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/58.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/58.jpg)) : 1 = les humains du jeu (le style), 2 = le chef au casque jaune, 3 = Ferko.

```
The attached reference sheet contains numbered images. Use image 1 as the reference for how humans are drawn in this game: very simple cartoon shapes, flat colours, small simple eyes, few lines on the face. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
TOP ROW, 4 poses of the same man: the site manager of image 2 (the man in the yellow hard hat), about fifty, a yellow hard hat, an orange safety vest over a grey shirt, work trousers, boots, a calm and patient face: 1 unfolding a big paper plan with both arms (the plan is plain, no drawing on it); 2 pointing at the plan held in one hand; 3 arms crossed, smiling, a little ironic; 4 waving goodbye.
BOTTOM ROW, 4 poses of the same man: Ferko, the truck driver of image 3 (the man at the wheel), about forty, a cap, a short beard, a red checked shirt, a brown vest, jeans, a big friendly face: 5 eating a big sandwich; 6 laughing, reading something in front of him; 7 pointing down at someone's shoes, frowning; 8 beckoning with one hand ("come on, get in").
All facing RIGHT. IMPORTANT: no green on the characters.
```

À vérifier : **la même tête** dans les quatre cases de chaque rangée (le gardien du ch. 6 avait perdu sa moustache en case 8 !).

## 59. Figurants du chapitre 7 : `sources/figurants_ch7_src.png`

**À la suite.**

```
Same style as the animals of this game. A 3:1 sheet (3072x1024 pixels) of 3 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one figurant: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position, all facing RIGHT. Anthropomorphic animals.
Column 1: a mole road worker in an orange safety vest and a small yellow hard hat, holding a shovel: (top) digging, shovel in the ground; (bottom) leaning on the shovel, wiping his forehead.
Column 2: an old wild boar driving a small yellow road roller (the whole roller drawn, seen from the side): (top) hands on the wheel, serious; (bottom) the same, waving one hand.
Column 3: a woodpecker on top of a short wooden pole (the pole drawn): (top) head back; (bottom) head forward, pecking the pole.
IMPORTANT: no green on the figurants; the woodpecker is red, black and white.
```

## 60. Le plan du chantier : `sources/plan_stavby_src.png` (image de panneau 16:9)

**À la suite.**

```
Same style, but as a flat drawing on paper. A landscape 16:9 image (1672x941 pixels): a hand-drawn site plan seen from above, on slightly yellowed paper with soft folds, like a map. A mountain RIDGE runs from top to bottom through the middle (shown with brown hatching and contour lines). On the LEFT side of the ridge: a small village (a few tiny houses), a small blue stream starting from a spring (a little blue circle) and running down to the village. On the RIGHT side of the ridge: a winding new road under construction (a thick grey line with small dashes), a few tiny tree stumps, a small square for the site office. The road and the spring are clearly on opposite sides of the ridge. No text, no letters, no numbers, no compass rose with letters, no legend.
```

À vérifier : la crête **bien au milieu**, la source d'un côté, le chantier de l'autre (le jeu fait couler une goutte d'eau sur ce plan).

## 61. Objets du chapitre 7 : `sources/objets_ch7_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers.
1 a flattened brown cardboard box (one big flat piece of cardboard), as an inventory icon;
2 a thick yellow lumber crayon (a surveyor's marking chalk), as an inventory icon;
3 a big piece of brown cardboard used as a hitch-hiking sign, held flat, with an EMPTY space to write on (nothing written);
4 an old cardboard shoebox FULL of papers, with coloured index dividers sticking out, open, seen from slightly above;
5 one delivery note: a sheet of white paper with a printed header bar, empty boxes and lines (no readable text), a small stamp, slightly crumpled;
6 a small paper sandwich receipt, crumpled (no readable text);
7 a little dog figurine for a car dashboard, head up;
8 the same dog figurine, head nodding down.
IMPORTANT: no green on any object.
```

## 62. Animations du chapitre 7 : `sources/ambiance_ch7_src.png`

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
1 a little BLUE tree-shaped car air freshener hanging from a string, straight;
2 the same air freshener, swinging to the side;
3 a small cloud of beige dust, shape A;
4 the same dust cloud, shape B;
5 a red-and-white construction flag on a short pole, waving;
6 the same flag, waving the other way;
7 a fly, wings up;
8 the same fly, wings down.
IMPORTANT: no green anywhere on the elements.
```

## Après la génération (chapitre 7)

Me renvoyer les images ; je les découpe (`python3 tools/cut_v2.py ch7`) et je les range dans `art/`.

# Chapitre 8 « Deň otvorených dverí » (28 nov. 2026)

Le datacentre, vendredi après-midi : la fête devant l'entrée, le hall et la salle des serveurs, puis la salle des pompes. **Une seule conversation ChatGPT pour tout le chapitre**, dans l'ordre 63 → 72. Comme au ch. 7 : quand un prompt a des références, c'est **une seule image** à joindre (`sources/refs/NN.jpg`, faite par `python3 tools/make_refs.py`), avec un lien direct pour l'enregistrer depuis le téléphone.

Choix faits pour limiter les images (10 au lieu de 12) :
- **Le monsieur au sourire** est celui du jeu (`pan`, chapitres 1-2) : quatre poses nouvelles seulement (sur la scène), sur la planche 70 avec Marek.
- **Marek** garde sa planche du ch. 6 ; quatre poses en plus pour la salle des pompes (planche 70).
- **Le plan d'évacuation, le panneau du programme, l'écran d'accueil (« 0 l ») et l'écran du compteur** sont dessinés **vides** : le jeu écrit les heures, les chiffres et trace le plan, comme pour le bon de livraison du ch. 7.
- **Les ballons, les diodes des serveurs et le gyrophare** sont verts ou proches du vert : leur planche (71) est sur **fond magenta** `#FF00FF`, pas vert.
- **Maťo coincé dans le tourniquet** : le tourniquet est dans le décor du hall, et les deux poses de Maťo coincé (planche 68) le redessinent autour de lui.
- Tout le monde **regarde à droite** sur les planches.

## 63. L'entrée et la fête : `sources/datacentrum_vstup_wide_src.png` (décor 3:1)

**À joindre (une seule image)** : `sources/refs/63.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/63.jpg)) : 1 = un décor du jeu (le style), 2 = l'illustration du cours (le bâtiment, de l'autre côté de la rivière).

Disposition, de gauche à droite : la lisière avec de grands arbres et des buissons (Andrea s'y cache) ; le stand de limonade (gobelets en carton) ; le stand du gril (saucisses, fumée) ; un chevalet avec le **panneau du programme, vide** ; l'entrée vitrée du bâtiment gris, le logo des trois vagues au-dessus, et à côté de la porte **le plan d'évacuation encadré, vide** ; à droite, une petite scène avec deux haut-parleurs et un micro sur pied.

```
The attached reference sheet contains numbered images. Use image 1 (a background of the same game) as the reference for the drawing style, the colours and the level of detail. Use image 2 (an illustration of the same story) for the big grey building only (do not draw its characters). Do not copy the numbers or the dark bands of the sheet.

Scene: the open day party in front of the big grey data-centre building, on a sunny summer afternoon, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front. From left to right: the edge of a forest with tall trees and thick bushes (a good hiding place); a small wooden lemonade stand with a stack of plain paper cups and a big glass jug of yellow lemonade; a grill stand with sausages on the grill and a little smoke, a pile of paper napkins; a wooden easel holding a big EMPTY white board (nothing written, it will be filled later); the glass entrance doors of the high windowless grey building, with a big logo of THREE parallel green wavy stripes above the doors (no letters); right beside the doors, on the wall, an EMPTY white framed panel (an evacuation plan, nothing drawn on it); on the right, a small open-air stage with a striped awning, two black loudspeakers on stands and a microphone on a stand, a few bunches of green balloons tied to the stage. Paper bunting between poles. The scene is EMPTY (no people, no animals). The lower third along the whole width is open paved ground (characters will walk there). No text, no letters, no numbers, no logos other than the three green waves.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : le **panneau du programme** et le **plan d'évacuation** bien vides, les arbres à gauche assez touffus pour s'y cacher, la scène à droite, le bas dégagé.

## 64. Le hall et la salle des serveurs : `sources/datacentrum_hala_wide_src.png` (décor 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/64.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/64.jpg)) : 1 = le bâtiment gris dans le jeu, 2 = la salle des serveurs dans le cours.

Disposition, de gauche à droite : les portes vitrées vues de l'intérieur ; le comptoir d'accueil et **un grand écran mural vide** ; une rangée de **trois tourniquets** en inox ; le poste de sécurité (petit bureau avec une chaise vide) devant **la porte grise** en métal, avec une **plaque vide** dessus ; une paroi vitrée, puis les allées de baies de serveurs avec leurs diodes.

```
Now, in the same drawing style, draw the next scrolling background of the game: INSIDE the same building, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, cool white light from the ceiling, polished grey floor. From left to right: the glass entrance doors seen from inside, with the sunny party outside; a white reception counter and above it a big EMPTY dark wall screen (nothing on it); a row of THREE stainless-steel turnstile gates (waist-high, with three metal arms each), the passage between them clear; then a small security desk with an empty office chair, standing right in front of a plain GREY METAL DOOR with a small EMPTY metal sign plate on it (nothing written); then a glass wall and, behind it and further right, long rows of tall black server racks with many tiny blue lights, cables in trays under the ceiling, like image 2. The scene is EMPTY (no people, no animals, no robot). The lower third along the whole width is open floor (characters will walk there). No text, no letters, no numbers, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : l'**écran mural** et la **plaque de la porte grise** vides, les trois tourniquets bien lisibles, le bureau de l'agent **devant** la porte grise, le bas dégagé.

## 65. La salle des pompes : `sources/cerpadla_wide_src.png` (décor 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/65.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/65.jpg)) : 1 = l'arrière du bâtiment dans le jeu (le gros tuyau), 2 = la salle des pompes dans le cours.

Disposition, de gauche à droite : **un escalier qui monte vers la gauche** (vers la scène) ; la porte grise vue de l'intérieur ; **quatre grosses pompes vertes** alignées, des tuyaux gros comme Gab qui partent dans le mur ; au milieu, à hauteur d'yeux, **un boîtier de compteur avec un écran vide** et deux cadrans ; un gyrophare orange éteint au plafond ; à droite, **un deuxième escalier qui monte vers la droite** (la sortie).

```
Now, in the same drawing style, draw the next scrolling background of the game: the PUMP ROOM in the basement of the same building, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, warm and humid, orange wall lamps, a little mist near the ceiling, grey concrete walls, a floor with a long metal drain grate. From left to right: a concrete STAIRCASE with a metal handrail going UP to the left; the grey metal door seen from inside; FOUR big GREEN industrial water pumps in a row on concrete bases with yellow-and-black stripes, like image 2, each with a big electric motor, connected by huge green pipes as wide as a child that go up and into the right wall (the same kind of pipe that comes out at the back of the building in image 1); between pump 2 and pump 3, on a post at eye level, a grey metal meter box with a big EMPTY dark rectangular screen (no digits) and two round dials (needles pointing up, no numbers); a small orange rotating beacon, switched off, on the ceiling; drops of condensation on the pipes; on the far right, a second concrete STAIRCASE going UP to the right towards a lit doorway. The scene is EMPTY (no people, no animals). The lower third along the whole width is open floor (characters will walk there). No text, no letters, no numbers, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : **deux escaliers** (un à chaque bout), les quatre pompes, l'**écran du compteur vide** à hauteur d'yeux, le bas dégagé.

## 66. Le guide, l'agent et l'hôtesse : `sources/guide_agent_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/66.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/66.jpg)) : 1 = les humains du jeu (le style), 2 = le guide en chemise blanche dans le cours.

```
The attached reference sheet contains numbered images. Use image 1 as the reference for how humans are drawn in this game: very simple cartoon shapes, flat colours, small simple eyes, few lines on the face. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
Cells 1 to 3, the same man: the tour guide, the man in the white shirt of image 2, about thirty-five, white shirt, grey trousers, a lanyard badge (no text), short brown hair, very talkative: 1 explaining with one hand raised, delighted; 2 pointing proudly to the side; 3 answering with a short nod, already turning away.
Cells 4 to 6, the same man: the security agent, about fifty, big and calm, a dark blue uniform shirt with a plain badge (no text), black trousers, a radio on his belt, a moustache: 4 standing, arms crossed, guarding; 5 walking fast, worried, one hand on his radio; 6 sitting on an office chair (the chair drawn), yawning.
Cells 7 and 8, the same young woman: the hostess, about twenty-five, a plain WHITE T-shirt with three small wavy stripes on the chest (draw the stripes BLUE, not green), jeans, a ponytail, a big smile: 7 holding out a paper cup with both hands; 8 waving.
All facing RIGHT. IMPORTANT: no green on the characters.
```

À vérifier : **la même tête** pour chaque personnage dans toutes ses cases (moustache de l'agent !), rien de vert.

## 67. Les visiteurs : `sources/figurants_ch8_src.png`

**À la suite. À joindre (une seule image)** : `sources/refs/67.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/67.jpg)) : les figurants du ch. 7 (le style et la taille).

```
Same style as the animals of the attached sheet. A 3:1 sheet (3072x1024 pixels) of 4 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one figurant: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position, all facing RIGHT. Anthropomorphic animals, summer clothes.
Column 1: a rabbit family standing close together as ONE group (a mother, a father and two small children holding hands): (top) all looking up, amazed; (bottom) the father taking a photo with a phone, the others pointing.
Column 2: an old deer with big antlers, a beige jacket and a walking stick: (top) listening, a hand behind his ear; (bottom) nodding, satisfied.
Column 3: a small fox child in a red T-shirt holding the string of ONE blue balloon: (top) happy, the balloon above him; (bottom) the string slipping out of his hand, mouth open (the balloon slightly higher, still in the cell).
Column 4: a round cleaning robot (a low grey disc on wheels, two small blue lights, no text): (top) seen from the side; (bottom) the same, its little brush turned.
IMPORTANT: no green on the figurants.
```

## 68. La bande, poses du chapitre : `sources/bande_ch8_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/68.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/68.jpg)) : 1 = Gab, 2 = Katka, 3 = Maťo dans le jeu.

```
The attached reference sheet contains numbered images: 1 the fox Gab, 2 the small marmot-like girl Katka (NO big front teeth), 3 the big bear Maťo, as they are drawn in this game. Draw them EXACTLY the same (same clothes, same colours, same proportions, same size relative to each other). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
1 Gab holding a phone against his ear, listening carefully;
2 Gab holding a phone up with both hands, taking a photo;
3 Gab wiping the phone's camera with a white paper napkin;
4 Gab sneaking, bent forward, on tiptoe;
5 Katka asking a question to someone taller, one finger raised, very interested;
6 Katka holding her phone out at arm's length, as if giving it to someone;
7 Maťo stuck in a stainless-steel waist-high turnstile (the turnstile drawn around his belly, its three metal arms blocked), embarrassed smile;
8 the same, Maťo pushing with both hands, panicking.
All facing RIGHT. IMPORTANT: no green on the characters (Maťo's shirt is green and brown checked in the game: keep it, but make the green darker, olive).
```

À vérifier : les **mêmes personnages** que dans le jeu (Katka sans grandes dents), Maťo et son tourniquet **entiers** dans les cases 7-8.

## 69. Objets du chapitre 8 : `sources/objets_ch8_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers.
1 a plain paper cup full of yellow lemonade, with a straw, as an inventory icon;
2 the same paper cup, empty and a little crumpled, with sticky drips, as an inventory icon;
3 a grilled sausage in a bread roll, on a white paper napkin, as an inventory icon;
4 a white paper napkin, folded, as an inventory icon;
5 a big blurry photo of an industrial room, white mist on it, in a thin white frame (like a phone photo, no buttons);
6 a lanyard visitor badge with an empty white card (nothing written);
7 a small orange rotating ceiling beacon, switched off;
8 the same beacon, switched on, with orange light rays.
IMPORTANT: no green on any object.
```

## 70. Marek et le monsieur au sourire : `sources/marek_pan_ch8_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/70.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/70.jpg)) : 1 = Marek dans le jeu, 2 = le monsieur au sourire dans le jeu.

```
The attached reference sheet contains numbered images: 1 the badger Marek, 2 the man in the dark suit, as they are drawn in this game. Draw them EXACTLY the same (same clothes, same colours, same faces). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, same scale for each character as in the references, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
TOP ROW, Marek: 1 looking at a phone screen held close to his face, frowning ("is it sharp?"); 2 sitting on a low concrete block (the block drawn), elbows on his knees, tired; 3 both hands raised, palms out, refusing, shaking his head; 4 one hand on his chest, eyes down, moved.
BOTTOM ROW, the man in the dark suit: 5 standing, speaking into a microphone on a stand (the stand drawn), smiling widely; 6 the same, seen from BEHIND, one arm open towards an audience; 7 turning his head to look over his shoulder, a small cold smile; 8 slowly clapping his hands, smiling.
All facing RIGHT. IMPORTANT: no green on the characters.
```

À vérifier : Marek **identique** à sa planche du ch. 6 (gilet bleu marine, badge), le monsieur **identique** aux ch. 1-2 ; le sourire de la case 7 doit faire un peu froid dans le dos.

## 71. Animations du chapitre 8 : `sources/ambiance_ch8_src.png` (fond MAGENTA)

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn. Background: one flat, uniform pure MAGENTA colour (#FF00FF) everywhere, no gradient, no shadows. Do not use magenta or pink anywhere on the elements. No text.
1 a bunch of five GREEN balloons on strings, tied together, leaning left;
2 the same bunch, leaning right;
3 a small cloud of grey grill smoke, shape A;
4 the same smoke, shape B;
5 a vertical strip of a server rack front with many tiny blue and green lights, pattern A;
6 the same strip, other lights on, pattern B;
7 one big drop of water (condensation), round;
8 the same drop, stretched, about to fall.
```

À vérifier : le fond **magenta partout**, rien de rose sur les éléments.

## 72. Derrière les arbres : `sources/stromy_cine_src.png` (image fixe 16:9, cinématique)

**À la suite. À joindre (une seule image)** : `sources/refs/72.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/72.jpg)) : 1 = l'illustration du cours (le lieu, la lumière), 2 à 5 = Gab, Andrea, Katka, Maťo, 6 = le monsieur au sourire.

```
The attached reference sheet contains numbered images. Draw a still image for a cut-scene, landscape 16:9 (1672x941 pixels), in the drawing style and the evening light of image 1, with the characters drawn EXACTLY as in the sprite sheets 2 to 6 (do not copy the numbers, the dark bands or the green backgrounds).
Foreground, hidden behind tree trunks and bushes on the left half: the fox Gab (blue hoodie), the hare Andrea (green T-shirt, bag strap), the small marmot-like girl Katka (purple hoodie, headphones around her neck, NO big front teeth), the big bear Maťo (green and brown checked shirt), crouching, peeking out, worried, whispering. Background, on the right half, beyond a lawn: the small open-air stage of the open day party in front of the big grey building, with green balloons; on the stage, the man in the dark suit of image 6, small in the distance, has stopped talking and looks straight towards the trees, with a calm, cold smile. Late afternoon golden light, long shadows.
Style: same clean 2D hand-drawn animated-film style as the reference images. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : la bande **cachée** mais reconnaissable, Katka sans grandes dents, le monsieur **petit, au loin**, qui regarde vers les arbres.

## Après la génération (chapitre 8)

Me renvoyer les images ; je les découpe (`python3 tools/cut_v2.py ch8`, en gérant le fond magenta de la planche 71) et je les range dans `art/`.


# Chapitre 9 « Le lac du haut » (30 nov. 2026)

Banská Štiavnica, samedi matin : la ville en escaliers, les deux lacs (les *tajchy*), puis le bureau sous le toit de doktorka Vydrová. **Une seule conversation ChatGPT pour tout le chapitre**, dans l'ordre 73 → 83. Comme aux ch. 7 et 8 : quand un prompt a des références, c'est **une seule image** à joindre (`sources/refs/NN.jpg`, faite par `python3 tools/make_refs.py`), avec un lien direct pour l'enregistrer depuis le téléphone.

Choix faits (11 images, un peu plus que d'habitude : deux nouveaux personnages) :
- **Ján** (l'écureuil étudiant, bavard) et **doktorka Vydrová** (la loutre hydrologue, en bottes) n'ont pas encore de planche dans le jeu : une planche chacune (76 et 77), à partir des illustrations du cours.
- **Toutes les enseignes** (*pekáreň, lekáreň, kaviareň, cukráreň, kníhkupectvo*), **le panneau d'information des tajchy**, **les étiquettes des boîtes** et **le diplôme** sont dessinés **vides** : le jeu écrit les mots, les chiffres et trace le schéma.
- **Le chat sur le toit, les pigeons, le linge, les rides du lac, la source, les roseaux, la poussière** : la planche d'animations (83) est sur **fond magenta** `#FF00FF` (il y a du vert : roseaux, herbe).
- **Les trois roues en fer et la source** (qui coule, puis filet, puis sèche) sont sur la planche 82 : ce sont des objets sur lesquels on clique.
- Tout le monde **regarde à droite** sur les planches.

## 73. La ville en escaliers : `sources/stiavnica_wide_src.png` (décor 3:1)

**À joindre (une seule image)** : `sources/refs/73.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/73.jpg)) : 1 = un décor du jeu (le style), 2 = la vraie ville de Banská Štiavnica (les toits, les collines).

Disposition, de gauche à droite : une **boulangerie** d'angle (vitrine avec pains, auvent rayé) ; un **escalier de pierre qui monte** entre deux maisons ; une **pharmacie** (une croix verte sur l'enseigne, sans lettres) ; un **café** avec deux tables et des parasols ; un second **escalier qui monte vers la droite** ; une **pâtisserie** (vitrine de gâteaux) ; une **librairie** avec une caisse de livres devant la porte ; tout à droite, la tour de l'**horloge de la ville** au-dessus d'une ruelle. Entre deux maisons, une corde à linge vide. Toits en tuiles, cheminées, collines boisées au fond.

```
The attached reference sheet contains numbered images. Use image 1 (a background of the same game) as the reference for the drawing style, the colours and the level of detail. Use image 2 (the real town) only for the mood: a small old mining town on steep wooded hills, with tiled roofs and stairs. Do not copy the numbers or the dark bands of the sheet.

Scene: the old town of Banská Štiavnica on a sunny Saturday morning, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front. A steep little town built on hills: the street is on the lower third, and the houses climb up behind. From left to right: a corner BAKERY with a striped awning, bread and rolls in the window; a narrow stone STAIRCASE going up between two tall houses; a PHARMACY with a green cross on a hanging board; a small CAFE with two tables and parasols; a second stone STAIRCASE going up to the right; a PASTRY SHOP with cakes in the window; a BOOKSHOP with a crate of books in front of the door; on the far right, the tall town CLOCK TOWER over a narrow lane, its clock face showing NO hands. Every shop has an EMPTY plain shop sign above the door (a blank wooden board or blank white plate, nothing written). An empty clothes line between two houses on the left. Tiled roofs, chimneys, a distant forested hill. The scene is EMPTY (no people, no animals). The lower third along the whole width is open cobbled street (characters will walk there). No text, no letters, no numbers, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : **cinq enseignes vides** (aucune lettre), la boulangerie **à gauche**, l'horloge **sans aiguilles** (le jeu les dessine), deux escaliers bien distincts, le bas dégagé.

## 74. Les deux lacs : `sources/tajchy_wide_src.png` (décor 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/74.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/74.jpg)) : 1 = un décor du jeu (le style), 2 = l'illustration du cours (le lac, le ponton, la lumière), 3 = un vrai tajch.

Disposition, de gauche à droite : un **chemin de terre** qui arrive de la gauche ; **le lac du haut** (petit, entouré de roseaux et d'arbres, légèrement en hauteur) ; un **panneau d'information en bois vide**, sur deux poteaux, au bord du chemin ; au milieu, **un banc de bois** face à l'eau ; **trois grosses roues en fer** (des vannes, de la taille d'un enfant) fixées à des poteaux de pierre au bord d'un petit mur ; plus bas, une **petite arche de pierre** (la galerie) d'où sort un fossé ; à droite, **le lac du bas**, plus grand, avec un ponton de bois, et une **source** qui sort de la pierre dans l'herbe, au pied d'un petit mur.

```
The attached reference sheet contains numbered images. Use image 1 (a background of the same game) as the reference for the drawing style, the colours and the level of detail. Use image 2 (an illustration of the same story) for the mood, the lake and the light. Use image 3 (a real mountain reservoir) for the shape of the water and the banks. Do not draw characters. Do not copy the numbers or the dark bands of the sheet.

Scene: two old mountain reservoir lakes (called tajchy) near a small mining town, on a bright summer morning, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front. From left to right: a dirt path arriving from the left edge; the small UPPER lake, slightly higher, surrounded by reeds and tall pines; a wooden information board on two posts, with a big EMPTY pale board (nothing drawn, nothing written); a wooden bench facing the water; a low stone wall with THREE big iron wheels (valve wheels, as big as a child, round with four spokes), side by side on three stone posts, the first one rusty brown, the other two dark grey; below, a small round stone arch (a drainage gallery) from which a ditch runs; on the right, the bigger LOWER lake with a wooden jetty, and a SPRING coming out of the stone at the foot of a little wall, in the grass, with a small wet stone basin. Wooded hills and a hilltop chapel far in the background. The scene is EMPTY (no people, no animals). The lower third along the whole width is open ground and path (characters will walk there). No text, no letters, no numbers, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : le **panneau vide**, les **trois roues** bien séparées (la première rouillée), le **banc**, la **source** au sol à droite, le bas dégagé, aucun personnage.

## 75. Le bureau sous le toit : `sources/bureau_wide_src.png` (décor 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/75.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/75.jpg)) : 1 = l'intérieur du datacentre dans le jeu (le style des intérieurs), 2 = le bureau sous le toit dans le cours.

Disposition, de gauche à droite : la **porte d'entrée** avec l'escalier qui arrive d'en bas ; un **grand mur de boîtes d'archives** empilées jusqu'au plafond, en **quatre colonnes**, chaque boîte avec une **étiquette blanche vide** ; une lucarne qui laisse tomber un rayon de lumière ; un grand bureau couvert de papiers avec une lampe à pétrole ; une **boîte étiquetée « Divers »** (étiquette vide) pleine de règles cassées ; un **diplôme encadré de travers** au mur (vide) ; à droite, une table basse avec une grosse boîte vide ouverte, de la taille d'un carnet posé à plat.

```
The attached reference sheet contains numbered images. Use image 1 (a background of the same game) as the reference for the drawing style, the colours and the level of detail. Use image 2 (an illustration of the same story) for the mood and the place only (do not draw its characters). Do not copy the numbers or the dark bands of the sheet.

Scene: the cluttered attic office of a hydrologist, under a sloping wooden roof, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front, warm dusty light. From left to right: a wooden door with the top of a staircase arriving from below; a huge wall of cardboard archive boxes piled up to the ceiling in FOUR neat columns, each box with a small EMPTY white label (nothing written); a skylight in the roof letting a beam of light with floating dust fall onto the floor; a big wooden desk covered with papers, an oil lamp, jars of pencils and a roll of maps; a cardboard box with an EMPTY label, overflowing with broken wooden rulers; a framed diploma hanging crooked on the wall, with EMPTY (blank) paper inside; on the right, a low table with a big open empty cardboard box. Old beams, cobwebs in the corners, a small round wall clock WITHOUT hands. The scene is EMPTY (no people, no animals). The lower third along the whole width is open wooden floor (characters will walk there). No text, no letters, no numbers, no logos.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : **quatre colonnes** de boîtes bien alignées (on les réorganise dans le jeu), **toutes les étiquettes vides**, le diplôme et l'horloge vides, le bas dégagé.

## 76. Ján : `sources/jan_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/76.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/76.jpg)) : 1 = l'illustration du cours (Ján, l'écureuil orange avec son sac), 2 = Gab dans le jeu (le style des personnages).

```
The attached reference sheet contains numbered images. Image 1 shows the young orange squirrel Ján (a student, a big bushy tail, a canvas backpack with a rolled mat on top): draw HIM, with the same face and colours. Image 2 shows the fox Gab as drawn in this game: use it as the reference for the drawing style, the proportions and the level of detail. Do not copy the numbers or the dark bands. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, same scale, feet (or tail) on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
Ján is small, cheerful and cannot stop talking:
1 standing, talking very fast, both hands waving, mouth wide open;
2 jumping in the air from one roof to another, arms stretched forward, tail up;
3 holding out a handful of walnuts in his open palm, proud smile;
4 soaked with water, hair and tail dripping, eyes shut, arms out, shocked;
5 climbing up a pile of cardboard boxes (a small stack of three boxes drawn under his feet), one hand reaching up;
6 standing on tiptoe on the boxes, stretching to reach something very high above him;
7 sitting on the ground, a walnut in each hand, listening, head tilted;
8 pointing proudly to the side with one finger, backpack on.
All facing RIGHT. IMPORTANT: no green on the character.
```

À vérifier : **le même Ján** que dans l'illustration (queue touffue orange, sac avec sa natte), la **même tête** dans les huit cases, rien de vert.

## 77. Doktorka Vydrová : `sources/vydrova_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/77.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/77.jpg)) : 1 = l'illustration du cours (la loutre en tenue de terrain), 2 = Gab dans le jeu (le style des personnages).

```
The attached reference sheet contains numbered images. Image 1 shows the otter hydrologist doktorka Vydrová (a woman of about sixty, an olive field jacket, a wide hat, rubber boots, glasses): draw HER, with the same face and colours. Image 2 shows the fox Gab as drawn in this game: use it as the reference for the drawing style, the proportions and the level of detail. Do not copy the numbers or the dark bands. Create a character pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, same scale, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
She is stern, precise and dry, but fair:
1 standing, planting a long wooden ruler upright in front of her as if in water, concentrating;
2 the same, but the ruler slipping out of her hand, startled (the ruler falling to the right);
3 standing, arms crossed, severe, one eyebrow raised ("seven things going the same way is not a proof");
4 standing, one hand on her hip, the other pointing towards the lake;
5 reading an old notebook held open in both hands, glasses on her nose;
6 holding up one heavy old archive book in both hands, almost smiling;
7 bending forward, hands on her knees, looking down at something small on the ground, worried and sad;
8 sitting at a desk (the desk drawn), writing in a notebook with a pencil.
All facing RIGHT. IMPORTANT: no green on the character (her jacket is olive-brown, not green).
```

À vérifier : la **même loutre** dans toutes les cases (lunettes, chapeau, bottes), rien de vert (veste plutôt kaki-brun).

## 78. Les figurants du chapitre 9 : `sources/figurants_ch9_src.png`

**À la suite. À joindre (une seule image)** : `sources/refs/78.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/78.jpg)) : les figurants du ch. 7 (le style et la taille).

```
Same style as the animals of the attached sheet. A 3:1 sheet (3072x1024 pixels) of 4 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one figurant: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position, all facing RIGHT. Anthropomorphic animals, summer clothes (except the ducks).
Column 1: a hedgehog tourist couple standing close together as ONE group (a man in a flowered shirt and a woman in a sun hat), a camera around his neck: (top) both smiling at a camera, posing; (bottom) both looking up at a tower, pointing.
Column 2: a plump baker, a brown bear woman in a white apron and a white cap, holding a tray of fresh rolls: (top) calling out cheerfully, mouth open; (bottom) holding out ONE roll with a smile.
Column 3: a chimney sweep, a stocky black cat in a black work suit with a black top hat, a long brush over his shoulder: (top) seen standing, calm; (bottom) walking, the brush swinging.
Column 4: two white ducks side by side as ONE group: (top) floating (seen from the side, only the top half above a thin blue water line, the water line drawn); (bottom) one duck diving with its tail up in the air, the other looking at it.
IMPORTANT: no green on the figurants.
```

À vérifier : la couple de hérissons et les deux canards bien **ensemble** (un seul groupe), l'eau des canards **dessinée** (une fine ligne bleue).

## 79. La bande, poses du chapitre : `sources/bande_ch9_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/79.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/79.jpg)) : 1 = Gab, 2 = Andrea, 3 = Katka, 4 = Maťo dans le jeu.

```
The attached reference sheet contains numbered images: 1 the fox Gab, 2 the hare Andrea, 3 the small marmot-like girl Katka (NO big front teeth), 4 the big bear Maťo, as they are drawn in this game. Draw them EXACTLY the same (same clothes, same colours, same proportions, same size relative to each other). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text.
1 Andrea with one hand raised, palm out, calm, taking a deep breath, eyes closed ("breathe");
2 Gab leaning over a very wide wooden bench, putting a sheet of paper flat on it, concentrating;
3 Gab holding a sheet of paper with both hands against a strong wind, the paper flapping, hair blown back;
4 Maťo holding a bread roll in one hand and eating from it, a happy face, crumbs;
5 Maťo gripping a big rusty round wheel with both hands (the wheel drawn, as tall as his belly, on a stone post), straining, teeth clenched;
6 Maťo carrying two heavy cardboard boxes (one on the other) against his chest, bent under the weight, trudging;
7 Katka pointing with one hand and looking up, calling out directions to someone high above;
8 Andrea holding a small notebook open in both hands, looking at it, moved and determined.
All facing RIGHT. IMPORTANT: no green on the characters (Maťo's shirt is green and brown checked in the game: keep it, but make the green darker, olive).
```

À vérifier : les **mêmes personnages** que dans le jeu (Katka sans grandes dents), la roue **entière** dans la case 5, les **deux boîtes** entières dans la case 6.

## 80. Objets du chapitre 9 : `sources/objets_ch9_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers.
1 a small handful of three walnuts in their shells, as an inventory icon;
2 one single walnut in its shell, as an inventory icon;
3 a long wooden ruler with painted bands (no numbers, no letters), floating slightly tilted, as an object;
4 a round bread roll, golden and warm, as an inventory icon;
5 one white sheet of paper with a few blank lines on it (a document, nothing readable), as an inventory icon;
6 the same sheet, but with a walnut resting on top of it as a paperweight;
7 a heavy cardboard archive box with an EMPTY white label, closed, tied with string;
8 a small leather notebook with a black ribbon, closed, a little worn, as an inventory icon.
IMPORTANT: no green on any object.
```

## 81. Le panneau d'information des tajchy : `sources/tajchy_panneau_src.png` (image de panneau 16:9)

**À la suite. À joindre (une seule image)** : `sources/refs/81.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/81.jpg)) : le plan du chantier du ch. 7 (la manière de dessiner un panneau).

Le jeu y trace le schéma (les lacs, la galerie, la source, les vannes) et y met les mots : l'image ne doit montrer que **le panneau lui-même**, un cadre en bois, vide.

```
The attached reference image shows how a framed information panel is drawn in this game. Draw ONLY the frame of a similar panel, to be filled in later: landscape 16:9 (1672x941 pixels), the panel seen straight from the front, filling the whole image: a thick weathered wooden frame, a pale cream blank board inside, a thin darker border line inside the frame, a small old metal plate screwed in the top left corner (blank), and a few small drops of rain and a tiny bit of moss on the lower edge of the frame. The inside of the board is completely EMPTY (nothing drawn, nothing written, no lines, no symbols).
Style: same clean 2D hand-drawn animated-film style as the reference. No text, no letters, no numbers, no watermark.
```

À vérifier : l'intérieur **totalement vide**, le cadre bien droit (le jeu y dessine par-dessus).

## 82. Les roues et la source : `sources/roues_ch9_src.png`

**À la suite.**

```
Same style. An object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers.
1 a big iron valve wheel (round, four spokes) on a short stone post, covered in rust, brown and orange, flaking;
2 a big iron valve wheel on a stone post, dark grey painted iron, a little wet, a few droplets, a small spout beside it;
3 the same dark grey valve wheel on its post, a different one, spokes turned by a quarter, with a small stream of water arching out of the spout (water drawn in blue);
4 a stone gallery arch (a small round dark opening in a stone wall) with a fast stream of water coming out;
5 a spring coming out of a stone in the grass: a nice stream of water falling into a small stone basin, water blue, many ripples;
6 the same spring, only a thin trickle, the basin half empty;
7 the same spring, a few last drops, the basin almost dry, wet stone;
8 the same spring, completely dry, bare dark stone and an empty dry basin.
IMPORTANT: no green on any object (the water is blue, the stone grey).
```

À vérifier : **trois états de la source** (4 → 5 → 6 → 7 → 8, de plus en plus sec), la roue 1 bien rouillée et la roue 2 bien grise.

## 83. Animations du chapitre 9 : `sources/ambiance_ch9_src.png` (fond MAGENTA)

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn. Background: one flat, uniform pure MAGENTA colour (#FF00FF) everywhere, no gradient, no shadows. Do not use magenta or pink anywhere on the elements. No text.
1 a grey pigeon with its wings folded, perched, seen from the side;
2 the same pigeon with its wings wide open, taking off;
3 a clothes line with four garments (a blue shirt, a yellow towel, two white socks) hanging and swaying, leaning left;
4 the same clothes line, leaning right;
5 a clump of tall GREEN reeds with brown cattail tops, leaning left;
6 the same clump of reeds, leaning right;
7 a ring of concentric ripples on water, small (blue-white, transparent look, on its own);
8 the same ripples, bigger and fainter.
```

À vérifier : le fond **magenta partout**, rien de rose sur les éléments.

## Après la génération (chapitre 9)

Me renvoyer les images ; je les découpe (`python3 tools/cut_v2.py ch9`, en gérant le fond magenta de la planche 83), je les range dans `art/` et je code le chapitre.

# Chapitre 10 « L'offre » (2 déc. 2026)

Samedi après-midi, dans le train pour Bratislava. **Un seul décor** : le compartiment, avec le couloir, et le paysage qui défile derrière la fenêtre. **Une seule conversation ChatGPT pour tout le chapitre**, dans l'ordre 84 → 91. Comme d'habitude : quand un prompt a des références, c'est **une seule image** à joindre (`sources/refs/NN.jpg`), avec un lien direct.

Choix faits (8 images) :
- **La vitre de la fenêtre est peinte en magenta** `#FF00FF` dans le décor (84) : le jeu fait défiler derrière elle une **longue bande de paysage** (85), collines puis le Váh et son pont.
- **Tout le monde est assis** dans ce chapitre : la planche de la bande (87) et celle du monsieur au sourire (86) sont surtout des poses **assises sur un banc invisible** (le banc est dans le décor).
- **La loutre dort sans crayon** sur sa planche (88) : le crayon derrière son oreille est un objet à part (89), que le jeu pose dessus et qu'on lui prend pendant qu'elle expire.
- **Les deux offres, l'étiquette et le dos de l'offre sont vides** : le jeu écrit les mots de la phrase (*Nechceme · zatvoriť · budovu…*).
- Tout le monde **regarde à droite** sur les planches.

## 84. Le compartiment : `sources/kupe_wide_src.png` (décor 3:1)

**À joindre (une seule image)** : `sources/refs/84.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/84.jpg)) : 1 = l'intérieur du tram dans le jeu (le style des intérieurs), 2 et 3 = le compartiment dans les illustrations du cours (sièges bleus à motifs, boiseries, tablette, porte-bagages).

Disposition, de gauche à droite : **le couloir** (moquette, barre d'appui, fenêtres de couloir, au bout la porte vers le wagon suivant) ; la **porte coulissante vitrée** du compartiment, ouverte ; **le compartiment** : banquette de gauche (bleue à motifs), au centre la **grande fenêtre** avec sa **tablette** pliante dessous et une **prise électrique** sous la tablette, banquette de droite, porte-bagages au-dessus des deux banquettes ; tout à droite, à travers une **cloison vitrée**, **le compartiment voisin** (une banquette vide). Le bas de l'image (le sol) est dégagé.

```
The attached reference sheet contains numbered images. Use image 1 (an interior background of the same game) as the reference for the drawing style, the colours and the level of detail. Use images 2 and 3 (illustrations of the same story) for the place itself: an old Slovak train compartment with blue patterned seats, warm wood panels, a fold-down table under the window, luggage racks. Do not draw characters. Do not copy the numbers or the dark bands of the sheet.

Scene: the inside of an old passenger train on a sunny Saturday afternoon, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the side, as if the front wall had been removed. From left to right: the narrow CORRIDOR with a carpet, a metal hand rail, two corridor windows and, at the far left end, the closed door to the next carriage; the glass SLIDING DOOR of the compartment, pushed open; inside the COMPARTMENT: a long blue patterned bench seat on the left, a big WINDOW in the middle with a small fold-down wooden TABLE under it and a small electric SOCKET on the wall just under the table, a second long blue patterned bench seat on the right facing the first one, luggage racks with a few bags above both benches, short curtains tied on each side of the window; on the far right, behind a glass partition, the NEXT COMPARTMENT with an empty bench seat. IMPORTANT: the GLASS of the big compartment window and of the two corridor windows is filled with ONE flat, uniform pure MAGENTA colour (#FF00FF), with no landscape, no reflection and no gradient (the game will draw the moving landscape there). Do not use magenta or pink anywhere else. Keep the lower part of the picture (the floor) clear of objects so that characters can stand there.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : **les vitres entièrement magenta** (grande fenêtre et fenêtres du couloir), rien de rose ailleurs, les **deux banquettes** bien face à face, la **tablette** et la **prise** sous la fenêtre, le compartiment voisin à droite, le sol dégagé, aucun personnage.

## 85. Le paysage qui défile : `sources/krajina_vlak_src.png` (bande 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/85.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/85.jpg)) : 1 = un décor extérieur du jeu (le style), 2 = les collines dans l'illustration du cours, 3 = le pont sur le Váh dans l'illustration du cours.

```
The attached reference sheet contains numbered images. Use image 1 (a background of the same game) as the reference for the drawing style, the colours and the level of detail. Use image 2 for the Slovak hills and image 3 for the river and the iron railway bridge. Do not draw characters. Do not copy the numbers or the dark bands of the sheet.

Scene: the landscape seen from a moving train window on a sunny afternoon in western Slovakia, as ONE very long continuous strip, in 3:1 format (3072x1024 pixels). From left to right: rolling green hills with small forests and fields, a little village with a church tower and red roofs, a few telegraph poles, wide yellow fields, then the broad river Váh with an old iron railway bridge crossing it, and more gentle hills. Blue sky with a few white clouds on the upper part. Seen at the height of a train window, the horizon in the middle. IMPORTANT: the left edge and the right edge of the picture must join seamlessly (same hills, same height of the horizon, same sky), so that the strip can be repeated endlessly.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : l'horizon **à la même hauteur** à gauche et à droite (la bande tourne en boucle ; je fondrai les bords), le **pont sur la rivière** bien visible, aucun personnage.

## 86. Le monsieur au sourire, dans le train : `sources/pan_vlak_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/86.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/86.jpg)) : la planche du monsieur au sourire dans le jeu.

```
Same style, same layout as the attached sheet (3:1, 4 columns x 2 rows, same scale, same baseline, pure green #00FF00 background, no text). The character: EXACTLY the smiling man in a dark charcoal suit of the attached sheet (same face, same thin wide smile that never changes, same hair, red tie). He is polite, calm and very sure of himself.
Poses, all facing RIGHT:
1 standing at a sliding door, one hand on the door frame, greeting with a small nod;
2 sitting on an invisible bench, legs crossed, hands folded on his knee, smiling kindly ("I am not your enemy");
3 sitting, leaning forward, laying two sheets of paper side by side on an invisible table with both hands;
4 sitting, one hand open towards someone in front of him, as if offering something generous;
5 sitting, leaning back, one finger raised, still smiling, a little cold ("otherwise...");
6 sitting, looking at his wristwatch, patient;
7 standing up, buttoning his jacket, about to leave;
8 walking away, seen from the side, one hand raised over his shoulder as a goodbye, without turning round.
IMPORTANT: no green on the character.
```

À vérifier : le **même homme** que dans la planche (sourire fin, cravate rouge), assis **sans banc dessiné** (cases 2 à 6), les **deux papiers** bien posés dans la case 3.

## 87. La bande, assise : `sources/bande_ch10_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/87.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/87.jpg)) : 1 = Gab, 2 = Andrea, 3 = Katka, 4 = Maťo dans le jeu.

```
The attached reference sheet contains numbered images: 1 the fox Gab, 2 the hare Andrea, 3 the small marmot-like girl Katka (NO big front teeth), 4 the big bear Maťo, as they are drawn in this game. Draw them EXACTLY the same (same clothes, same colours, same proportions, same size relative to each other). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. They are SITTING on an invisible bench (no bench drawn), feet on the same baseline near the bottom of each cell.
1 Gab sitting, reading a message on his phone, a little sad, ears slightly down;
2 Gab sitting, laughing, teasing, one hand raised ("just kidding!");
3 Andrea sitting, holding one sheet of paper in both hands and staring at it for too long, tempted;
4 Andrea sitting, turned towards the side, hands on her knees, ears a bit lowered, shyly asking something;
5 Maťo sitting, cracking a walnut between two fingers as if it were nothing, pieces of shell falling;
6 Maťo sitting and leaning forward, writing slowly with a short pencil on a sheet of paper on his knee, tongue out in concentration;
7 Katka sitting, a phone at her ear, listening seriously, her other hand on her knee;
8 Katka sitting, eating a wafer bar in its wrapper (plain wrapper, nothing written), crumbs, thinking hard.
All facing RIGHT. IMPORTANT: no green on the characters (Maťo's shirt is green and brown checked in the game: keep it, but make the green darker, olive).
```

À vérifier : les **mêmes personnages** que dans le jeu (Katka sans grandes dents), tout le monde **assis** à la même hauteur, pas de banc dessiné, rien d'écrit sur le papier ni sur l'emballage.

## 88. Les figurants du train et la loutre endormie : `sources/figurants_ch10_src.png`

**À la suite. À joindre (une seule image)** : `sources/refs/88.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/88.jpg)) : 1 = les figurants du ch. 9 (le style et la taille), 2 = la planche de doktorka Vydrová.

```
Same style as the animals of the attached sheet (image 1). A 3:1 sheet (3072x1024 pixels) of 4 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one figurant: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position, all facing RIGHT. Do not copy the numbers or the dark bands of the sheet.
Column 1: an old hedgehog vendor in a white jacket and a little cap, pushing a small metal snack trolley (the trolley drawn, with plain snack boxes and wafer bars, nothing written): (top) pushing the trolley, calling out; (bottom) standing next to the trolley, holding out one wafer bar.
Column 2: a train conductor, a tall thin heron in a dark blue uniform and a peaked cap, a ticket punch in his hand: (top) walking, looking at a ticket; (bottom) standing, punching a ticket with a click, very serious.
Column 3: an old lady, a plump grey rabbit with round glasses, a cardigan and a long knitted scarf on her knees, SITTING on an invisible bench: (top) knitting, two needles and a ball of red wool; (bottom) looking up over her glasses, curious, the needles still.
Column 4: EXACTLY the otter doktorka Vydrová of image 2 (glasses, wide hat, olive-brown field jacket, rubber boots), asleep, SITTING on an invisible bench, head tilted back, hat over one eye, arms crossed, WITHOUT any pencil: (top) breathing in, mouth closed, chest raised; (bottom) breathing out, mouth open, whiskers fluttering. Exactly the same position in both cells, only the mouth and chest change.
IMPORTANT: no green on the figurants (the otter's jacket is olive-brown, not green).
```

À vérifier : la **même loutre** que sa planche, **sans crayon**, identique en haut et en bas sauf la bouche ; le chariot du hérisson **entier** et sans texte.

## 89. Objets du chapitre 10 : `sources/objets_ch10_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers.
1 an official sheet of paper with a small drawing of a stone water well at the top and blank grey lines below (nothing readable);
2 an official sheet of paper with a small drawing of a graduation cap at the top and blank grey lines below (nothing readable);
3 a short yellow pencil, a little chewed, as an inventory icon;
4 one Slovak wafer bar in a plain brown and gold wrapper (nothing written), as an inventory icon;
5 a small stack of four of the same wafer bars;
6 two cracked walnut halves and a few pieces of shell;
7 a small blank paper label, like a word card, slightly curled (nothing written);
8 a smartphone with its screen glowing plain white, with a phone charger cable plugged in.
IMPORTANT: no green on any object.
```

## 90. Animations du chapitre 10 : `sources/ambiance_ch10_src.png` (fond MAGENTA)

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn. Background: one flat, uniform pure MAGENTA colour (#FF00FF) everywhere, no gradient, no shadows. Do not use magenta or pink anywhere on the elements. No text.
1 a short beige train curtain, tied, hanging and swaying slightly to the left;
2 the same curtain swaying slightly to the right;
3 a paper cup of tea on its own, the tea tilted to the left (vibration of the train);
4 the same cup, the tea tilted to the right;
5 a canvas bag strap hanging down from a luggage rack (only the strap and a bit of the bag), swinging left;
6 the same, swinging right;
7 a single wooden telegraph pole with wires, seen very close and slightly motion-blurred, dark;
8 a small birch tree, seen very close and slightly motion-blurred.
```

À vérifier : le fond **magenta partout**, rien de rose sur les éléments.

## 91. La tablette, vue de dessus : `sources/tablette_panel_src.png` (image de panneau 16:9)

**À la suite. À joindre (une seule image)** : `sources/refs/91.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/91.jpg)) : le panneau des tajchy du ch. 9 (la manière de dessiner un panneau).

Le jeu y pose les deux offres, puis y écrit la phrase avec les étiquettes : l'image ne montre que **la tablette** et **le dos de l'offre**, vide.

```
The attached reference image shows how a close-up panel is drawn in this game. Draw a similar close-up: landscape 16:9 (1672x941 pixels), seen straight from above: the small wooden fold-down table of a train compartment, filling the whole image, warm wood with a slightly worn edge; in the middle, one big sheet of white paper lying flat, turned over (the blank back of an official letter, completely EMPTY, nothing written, no lines); around it, a few walnut shells, an empty plain wafer bar wrapper (nothing written) and a few crumbs; a band of afternoon sunlight from the window falling across one corner.
Style: same clean 2D hand-drawn animated-film style as the reference. No text, no letters, no numbers, no watermark.
```

À vérifier : la **feuille totalement vide** et bien à plat au centre (le jeu y écrit la phrase).

## Après la génération (chapitre 10)

Me renvoyer les images ; je les découpe (`python3 tools/cut_v2.py ch10` : la vitre magenta du décor devient transparente, la bande de paysage est fondue en boucle, la planche 90 est sur fond magenta), je les range dans `art/` et je code le chapitre.

# Chapitre 11 « La voiture noire » (5 déc. 2026)

Samedi, fin d'après-midi, à Bratislava. **Un seul nouveau décor** : le parvis de la télévision (la pyramide inversée de Mlynská dolina), avec la loge du portier, l'entrée et le parking. **Le tram n° 9 réutilise le décor du tram du chapitre 1.** **Une seule conversation ChatGPT pour le chapitre 11**, dans l'ordre 92 → 99. Le **chapitre 12** (100 → 109) suit sur la même page : **ouvre une nouvelle conversation** à partir de la 100. Les références sont des **planches d'une seule image** (`sources/refs/NN.jpg`), avec un lien direct.

Choix faits (8 images) :
- Les **humains** (le portier, la rédactrice, le chauffeur, le monsieur au sourire) sont dessinés comme le monsieur au sourire : même style, mêmes proportions. Les autres figurants sont des animaux.
- **Pas de texte** dans les images : le jeu écrit le panneau de l'arrêt (*9 → Hrad*), le carnet et le papier jaune.
- Les **trois voitures noires sont identiques** : le jeu allume l'écran du téléphone sur le tableau de bord de la bonne, et pose le carnet vert sur son siège arrière.
- Le carnet ouvert (97) est **une double page vide** (quadrillage) : le jeu y trace les chiffres qui tombent.
- Tout le monde **regarde à droite** sur les planches.

## 92. Le parvis de la télévision : `sources/televizia_wide_src.png` (décor 3:1)

**À joindre (une seule image)** : `sources/refs/92.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/92.jpg)) : 1 = un décor de ville du jeu (le style), 2 = le bâtiment dans l'illustration du cours (la pyramide inversée, la loge du portier, la barrière), 3 = la vraie photo du bâtiment.

```
The attached reference sheet contains numbered images. Use image 1 (a city background of the same game) as the reference for the drawing style, the colours and the level of detail. Use images 2 and 3 for the building itself: the Slovak television building in Bratislava, a huge inverted pyramid of dark rust-brown steel and glass standing on a low concrete base. Do not draw characters. Do not copy the numbers or the dark bands of the sheet. Do not write the name of the television, nor any sign or logo.

Scene: the forecourt of the television building on a sunny late afternoon, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front at street level. From left to right: a small glass PORTER'S LODGE with a counter and a sliding window, a red and white car barrier, and next to the lodge a small metal stand with folded city maps; the ENTRANCE of the building with its glass doors under the huge inverted pyramid; a wide paved forecourt with a big tree giving a pool of SHADE, a flagpole with a plain flag, a few bushes; a small PARKING area with THREE identical black saloon cars parked side by side, seen from the side, the rear side window of the right-hand car slightly open; at the far right, a TRAM STOP shelter with an empty sign board. In the background, above the trees, Bratislava Castle (white with four corner towers and red roofs) on its hill, and a tall TV antenna mast. Keep the lower part of the picture (the pavement) clear so that characters can walk there.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : la pyramide inversée reconnaissable, **trois voitures noires identiques** (vitre arrière de la dernière entrouverte), l'ombre de l'arbre au milieu du parvis, le château au loin, l'arrêt de tram à droite, **aucun texte ni logo**, aucun personnage.

## 93. Le portier et la rédactrice : `sources/tv_ludia_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/93.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/93.jpg)) : 1 = la planche du monsieur au sourire (le style des humains du jeu), 2 = l'illustration du cours (la rédactrice au chignon, avec son badge et son appareil photo ; le portier dans sa loge).

```
Same style, same layout as the human pose sheet of image 1 (3:1, 4 columns x 2 rows, same scale, same baseline, pure green #00FF00 background, no text, nothing touching the cell borders). Do not copy the numbers or the dark bands of the sheet. Two new HUMAN characters, drawn exactly in the style of the man of image 1, full body, all facing RIGHT:
TOP ROW, the PORTER of the television: a stocky man in his sixties, grey moustache, a dark blue uniform with a peaked cap, a little belly, bored and stubborn:
1 standing, holding out one open hand, asking for an invitation;
2 arms crossed, shaking his head, refusing;
3 pointing far away with his whole arm (towards the railway station);
4 holding an old telephone receiver to his ear, calling someone, rolling his eyes.
BOTTOM ROW, the TV EDITOR of image 2: a young woman with a messy hair bun, a beige jacket, khaki trousers, a press badge on a lanyard, a camera on her shoulder, very busy:
5 looking at a stopwatch in her hand, frowning;
6 listening, arms crossed, sceptical;
7 raising two fingers ("two minutes");
8 raising one open hand, five fingers ("five, with an original!"), finally interested.
IMPORTANT: no green on the characters; no text on the badge.
```

À vérifier : le **même style humain** que le monsieur au sourire, le chronomètre (case 5), les **doigts bien lisibles** (2 et 5), rien d'écrit sur le badge.

## 94. Le chauffeur et les figurants de la télé : `sources/figurants_ch11_src.png`

**À la suite. À joindre (une seule image)** : `sources/refs/94.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/94.jpg)) : 1 = la planche du monsieur au sourire (les humains), 2 = les figurants du ch. 10 (les animaux).

```
A 3:1 sheet (3072x1024 pixels) of 4 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders, full body, all facing RIGHT. Do not copy the numbers or the dark bands of the sheet.
Columns 1 and 2: the DRIVER, a HUMAN drawn exactly in the style of the man of image 1: a tall broad man in a black suit and black sunglasses, short hair, an earpiece, very serious, slow:
1 (top left) leaning back, arms crossed, bored, as against a car;
5 (bottom left) pointing up and to the right with one arm ("up there!");
2 (top, second column) pointing to the LEFT with his other arm, a little annoyed;
6 (bottom, second column) turning his head back over his shoulder, suspicious, eyes narrowed.
Columns 3 and 4: animals in the style of image 2, same size as the animals there:
3 (top) a raccoon TV technician in a black T-shirt, carrying a big coil of black cable on his shoulder, walking;
7 (bottom) the same raccoon, putting the coil down, wiping his forehead;
4 (top) a stylish stoat WEATHER PRESENTER in a bright dress, rehearsing in front of an invisible window, one arm sweeping to the left, a big smile;
8 (bottom) the same stoat, the other arm sweeping to the right, same smile.
IMPORTANT: no green on the characters.
```

À vérifier : le chauffeur **humain** (lunettes noires) dans les 4 premières cases, les deux poses du raton laveur et de l'hermine **à la même taille**.

## 95. La bande, au parking : `sources/bande_ch11_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/95.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/95.jpg)) : 1 = Gab, 2 = Andrea, 3 = Katka, 4 = Maťo dans le jeu.

```
The attached reference sheet contains numbered images: 1 the fox Gab, 2 the hare Andrea, 3 the small marmot-like girl Katka (NO big front teeth), 4 the big bear Maťo, as they are drawn in this game. Draw them EXACTLY the same (same clothes, same colours, same proportions, same size relative to each other). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, standing, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. Do not copy the numbers or the dark bands of the sheet.
1 Gab as a lost tourist, holding a big unfolded city map in both hands (plain map, no names), looking at it with a puzzled face;
2 Gab pointing clearly to HIS RIGHT with one finger while asking, with an innocent, slightly silly face;
3 Gab with one arm stretched straight forward, stuck at the shoulder, pulling back with a grimace (as if his sleeve were caught in a car window);
4 Maťo standing very straight, chin up, trying very hard to look like an adult, wearing a borrowed tie that is far too short;
5 Maťo leaning forward, trying to push one huge finger into a small gap, frustrated;
6 Katka on tiptoe, one arm stretched as far forward as possible, tongue out in concentration (reaching through a car window);
7 Andrea standing, reading an open green notebook, very focused, one finger on a line;
8 Andrea hugging a closed green notebook against her chest, eyes closed, relieved.
All facing RIGHT. IMPORTANT: no green on the characters except the notebook; Maťo's checked shirt keeps its olive tones, darker than the background.
```

À vérifier : les **mêmes personnages** que dans le jeu (Katka sans grandes dents), la carte **sans noms**, le carnet **vert** bien visible (7 et 8), tout le monde à la même échelle.

## 96. Objets du chapitre 11 : `sources/objets_ch11_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers.
1 a folded paper city map, as an inventory icon (plain cover with a small drawing of a castle, nothing written);
2 a sports stopwatch with a silver button;
3 a small sheet of pale YELLOW paper with a round blue rubber stamp in the corner and blank grey lines (nothing readable);
4 a closed small GREEN notebook with an elastic band, a bit worn;
5 four small paper tram tickets fanned out, blank;
6 a smartphone in a car phone holder, its screen glowing bright white;
7 a press badge on a lanyard, blank;
8 a black car sun visor clip with a parking card, blank.
IMPORTANT: no green on any object except the notebook (darker bottle green, not the background green).
```

À vérifier : le carnet vert **plus foncé** que le fond (sinon il disparaît au détourage), rien d'écrit nulle part.

## 97. Le carnet ouvert : `sources/zapisnik_panel_src.png` (image de panneau 16:9)

**À la suite. À joindre (une seule image)** : `sources/refs/97.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/97.jpg)) : la tablette du ch. 10 (la manière de dessiner un panneau).

Le jeu y trace deux ans de mesures, la chute, la date entourée en rouge, et pose le papier jaune.

```
The attached reference image shows how a close-up panel is drawn in this game. Draw a similar close-up: landscape 16:9 (1672x941 pixels), seen straight from above: a small green notebook lying OPEN on the seat of a tram, filling most of the image: two facing pages of light squared paper, completely EMPTY (no numbers, no writing, no drawing), a ribbon bookmark, the green cover visible around the pages; a bit of the red tram seat fabric around; soft evening light.
Style: same clean 2D hand-drawn animated-film style as the reference. No text, no letters, no numbers, no watermark.
```

À vérifier : les deux pages **vides** (juste le quadrillage), bien à plat.

## 98. Animations du chapitre 11 : `sources/ambiance_ch11_src.png` (fond MAGENTA)

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn. Background: one flat, uniform pure MAGENTA colour (#FF00FF) everywhere, no gradient, no shadows. Do not use magenta or pink anywhere on the elements. No text.
1 a plain light blue flag on the top of a pole, waving to the left;
2 the same flag waving to the right;
3 the top of a TV antenna mast with a small rotating dish, the dish turned to the left;
4 the same, the dish turned to the right;
5 a bright white glint of sunlight (a soft star-shaped reflection), small;
6 the same glint, bigger;
7 a yellow tram hand strap (grip) hanging from a bar, swinging left;
8 the same strap swinging right.
```

À vérifier : le fond **magenta partout**, rien de rose sur les éléments.

## 99. Le tram n° 9 : figurants et monsieur sans sourire : `sources/figurants_ch11b_src.png`

**À la suite. À joindre (une seule image)** : `sources/refs/99.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/99.jpg)) : 1 = les figurants du ch. 10, 2 = la planche du monsieur au sourire.

```
A 3:1 sheet (3072x1024 pixels) of 4 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one character: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position. Do not copy the numbers or the dark bands of the sheet.
Column 1: an old tortoise lady with a flowered headscarf, SITTING on an invisible tram seat, knitting a long purple scarf: (top) needles up; (bottom) needles down. Facing LEFT.
Column 2: a young goat student with headphones around his neck and a backpack on his knees, asleep SITTING on an invisible seat: (top) head down; (bottom) head tilted back, mouth open. Facing RIGHT.
Column 3: EXACTLY the smiling man of image 2 (same face, same charcoal suit, same red tie), standing, facing RIGHT: (top) filling in a long three-page form on a clipboard, still smiling but tense; (bottom) standing on a pavement, arms down, for the first time NOT SMILING at all, a cold and tired face.
Column 4: two grey city pigeons on the ground, facing RIGHT: (top) pecking; (bottom) heads up, looking around.
IMPORTANT: no green on the characters.
```

À vérifier : le **même homme** que d'habitude, et dans la case du bas **sans aucun sourire** ; la tortue regarde à gauche.

## Après la génération (chapitre 11)

Me renvoyer les images ; je les découpe (`python3 tools/cut_v2.py ch11`), je les range dans `art/` et je code le chapitre (le parvis, puis le tram du chapitre 1 avec le n° 9).

# Chapitre 12 « Cinq minutes » (5 déc. 2026)

Samedi soir, au château de Bratislava. **Deux nouveaux décors** : les coulisses, et le plateau sur la terrasse du château (avec sa **version de nuit**, pour la scène d'après). **Une nouvelle conversation ChatGPT pour le chapitre 12**, dans l'ordre 100 → 109.

Choix faits (10 images) :
- La **directrice** et la **présentatrice** sont des humaines, dessinées comme le monsieur au sourire.
- Le **public** est peint dans le décor du plateau, **sauf cinq sièges vides au premier rang** : le jeu y assoit Marek et ses quatre petits (104), qu'il faut retrouver dans la foule.
- Le **grand écran** du plateau est **vide** (le jeu y affiche les pièces), comme la pancarte de la chaise vide (*Hovorca*).
- Le panneau de la régie (107) montre des **prises de formes différentes** : le jeu y fait comparer les trois câbles (106).
- **Babka en visio** (109) : un téléphone tenu devant nous, pour la dernière scène.
- Tout le monde **regarde à droite** sur les planches.

## 100. Les coulisses : `sources/zakulisie_wide_src.png` (décor 3:1)

**À joindre (une seule image)** : `sources/refs/100.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/100.jpg)) : 1 = un intérieur du jeu (le style), 2 = la vraie photo d'un studio de télévision (caméra, projecteurs).

```
The attached reference sheet contains numbered images. Use image 1 (an interior background of the same game) as the reference for the drawing style, the colours and the level of detail. Use image 2 for the TV equipment. Do not draw characters. Do not copy the numbers or the dark bands of the sheet.

Scene: the backstage area of an outdoor live TV show, set up in an old vaulted stone hall of Bratislava Castle, in the evening, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the front. From left to right: a MAKE-UP corner with a big mirror surrounded by round light bulbs, a make-up chair and a small table with brushes; a long BUFFET table covered with a white tablecloth falling down to the floor, with plates of small sandwiches, glasses and bottles of water; the CONTROL ROOM: a big window showing rows of small dark screens and a mixing desk, with an empty round wall CLOCK above it (only the face and the 12 marks, no hands, no numbers) and an electric SOCKET on the wall under the window; on the floor, a few black cables; at the far right, a heavy red velvet CURTAIN, half open, with a glimpse of an orange sunset sky and a terrace behind it. Warm light, old stone vaults. Keep the lower part of the picture (the floor) clear so that characters can walk there.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : la **nappe du buffet jusqu'au sol** (un chariot s'y cache), l'horloge **sans aiguilles ni chiffres**, la prise sous la vitre de la régie, le rideau rouge à droite, aucun personnage.

## 101. Le plateau sur la terrasse : `sources/plateau_wide_src.png` (décor 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/101.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/101.jpg)) : 1 = l'illustration du cours (le plateau sur la terrasse, le public, les caméras), 2 = la vraie vue du château sur le Danube et le pont.

```
The attached reference sheet contains numbered images. Use image 1 (an illustration of the same story) for the place, the mood and the style, image 2 for the real view. Do not draw the main characters of image 1 (no fox, no hare, no bear, no marmot, no otter, no badgers, no woman in white). Do not copy the numbers or the dark bands of the sheet.

Scene: a live TV show set up on the terrace of Bratislava Castle at sunset, drawn as the long scrolling background of a point-and-click adventure game, as a very wide panoramic image in 3:1 format (3072x1024 pixels), seen from the side of the audience. From left to right: two TV CAMERAS on tripods with their operators seen from behind (animals), a big spotlight; the STAGE on the terrace: a low white stone balustrade with the Danube, the UFO bridge and the city behind it at sunset, a presenter's desk, a microphone stand, three armchairs and one EMPTY chair standing a bit apart with a blank little sign on it, and a big blank SCREEN on a stand (completely empty, dark grey); a string QUARTET of four small animals playing on the side; the AUDIENCE in the foreground on the right: three rows of golden chairs seen from behind, filled with animals in suits and dresses (journalists, officials), EXCEPT FIVE EMPTY CHAIRS side by side in the middle of the front row. Warm orange and pink sky, spotlights. Keep the stage floor clear so that characters can stand there.

Style: Classic 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading, simplified shapes, gentle gradients. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : le **grand écran vide**, la **chaise vide** à part avec sa pancarte vide, **cinq sièges vides** au premier rang du public, le pont et le Danube au coucher de soleil, aucun des héros.

## 102. La terrasse, plus tard : `sources/terasa_noc_src.png` (décor 3:1)

**À la suite** (pas de référence : on garde l'image 101).

```
Now draw EXACTLY the same terrace as the previous image (same place, same framing, same 3:1 format, same balustrade, same view), but later that night, after the show: the cameras, the chairs, the desk, the screen and the audience are gone; a few chairs are stacked on the side; strings of small warm light bulbs hang along the balustrade; the night sky is dark blue with a few stars; the city, the bridge and the castle are lit; very calm. No characters.

Style: same clean 2D hand-drawn animated-film style. Landscape 3:1 format. No text, no letters, no numbers, no watermark.
```

À vérifier : **même cadrage** que la 101 (la balustrade au même endroit), la terrasse vide, les guirlandes.

## 103. La directrice et la présentatrice : `sources/riaditelka_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/103.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/103.jpg)) : 1 = la planche du monsieur au sourire (les humains), 2 = l'illustration du cours (la directrice en tailleur blanc, la goutte de verre).

```
Same style, same layout as the human pose sheet of image 1 (3:1, 4 columns x 2 rows, same scale, same baseline, pure green #00FF00 background, no text, nothing touching the cell borders). Do not copy the numbers or the dark bands of the sheet. Two HUMAN women drawn exactly in the style of the man of image 1, full body, all facing RIGHT:
TOP ROW, the DIRECTOR of the company (the woman of image 2): about fifty, brown hair in a neat bun, an elegant white suit, pearl earrings, the same thin polite smile as the man:
1 holding up a glass sculpture shaped like a big water drop, proudly;
2 talking with confidence, one hand open, smiling;
3 raising one hand to stop someone, dismissive ("children's drawings");
4 losing her smile, staring at something in the audience, shocked.
BOTTOM ROW, the TV PRESENTER: a woman in her thirties, short dark hair, a dark blue blazer, a microphone in her hand, professional:
5 speaking to the camera, smiling;
6 leaning forward, puzzled, eyebrows raised ("Sorry?");
7 turning to a guest, holding out the microphone;
8 shrugging with a resigned smile, pointing behind her (time for the weather).
IMPORTANT: no green on the characters.
```

À vérifier : la directrice en **tailleur blanc** avec la **goutte de verre** (case 1), le sourire qui **disparaît** en case 4, le même style que le monsieur au sourire.

## 104. Coulisses et public : la maquilleuse, le technicien, Marek et ses petits : `sources/figurants_ch12_src.png`

**À la suite. À joindre (une seule image)** : `sources/refs/104.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/104.jpg)) : 1 = les figurants du ch. 10 (le style), 2 = la planche de Marek (le père blaireau), 3 = l'illustration du cours (ses quatre petits, au premier rang du public).

```
A 3:1 sheet (3072x1024 pixels) of 4 columns x 2 rows of equal cells, pure green #00FF00 background, no text, nothing touching the cell borders. Each COLUMN is one figurant: pose 1 in the top cell, pose 2 in the bottom cell, at exactly the same size and position, all facing RIGHT. Do not copy the numbers or the dark bands of the sheet.
Column 1: a fluffy white poodle MAKE-UP ARTIST in a black apron with brushes in the pocket: (top) running forward with a big powder puff held out; (bottom) dabbing the powder puff in the air, a cloud of powder.
Column 2: a beaver TV TECHNICIAN with headphones: (top) tapping a microphone on a stand; (bottom) speaking into it, one finger raised (testing "one, two, three").
Column 3: EXACTLY Marek, the father badger of image 2 (same face, same clothes): (top) SITTING on an invisible chair, hands on his knees, worried; (bottom) STANDING up, one hand raised high, brave.
Column 4: his four little badger children (like the small badgers in the front row of image 3, in Marek's style of image 2), all four together in one cell, SITTING side by side on invisible chairs: (top) sitting quietly, a bit bored; (bottom) all four cheering, arms up, delighted.
IMPORTANT: no green on the characters.
```

À vérifier : **Marek** identique à sa planche, ses **quatre petits** qui lui ressemblent, assis **sans chaises dessinées**, les quatre petits **dans une seule case**.

## 105. La bande, en direct : `sources/bande_ch12_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/105.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/105.jpg)) : 1 = Gab, 2 = Andrea, 3 = Katka, 4 = Maťo dans le jeu.

```
The attached reference sheet contains numbered images: 1 the fox Gab, 2 the hare Andrea, 3 the small marmot-like girl Katka (NO big front teeth), 4 the big bear Maťo, as they are drawn in this game. Draw them EXACTLY the same (same clothes, same colours, same proportions, same size relative to each other). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, standing, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. Do not copy the numbers or the dark bands of the sheet.
1 Gab backing away, both hands up in front of his face, refusing make-up, a few specks of white powder on his nose;
2 Gab holding up a sheet of paper towards the viewer with one hand, confident (showing a piece of evidence);
3 Gab with both hands lowered and open, calm, speaking softly to someone ("breathe");
4 Andrea trembling with stage fright, holding a green notebook tightly against her chest, ears flat;
5 Andrea standing tall, holding up the open green notebook towards the viewer, brave;
6 Maťo putting a half-eaten sandwich down on an invisible chair, very dignified;
7 Maťo holding a sheet of paper with both hands, reading it out loud, nervous but proud;
8 Katka kneeling, plugging a cable into something low, her phone in the other hand.
All facing RIGHT. IMPORTANT: no green on the characters except the notebook (dark bottle green).
```

À vérifier : les **mêmes personnages**, le carnet **vert foncé**, rien d'écrit sur les papiers.

## 106. Objets du chapitre 12 : `sources/objets_ch12_src.png`

**À la suite.**

```
Same style. Create an object sheet for a 2D point-and-click adventure game: a very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns and 2 rows of equal cells, ONE object per cell, centred, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no shadows, no text, no numbers.
1 a big soft pink powder puff;
2 a glass sculpture shaped like a big water drop on a small black base, very shiny;
3 a coiled black cable ending with a small flat phone plug (USB-C), the plug clearly visible;
4 a coiled black cable ending with a big wide flat video plug (HDMI), the plug clearly visible;
5 a coiled black cable ending with an old round audio jack plug, the plug clearly visible;
6 a small metal trolley on four wheels, empty;
7 a half-eaten sandwich with ham and lettuce;
8 a clipboard with a blank checklist (empty boxes, grey lines, nothing readable).
IMPORTANT: no green on any object (the lettuce can be yellow-green but darker than the background).
```

À vérifier : les **trois prises bien différentes** et bien visibles (3, 4, 5), rien d'écrit sur la liste.

## 107. La régie, de près : `sources/rezia_panel_src.png` (image de panneau 16:9)

**À la suite.**

Le jeu y fait brancher le bon câble : il faut voir trois prises de formes différentes, vides.

```
Same panel style as before. Landscape 16:9 (1672x941 pixels), seen from the front: the lower part of a TV control room desk, close up: a dark grey metal panel with a row of THREE empty sockets of clearly different shapes, well spaced (from left to right: a big wide flat HDMI socket, a small round audio jack socket, a small flat USB-C socket), each with a small unlit green LED above it; above the panel, the edge of the mixing desk with sliders and buttons, a few dark screens; a power socket on the side. Evening light from the monitors.
Style: same clean 2D hand-drawn animated-film style. No text, no letters, no numbers, no labels, no watermark.
```

À vérifier : les **trois prises vides bien distinctes**, sans étiquette.

## 108. Animations du chapitre 12 : `sources/ambiance_ch12_src.png` (fond MAGENTA)

**À la suite.**

```
Same style. An animation sheet: a very wide image in 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE element per cell, centred, nothing touching the cell borders, no cell borders drawn. Background: one flat, uniform pure MAGENTA colour (#FF00FF) everywhere, no gradient, no shadows. Do not use magenta or pink anywhere on the elements. No text.
1 the top of a TV camera with its small red light OFF;
2 the same camera with its small red light ON, glowing;
3 a short strip of small coloured control-room LEDs (green, orange), some on;
4 the same strip, other LEDs on;
5 a heavy red velvet curtain edge, swaying to the left;
6 the same curtain edge, swaying to the right;
7 a short string of small warm light bulbs, all dim;
8 the same string, all bright.
```

À vérifier : le fond **magenta partout**, rien de rose sur les éléments (le rideau est **rouge**, pas rose).

## 109. Babka en visio : `sources/babka_visio_src.png` (image de panneau 16:9)

**À la suite. À joindre (une seule image)** : `sources/refs/109.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/109.jpg)) : Babka dans le jeu.

```
The attached image shows Babka, the old sheep grandmother of this game. Draw a close-up panel: landscape 16:9 (1672x941 pixels): a smartphone held in front of the viewer, filling most of the image, its screen showing a video call: EXACTLY Babka of the attached image, very close to her camera (her face too big, a bit from below, like grandmothers do), in her village kitchen, pointing at the viewer with one finger, shouting happily ("You are too thin! Eat!"). Around the phone, a dark night background with blurred warm string lights.
Style: same clean 2D hand-drawn animated-film style. No text, no letters, no numbers, no interface buttons, no watermark.
```

À vérifier : **la même Babka** que dans le jeu, le visage trop près de la caméra, aucun bouton ni texte à l'écran.

## Après la génération (chapitre 12)

Me renvoyer les images ; je les découpe (`python3 tools/cut_v2.py ch12`), je les range dans `art/` et je code le chapitre (les coulisses, le direct, la terrasse de nuit).

# Retouches de la revue (23 déc. 2026)

**Cinq images** pour finir la revue du point & click : ce qui ne pouvait pas se régler par le code. **Une nouvelle conversation ChatGPT**, dans l'ordre 110 → 114. Le jeu marche sans elles : elles remplacent des solutions provisoires.

- Les images 111 et 112 sont des **corrections de décors** : tout doit rester à sa place, sauf le château.
- Tout le monde **regarde à droite** sur les planches, sauf les spectateurs, vus **de dos**.

## 110. Les sinistrés, au sec : `sources/sinistres_sheet_src.png` (planche de poses)

**Nouvelle conversation. À joindre (une seule image)** : `sources/refs/110.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/110.jpg)) : 1 et 2 = les mêmes animaux pendant l'inondation (les jambes dans l'eau).

```
The attached reference sheet contains numbered images showing flooded animal villagers, some standing in water. Draw EXACTLY the same characters (same faces, same clothes, same colours, same style), but now SAFE on dry ground in a car park at night: full body, legs and feet completely visible, standing. NO water, NO puddles, NO drops, NO white outline around them. Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, one character or group per cell, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. Do not copy the numbers or the dark bands of the sheet. Each COLUMN is one character or group: top cell = still wet and cold, arms wrapped around themselves, shivering a little; bottom cell = warm, wrapped in a tartan blanket, relieved, smiling.
Column 1: the rabbit family (father, mother and child) standing close together, arms DOWN (not calling for help any more);
Column 2: the old mouse lady with the flowered headscarf;
Column 3: the hedgehog mother with her two children;
Column 4: the duck lady with the red headscarf.
All facing RIGHT. IMPORTANT: no green on the characters.
```

À vérifier : les **pieds bien visibles**, aucune eau, les lapins **ne font plus signe**, les mêmes habits qu'au chapitre 6.

## 111. Le plateau, avec le bon château : `sources/plateau_wide_v2_src.png` (décor 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/111.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/111.jpg)) : 1 = le plateau actuel, 2 = la place de la télévision, avec le château comme il doit être.

```
Edit image 1 of the attached reference sheet. Keep EVERYTHING exactly as it is (same framing, same 3:1 format, same terrace, balustrade, desk, armchairs, empty chair, screen, quartet, cameras, audience, bridge, river, sunset light), at exactly the same place and size. Change ONLY the castle on the hill on the left: redraw it as Bratislava Castle the way it looks on the hill in image 2: a massive white rectangular block with a red roof and FOUR corner towers of the same height, one at each corner, seen at the same distance as the present castle and lit by the pink sunset. Do not copy the numbers or the dark bands of the sheet.
Style: same clean 2D hand-drawn animated-film style. Landscape 3:1 format (3072x1024 pixels). No text, no letters, no numbers, no watermark.
```

À vérifier : les **quatre tours**, et surtout que **rien d'autre n'a bougé** (les fauteuils, l'écran, les chaises vides du premier rang).

## 112. La terrasse de nuit, avec le bon château : `sources/terasa_noc_v2_src.png` (décor 3:1)

**À la suite. À joindre (une seule image)** : `sources/refs/112.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/112.jpg)) : la terrasse de nuit actuelle.

```
Edit the attached image. Keep EVERYTHING exactly as it is (same framing, same 3:1 format, same balustrade, string lights, stacked chairs, bridge, river, night sky), at exactly the same place and size. Change ONLY the castle on the hill on the left: replace it with EXACTLY the castle of the previous image you made (white rectangular block, red roof, FOUR corner towers), same place and same size, lit at night by warm floodlights. Do not copy the number or the dark band of the sheet.
Style: same clean 2D hand-drawn animated-film style. Landscape 3:1 format (3072x1024 pixels). No text, no letters, no numbers, no watermark.
```

À vérifier : le **même château** que sur la 111, au même endroit, et la balustrade qui n'a pas bougé.

## 113. Assis sur le plateau et dans le public : `sources/assis_ch12_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/113.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/113.jpg)) : 1 = la doctoresse, 2 = Katka, 3 = Marek, 4 = ses quatre petits.

```
The attached reference sheet contains numbered images: 1 the otter doctor with her explorer hat, 2 the small marmot-like girl Katka (NO big front teeth), 3 Marek the father badger, 4 his four little badger children. Draw them EXACTLY the same (same faces, same clothes, same colours). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. NO chairs drawn: they sit on invisible chairs. Do not copy the numbers or the dark bands of the sheet.
1 the otter doctor SITTING in an invisible armchair, facing right, awake, arms crossed, stern;
2 the otter doctor SITTING, facing right, one hand on her heart, speaking firmly;
3 Katka SITTING in an invisible armchair, facing right, phone in both hands;
4 Katka SITTING, facing right, pointing in front of her, excited;
5 Marek seen FROM BEHIND (we see his back and the back of his head, like a spectator in a theatre), sitting, shoulders down;
6 Marek seen FROM BEHIND, standing up, one hand raised high;
7 the four little badgers seen FROM BEHIND, sitting side by side in one single cell, quiet;
8 the four little badgers seen FROM BEHIND, sitting side by side in one single cell, all arms up, cheering.
IMPORTANT: no green on the characters.
```

À vérifier : 5 à 8 **vraiment de dos**, **aucune chaise dessinée**, les quatre petits dans une seule case.

## 114. Maťo au repos : `sources/mato_idle_sheet_src.png` (planche de poses)

**À la suite. À joindre (une seule image)** : `sources/refs/114.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/114.jpg)) : la planche de Maťo.

En attendant, le jeu réutilise sa pose « cravate » sans la cravate : il a les yeux fermés et l'air fier.

```
The attached image shows the big bear Maťo of this game. Draw EXACTLY the same bear (same face, same open checked shirt, grey t-shirt, brown shorts, backpack, dark sneakers). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, full body, standing, EXACTLY the same size and position in every cell, feet on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure green #00FF00 background, no text. All facing RIGHT.
1 relaxed, both hands in his pockets, eyes open, a small friendly smile (his normal pose);
2 exactly the same pose, eyes closed (a blink);
3 exactly the same pose, looking up, curious;
4 talking, one open hand in front of him, friendly;
5 listening, head slightly tilted, attentive;
6 worried, one hand on the back of his neck;
7 laughing, both hands on his belly;
8 thumbs up, proud.
IMPORTANT: no pure green on the character (his shirt is dark olive green and orange).
```

À vérifier : les cases 1, 2 et 3 **exactement superposables**, les yeux **ouverts** sur la 1.

## Après la génération (retouches)

Fait le 23 déc. 2026 : `python3 tools/cut_v2.py retouches`. Le plateau (111) était un peu plus petit que l'ancien : le script le recale dessus.

# Épilogue « Le pommier » (23 déc. 2026)

**Trois images** pour la dernière scène : mardi matin, sous le pommier, au lendemain du tram. **Une nouvelle conversation ChatGPT**, dans l'ordre 115 → 117. Texte : `docs/Histoire-v2.md`, « Epilóg — Jabloň ».

- **Pas de nouveau décor** : on reprend le jardin du matin du chapitre 2 (`rano_wide`). C'est voulu : c'est le même matin, et le joueur doit le reconnaître.
- La planche 115 est sur **fond magenta**, pas vert : le t-shirt d'Andrea est vert vif, et le fond vert le rendait à moitié transparent.
- « 0 litrov? » et les détails du téléphone sont écrits par le jeu : **aucun texte** sur les images.

## 115. Le réveil : `sources/epilog_sheet_src.png` (planche de poses, fond MAGENTA)

**Nouvelle conversation. À joindre (une seule image)** : `sources/refs/115.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/115.jpg)) : 1 = Gab, 2 = Andrea, 3 = les deux sous le pommier, pour les poses au sol.

```
The attached reference sheet contains numbered images: 1 the fox Gab, 2 the hare Andrea, 3 both of them sitting in the grass. Draw EXACTLY the same two characters (same faces, same clothes, same colours, same style; Andrea wears a bright grass-green t-shirt, denim shorts, a yellow shoulder bag and red sneakers; Gab wears a blue hoodie, dark trousers and white and blue sneakers). Create a pose sheet: 3:1 format (3072x1024 pixels), 4 columns x 2 rows of equal cells, ONE character per cell, full body, both characters at the same scale in all the cells, everybody resting on the same baseline near the bottom of each cell, nothing touching the cell borders, no cell borders drawn, pure MAGENTA #FF00FF background (not green like the reference sheet), no shadows on the ground, no grass, no tree, no text. Do not copy the numbers or the dark bands of the sheet.
Row 1, the fox Gab, WITHOUT his backpack, facing RIGHT:
1 lying on his back on the ground, fast asleep, head on the left, feet on the right, mouth slightly open, one hand on his belly;
2 just woken up with a start: sitting on the ground, legs stretched out in front of him, eyes wide open, one arm reaching forward, shouting;
3 sitting cross-legged on the ground, telling a story, both hands open, excited;
4 sitting cross-legged on the ground, holding a small tram ticket up in front of his eyes, puzzled, scratching his head with the other hand.
Row 2, the hare Andrea, facing LEFT (towards the fox):
5 standing, holding out a glass of water that is exactly half full, the other hand on her hip, amused;
6 sitting cross-legged on the ground, silent and thoughtful, eyes turned away and looking up, no smile, hands on her ankles;
7 sitting cross-legged on the ground, holding out her phone to show its screen, serious (the screen is plain light grey);
8 sitting cross-legged on the ground, frowning, one eyebrow raised, suspicious.
IMPORTANT: no magenta and no pink outline on the characters.
```

À vérifier : Gab **sans sac à dos** et tourné à droite, Andrea tournée à **gauche**, le t-shirt **vert vif**, le verre à **moitié** plein, une seule personne par case.

## 116. Le ticket, de près : `sources/listok_panel_src.png` (image de panneau 16:9)

**À la suite. À joindre (une seule image)** : `sources/refs/116.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/116.jpg)) : 1 = le ticket dans la scène, 2 = Gab, pour sa main.

```
Close-up illustration for a 2D point-and-click adventure game, 16:9. First-person view from above, in the morning light under an apple tree: the orange hand of the fox (blue hoodie sleeve, same fingers as in image 2 of the attached reference sheet) enters from the bottom left corner and holds, by one corner, the BACK of a small paper tram ticket. The ticket is large and fills the middle of the image (about 60 percent of the width), almost horizontal, seen flat from the front: cream-coloured paper, slightly crumpled, serrated short edges, a coral-red strip at its right end, one small punched hole. The cream part is completely EMPTY: no writing, no lines, no signature, no print (the game writes on it). Background, soft and blurred: green grass, dappled sunlight, one small green apple. Do not copy the numbers or the dark bands of the sheet.
Style: same clean 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading. Landscape 16:9 format. No text, no letters, no numbers, no watermark.
```

À vérifier : le ticket **vide** (rien d'écrit), presque droit, assez grand, une seule main orange avec une manche bleue.

## 117. La photo sur le téléphone : `sources/mobil_potok_panel_src.png` (image de panneau 16:9)

**À la suite. À joindre (une seule image)** : `sources/refs/117.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/aventure/art/sources/refs/117.jpg)) : 1 = le village avec le ruisseau à sec, 2 = Andrea, pour sa main.

```
Close-up illustration for a 2D point-and-click adventure game, 16:9. The beige-brown hand of the hare (bare arm, no sleeve, same fingers as in image 2 of the attached reference sheet) enters from the bottom right corner and holds a smartphone in LANDSCAPE position. The phone is very large, fills about 75 percent of the width, seen flat from the front, thin black frame, rounded corners. Its screen shows ONE full-screen photo: the dry stream of the village of image 1, seen from the stream bed: white and pale grey stones, the same small old stone arch bridge in the middle, dry yellow grass on the banks, NO water at all, not a single puddle, nobody, hard summer light. The photo is drawn in the same style, with slightly faded colours. No icons and no buttons on the screen. Behind the phone, soft and blurred: green grass and dappled morning sunlight under an apple tree. Do not copy the numbers or the dark bands of the sheet.
Style: same clean 2D hand-drawn animated-film style (not 3D): clean ink outlines, flat colours with soft cel shading. Landscape 16:9 format. No text, no letters, no numbers, no watermark.
```

À vérifier : **pas une goutte d'eau**, le même petit pont de pierre qu'au village, aucune icône sur l'écran, une main beige sans manche.

## Après la génération (épilogue)

Me renvoyer les trois images ; je les découpe et je code la scène.
