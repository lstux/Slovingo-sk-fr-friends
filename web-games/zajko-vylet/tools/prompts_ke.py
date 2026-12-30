#!/usr/bin/env python3
"""Prompts des images de Košice (et des nouveaux arbres) : art/refs/vk_*.jpg, art/PROMPTS_kosice.md et la page de suivi.

    python3 tools/prompts_ke.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, KT, MAG, P, REF, ROOT, STYLE, TILE, cell, six, sheet  # noqa: E402

GAME = "../../zajko-vylet/art/refs/hra_ke.jpg"
K2, K3 = "refs/ke_2.jpg", "refs/ke_3.jpg"
DOM, THE, URB, MIC, JAK, COL = (822, 434, 1338, 818), (6, 434, 512, 818), (528, 434, 816, 818), (1344, 434, 1600, 818), (1082, 41, 1331, 390), (1338, 41, 1600, 390)
ST1, ST2 = (0, 39, 694, 562), (704, 39, 1483, 562)


def refs():
    m, w = "sources/ke_miesta_src.png", "../../zajko-vylet/art/sources/"
    sheet("vk_1", [[(GAME, None)], [(w + "vy_mesto_src.png", (0, 0, 1536, 512))]])
    sheet("vk_2", [[(K2, DOM), (K2, MIC)], [cell(m, 2, 1), cell(m, 3, 1)]])
    sheet("vk_3", [[(K2, THE), (K2, URB), (K2, JAK), (K2, COL)], [cell(m, 0, 1), cell(m, 1, 1), cell(m, 2, 0), cell(m, 3, 0)]])
    sheet("vk_4", [[(K3, ST1), (K3, ST2)], [(w + "vy_mesto_src.png", (0, 0, 1536, 512))]])


SOFT = ("IMPORTANT, the outlines: thin and soft, a darker shade of the colour itself, NEVER black. The foliage is made of a few soft painted masses with three or four quiet, natural tones, no lemon yellow, no neon green, no big separate leaves: "
        "the trees must look as if they were painted by the same artist as the houses and the pavement of picture 1.")
GRID = ("A 3:2 landscape image (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, nothing touching the cell borders, no cell borders drawn. "
        "Each one is seen exactly from the front, at eye level, without perspective, standing straight, whole from the ground to the top. No ground, no grass patch and no shadow under it.")
FACE3 = ("These are FACADES for a 3D game: the game glues each one on the front of a building. Each cell is completely filled, edge to edge, by ONE house front seen exactly from the front, perfectly flat, without perspective: the wall starts at the left edge and stops at the right edge, the ground line is the bottom edge, the edge of the roof is the top edge. "
         "Each front has THREE floors of the same height: each floor takes exactly one third of the cell. NO roof, NO sky, NO pavement, NO neighbouring house, NO people. Straight vertical and horizontal lines. Flat neutral daylight without cast shadows.")


def eight(intro, cells, extra=""):
    return f"{intro} {REF}\n\n{GRID} {extra}\n" + "\n".join(f"{i} {c}{';' if i < len(cells) else '.'}" for i, c in enumerate(cells, 1)) + f"\n\n{MAG}\n\n{STYLE}"


G1, G2, G3 = "Les arbres", "Košice", "Košice à Noël"
CARDS = [
    dict(g=G1, title="Les grands arbres", file="vy_stromy_src.png", kind=KC, ref="vk_1", attach="1 = le jeu, 2 à 4 = tes façades : c'est ce style-là qu'on veut pour les arbres.",
         prompt=eight("Picture 1 is a screenshot of our 3D game, the other pictures are house fronts of the same game. Now draw the TREES that will stand between these houses.", [
             "a LINDEN tree, 12 m high: round full crown, straight grey-brown trunk", "an OAK, wide irregular crown, thick trunk, strong low branches", "a horse CHESTNUT, tall oval crown, a few pale flower candles", "a BIRCH, light airy crown, thin white trunk with fine dark marks",
             "a Lombardy POPLAR, tall and very narrow", "a weeping WILLOW, long soft hanging branches", "a tall SPRUCE, dark green, slightly irregular, branches hanging a little", "a young SPRUCE, 4 m high, lighter green"], SOFT),
         check="des traits **fins et doux, jamais noirs**, des verts **calmes**, l'arbre **entier** du pied à la cime, sans herbe ni ombre dessous."),
    dict(g=G1, title="Les petits arbres et les plantes", file="vy_kriky_src.png", kind=KC, ref="vk_1", attach="la même planche. À faire juste après, dans la même conversation.",
         prompt=eight("Same trees, same style and same soft thin outlines as the sheet you just drew. Now the small ones.", [
             "an APPLE tree, 4 m high, small red apples", "a PEAR tree, 5 m high, slim", "a ROWAN tree, 5 m high, small orange-red berries", "a round garden BUSH, 1.5 m high", "a mountain PINE, 2 m high, low and wide",
             "a clump of FERNS, 70 cm high", "a clump of red POPPIES and blue CORNFLOWERS, thin stems, 60 cm high", "a clump of tall dry GRASS, 70 cm high"], SOFT),
         check="le même style que la carte 1, les plantes 6 à 8 **sans terre** en dessous, des tiges pas trop fines."),
    dict(g=G2, title="La cathédrale, matières et détails", file="ke_dom_src.png", kind=KT, ref="vk_2", attach="1 et 2 = la vraie cathédrale et la vraie chapelle Saint-Michel, 3 et 4 = nos dessins.",
         prompt=six("Photo 1 shows the real St Elisabeth Cathedral in Košice, Slovakia, photo 2 the real St Michael's Chapel; pictures 3 and 4 are drawings of our game.",
                    "These are pieces for the walls and roofs of a 3D cathedral: each cell is completely filled, edge to edge, and seen exactly from the front, without perspective, without sky, without cast shadows. In cells 2 to 5 the wall around the detail has the same plain pale stone colour up to the four edges.", [
             "the plain wall: very pale cream-grey cut stone, regular blocks, thin joints, even over the whole square, about ten blocks across",
             "the same pale wall with the great WEST PORTAL: pointed arch, rich late Gothic stone lace above it, double wooden door, the door touches the bottom edge",
             "the same pale wall with one very tall GOTHIC WINDOW that fills almost the whole height: pointed arch, flame-shaped tracery, dark blue glass",
             "the same pale wall with a ROSE WINDOW, round, fine stone tracery, dark blue glass",
             "the same pale wall with the double pointed OPENING of a bell tower: wooden louvres, a small stone balustrade under it",
             "the ROOF: small glazed tiles in a diamond pattern, orange-red, green and golden yellow, seen exactly from the front, even over the whole square"]),
         check="une pierre **très claire**, les portes qui touchent le **bas**, le toit en **losanges réguliers** jusqu'aux bords."),
    dict(g=G2, title="La cathédrale, sous tous les angles", file="ke_dom3d_src.png", kind="planche 3×2, fond magenta", ref="vk_2", attach="la même planche que la carte 3. À faire dans la même conversation.",
         prompt=f"""Now draw the whole St Elisabeth Cathedral of photo 1 as an architect's model sheet, to build it in 3D: accuracy is more important than atmosphere. {REF}

One image in 3:2 landscape format (1536x1024 pixels), a grid of 3 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. No perspective, no people, no ground. The same scale in cells 1, 2 and 3.
1 exactly from the WEST, the main front: the big portal in the middle, on the left the taller north tower with its curved baroque helmet, on the right the lower unfinished south tower with a small low roof;
2 exactly from the SOUTH side: nave, transept gable, buttresses with pinnacles, the coloured diamond roof, the thin pointed spire on the ridge;
3 exactly from the EAST: the polygonal choir with very tall windows between buttresses;
4 the top of the NORTH TOWER alone, bigger: clock floor, balustrade, curved copper and gold baroque helmet with lantern;
5 the thin RIDGE SPIRE alone, bigger;
6 one BUTTRESS with its pinnacle alone, bigger.

{MAG}

{STYLE}""",
         check="les vues 1 à 3 **sans perspective** et à la même échelle, une tour **haute** à gauche et une **basse** à droite sur la vue de face."),
    dict(g=G2, title="Le théâtre, la tour Urban, le palais Jakab", file="ke_pamiatky_src.png", kind=KC, ref="vk_3", attach="1 à 4 = les vrais monuments, 5 à 8 = nos dessins du rallye.",
         prompt=eight("Photos 1 to 4 show real monuments of Košice, Slovakia: the State Theatre, St Urban's Tower, Jakab's Palace and the Immaculata column; pictures 5 to 8 are drawings of our game. Draw them as model sheets to build them in 3D: accuracy is more important than atmosphere.", [
             "the THEATRE exactly from the front, the entrance side", "the THEATRE exactly from the left side", "its DOME alone, bigger, with the statue on top", "ST URBAN'S TOWER exactly from the front, with the arcades around its foot",
             "JAKAB'S PALACE exactly from the front", "JAKAB'S PALACE exactly from the right side", "the IMMACULATA column, whole", "an old cast-iron STREET LAMP of the main street with three lanterns"], "No perspective at all: straight vertical and horizontal lines, as in an architect's drawing."),
         check="des vues vraiment **de face et de côté**, sans perspective, un bâtiment par case."),
    dict(g=G2, title="Les façades de la Hlavná", file="ke_hlavna_src.png", kind=KT, ref="vk_4", attach="1 et 2 = la vraie rue, 3 à 5 = les façades déjà dans le jeu.",
         prompt=six("Photos 1 and 2 show the real main street of Košice, Slovakia; pictures 3, 4 and 5 are house fronts of our game: same style, same thin outlines.", FACE3 + " The ground floor has large windows and a door, WITHOUT any sign.", [
             "brick and cream palace from around 1890, rounded windows, stone ornaments, a small balcony in the middle", "pale yellow Baroque palace, big arched gate in the middle, white mouldings", "light grey Art Nouveau house, green tiles between the windows, curved lines",
             "dusty pink neo-Renaissance house, triangular pediments above the windows", "white and pale blue Empire house, four flat columns over the two upper floors", "ochre Gothic burgher house, pointed door frame, small windows with stone crosses"]),
         check="**trois étages de même hauteur** dans chaque case, pas de toit ni de ciel, aucune enseigne."),
    dict(g=G2, title="Les immeubles et la gare", file="ke_panel_src.png", kind=KT, ref="vk_4", attach="la même planche, pour le style seulement.",
         prompt=six("Same game, same style, same thin outlines as the house fronts of the reference sheet. Now the other buildings around the old town.",
                    "These are pieces of FACADES that the game repeats side by side: each cell is completely filled, edge to edge, seen exactly from the front, perfectly flat, without perspective, without roof, sky or pavement. Flat neutral daylight without cast shadows.", [
             "a panel BLOCK OF FLATS, two windows wide and two floors high, smooth light panels with thin joints, one window with flowers, almost white so that the game can colour it", "the same block of flats with BALCONIES: two floors, each with one window and one balcony with a coloured railing",
             "the ENTRANCE of the same block: glass door in the middle, small canopy, letter boxes, one floor", "a SCHOOL or office of the 1930s, two floors, big regular windows, cream plaster",
             "the glass front of a modern RAILWAY STATION, two floors, thin steel frames, warm light inside", "a SHOPPING CENTRE front, two floors, large glass panels and pale stone, no sign"]),
         check="des morceaux qui peuvent se **répéter côte à côte**, un mur presque **blanc** pour les cases 1 à 3."),
    dict(g=G3, title="Les arbres sous la neige", file="vy_zima_src.png", kind=KC, ref="vk_1", attach="la même planche que la carte 1 : à faire dans la même conversation que les arbres.",
         prompt=eight("The same trees as on your first sheet, same shapes, same style and same soft thin outlines, but now in WINTER, a quiet evening after a snowfall.", [
             "the LINDEN without leaves, fine branches, snow lying on every branch", "the OAK without leaves, snow on the branches", "the CHESTNUT without leaves, snow on the branches", "the BIRCH without leaves, thin hanging twigs, white frost",
             "the POPLAR without leaves, frost", "the tall SPRUCE loaded with snow, dark green visible underneath", "the young SPRUCE loaded with snow", "a round BUSH under a cap of snow"], SOFT + " The snow is white with soft blue shadows."),
         check="les branches **pas trop fines** (sinon elles disparaissent au loin), de la neige **bleutée**, pas de sol enneigé dessous."),
    dict(g=G3, title="Le marché de Noël", file="ke_vianoce_src.png", kind=KC, ref="vk_1", attach="la même planche, pour le style.",
         prompt=eight("Our game has a Christmas version: the main street of Košice in the snow, in the evening. Draw the objects of the CHRISTMAS MARKET.", [
             "a wooden market HUT seen from the front, open shutter, warm light, gingerbread hearts, small roof with snow, an EMPTY wooden sign", "another HUT from the front: big copper pot of punch, mugs, garland of bulbs, EMPTY sign", "a third HUT from the front: wooden toys, wool hats, EMPTY sign",
             "the SIDE wall of a hut, plain boards, roof with snow", "a very big decorated CHRISTMAS TREE, 18 m high: red and gold balls, golden garlands, star, a little snow", "a small wooden NATIVITY scene under a snowy roof",
             "a SNOWMAN with a carrot nose, a hat and a red scarf", "a red and gold hanging street DECORATION: star with fir branches and bulbs"], SOFT),
         check="les cabanes vues **bien de face**, des pancartes **vides**, le sapin entier avec son étoile."),
]
INTRO = """Zajko na výlete : de nouveaux arbres, puis Košice, l'été et à Noël.

• 9 cartes, dans l'ordre d'utilité. Les 2 premières changent les arbres partout, à Spiš comme à Košice. Tu peux m'envoyer les images au fur et à mesure.
• Une conversation ChatGPT pour les arbres (cartes 1, 2 et 8), une pour la cathédrale (3 et 4), une pour le reste de la ville.
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Pour les arbres, le plus important : des contours fins et doux, jamais noirs. C'est ce qui les faisait jurer avec le reste.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : ../zajko-rally/art/refs/CREDITS.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("kosice", "Košice", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_kosice.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_ke.py`"); open(f, "w", encoding="utf-8").write(t)
