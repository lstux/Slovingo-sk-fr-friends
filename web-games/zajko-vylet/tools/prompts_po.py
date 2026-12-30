#!/usr/bin/env python3
"""Prompts des images de Prešov : art/refs/vpo_*.jpg, art/PROMPTS_presov.md et la page de suivi.

    python3 tools/prompts_po.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, P, REF, ROOT, STYLE, MAG, sheet  # noqa: E402
from prompts_ke import eight  # noqa: E402

V, D = "../../zajko-vylet/art/", "../../aventure/art/"
F = lambda n: (V + f"refs/po_{n}.jpg", None)
KE, HRA = (V + "sources/ke_pamiatky_src.png", None), (V + "refs/hra_po.jpg", None)


def refs():
    sheet("vpo_1", [[F("rakoci"), F("synagoga")], [F("dom"), F("brana"), KE]])
    sheet("vpo_2", [[F("neptun"), F("dom"), HRA], [(D + n, None) for n in ("svist_a.png", "jez_a.png")]])
    sheet("vpo_4", [[(V + "sources/po_chodci_src.png", (768, 60, 1120, 510)), (V + "sources/po_chodci_src.png", (768, 520, 1120, 1024))]])
    sheet("vpo_3", [[(D + n, None) for n in ("mato_idle.png", "veverica_a.png", "jez_a.png", "svist_a.png")]])


FLAT = "No perspective at all: straight vertical and horizontal lines, as in an architect's drawing. The same thin, soft outlines and the same light as the last picture of the reference sheet."
WALK = ("These are little WALKERS for a 3D game: the game shows the two drawings one after the other, so that the character walks. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. "
        "Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.")
G1, G2 = "La ville", "Les gens de Prešov"
CARDS = [
    dict(g=G1, title="Les façades de Prešov", file="po_mesto_src.png", kind=KC, ref="vpo_1", attach="1 = le palais Rákoczi, 2 = la synagogue, 3 = la cathédrale, 4 = la porte Saint-Florian, 5 = le style de nos dessins de Košice.",
         prompt=eight("Photos 1 to 4 show real monuments of Prešov, Slovakia: 1 the Rákoczi Palace, 2 the synagogue, 3 the cathedral of Saint Nicholas, 4 the gate of Saint Florian. The last picture is a sheet of drawings of our game. Draw parts of these monuments as model sheets, to dress 3D models: accuracy is more important than atmosphere.", [
             "the RÁKOCZI PALACE of photo 1 alone, the white part in the middle, exactly from the front, wide: ground floor with an arched wooden door and small windows, first floor with three stone bay windows on brackets under small red roofs, cream white plaster; stop at the red cornice, WITHOUT the arcades and the crest above", "the CREST of the same palace alone, very wide and low: a row of narrow blind stone arches between two red cornices, and above them the row of small stone vases joined by curves, beige stone",
             "the SYNAGOGUE of photo 2 exactly from the front, whole, wide: pale cream walls, ochre yellow frames, white lace trim, a round rose window, the curved gable with its small round top, no fence, no tree, no roof behind", "one face of the CATHEDRAL TOWER of photo 3, tall, only the white part under the brown gallery: a round clock at the top, narrow pointed windows, thin stone bands, stone corners",
             "the big south PORCH of the cathedral of photo 3 exactly from the front, tall: gold beige stone corners, a very tall pointed gothic window, a carved door with a pointed arch below, no roof", "the GATE OF SAINT FLORIAN of photo 4 exactly from the front, whole: pale yellow plaster with horizontal grooves, a wide low arch, two small windows, the painted medallion of Saint Florian pouring water on a small fire, the curved gable with two white spirals and red vases; the band under the medallion stays empty, without letters; open passage in magenta",
             "one arched WINDOW of the synagogue alone, bigger: ochre frame, dark glass with small panes", "one stone BAY WINDOW of the Rákoczi Palace alone, bigger: three narrow arches, carved stone, small red tiled roof, carved bracket below"], FLAT),
         check="les façades **bien plates**, le palais **sans sa crête** (elle est à part), le passage de la porte **rempli de magenta**, aucune lettre."),
    dict(g=G1, title="Neptune, l’ange et Preško", file="po_sochy_src.png", kind=KC, ref="vpo_2", attach="1 = la vraie fontaine de Neptune, 2 = l’ange de bronze devant la cathédrale, 3 = notre jeu, puis 2 personnages de ton jeu d’aventure, pour le style.",
         prompt=eight("Photo 1 shows the fountain of Neptune in Prešov, Slovakia; photo 2 shows a bronze angel with a child in front of the cathedral; picture 3 is our game; the other pictures are characters of our games, for the style. Draw statues and small things for the main square of the town, in the same drawing style as the characters.", [
             "the stone statue of NEPTUNE of photo 1 alone, whole, WITHOUT the rock and the basin: crown, beard, cloth around the hips, golden trident in his hand, pale grey stone", "the bronze ANGEL of photo 2 alone, whole, without the round base: long dress, big wings, a small child in front of her, blue green old bronze",
             "a HORSE MADE OF FLOWERS, whole, from the side, standing on four legs: a garden sculpture completely covered with pink, yellow, white and red flowers, mane and tail of green leaves", "a baroque COLUMN of the Virgin Mary, tall and whole: stone base with small statues of saints, thin column, a statue with a golden crown of stars on top",
             "a small wooden market STALL for SALT exactly from the front, whole: shingle roof, white linen bags and small wooden buckets full of white salt, an empty board without letters", "a red and white TROLLEYBUS, whole, exactly from the side, driving to the right: modern city bus with two long poles on the roof, empty destination board, dark windows, no letters",
             "a big water lily FOUNTAIN from the side, whole: an open pale pink stone flower with a small jet of water in the middle", "a street FLOWER TOWER, tall and whole: a metal frame covered with red and purple hanging flowers"], "Every subject is whole, with a margin all around, and stands on an invisible flat ground: no grass, no shadow. The same thin, soft outlines and the same light as our characters."),
         check="Neptune **sans son rocher**, trident **entier**, le trolleybus **bien de profil** avec ses deux perches entières, aucune lettre."),
    dict(g=G2, title="Les passants de Prešov", file="po_chodci_src.png", kind=KC, ref="vpo_3", attach="4 personnages de ton jeu d’aventure, pour le style.",
         prompt=f"""The reference sheet shows four characters of our games: same style, same proportions. Now draw four NEW characters WALKING, two drawings each. {REF}

{WALK}
Row 1:
1 a HORSE KEEPER, a cheerful brown horse walking on two legs, with a felt hat, a white linen shirt, a dark embroidered waistcoat and high boots, a coiled rope on the shoulder, left leg in front;
2 the same horse keeper, walking, right leg in front;
3 a SALT SELLER, a mole in a grey work shirt, a leather apron and an old miner's lamp on the hat, carrying a white bag of salt on the back, walking, left leg in front;
4 the same salt seller, walking, right leg in front;
Row 2:
5 an old time FIREMAN, a sturdy dog with a shiny brass helmet and a dark blue uniform with brass buttons, a rolled hose on the shoulder, walking, left leg in front;
6 the same fireman, walking, right leg in front;
7 a THEATRE ACTRESS, an elegant magpie in a long dark red evening dress with a feather boa, holding a theatre mask on a stick, walking, left leg in front;
8 the same actress, walking, right leg in front.
In the two drawings of the same character, everything is EXACTLY the same except the legs and the arms: same size, same head, same clothes.

{MAG}

{STYLE}""",
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite**, casque et masque **entiers**."),
    dict(g=G2, title="Deux pas à refaire : la taupe et la pie", file="po_kroky_src.png", kind=KC, ref="vpo_4", attach="tes deux dessins de la taupe et de la pie.",
         prompt=f"""The reference sheet shows two WALKERS of our 3D game, a mole selling salt and an elegant magpie: the game shows two drawings one after the other, so that the character walks. The first drawing (a big step, legs wide apart) is already perfect. We need the SECOND drawing of the step. {REF}

One image in 3:2 landscape format (1536x1024 pixels), a grid of 2 columns x 1 row of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.
1 the same mole in the middle of a step: standing on ONE straight leg under the body, the OTHER leg bent behind, its foot lifted off the ground;
2 the same magpie in the middle of a step: the red dress falls almost straight down, ONE shoe flat on the ground under the body, the OTHER shoe lifted behind.
The legs must be clearly CLOSE TOGETHER, not wide apart. Everything else is EXACTLY the same as in the reference: same size, same head, same clothes, same bag, same mask.

{MAG}

{STYLE}""",
         check="les jambes **serrées**, un pied **levé derrière** ; tout le reste identique."),
]
INTRO = """Zajko na výlete : Prešov.

• 4 cartes ; les 3 premières sont déjà dans le jeu, il ne reste que la 4.
• Une conversation ChatGPT pour la ville (cartes 1 et 2), une autre pour les passants (3 et 4).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : art/refs/CREDITS_presov.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("presov", "Prešov", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_presov.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_po.py`"); open(f, "w", encoding="utf-8").write(t)
