#!/usr/bin/env python3
"""Prompts des images de Bojnice : art/refs/vbo_*.jpg, art/PROMPTS_bojnice.md et la page de suivi.

    python3 tools/prompts_bo.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, P, REF, ROOT, STYLE, MAG, sheet  # noqa: E402
from prompts_ke import eight  # noqa: E402

A, B, V, D = "refs/bo_1.jpg", "refs/bo_2.jpg", "../../zajko-vylet/art/", "../../aventure/art/"
ZAMOK, LIPA, ETANG = (704, 41, 1486, 560), (1291, 498, 1598, 908), (0, 952, 279, 1170)
KE = V + "sources/ke_pamiatky_src.png"


def refs():
    sheet("vbo_1", [[(A, ZAMOK), (V + "refs/hra_bo.jpg", None)], [(B, ETANG), (KE, None)]])
    sheet("vbo_2", [[(B, LIPA), (V + "refs/hra_bo.jpg", None)], [(D + n, None) for n in ("svist_a.png", "jez_a.png")]])
    sheet("vbo_3", [[(D + n, None) for n in ("mato_idle.png", "veverica_a.png", "jez_a.png", "svist_a.png")]])


FLAT = "No perspective at all: straight vertical and horizontal lines, as in an architect's drawing. The same thin, soft outlines and the same light as the last picture of the reference sheet."
WALK = ("These are little WALKERS for a 3D game: the game shows the two drawings one after the other, so that the character walks. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. "
        "Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.")
G1, G2 = "Le château, le zoo et la ville", "Les gens de Bojnice"
CARDS = [
    dict(g=G1, title="Le château de Bojnice", file="bo_zamok_src.png", kind=KC, ref="vbo_1", attach="1 = le vrai château vu du parc, 2 = le château en volume dans le jeu, 3 = le vrai château vu de l’étang, 4 = le style de nos dessins de Košice.",
         prompt=eight("Photos 1 and 3 show the real Bojnice Castle, Bojnický zámok, Slovakia; picture 2 is our simple 3D model of it; the last picture is a sheet of drawings of our game. Draw parts of this castle as model sheets, to dress the 3D model: accuracy is more important than atmosphere.", [
             "the front of a LOW OUTER WING of the castle alone, wide: warm pale stone, one row of small windows with stone frames, a frieze of small round arches at the top, no roof", "the front of the PALACE alone, wide: pale pink beige plaster, three rows of windows, a stone balcony in the middle, a frieze of small arches at the top, no roof",
             "the end wall of the CHAPEL alone, tall: pale stone, one huge pointed gothic window with coloured glass and fine stone lines, steep gable, no roof", "one ROUND TOWER exactly from the front, tall, WITHOUT its roof: pale stone, small windows, a wider ring on small arches near the top",
             "the pointed ROOF of a round tower exactly from the front, tall: turquoise green old copper, thin lines, a small golden ball and spike on top", "one face of the square CRENELLATED TOWER, tall: pale stone, two rows of twin windows, battlements at the top",
             "the castle GATE exactly from the front, whole: stone arch, open passage in magenta, a coat of arms without letters above, two small lanterns", "one arched WINDOW of the castle alone, bigger: twin gothic window with a thin column in the middle, small panes, carved stone frame"], FLAT),
         check="les façades **bien plates et sans toit**, la tour ronde **sans son toit** (il est à part), le passage de la porte **rempli de magenta**."),
    dict(g=G1, title="Le tilleul, le zoo et l’étang", file="bo_zoo_src.png", kind=KC, ref="vbo_2", attach="1 = le vrai tilleul du roi Mathias, 2 = notre jeu, puis 2 personnages de ton jeu d’aventure, pour le style.",
         prompt=eight("Photo 1 shows the more than 700 years old lime tree of King Matthias in Bojnice, Slovakia; picture 2 is our game; the other pictures are characters of our games, for the style. Draw things for the castle park and the zoo: friendly REAL animals on four legs, without clothes, in the same drawing style as the characters.", [
             "the OLD LIME TREE of photo 1 alone, whole: very thick, cracked trunk with iron bands, big round green crown, no fence", "an ELEPHANT, whole, from the side, trunk raised, small tusks",
             "a GIRAFFE, whole, from the side, neck up, a leaf in its mouth", "a LION, whole, from the side, sitting proudly, big mane",
             "a pink FLAMINGO, whole, from the side, standing on one leg", "a white SWAN, whole, from the side, floating, cut flat exactly at the water line, no water drawn",
             "the wooden ENTRANCE ARCH of a zoo exactly from the front, whole: two thick posts, a big empty green board without letters, two carved parrots, open passage in magenta", "a cotton candy and ice cream STALL exactly from the front, whole: red and white striped roof, empty board without letters"], "Every subject is whole, with a margin all around, and stands on an invisible flat ground: no grass, no shadow. The same thin, soft outlines and the same light as our characters."),
         check="chaque animal **entier et de profil**, le cygne **coupé net à la ligne d’eau**, le passage de l’entrée **rempli de magenta**, aucune lettre."),
    dict(g=G2, title="Les passants de Bojnice", file="bo_chodci_src.png", kind=KC, ref="vbo_3", attach="4 personnages de ton jeu d’aventure, pour le style.",
         prompt=f"""The reference sheet shows four characters of our games: same style, same proportions. Now draw four NEW characters WALKING, two drawings each. {REF}

{WALK}
Row 1:
1 a friendly castle GHOST LADY, a white ermine in a long pale blue old dress with a lace collar, a lit candle in her hand, not scary at all, walking, left foot in front;
2 the same lady, walking, right foot in front;
3 KING MATTHIAS, a proud raven with a golden crown, a red velvet cape with white fur, a small lime tree branch in his hand, walking, left leg in front;
4 the same king, walking, right leg in front;
Row 2:
5 a ZOO KEEPER, a sturdy badger in green dungarees and rubber boots, carrying a bucket full of apples, walking, left leg in front;
6 the same keeper, walking, right leg in front;
7 a SPA GUEST, a happy otter in a white bathrobe and slippers, a yellow towel around the neck, holding a small spa cup, walking, left leg in front;
8 the same guest, walking, right leg in front.
In the two drawings of the same character, everything is EXACTLY the same except the legs and the arms: same size, same head, same clothes.

{MAG}

{STYLE}""",
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite**, couronne et bougie **entières**."),
]
INTRO = """Zajko na výlete : Bojnice.

• 3 cartes, dans l'ordre d'utilité. Tu peux m'envoyer les images au fur et à mesure, le jeu marche déjà sans elles.
• Une conversation ChatGPT pour le château et le zoo (cartes 1 et 2), une autre pour les passants (3).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : ../zajko-rally/art/refs/CREDITS.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("bojnice", "Bojnice", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_bojnice.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_bo.py`"); open(f, "w", encoding="utf-8").write(t)
