#!/usr/bin/env python3
"""Prompts des images de Trenčín : art/refs/vt_*.jpg, art/PROMPTS_trencin.md et la page de suivi.

    python3 tools/prompts_tn.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, P, REF, ROOT, STYLE, MAG, sheet  # noqa: E402
from prompts_ke import eight  # noqa: E402

A, B, V, D = "refs/bo_1.jpg", "refs/bo_2.jpg", "../../zajko-vylet/art/", "../../aventure/art/"
HRAD, SYN, VEZA = (0, 41, 692, 560), (898, 40, 1448, 453), (1459, 40, 1598, 453)
KE = V + "sources/ke_pamiatky_src.png"


def refs():
    sheet("vt_1", [[(A, HRAD), (V + "refs/hra_tn.jpg", None)], [(KE, None)]])
    sheet("vt_2", [[(B, SYN), (B, VEZA)], [(KE, None)]])
    sheet("vt_3", [[(D + n, None) for n in ("mato_idle.png", "veverica_a.png", "jez_a.png", "svist_a.png")]])


FLAT = "No perspective at all: straight vertical and horizontal lines, as in an architect's drawing. The same thin, soft outlines and the same light as the last picture of the reference sheet."
WALK = ("These are little WALKERS for a 3D game: the game shows the two drawings one after the other, so that the character walks. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. "
        "Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.")
G1, G2 = "Le château et la ville", "Les gens de Trenčín"
CARDS = [
    dict(g=G1, title="Le château de Trenčín", file="tn_hrad_src.png", kind=KC, ref="vt_1", attach="1 = le vrai château, 2 = le château en volume dans le jeu, 3 = le style de nos dessins de Košice.",
         prompt=eight("Photo 1 shows the real Trenčín Castle, Trenčiansky hrad, Slovakia; picture 2 is our simple 3D model of it; the last picture is a sheet of drawings of our game. Draw parts of this castle as model sheets, to dress the 3D model: accuracy is more important than atmosphere.", [
             "the front of the WHITE PALACE of photo 1 alone, wide: pale plaster, two rows of small windows with stone frames, a little oriel in the middle, no roof", "the front of the OLD PALACE on the left of photo 1 alone, wide: worn ochre and pink plaster with stone showing, few windows, a decorated frieze with small arches at the top, no roof",
             "a piece of the ruined RAMPART on the right of photo 1, wide: pale grey rough stone, two empty openings, straight top and bottom", "one face of the great TOWER of photo 1 alone, tall: pale plaster on stone, two small windows, no gallery, no roof",
             "one side of the dark wooden GALLERY at the top of the tower, wide: posts, braces and planks, almost black brown, no roof", "the small covered GALLERY between the two palaces, wide: white wall with four round-arched windows",
             "a castle GATE exactly from the front, whole: stone arch, open passage in magenta, small brown roof, a coat of arms without letters", "one WINDOW of the castle alone, bigger: carved stone frame, small panes"], FLAT),
         check="les façades **bien plates et sans toit**, la grande tour **sans sa galerie** (elle est à part), le passage de la porte **rempli de magenta**."),
    dict(g=G1, title="La synagogue, la tour et la place", file="tn_mesto_src.png", kind=KC, ref="vt_2", attach="1 = la synagogue (et une tour des piaristes derrière), 2 = la tour de ville, 3 = le style de nos dessins de Košice.",
         prompt=eight("Photo 1 shows the synagogue of Trenčín, Slovakia, with a yellow tower of the Piarist church behind it; photo 2 the town tower, Mestská veža; the last picture is a sheet of drawings of our game. Draw these monuments as model sheets, to dress our 3D models: accuracy is more important than atmosphere.", [
             "the front wall of the SYNAGOGUE alone, wide: pale grey, five pointed arches at the ground floor, a row of tall windows above, stepped top, WITHOUT the domes", "one corner TURRET of the synagogue without its dome, tall: pale grey, a dark red door, carved lines",
             "one arched WINDOW of the round drum under the big dome, with a piece of pale wall around it", "the lower part of the TOWN TOWER of photo 2, square, exactly from the front: white, big stone arch with the open passage in magenta",
             "the top of the TOWN TOWER exactly from the front, whole: white octagon, clock without numbers, iron balcony, small dark cap", "one face of the yellow PIARIST TOWER, tall: ochre plaster, white pilasters, tall window with a rounded top, round clock without numbers, without its black onion roof",
             "a baroque PLAGUE COLUMN exactly from the front, whole: twisted stone column with four small saints at the foot and a golden statue on top", "a bronze green VODNÍK, the Slovak water spirit, exactly from the front, whole: long coat dripping with water, flat hat, friendly smile, sitting on a rock"], FLAT),
         check="la synagogue **sans ses coupoles** et la tour jaune **sans son bulbe** (ils sont déjà en volume), les passages **remplis de magenta**, aucune lettre ni chiffre."),
    dict(g=G2, title="Les passants de Trenčín", file="tn_chodci_src.png", kind=KC, ref="vt_3", attach="4 personnages de ton jeu d’aventure, pour le style.",
         prompt=f"""The reference sheet shows four characters of our games: same style, same proportions. Now draw four NEW characters WALKING, two drawings each. {REF}

{WALK}
Row 1:
1 a ROMAN LEGIONARY, a tortoise standing on two legs, red tunic, shiny helmet with a red crest, sandals, his own shell as armour, a rolled map under his arm, walking, left leg in front;
2 the same legionary, walking, right leg in front;
3 a MEDIEVAL LADY, a white goose in a long green and gold dress with a small veil, carrying a red rose, walking, left foot in front;
4 the same lady, walking, right foot in front;
Row 2:
5 a VODNÍK, a friendly green frog in a long wet blue-green coat with a flat hat with ribbons, a small covered porcelain cup in his hand, walking, left leg in front;
6 the same vodník, walking, right leg in front;
7 a CASTLE GUIDE, a tall owl with round glasses, a red waistcoat, a bunch of big old keys and a small closed umbrella held up, walking, left leg in front;
8 the same guide, walking, right leg in front.
In the two drawings of the same character, everything is EXACTLY the same except the legs and the arms: same size, same head, same clothes.

{MAG}

{STYLE}""",
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite**, casque et parapluie **entiers**."),
]
INTRO = """Zajko na výlete : Trenčín.

• 3 cartes, dans l'ordre d'utilité. Tu peux m'envoyer les images au fur et à mesure, le jeu marche déjà sans elles.
• Une conversation ChatGPT pour le château et la ville (cartes 1 et 2), une autre pour les passants (3).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : ../zajko-rally/art/refs/CREDITS.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("trencin", "Trenčín", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_trencin.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_tn.py`"); open(f, "w", encoding="utf-8").write(t)
