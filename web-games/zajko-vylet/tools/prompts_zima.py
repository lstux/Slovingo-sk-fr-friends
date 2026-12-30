#!/usr/bin/env python3
"""Prompts des personnages de Noël : art/refs/vz_*.jpg, art/PROMPTS_vianoce_postavy.md et la page de suivi.

    python3 tools/prompts_zima.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, P, REF, ROOT, STYLE, MAG, sheet  # noqa: E402

V, D = "../../zajko-vylet/art/sources/", "../../aventure/art/"


def refs():
    sheet("vz_1", [[(V + "vy_gab_andrea_src.png", None)]])
    sheet("vz_2", [[(V + "vy_hugo_lola_src.png", None)]])
    sheet("vz_3", [[(D + n, None) for n in ("mato_idle.png", "jez_a.png", "veverica_a.png", "bobor2_talk.png")]])
    sheet("vz_4", [[(D + n, None) for n in ("svist_a.png", "babka_a.png", "lisiak_a.png", "kozol_a.png")]])


WALK = ("These are little WALKERS for a 3D game: the game shows the two drawings one after the other, so that the character walks. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. "
        "Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.")
KEEP = """This is a MODEL SHEET for a 3D game, seen from the front, from the side, from the back and in three-quarter view. Redraw EXACTLY the same sheet, same image size and proportions (3:1, very wide): the same characters, in the same places, at the same size, in the same poses, looking in the same directions, cut at the same height at the bottom, on the same magenta background. The faces, the eyes, the fur colours and above all the outline of the heads and of the ears must not change at all. ONLY the clothes change, and they are the same in the four views of a character."""
SPOLU = "In the two drawings of the same character, everything is EXACTLY the same except the legs and the arms: same size, same head, same clothes."
G1, G2 = "La famille dans la voiture", "Les gens du marché"
CARDS = [
    dict(g=G1, title="Gab et Andrea en hiver", file="vz_gab_andrea_src.png", kind=KC, ref="vz_1", attach="la planche actuelle : ChatGPT doit la redessiner à l’identique, seuls les vêtements changent.",
         prompt=f"""{KEEP} {REF}

The new winter clothes:
row 1, GAB, the fox: a thick dark blue winter parka with a beige sheepskin collar and wooden buttons, and a red knitted scarf around the neck;
row 2, ANDREA, the hare: a warm forest green wool coat with long sleeves, a big cream white knitted scarf and cream mittens. No hat: her long ears stay free.

{MAG}

{STYLE}""",
         check="la planche a **la même forme très allongée**, chacun est **à la même place et à la même taille**, les oreilles et les visages n’ont **pas changé**, aucun bras nu."),
    dict(g=G1, title="Hugo et Lola en hiver", file="vz_hugo_lola_src.png", kind=KC, ref="vz_2", attach="la planche actuelle : ChatGPT doit la redessiner à l’identique, seuls les vêtements changent.",
         prompt=f"""{KEEP} {REF}

The new winter clothes:
row 1, HUGO, the little fox: a puffy orange winter jacket, long sleeves, zipped up, a blue and white striped scarf, and the SAME red cap, exactly the same shape, but in thick knitted wool;
row 2, LOLA, the little hare: a puffy sunny yellow winter jacket, long sleeves, a white fluffy collar, a sky blue scarf and sky blue mittens. No hat: her long ears stay free.

{MAG}

{STYLE}""",
         check="**mêmes places, mêmes tailles, mêmes visages**, la casquette de Hugo garde **la même forme**, aucun bras nu."),
    dict(g=G2, title="Nos passants, bien couverts", file="vz_chodci_src.png", kind=KC, ref="vz_3", attach="Maťo, le hérisson, l’écureuil et le castor de ton jeu d’aventure.",
         prompt=f"""The reference sheet shows four characters of our games. Draw THE SAME four characters WALKING in the snow of a Christmas market, dressed for winter, two drawings each. Same faces, same fur, same proportions, only the clothes are new. {REF}

{WALK}
Row 1:
1 the big BEAR in a long red checked wool coat, a green scarf and a fur hat, carrying a small Christmas tree wrapped in a net on his shoulder, walking, left leg in front;
2 the same bear, walking, right leg in front;
3 the HEDGEHOG with glasses and moustache in a brown winter coat, a striped scarf and mittens, a flat wool cap, holding a lit lantern, walking, left leg in front;
4 the same hedgehog, walking, right leg in front;
Row 2:
5 the SQUIRREL mother in a teal down jacket, a white knitted hat with a pompom and boots, carrying two wrapped presents, walking, left leg in front;
6 the same squirrel, walking, right leg in front;
7 the BEAVER in thick blue winter work clothes, a hat with ear flaps and big gloves, a wide wooden snow shovel on his shoulder, walking, left leg in front;
8 the same beaver, walking, right leg in front.
{SPOLU}

{MAG}

{STYLE}""",
         check="on **reconnaît** bien les quatre, les deux dessins d’un même personnage sont **identiques sauf les jambes et les bras**, tous **de profil vers la droite**, sapin et pelle **entiers**."),
    dict(g=G2, title="Les nouveaux de Noël", file="vz_vianoce_src.png", kind=KC, ref="vz_4", attach="4 personnages de ton jeu d’aventure, pour le style.",
         prompt=f"""The reference sheet shows four characters of our games: same style, same proportions. Now draw four NEW characters WALKING at a Slovak Christmas market, two drawings each. {REF}

{WALK}
Row 1:
1 MIKULÁŠ, the Slovak Saint Nicholas, a tall white goat with a long beard, a long red and white bishop's coat, a tall red hat with a golden cross, a golden crook, a sack of presents, walking, left leg in front;
2 the same Mikuláš, walking, right leg in front;
3 a CAROL SINGER, a young lynx in a thick white sheepskin coat with embroidered edges and a black fur hat, holding up a big golden paper star on a stick, singing, walking, left leg in front;
4 the same singer, walking, right leg in front;
Row 2:
5 a GRANDMOTHER, a small grey mouse in a long dark winter coat and a flowered Slovak headscarf, carrying a basket of gingerbread hearts, walking, left leg in front;
6 the same grandmother, walking, right leg in front;
7 a CHILD, a little brown bear cub in a turquoise snowsuit and a red hat with a pompom, pulling a small wooden sledge on a rope, walking, left leg in front;
8 the same child, walking, right leg in front.
{SPOLU}

{MAG}

{STYLE}""",
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite**, étoile, crosse et luge **entières**, aucune lettre sur les cœurs en pain d’épices."),
]
INTRO = """Zajko na výlete : les personnages de Noël.

• 4 cartes, dans l'ordre d'utilité. Tu peux m'envoyer les images au fur et à mesure.
• Cartes 1 et 2 : la famille dans la voiture. ChatGPT doit redessiner la planche à l'identique, seuls les vêtements changent. S'il bouge les personnages, redemande-lui « same sheet, same places ».
• Cartes 3 et 4 : les passants du marché, dans une autre conversation.
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Aucun texte dans les images."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("vianoce_postavy", "Košice à Noël : les personnages", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_vianoce_postavy.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_zima.py`"); open(f, "w", encoding="utf-8").write(t)
