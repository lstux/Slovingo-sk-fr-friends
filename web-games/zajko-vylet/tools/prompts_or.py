#!/usr/bin/env python3
"""Prompts des images d'Orava : art/refs/vo_*.jpg, art/PROMPTS_orava.md et la page de suivi.

    python3 tools/prompts_or.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, KT, P, REF, ROOT, STYLE, MAG, six, sheet  # noqa: E402
from prompts_ke import eight  # noqa: E402

A, V, D = "refs/or_2.jpg", "../../zajko-vylet/art/", "../../aventure/art/"
ISTEBNE, HRAD, CHALUPY, TVRD, VLAK, ZUB = (0, 41, 672, 442), (683, 41, 984, 442), (994, 41, 1600, 442), (0, 488, 307, 690), (1009, 488, 1314, 690), (1325, 488, 1597, 690)
KE = V + "sources/ke_pamiatky_src.png"


def refs():
    sheet("vo_1", [[(A, HRAD), (V + "refs/hra_or.jpg", None)], [(KE, None)]])
    sheet("vo_2", [[(A, CHALUPY), (A, ZUB)], [(A, ISTEBNE), (A, TVRD)]])
    sheet("vo_3", [[(A, VLAK), ("refs/or_1.jpg", (0, 41, 692, 560))], [(KE, None)]])
    sheet("vo_4", [[(D + n, None) for n in ("mato_idle.png", "veverica_a.png", "jez_a.png", "svist_a.png")]])


FLAT = "No perspective at all: straight vertical and horizontal lines, as in an architect's drawing. The same thin, soft outlines and the same light as the last picture of the reference sheet."
FACE1 = ("These are FACADES for a 3D game: the game glues each one on the front of a small mountain house. Each cell is completely filled, edge to edge, by ONE house front seen exactly from the front, perfectly flat, without perspective: the wall starts at the left edge and stops at the right edge, the ground line is the bottom edge, the edge of the roof is the top edge. "
         "Each front has ONE floor only: one door and two or three windows, all with their feet well above the bottom edge except the door. NO roof, NO sky, NO grass, NO neighbouring house, NO people. Straight vertical and horizontal lines. Flat neutral daylight without cast shadows.")
WALK = ("These are little WALKERS for a 3D game: the game shows the two drawings one after the other, so that the character walks. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. "
        "Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.")

G1, G2 = "Le château et les maisons", "La vie au bord de la rivière"
CARDS = [
    dict(g=G1, title="Le château d’Orava", file="or_hrad_src.png", kind=KC, ref="vo_1", attach="1 = le vrai château, 2 = le château en volume dans le jeu, 3 = le style de nos dessins de Košice.",
         prompt=eight("Photo 1 shows the real Orava Castle, Oravský hrad, Slovakia; picture 2 is our simple 3D model of it; the last picture is a sheet of drawings of our game. Draw parts of this castle as model sheets, to dress the 3D model: accuracy is more important than atmosphere.", [
             "the long front of the MIDDLE PALACE alone, very wide: old pale plaster with grey stone showing in places, rows of small windows with stone frames, no roof", "the front of the UPPER CASTLE alone, very wide: rougher grey and white stone, few tiny windows, no roof",
             "the front of the LOWER PALACE alone, very wide: white plaster, two rows of windows, no roof", "the GATE TOWER exactly from the front, whole: stone arch with a heavy wooden door, a coat of arms without letters, brown shingle roof",
             "the round BASTION of photo 1 exactly from the front, whole: pale walls, loopholes, pointed brown shingle roof", "the small CHAPEL TOWER exactly from the front, whole: white, clock, onion-shaped shingle roof",
             "one WINDOW of the castle alone, bigger: stone frame, iron grille", "a piece of the vertical grey limestone CLIFF under the castle, square, with cracks, small ledges and tufts of grass"], FLAT),
         check="les trois façades **bien plates et sans toit**, la porte et les tours **entières**, aucune lettre sur le blason."),
    dict(g=G1, title="Les maisons en rondins", file="or_drevenice_src.png", kind=KT, ref="vo_2", attach="de vraies maisons et églises en bois de la région.",
         prompt=six("The photos show real wooden houses and churches of the Orava and Liptov regions, in the north of Slovakia.", FACE1, [
             "dark brown log house, white lines between the logs, small white-framed windows with red geraniums, plank door", "honey yellow log house, dark red window frames, green door", "log house on a white stone base, carved wooden decorations around the windows, blue-grey door",
             "very old grey-brown log house, tiny windows, wide barn door of planks", "log house painted pale blue, white painted little flowers around the windows", "black-brown log house, white shutters, a bench and firewood stacked neatly against the wall"]),
         check="**un seul étage**, ni toit ni ciel, le mur **touche les quatre bords** de sa case."),
    dict(g=G2, title="Le train, le radeau et la prairie", file="or_veci_src.png", kind=KC, ref="vo_3", attach="1 = le petit train forestier, 2 = la rivière Orava, 3 = le style de nos dessins de Košice.",
         prompt=eight("Photo 1 shows the little forest railway of Orava, Slovakia, photo 2 the river Orava; the last picture is a sheet of drawings of our game. Draw these things for the river bank, the railway and the meadows.", [
             "a small red and cream local diesel RAILCAR, exactly from the side, whole, very wide", "the same railcar exactly from the front", "the red ENGINE of photo 1 with one open wooden coach, exactly from the side, very wide",
             "a wooden RAFT exactly from the side, whole: long logs tied together, benches, two RAFTSMEN, a badger and a fox in white shirts, dark waistcoats and black hats, each with a long pole",
             "a wooden HAY RACK of the mountains covered with hay, exactly from the front", "three colourful wooden BEEHIVES on a stand, exactly from the front", "a little wooden WELL with a shingle roof, exactly from the front", "a pile of cut spruce LOGS, seen from the end, held by two stakes"], FLAT),
         check="trains et radeau **bien de profil et entiers**, aucun texte sur le train."),
    dict(g=G2, title="Les gens de la montagne", file="or_chodci_src.png", kind=KC, ref="vo_4", attach="4 personnages de ton jeu d’aventure, pour le style.",
         prompt=f"""The reference sheet shows four characters of our games: same style, same proportions. Now draw four NEW characters WALKING, two drawings each. {REF}

{WALK}
Row 1:
1 a SHEPHERD, a big white sheepdog standing on two legs, embroidered white shirt, wide leather belt, small black hat, a stick with a carved handle, walking, left leg in front;
2 the same shepherd, walking, right leg in front;
3 a LYNX grandmother with a basket full of mushrooms and a red flowered headscarf, walking, left leg in front;
4 the same lynx, walking, right leg in front;
Row 2:
5 a RAFTSMAN, a badger with a white shirt, dark waistcoat, black hat and a long pole on his shoulder, walking, left leg in front;
6 the same raftsman, walking, right leg in front;
7 a young WILD BOAR hiker with a green backpack, short trousers and a walking map in his hand, walking, left leg in front;
8 the same boar, walking, right leg in front.
In the two drawings of the same character, everything is EXACTLY the same except the legs and the arms: same size, same head, same clothes.

{MAG}

{STYLE}""",
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite**, la perche **entière**."),
]
INTRO = """Zajko na výlete : Orava.

• 4 cartes, dans l'ordre d'utilité. Tu peux m'envoyer les images au fur et à mesure, le jeu marche déjà sans elles.
• Une conversation ChatGPT pour le château et les maisons (cartes 1 et 2), une pour le reste (3 et 4).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : ../zajko-rally/art/refs/CREDITS.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("orava", "Orava", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_orava.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_or.py`"); open(f, "w", encoding="utf-8").write(t)
