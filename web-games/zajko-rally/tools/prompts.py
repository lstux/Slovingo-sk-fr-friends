#!/usr/bin/env python3
"""Prompts des images peintes de Zajko Rally : ecrit art/PROMPTS_tatry.md et, si on donne un chemin, la page de suivi.

    python3 tools/prompts.py [page.html]

Une seule source : modifier CARDS ici. Les planches de reference (art/refs/NN.jpg) sont deja faites ; auteurs : art/refs/CREDITS.md.
"""
import base64
import io
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL = os.path.join(ROOT, "..", "..", "esp32", "zajko-run", "tools", "prompts_v2.html")
RAW = "https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/web-games/zajko-rally/art/refs/"
STYLE = ("Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art, not a photo): clean ink outlines, flat colours with soft cel "
         "shading, warm clear summer light. No text, no letters, no numbers, no logos, no watermark.")
GRID = ("A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, standing "
        "on the bottom of its cell and filling it almost entirely, nothing touching the cell borders, no cell borders drawn.")
GAME = "These drawings are for a fast driving game and will be seen small and from far away: strong readable silhouettes, big simple shapes, thick outlines, no tiny details."
MAG = "Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, also in the gaps between branches and behind windows you can see through; no gradient, no ground, no shadows on the ground. Do not use magenta or pink on the drawings."
REF = "Do not copy the numbers of the reference sheet."
G1, G2 = "Pour commencer : l'horizon et la voiture", "Au bord de la route"
G3 = "En plus : la vitesse et les dérapages"
CARDS = [
 dict(g=G1, title="Les Hautes Tatras, au nord", file="panorama_sever_src.png", kind="panorama 3:1, image pleine", ref=2,
  attach="1 et 2 = la vraie ligne de crête, 3 = le style du dessin.",
  prompt=f"""Images 1 and 2 are photos of the real place: the wall of the HIGH TATRAS (Vysoké Tatry, Slovakia) seen from the south. Image 3 gives the drawing style only (its dark clouds are not wanted: our day is sunny). {REF}

Draw the horizon of a driving game, a very wide panorama in 3:1 format (3072x1024 pixels), covering half a turn of the horizon. The real mountains must be RECOGNISABLE by anyone who knows them, from left (west) to right (east): Kriváň with its typical crooked, leaning summit; then the jagged ridge with Rysy and Vysoká; in the middle the big massive Gerlachovský štít, the highest, with the wide hollow of its front valley; the long shoulder of Slavkovský štít; and on the right the sharp pyramid of Lomnický štít with the tiny observatory on its very top, then the ridge going down gently to the right edge.
Summer: grey-blue granite, a few small snow patches high up, green slopes and dwarf pine below, then a dark band of spruce forest.
Composition: the horizon line is at ONE QUARTER of the height from the bottom; below it, only soft forest and meadows, calm and hazy. The highest summits reach about the MIDDLE of the image. All the upper half is sky, a clean light blue with a few small white clouds, and the very top edge is one flat even blue. At the left edge and at the right edge the mountains are low, only gentle forested hills, at the same height and with the same colours on both sides.
Slightly pale and hazy, less contrast than the characters. No road, no houses, no characters.

{STYLE}""",
  check="on **reconnaît** la crête (Kriváň penché à gauche, Lomnický štít pointu à droite), l'horizon au **quart bas**, le haut en **bleu uni**, des collines **basses** aux deux bords."),
 dict(g=G1, title="La vallée et les Basses Tatras, au sud", file="panorama_juh_src.png", kind="panorama 3:1, image pleine", ref=3,
  attach="1 = le sommet de Kráľova hoľa et son émetteur, 2 = le style. À faire juste après la carte 1, dans la même conversation.",
  prompt=f"""Same game, same drawing style, same light, same sky blue and same haze as the panorama you just drew: this is the OTHER half of the horizon, looking SOUTH, and the two images will be joined edge to edge in a circle. {REF}

A very wide panorama in 3:1 format (3072x1024 pixels): the broad open basin below the High Tatras, with yellow and green fields, small dark woods and two or three tiny villages with a church tower; behind it, far away and pale blue, the long, soft, rounded ridge of the LOW TATRAS (Nízke Tatry). At about two thirds from the left, the round grassy dome of Kráľova hoľa, a bit higher than the rest, with its tall thin red-and-white transmitter mast (image 1), small but clearly visible.
Composition: the horizon line is at ONE QUARTER of the height from the bottom, exactly as in the first panorama. The ridge stays low: at most one tenth of the image above the horizon. Everything above is sky, a clean light blue with a few small white clouds, and the very top edge is the same flat blue as before. At the left edge and at the right edge: gentle forested hills, the same height and colours as at the edges of the first panorama.
No road, no characters.

{STYLE}""",
  check="le **même bleu** en haut que la carte 1, l'horizon à la **même hauteur**, une crête **douce et basse**, l'antenne rouge et blanche bien visible."),
 dict(g=G1, title="La voiture, vue de dos", file="auto_src.png", kind="planche 4×2, fond magenta", ref=1,
  attach="1 = la voiture et la famille dans le cours, 2 = la planche des personnages.",
  prompt=f"""The attached sheet shows a light blue convertible car with its four passengers (image 1) and their model sheet (image 2). Draw EXACTLY the same car and the same characters, now seen FROM BEHIND, from slightly above, as in a driving game where the camera follows the car. {REF}

{GRID} The car has the same size in every cell and its wheels touch the bottom of the cell. We see the rounded blue boot, the chrome rear bumper, the round red rear lights, a blank white number plate, the folded cream roof, and the four passengers from behind above it: in FRONT, Gab the adult fox at the wheel on the LEFT (blue hoodie) and Andrea the adult hare on the RIGHT (long ears with black tips, mint-green T-shirt); on the BACK seat, closer to us and lower, Hugo the fox cub on the left (red cap) and Lola the little hare on the right (yellow dress).
1 straight ahead, seen exactly from behind;
2 turning gently LEFT: the nose of the car points a little to the left (about 12 degrees), so we also see a little of its left side;
3 sliding hard to the LEFT (drift): the car is turned about 40 degrees to the left, we see much of its left side, the car leans, ears and cap pushed by the wind;
4 turning gently RIGHT: like 2, but to the right (we see a little of its right side);
5 sliding hard to the RIGHT: like 3, but to the right;
6 braking: like 1, bright red brake lights, the nose of the car dips, everybody leans forward;
7 after a bump: the car tilted, one wheel off the ground, everybody shaken, ears in all directions, three little stars above;
8 victory: like 1, everybody raises their arms.
Do not simply mirror the cells: Gab always stays on the left and Andrea on the right.

{GAME} {MAG}

{STYLE}""",
  check="la voiture à la **même taille** partout, Gab toujours à **gauche** et Andrea à **droite**, des angles **bien différents** entre 2 et 3, plaque **sans texte**."),
 dict(g=G2, title="Les arbres et les plantes", file="stromy_src.png", kind="planche 4×2, fond magenta", ref=4,
  attach="1 à 3 = la vraie forêt autour de Štrbské pleso et de Tatranská Lomnica.",
  prompt=f"""The photos show the real vegetation of the High Tatras: use them for the species and the colours. {REF}

{GRID} Every plant is seen from the front, with the whole trunk down to the ground.
1 a tall NORWAY SPRUCE, dense, dark green, pointed;
2 another tall spruce, narrower, with drooping branches and a bit of bare trunk;
3 a young spruce, small and round, lighter green;
4 a wide low thicket of DWARF MOUNTAIN PINE (kosodrevina), much wider than tall;
5 a DEAD spruce, silver-grey, without needles, broken branches (typical after the big storm of 2004);
6 a ROWAN tree with bunches of bright red-orange berries;
7 a big grey GRANITE BOULDER with moss, wider than tall;
8 a tuft of mountain flowers: tall purple-pink fireweed and white daisies in green grass, wider than tall. Use purple, never magenta.

{GAME} {MAG}

{STYLE}""",
  check="les arbres **entiers jusqu'au pied**, du magenta **entre les branches** aussi, le 5 bien **gris**, les fleurs **violettes** et pas magenta."),
 dict(g=G2, title="Les lieux réels de la Cesta slobody", file="miesta_src.png", kind="planche 4×2, fond magenta", ref=5,
  attach="les vraies photos, numérotées de 1 à 9 (le prompt dit laquelle va avec quelle case).",
  prompt=f"""The numbered photos show REAL places of the High Tatras. Draw each of them so that people who know them recognise them at once: same silhouette, same colours, same roof, but simplified. {REF}

{GRID} Every building is seen from the front, from the road, whole, WITHOUT any tree, mountain or people around it.
1 Hotel Patria at Štrbské pleso (photo 1): the big brown triangular hotel, like a wooden pyramid, all its windows and balconies in slanting rows;
2 the two SKI JUMPS of Štrbské pleso (photo 2, small, among the trees): two tall slender towers with their long white curved ramps, seen from the side;
3 the sanatorium of Vyšné Hágy (photo 3): a very long, white modernist building of the 1930s, in steps, with long rows of balconies, like an ocean liner;
4 the Grandhotel in Starý Smokovec (photo 4): pale yellow walls, dark red half-timbering, wooden balconies, pointed gable, small slate turrets with onion tops;
5 the red and grey electric train of the Tatras (photo 5), exactly from the side, whole;
6 the lower station of the Hrebienok funicular: a small modern station with a wooden front, and the red, white and blue sloping car (photo 6) coming out on its track;
7 the bright red cable car cabin of Lomnický štít (photo 7) hanging from its cable, the cable crossing the whole width of the cell;
8 the Grandhotel Praha in Tatranská Lomnica (photos 8 and 9): a long ochre-yellow hotel with bright RED roofs, corner towers with pointed tops, round-topped dormer windows.

{GAME} {MAG}

{STYLE}""",
  check="chaque lieu **reconnaissable**, **sans arbres autour**, le 5 de profil, aucun nom d'hôtel ni logo."),
 dict(g=G2, title="Panneaux, refuge et bord de route", file="krajnica_src.png", kind="planche 4×2, fond magenta", ref=6,
  attach="1 = une cabane en bois près de Štrbské pleso (pour la case 2).",
  prompt=f"""{GRID} Everything is seen from the front.
1 a Slovak hiking SIGNPOST: a wooden pole with four yellow arrow boards pointing left and right, completely BLANK;
2 a wooden mountain REFUGE (chata), dark logs, stone base, steep shingle roof, lit windows, a bench, as in the attached photo but bigger and more welcoming;
3 a straight piece of metal GUARD RAIL with three posts, very wide and low, exactly from the front, crossing the whole width of the cell (it will be repeated side by side: same height at both ends);
4 a tall thin SNOW POLE with red and white stripes;
5 two round bales of STRAW, one in front of the other;
6 a wide red road sign with three big white chevrons pointing LEFT, on two posts;
7 the same sign, the three chevrons pointing RIGHT;
8 a wooden bench with a small wooden bird house on a post next to it.
{REF}

{GAME} {MAG}

{STYLE}""",
  check="panneaux **vides**, les chevrons du 6 vers la **gauche** et du 7 vers la **droite**, la glissière sur **toute la largeur**."),
 dict(g=G2, title="Les spectateurs", file="divaci_src.png", kind="planche 4×2, fond magenta", ref=7,
  attach="les animaux déjà dessinés pour les jeux Friends : le chamois, pán Orol et le sanglier livreur, à garder tels quels.",
  prompt=f"""Spectators cheering at the side of a mountain rally. The attached sheet shows three characters of our other games: draw EXACTLY the same ones where I ask for them. {REF}

{GRID} Each one is seen from the front, whole, standing, arms up, mouth open, very happy; same height everywhere except when I say so.
1 a CHAMOIS in a hiking outfit, waving a small Slovak flag (white, blue and red stripes, WITHOUT the coat of arms);
2 a big BROWN BEAR in a checked shirt, both arms up;
3 a fat Alpine MARMOT, smaller, standing on a rock, whistling with two fingers;
4 two adult HUMAN hikers, a man and a woman, with backpacks and sticks, waving;
5 an old village GRANDMOTHER, a sheep with a flowered headscarf, shaking a wooden spoon;
6 PÁN OROL the eagle ranger of the attached sheet, looking through his binoculars;
7 the young WILD BOAR courier of the attached sheet, without his scooter, red helmet, clapping;
8 three small animal CHILDREN, a hedgehog, a squirrel and a lamb, jumping together.

{GAME} {MAG}

{STYLE}""",
  check="pán Orol et le sanglier **identiques** à ceux des jeux, personne coupé, drapeau **sans blason**."),
 dict(g=G2, title="L'image titre", file="titul_src.png", kind="image 3:2, pleine", ref=1,
  attach="la voiture et les personnages (la même planche que la carte 3).",
  prompt=f"""The title picture of our driving game, in 3:2 landscape format (1536x1024 pixels). Draw EXACTLY the car and the characters of the attached sheet. {REF}

The light blue convertible comes towards us, three-quarter front view, sliding out of a mountain bend in a cloud of golden dust, on the road at the foot of the High Tatras: the jagged grey-blue wall of the mountains behind, with the sharp pyramid of Lomnický štít on the right, dark spruces, purple fireweed at the side of the road. Gab the fox holds the wheel tight, eyes wide open; Andrea the hare next to him, perfectly calm, one finger raised, reads her notebook aloud; behind, Hugo holds his cap and shouts with joy, Lola raises both arms. Two suitcases on the back are about to fly away.
Leave the top third of the image quiet (sky), the title will be written there by the game.

{STYLE}""",
  check="les quatre personnages **fidèles**, le tiers du haut **calme**, rien d'écrit sur le carnet ni sur la plaque."),
 dict(g=G3, title="La voiture en dérapage", file="smyk_src.png", kind="planche 4×2, fond magenta", ref=1,
  attach="la même planche que la carte 3. À faire juste après la carte 3, dans la même conversation.",
  prompt=f"""Second sheet of the same car seen from behind: EXACTLY the same car, the same four characters, the same size, the same camera height and the same drawing style as in the sheet you just drew. The attached sheet is the model. {REF}

{GRID} The car has the same size in every cell as in the first sheet and its wheels touch the bottom of the cell, except in cell 5.
1 sliding LEFT, medium: the car is turned about 25 degrees to the left, between "turning gently" and "sliding hard" of the first sheet; we see its left side in perspective, the front wheels turned to the right;
2 sliding LEFT, extreme: the car is turned about 55 degrees to the left, we see almost its whole left side with the door and both left wheels, the body leaning, Gab turning the wheel the other way, ears and cap blown to the side;
3 sliding RIGHT, medium: like 1, about 25 degrees to the right, we see its right side;
4 sliding RIGHT, extreme: like 2, about 55 degrees to the right, we see almost its whole right side;
5 JUMPING, straight from behind: the car is in the air, the four wheels hanging down, a gap of empty background below the wheels, everybody lifted from the seats, ears straight up;
6 LANDING, straight from behind: the car squashed on its springs, wheels spread, ears and cap falling down;
7 ACCELERATING hard, straight from behind: the back of the car low, the nose up, everybody pressed into the seats, ears blown backwards;
8 back from the forest, straight from behind: spruce branches and leaves stuck on the boot and between the seats, a small bird sitting on Andrea's ear, Gab embarrassed.
VERY IMPORTANT, Slovak cars have the steering wheel on the LEFT: in ALL the cells, also in cells 3 and 4 where the car turns right, Gab the fox and Hugo the cub are the two on the LEFT, Andrea the hare and little Lola the two on the RIGHT. Never mirror a cell. No smoke and no dust: the game adds them.

{GAME} {MAG}

{STYLE}""",
  check="la voiture à la **même taille** que sur la carte 3, 2 et 4 presque **de côté**, 1 et 3 **entre les deux**, **pas de fumée**, un vide **sous les roues** du 5."),
 dict(g=G3, title="Tout près de la route", file="okraj_src.png", kind="planche 4×2, fond magenta", ref=4,
  attach="les photos de la vraie végétation (la même planche que la carte 4). Ces petites choses défilent très vite : ce sont elles qui donnent l'impression de vitesse.",
  prompt=f"""Small things at the very edge of a mountain road in the High Tatras. The photos show the real vegetation, for the colours. {REF}

{GRID} Everything is seen from the front.
1 a Slovak ROADSIDE MARKER POST: a slim white plastic post with a slanted top, a slanted black band near the top and a small orange reflector in the band; it stands alone in the middle of the cell and takes nearly the whole height;
2 a tall tuft of fresh green mountain GRASS, bending a little to the right;
3 a wide low tuft of dry yellowish grass with seed heads;
4 a small group of three grey stones, wide and low;
5 a piece of rustic WOODEN FENCE, two posts and two horizontal rails, exactly from the front, crossing the whole width of the cell (it will be repeated side by side: the rails at the same height at both ends);
6 a small round green bush;
7 an old stone MILESTONE with a rounded top and one red band, completely BLANK;
8 a tall THISTLE with three violet flowers. Violet, never magenta.

{GAME} {MAG}

{STYLE}""",
  check="la borne blanche **seule et droite**, la barrière sur **toute la largeur** et à la même hauteur des deux côtés, la borne en pierre **sans chiffre**."),
 dict(g=G3, title="Poussière et éclats", file="efekty_src.png", kind="planche 4×2, fond magenta", ref=1,
  attach="la planche de la voiture, seulement pour l'épaisseur du trait et le style.",
  prompt=f"""Cartoon special effects for a rally game. The attached sheet is only there for the drawing style and the thickness of the outlines: do NOT draw the car or the characters. {REF}

A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, in the middle of its cell with an empty margin all around, nothing touching the cell borders, no cell borders drawn.
Cells 1 to 4 are the four steps of ONE puff of golden-beige road dust, like in a hand-drawn film: opaque, rounded, soft lobes, thin light-brown outline, no transparency and no blur.
1 small and dense, just born;
2 bigger, with several round lobes;
3 the biggest, rounder and lighter, with a hole opening in the middle;
4 breaking up into five or six small separate puffs;
5 a spray of small grey and brown gravel stones flying up;
6 torn clumps of grass and brown earth flying up;
7 a burst of yellow and orange sparks, short bright strokes;
8 spruce needles, small twigs and green leaves flying in all directions.

{MAG}

{STYLE}""",
  check="une **marge vide** autour de chaque dessin, une poussière **opaque** (pas de dégradé vers le magenta), 1 à 4 qui **grossit puis se défait**."),
 dict(g=G3, title="Retouche : le dérapage à droite", file="auto_smyk_p_src.png", kind="une seule voiture 3:2, fond magenta", ref=8,
  attach="trois cases de ta planche de la carte 3 : 1 et 2 sont parfaites, dans la 3 Gab et Andrea ont échangé leurs places.",
  prompt=f"""The attached sheet shows three drawings of the same car. Drawings 1 and 2 are correct. Drawing 3 (the car sliding hard to the RIGHT) has a mistake: the characters are mirrored, the driver sits on the wrong side. {REF}

Redraw ONLY drawing 3, corrected: one single car, large, centred, in 3:2 format (1536x1024 pixels), with a margin all around. Same car, same style, same thick outlines, same camera height, same angle: turned about 40 degrees to the right, we see its right side with the door and both right wheels, the body leaning.
The seats must be as in drawing 2: in FRONT, Gab the adult fox (blue hoodie) at the wheel on the LEFT and Andrea the adult hare (green T-shirt, long ears with dark tips) on the RIGHT, next to the door that we see; on the BACK seat, Hugo the fox cub (red cap) on the LEFT and Lola the little hare on the RIGHT. Ears and cap blown to the left by the wind.
No smoke, no dust and no speed lines.

{MAG}

{STYLE}""",
  check="Gab et Hugo à **gauche**, Andrea et Lola à **droite**, on voit le côté **droit** de la voiture, pas de fumée."),
 dict(g=G3, title="Retouche 2 : les deux dérapages à droite", file="auto_smyk_p_src.png", kind="deux voitures côte à côte, 3:2, fond magenta", ref=9,
  attach="la bonne voiture de ta planche de dérapages, où tout le monde est à sa place. À faire dans une NOUVELLE conversation, pour que ChatGPT oublie les versions inversées.",
  prompt=f"""The attached drawing is the model: a light blue convertible seen from behind, turning to the right. Look carefully at the seats. We see the RIGHT side of the car, so the seats on the right are the ones NEAR us, next to the door that we see:
- Andrea the brown hare and Lola the little cream hare sit on the side of the VISIBLE door, near us;
- Gab the big fox (blue hoodie, he holds the wheel) and Hugo the fox cub (red cap) sit on the FAR side of the car, away from the visible door.

Draw this same car twice, side by side, in 3:2 format (1536x1024 pixels), with the same style, the same thick outlines, the same colours and the same size, turned MORE to the right than in the model:
LEFT drawing: turned about 40 degrees to the right, the body leaning, long ears blown to the left by the wind.
RIGHT drawing: turned about 55 degrees to the right, we see almost the whole right side with the door and both right wheels, long ears blown to the left.
In both drawings the big hare is between us and the big fox: she is nearer to us, just behind the visible door, and she hides a part of him. The fox is never next to the visible door.
The two cars do not touch each other. No smoke, no dust, no speed lines.

{MAG}

{STYLE}""",
  check="la **hase** est du côté de la **portière visible**, et le renard derrière elle, du côté caché. Deux angles différents, deux voitures qui ne se touchent pas."),
]
INTRO = """Zajko Rally, les images de la première spéciale : la Cesta slobody, dans les Hautes Tatras.

• 13 cartes. Les 3 premières changent déjà tout : commence par elles, puis la 9 (les dérapages, la suite de la voiture). Le jeu tourne avec des dessins provisoires en attendant le reste.
• Une seule conversation ChatGPT, dans l'ordre : les deux panoramas doivent aller ensemble.
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond magenta partout, sauf les panoramas et le titre.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : art/refs/CREDITS.md)."""


def refname(r):
    return f"{r:02d}" if isinstance(r, int) else r


def write(ident, title, intro, cards, page=None):
    """art/PROMPTS_<ident>.md et, si page est donne, la page de suivi autonome."""
    cards = [dict(c, n=i) for i, c in enumerate(cards, 1)]
    out = [f"# Zajko Rally : prompts des images ({title})", "", "*Généré par `tools/prompts.py` et `tools/prompts_specialy.py` : modifier le script, pas ce fichier.*", "", intro, ""]
    for c in cards:
        r = refname(c["ref"])
        out += [f"## {c['n']}. {c['title']} : `art/sources/{c['file']}` ({c['kind']})", "", f"**À joindre** : `art/refs/{r}.jpg` ([lien direct]({RAW}{r}.jpg)). {c['attach']}", "", "```", c["prompt"], "```", "", "À vérifier : " + c["check"], ""]
    open(os.path.join(ROOT, "art", f"PROMPTS_{ident}.md"), "w", encoding="utf-8").write("\n".join(out))
    if page:
        refs = {}
        for r in {c["ref"] for c in cards}:
            im = Image.open(os.path.join(ROOT, "art", "refs", refname(r) + ".jpg")); im.thumbnail((640, 640)); b = io.BytesIO(); im.save(b, "JPEG", quality=62)
            refs[r] = {"url": f"{RAW}{refname(r)}.jpg", "img": "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()}
        data = {"title": "Zajko Rally · " + title, "intro": intro, "cards": cards, "refs": refs, "state": {"chat": "", "done": {}, "notes": {}, "open": 1}}
        t = open(TPL, encoding="utf-8").read().replace("Zajko Run · prompts des images", f"Zajko Rally · {title}").replace("du jeu de plateforme Zajko Run", f"du jeu de rallye Zajko Rally ({title})")
        t = re.sub(r"ed < essai\.length \? .*? \+ '\)'(?=\)\)\);)", "done + ' sur ' + cards.length + ' images générées.'", t, count=1)   # compteur simple, sans l'etape « essai »
        open(page, "w", encoding="utf-8").write(t.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")))
    print(ident, len(cards), "cartes")


if __name__ == "__main__":
    write("tatry", "Vysoké Tatry", INTRO, CARDS, sys.argv[1] if len(sys.argv) > 1 else None)
