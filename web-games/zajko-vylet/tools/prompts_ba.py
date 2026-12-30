#!/usr/bin/env python3
"""Prompts des images de Bratislava : art/refs/vb_*.jpg, art/PROMPTS_bratislava.md et la page de suivi.

    python3 tools/prompts_ba.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, KT, P, REF, ROOT, STYLE, MAG, cell, six, sheet  # noqa: E402
from prompts_ke import eight  # noqa: E402

A, B, V = "refs/ba_2.jpg", "refs/ba_3.jpg", "../../zajko-vylet/art/"
MOD, MIC, MAR, HRAD, SNP, UFO = (0, 44, 705, 510), (1077, 44, 1385, 510), (1395, 44, 1597, 510), (0, 555, 713, 1034), (725, 555, 1267, 1034), (1277, 555, 1597, 1034)
RAD, ULI, PAL = (0, 41, 784, 560), (795, 41, 1579, 560), V + "refs/foto_palac.jpg"
KE = V + "sources/ke_pamiatky_src.png"


def refs():
    sheet("vb_1", [[(A, HRAD), (A, MAR), (A, MOD)], [(KE, None)]])
    sheet("vb_2", [[(B, RAD), (A, MIC), (PAL, None)], [(KE, None)]])
    sheet("vb_3", [[(B, ULI), (B, RAD)], [(V + "sources/ke_hlavna_src.png", None)]])
    sheet("vb_4", [[(A, SNP), (A, UFO), (B, RAD)], [(KE, None)]])
    sheet("vb_5", [[("../../aventure/art/" + n, None) for n in ("mato_idle.png", "jelen_a.png", "kominar_b.png", "veverica_a.png")], [("../../aventure/art/" + n, None) for n in ("jez_a.png", "svist_a.png", "macka_ide.png", "technik_a.png")]])


FLAT = "No perspective at all: straight vertical and horizontal lines, as in an architect's drawing. The same thin, soft outlines and the same light as the last picture of the reference sheet."
FACE3 = ("These are FACADES for a 3D game: the game glues each one on the front of a building. Each cell is completely filled, edge to edge, by ONE house front seen exactly from the front, perfectly flat, without perspective: the wall starts at the left edge and stops at the right edge, the ground line is the bottom edge, the edge of the roof is the top edge. "
         "Each front has THREE floors of the same height: each floor takes exactly one third of the cell. NO roof, NO sky, NO pavement, NO neighbouring house, NO people. Straight vertical and horizontal lines. Flat neutral daylight without cast shadows. The ground floor has large windows and a door, WITHOUT any sign.")
WALK = ("These are little WALKERS for a 3D game: the game shows the two drawings one after the other, so that the character walks. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. "
        "Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.")

G1, G2 = "Les monuments", "Les rues et les passants"
CARDS = [
    dict(g=G1, title="Le château, la cathédrale, l’église bleue", file="ba_hrad_src.png", kind=KC, ref="vb_1", attach="1 = le vrai château, 2 = la tour de Saint-Martin, 3 = la petite église bleue, 4 = le style de nos dessins de Košice.",
         prompt=eight("Photo 1 shows the real Bratislava Castle, photo 2 the tower of St Martin's Cathedral, photo 3 the Blue Church of Bratislava, Slovakia; the last picture is a sheet of drawings of our game. Draw these buildings as model sheets to build them in 3D: accuracy is more important than atmosphere.", [
             "BRATISLAVA CASTLE exactly from the front, the river side: white walls, long rows of windows, orange-red roof, corner towers",
             "one CORNER TOWER of the castle alone, bigger", "the main GATE of the castle alone, bigger: carved stone frame, dark doorway", "ST MARTIN'S CATHEDRAL exactly from the south side, nave and tower",
             "the TOP OF THE TOWER of St Martin's alone, bigger: clock, green copper spire, golden crown on a cushion", "the BLUE CHURCH exactly from the side with its door: pale blue walls, white and darker blue ornaments, blue glazed roof",
             "the round TOWER of the Blue Church alone, bigger", "the DOORWAY of the Blue Church alone, bigger: rounded arch, blue and white mosaic"], FLAT),
         check="un château **tout blanc** au toit orangé, des vues **bien de face**, l’église d’un bleu **très pâle**."),
    dict(g=G1, title="La vieille ville et le palais", file="ba_mesto_src.png", kind=KC, ref="vb_2", attach="1 = la grand-place, 2 = la porte Saint-Michel, 3 = le palais présidentiel, 4 = le style de nos dessins de Košice.",
         prompt=eight("Photo 1 shows the real Main Square of Bratislava, Slovakia, with the Old Town Hall tower on the left and a fountain, photo 2 St Michael's Gate, photo 3 Grassalkovich Palace; the last picture is a sheet of drawings of our game. Draw them as model sheets to build them in 3D: accuracy is more important than atmosphere.", [
             "ST MICHAEL'S GATE exactly from the front, whole: white square tower with the passage of the street at the bottom, octagonal upper part, green copper helmet", "the TOP of St Michael's Gate alone, bigger: clock, balcony, green helmet",
             "the OLD TOWN HALL TOWER of photo 1 exactly from the front, whole: yellow and cream, clock, green and dark helmet", "the FOUNTAIN of photo 1, whole, exactly from the front: round stone basin, column with the statue of a knight",
             "GRASSALKOVICH PALACE exactly from the front, whole, very wide: white walls, dark grey roof, pediment in the middle, two wings of the same length", "the MIDDLE PART of the palace alone, bigger: pediment, three tall arched windows, balcony with red flowers, arches below",
             "one WINDOW of the palace alone, bigger: white shutters, curved moulding above", "a bronze STATUE of a cheerful worker in a round helmet, leaning on his arms, coming out of a street manhole, seen exactly from the front"], FLAT),
         check="la porte **entière** avec son passage en bas, le palais **symétrique**, la statue vue **de face** et entière."),
    dict(g=G1, title="Le pont et sa soucoupe", file="ba_most_src.png", kind=KC, ref="vb_4", attach="1 et 2 = le vrai pont, 3 = la grand-place, 4 = le style de nos dessins de Košice.",
         prompt=eight("Photos 1 and 2 show the real SNP Bridge of Bratislava, Slovakia, with its flying-saucer restaurant; the last picture is a sheet of drawings of our game. Draw the bridge as a model sheet to build it in 3D, then a few things of the river bank.", [
             "the whole PYLON exactly from the front, as the drivers see it: two inclined grey steel legs joined at the top, the round restaurant on it", "the same PYLON exactly from the side, leaning backwards",
             "the ROUND RESTAURANT alone, bigger, exactly from the side: dark glass band, metal rim", "a modern red and white TRAM of Bratislava, exactly from the side",
             "a white passenger RIVER BOAT, exactly from the side", "a small wooden landing PONTOON with a railing, exactly from the side", "a green cast-iron BENCH with wooden slats, exactly from the front", "a street lamp of the river bank, tall and simple, exactly from the front"], FLAT),
         check="le pylône **entier**, sans morceau de route, le bateau et le tram **bien de profil**, aucun texte."),
    dict(g=G2, title="Les façades de la vieille ville", file="ba_fasady_src.png", kind=KT, ref="vb_3", attach="1 et 2 = les vraies rues, 3 = les façades de Košice déjà dans le jeu.",
         prompt=six("Photos 1 and 2 show real streets of the old town of Bratislava, Slovakia; the last picture shows house fronts of our game: same style, same thin outlines.", FACE3, [
             "white Baroque palace, dark window frames, big stone portal in the middle with two atlantes carrying a balcony", "light green house with dark green shutters on both upper floors", "ochre yellow narrow burgher house, white mouldings, an arched carriage gate",
             "white Renaissance house, small windows with grey stone frames, three pointed arches downstairs", "pale beige neo-Renaissance house, tall windows, rich stone ornaments", "soft pink house, white pilasters, round-arched windows on the first floor"]),
         check="**trois étages de même hauteur** dans chaque case, ni toit ni ciel, aucune enseigne."),
    dict(g=G2, title="Les passants qui marchent", file="chodci_src.png", kind=KC, ref="vb_5", attach="8 personnages de ton jeu d’aventure, déjà dans les rues.",
         prompt=f"""The reference sheet shows eight characters of our games. Now draw four of them WALKING, two drawings each. {REF}

{WALK}
Row 1:
1 the BEAR of picture 1, walking, left leg in front;
2 the same bear, walking, right leg in front;
3 the HEDGEHOG of picture 5, without his watering can, walking, left leg in front;
4 the same hedgehog, walking, right leg in front;
Row 2:
5 the MARMOT of picture 6, now standing on two legs, with a small red backpack and a cap, walking, left leg in front;
6 the same marmot, walking, right leg in front;
7 the DEER with the suitcase of picture 2, walking, left leg in front;
8 the same deer, walking, right leg in front.
In the two drawings of the same character, everything is EXACTLY the same except the legs and the arms: same size, same head, same clothes.

{MAG}

{STYLE}""",
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite**."),
]
INTRO = """Zajko na výlete : Bratislava et les passants.

• 5 cartes, dans l'ordre d'utilité. Tu peux m'envoyer les images au fur et à mesure, le jeu marche déjà sans elles.
• Une conversation ChatGPT pour les monuments (cartes 1 à 3), une pour les façades (4), une pour les passants (5).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : ../zajko-rally/art/refs/CREDITS.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("bratislava", "Bratislava", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_bratislava.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_ba.py`"); open(f, "w", encoding="utf-8").write(t)
