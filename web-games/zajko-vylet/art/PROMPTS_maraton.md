# Na výlete : prompts des images (Košice, la place du Marathon)

*Généré par `tools/prompts_maraton.py` : modifier le script, pas ce fichier.*

La place du Marathon, au nord : le musée et la statue. Les photos sont sur Wikimedia Commons (liens dans chaque carte) : ouvre-les, enregistre-les et joins-les à ChatGPT. Photo du musée : ZemplinTemplar, CC BY-SA 4.0. Photos de la statue : Ing.Mgr.Jozef Kotulič, CC BY-SA 4.0.

## 1. Le musée de Slovaquie orientale : `art/sources/ke_muzeum_src.png` (1 façade, fond magenta)

**À joindre** : `art/refs/vh_maraton.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/vylet-3d/web-games/zajko-vylet/art/refs/vh_maraton.jpg)). DEUX images : 1) la photo du musée, à enregistrer depuis https://commons.wikimedia.org/wiki/File:East_Slovak_Museum_in_Ko%C5%A1ice_-_main_(historic)_building,_Peace_Marathon_Square_2_-_front_facade_(October_2017)_01.jpg ; 2) la planche de style de cette carte.

```
Picture 1 is a PHOTO of the East Slovak Museum in Košice; the other picture shows house fronts of our game: ONLY for the drawing style.
REDRAW the museum front in our style, one image in 3:2 landscape format (1536x1024), on a plain flat pure MAGENTA background (#FF00FF).
Fidelity is the most important thing: people who live in this town must recognise the building. Keep the true colours (warm cream beige stone, grey slate roof), the exact number and shape of the windows (arched ones upstairs, rectangular ones below), the central avant-corps with its paired columns, the balcony with its balustrade, the sculpted pediment, the grey dome behind it, the brown wooden door and the wide stone steps.
See it EXACTLY from the front, perfectly flat, without perspective, the whole width of the building, straight vertical sides, the bottom of the steps is the bottom edge. The roof, the dome and the pediment stay and are cut out cleanly, with only flat magenta behind them.
REMOVE trees, flowers, banners, lamp post, bicycle racks, pots, cables. Complete the windows hidden by the trees and the banners, symmetrically. The frieze above the columns stays EMPTY: no letters. No sky, no pavement, no shadow on the magenta, no magenta on the building.
Style: the same classic 2D hand-drawn animated-film style as the drawings of the reference sheet (not a photo, not pixel art): warm colours, simple painted shapes. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : Le musée **entier**, bien à plat, fronton, toit et coupole compris, **aucun texte** ni bannière.

## 2. La statue du marathonien : `art/sources/ke_maraton_src.png` (1 statue, fond magenta)

**À joindre** : `art/refs/vh_maraton.jpg` ([lien direct](https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/vylet-3d/web-games/zajko-vylet/art/refs/vh_maraton.jpg)). DEUX images : 1) la photo de la statue (prends celle où on la voit le mieux : https://commons.wikimedia.org/wiki/File:Ko%C5%A1ice_17_Slovakia26.jpg, https://commons.wikimedia.org/wiki/File:Ko%C5%A1ice_17_Slovakia25.jpg, https://commons.wikimedia.org/wiki/File:Ko%C5%A1ice_17_Slovakia27.jpg) ; 2) la même planche de style.

```
Picture 1 is a PHOTO of the monument of the Košice Peace Marathon: a bronze runner on a tall stone pedestal. The other picture is ONLY for the drawing style.
REDRAW the monument alone in our style, one image in 2:3 portrait format (1024x1536), on a plain flat pure MAGENTA background (#FF00FF).
Keep the true pose of the runner (arms, legs, head), the colour of the bronze and the shape of the pedestal. Seen from the front at eye level, the whole monument, from the ground line (bottom edge) to the top of the runner, with a small margin at the top.
The engraved names and inscriptions become simple faint lines: no letters. No people, no trees, no ground, no shadow.
Style: the same classic 2D hand-drawn animated-film style as the drawings of the reference sheet (not a photo, not pixel art): warm colours, simple painted shapes. No text, no letters, no numbers, no logos, no watermark.
```

À vérifier : Le coureur **entier** avec son socle, aucun texte.
