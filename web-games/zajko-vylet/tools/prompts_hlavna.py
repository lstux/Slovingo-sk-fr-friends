#!/usr/bin/env python3
"""Prompts des vraies facades de la Hlavna de Kosice, autour de la cathedrale : art/refs/vh_*.jpg, art/PROMPTS_hlavna.md et la page de suivi.

    python3 tools/prompts_hlavna.py [page.html]

Les modeles art/refs/ke_hl_*.jpg sont des photos redressees (vues de face, a l'echelle de la parcelle du jeu) : credits dans art/refs/CREDITS_hlavna.md.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, sheet  # noqa: E402

V = "../../zajko-vylet/art/"


def refs():
    for i in (1, 2, 3):
        sheet(f"vh_{i}", [[(V + f"refs/ke_hl_{i}.jpg", None)], [(V + "sources/ke_hlavna_src.png", None), (V + "sources/vy_mesto_src.png", None)]])


def front(where, cells):
    return (f"Picture 1 of the attached sheet shows {len(cells)} REAL house fronts of the main street of Košice, Slovakia: photos that were straightened and placed on a magenta background. Pictures 2 and 3 are drawings of our game: ONLY for the drawing style. Do not copy the numbers of the sheet.\n\n"
            f"REDRAW picture 1 alone in our style, as one image in 3:2 landscape format (1536x1024 pixels): the same {len(cells)} house fronts, each at the SAME PLACE, with the SAME WIDTH and the SAME HEIGHT as in picture 1, on the same flat pure magenta background (#FF00FF). {where}\n"
            "Fidelity is the most important thing: people who live in this town must recognise every house. Keep the true wall colours, the exact number of windows and their positions, the storeys, the balconies, the cornices and the ornaments.\n"
            + "\n".join(f"{i} {c}{';' if i < len(cells) else '.'}" for i, c in enumerate(cells, 1)) +
            "\n\nREMOVE everything that is not the house: people, bicycles, street lamps, tables, chairs, parasols, plants on the pavement, tree branches, flags, posters, cables, gutters, and the slices of the neighbouring houses at the edges. Where something hides the ground floor, complete it with shop windows and doors that match the house. The sign boards stay, but EMPTY: no letters, no logo.\n"
            "Each front is a perfect RECTANGLE seen exactly from the front, perfectly flat, without perspective: straight vertical sides, the ground line is the bottom edge, the top of the cornice is the top edge. No roof, no sky, no pavement, no shadow on the magenta. The fronts do not touch each other. Clean, fresh plaster, without cracks or stains. Flat neutral daylight, no sunlight direction. Do not use magenta on the houses.\n\n"
            "Style: the same classic 2D hand-drawn animated-film style as pictures 2 and 3 (not a photo): warm colours, simple painted shapes, thin soft outlines. No text, no letters, no numbers, no logos, no watermark.")


G = "La Hlavná, autour de la cathédrale"
CHK = "les façades **à la même place et de la même taille** que sur le modèle, de vrais **rectangles** bien droits, le bon **nombre de fenêtres**, enseignes **vides**, fond magenta uni."
CARDS = [
    dict(g=G, title="Vitézov dvor et les maisons basses (n° 40, 32, 37, 35)", file="ke_hl1_src.png", kind="4 façades, fond magenta", ref="vh_1", attach="en haut = le modèle à redessiner, en bas = le style de nos façades.",
         prompt=front("One wide front at the top, three smaller ones below.", [
             "top: a wide DARK RED front, ten pointed gothic windows with carved beige stone frames, a stone balcony in the middle above a pointed gothic gate, a carved band under the roof, shop windows with pale stone frames",
             "bottom left: a low BEIGE front, white ground floor; upstairs one window at the left, one small dark plaque, two narrow windows together at the right, curved plaster ornaments above the windows, tall ornamented panels on the wall",
             "bottom centre: a small PALE GREY front, two windows upstairs with garlands and carved panels, an oval painted medallion of a mother with a child between them, white ground floor",
             "bottom right: an OLIVE YELLOW and cream front, four windows upstairs with small curved pediments, a recess in the middle with a flowered iron balcony, ground floor with yellow stone blocks, a wooden door in the middle and one big arched shop window on each side"]), check=CHK),
    dict(g=G, title="Côté ouest (n° 30, 34, 36, 42)", file="ke_hl2_src.png", kind="4 façades, fond magenta", ref="vh_2", attach="en haut = le modèle à redessiner, en bas = le style de nos façades. Même conversation que la première.",
         prompt=front("Two fronts at the top, two at the bottom.", [
             "top left: a plain CREAM WHITE front with three storeys, five windows on each upper floor (two together at the left, then three single ones), flat plaster strips between them, a stone framed door in the ground floor",
             "top right: a pale GREY BEIGE front with three storeys, four window places on each upper floor (one of them is walled up), curved pediments on the top floor, triangular ones below, two iron balconies with flowers, a pale yellow ground floor with dark red wooden shop windows",
             "bottom left: a narrow OCHRE YELLOW front with three storeys, three windows on each upper floor, flat pilasters, three round holes under the roof, small round ornaments above the top windows, a brighter yellow ground floor with three arched openings",
             "bottom right: a wide MINT GREEN and white front with three storeys, seven windows on each upper floor in groups of two, three and two, white stone corners, a small triangular pediment in the middle, white balustrades under the first floor windows; the big red parasols hide the ground floor: draw a white ground floor with a wooden door and wide dark wooden shop windows"]), check=CHK),
    dict(g=G, title="Côté est et la cukráreň (n° 31, 33, 44, 41)", file="ke_hl3_src.png", kind="4 façades, fond magenta", ref="vh_3", attach="en haut = le modèle à redessiner, en bas = le style de nos façades. Même conversation que la première.",
         prompt=front("Two fronts at the top, two at the bottom.", [
             "top left: a wide PALE PINK and white front with three storeys, seven windows on each upper floor, white rough stone corners, a dark iron balcony at the left and at the right of the top floor, a small flowered balcony in the middle of the first floor, a cream ground floor with wooden shop windows, a wooden door and a red awning",
             "top right: a very narrow SKY BLUE front with three storeys, on each upper floor one big arched window between two thin arched ones, white capitals and small round garlands, a wooden shop front",
             "bottom left: a TERRACOTTA PINK front with three storeys, six small arched windows in pairs on the top floor, three tall windows with an iron balcony along the whole first floor, cream stone corners, a dark red pastry shop front with white curtains",
             "bottom right: a wide LIGHT BROWN front with three storeys, four wide white windows on each upper floor, triangular pediments and dark blue frames on the first floor, a carved band between the floors, dark red wooden shop windows and doors, a small white awning"]), check=CHK),
]
INTRO = """Les vraies façades de la Hlavná, autour de la cathédrale de Košice : premier essai, 12 maisons.

• 3 images, dans la même conversation ChatGPT, dans l'ordre.
• Joins l'image de référence de chaque carte : le bouton « Ouvrir la référence » l'affiche en entier. En haut, c'est la vraie rue, photos redressées maison par maison ; en bas, notre style.
• Si une façade n'a pas le bon nombre de fenêtres ou change de taille, dis-lui simplement : « same layout as picture 1, keep every window ».
• Aucun texte dans les images : les enseignes restent vides.
• Photos : Ladislav Luppa, Wikimedia Commons, CC BY-SA 4.0 (détail dans art/refs/CREDITS_hlavna.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("hlavna", "Košice, la Hlavná", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_hlavna.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_hlavna.py`"); open(f, "w", encoding="utf-8").write(t)
