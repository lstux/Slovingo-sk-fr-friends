#!/usr/bin/env python3
"""Deuxieme lot de vraies facades de la Hlavna (n° 26 a 63) : art/refs/vh_4..8.jpg, art/PROMPTS_hlavna2.md et la page de suivi.

    python3 tools/prompts_hlavna2.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, sheet  # noqa: E402
from prompts_hlavna import V, front  # noqa: E402

TOPS = " EXCEPTION for {}: the parts that stick out above the cornice stay, cut out cleanly: directly behind them there is only flat magenta, no sky."
G1, G2 = "Les 4 images importantes", "En plus, si tu as le courage"
CHK = "les façades **à la même place et de la même taille** que sur le modèle, bien droites, le bon **nombre de fenêtres**, enseignes **vides**, fond magenta uni."


def fr(where, cells, tops=None):
    t = front(where, cells); a = "No roof, no sky, no pavement"
    assert a in t
    return t.replace(a, (TOPS.format(tops).strip() + " " if tops else "") + a)


def refs():
    for i in range(4, 9):
        sheet(f"vh_{i}", [[(V + f"refs/ke_hl_{i}.jpg", None)], [(V + "sources/ke_hl1_src.png", None), (V + "sources/ke_hl3_src.png", None)]])


ATT = "en haut = le modèle à redessiner, en bas = tes façades du premier lot, pour garder le même style."
CARDS = [
    dict(g=G1, title="Le grand palais vert et l’archevêché (n° 26, 38, 28)", file="ke_hl4_src.png", kind="4 façades, fond magenta", ref="vh_4", attach=ATT,
         prompt=fr("Two fronts at the top, two at the bottom.", [
             "top left: a very wide PALE MINT GREEN palace with three storeys, on each upper floor thirteen windows: three pairs, one single window in the middle, three pairs; tall flat pilasters with rich white capitals, carved panels between the floors, a stone balcony in the middle of the first floor; the big parasols hide the ground floor: draw a pale green ground floor with dark green shop windows and a door in the middle",
             "top right: a narrow SALMON ORANGE front with three storeys; a tree hides its right half: it is symmetrical, so draw two windows on each upper floor, a carved shell above the first floor windows, a carved band under the roof, a dark wooden shop front at the bottom",
             "bottom left: a very wide and low PALE PINK front with two storeys, eight tall windows with rounded tops upstairs, white pilasters with small capitals, an arched wooden gate between two stone columns under a black iron balcony (under the fifth window), small windows in cream frames on the ground floor",
             "bottom right: a PALE PINK front with two storeys, three tall windows with rounded tops upstairs, white pilasters, three wide arched openings with dark brown wood on the ground floor, an empty sign board"]), check=CHK),
    dict(g=G1, title="L’ancien hôtel de ville et le palais rose (n° 59, 61, 46, 48)", file="ke_hl5_src.png", kind="4 façades, fond magenta", ref="vh_5", attach=ATT + " Même conversation que la première.",
         prompt=fr("Two fronts at the top, two at the bottom.", [
             "top left: the old TOWN HALL, wide, warm yellow and cream, two storeys: seven red brown windows upstairs between flat pilasters with carved capitals and panels, a long iron balcony full of pink flowers carried by white columns, a dark arched passage in the middle, three arched windows on each side; above the cornice a big triangular pediment with a coat of arms, a stone balustrade, six standing statues and vases",
             "top right: a CREAM front with brown stone ornaments, three storeys, four windows on each upper floor with curved pediments, a small balcony at the left and one at the right on the top floor, a long balcony in the middle of the first floor, statues of women between the windows, a brown ground floor with four arched dark green doors and shop windows",
             "bottom left: an OCHRE YELLOW front with two storeys, four red brown windows upstairs with small triangular pediments on brick red panels, an arched passage at the left of the ground floor, a red brown wooden shop front at the right; above the cornice a carved gable at the left and three small ornaments on a low wall",
             "bottom right: a PINK and white baroque palace with three storeys, five windows on each upper floor, tall pink pilasters with carved capitals, white panels, a stone balcony in the middle above a big arched gate between two carved stone figures, dark brown wooden shop fronts on both sides"],
             "the town hall (top left) and the ochre house (bottom left)"), check=CHK + " L’hôtel de ville garde **son fronton et ses statues**, sur fond magenta."),
    dict(g=G1, title="Le Slavia et l’angle de Mlynská (n° 63, 39, 47, 49, 51)", file="ke_hl6_src.png", kind="5 façades, fond magenta", ref="vh_6", attach=ATT + " Même conversation que la première.",
         prompt=fr("Two fronts at the top, three at the bottom.", [
             "top left: the famous ART NOUVEAU café hotel, cream yellow, tall: six orange brown wooden windows on each upper floor (two, one, one, two), four bands of coloured mosaic with birds and flowers between the floors, a long iron balcony along the whole first floor, white plaster flowers along the edges; above the last windows a wavy gable: a big round coloured mosaic of a garden with two draped figures in the middle, a small curved gable with a round window at each side, a small tower at each corner; the ground floor has two big round wooden shop windows and a door at the right",
             "top right: a corner house with FOUR storeys, white plaster blocks and TERRACOTTA RED ornaments: four windows on each of the three upper floors, red frames and pediments, red corner stones, a small empty arched niche in the middle of the second floor, big carved brackets under the roof, a white ground floor with green shop windows",
             "bottom left: a pale GREY PINK front with two storeys, four windows upstairs with curved and triangular pediments, a black and gold iron balcony in front of the three left windows, a pale ground floor with a wooden door and two wide dark shop windows with rounded corners",
             "bottom centre: a pale LEMON YELLOW front with two storeys, three dark windows upstairs in white frames, white pilasters, a wide brown wooden shop front along the whole ground floor",
             "bottom right: a narrow LIME YELLOW front with two storeys, three windows upstairs with big white triangular pediments, a thin iron balcony, a pale ground floor with a small blue grey awning at the left and a dark red shop window at the right"],
             "the art nouveau hotel (top left)"), check=CHK + " Le Slavia garde **son pignon ondulé et ses mosaïques**, sur fond magenta."),
    dict(g=G1, title="En face du parc (n° 43, 45, 53, 55, 57)", file="ke_hl7_src.png", kind="5 façades, fond magenta", ref="vh_7", attach=ATT + " Même conversation que la première.",
         prompt=fr("Two fronts at the top, three at the bottom.", [
             "top left: a pale GREY GREEN front with three storeys, three windows on each upper floor, carved capitals, an iron balcony with plants in front of the two left windows of the top floor, a ground floor in dark red tiles with one very wide arched opening (a parasol hides it)",
             "top right: a wide pale BLUE GREY and white front with three storeys, six windows on each upper floor (two together, two single ones, two together), orange pink capitals and arches above the first floor windows, a long black iron balcony in the middle of the first floor, orange pink brackets under the roof; parasols hide the ground floor: draw a pale blue grey ground floor with a wooden door and shop windows",
             "bottom left: a very plain YELLOW front with three storeys, three simple white windows on each upper floor, red flowers under the first floor windows, a cream ground floor with a red and wood shop window at the left and two doors at the right",
             "bottom centre: a pale LILAC GREY front with three storeys, three brown wooden windows on each upper floor, four tall flat pilasters with curled capitals, garlands above the first floor windows, a white and red shop front",
             "bottom right: a pale PEACH PINK front with three storeys, three white windows on each upper floor, simple white mouldings, a dark red wooden shop front with a curved top at the left, a small wooden door at the right"]), check=CHK),
    dict(g=G2, title="À gauche du théâtre (n° 50, 52, 54, 56)", file="ke_hl8_src.png", kind="4 façades, fond magenta", ref="vh_8", attach=ATT + " Même conversation que la première.",
         prompt=fr("Two fronts at the top, two at the bottom.", [
             "top left: a narrow WHITE front with three storeys, three windows on each upper floor, beige frames, small shell pediments above the first floor windows, a white ground floor with a small awning and shop window at the left and a dark passage at the right (the wooden arch in front of it is not part of the house)",
             "top right: a BLUE GREY and cream front with three storeys, three windows on each upper floor with cream frames and pediments, a small black balcony in the middle of each upper floor, a dark green wooden shop front with a door",
             "bottom left: a BEIGE front with three storeys, four dark windows on the first floor, four walled-up window frames on the top floor, a small round portrait medallion above the middle door, red wooden shop fronts at the left and in the middle, a black one at the right",
             "bottom right: a low CREAM front with two storeys, four brown wooden windows upstairs between vertical BRICK RED stripes, a carved white band under the roof, a cream ground floor with three wide shop windows"]), check=CHK),
]
INTRO = """La Hlavná, deuxième lot : 22 façades de plus, de la chapelle Saint-Michel jusqu'au Slavia.

• 4 images importantes, et une cinquième en plus si tu as le courage (sinon ces quatre maisons gardent leurs façades actuelles).
• Continue dans la même conversation ChatGPT que le premier lot si elle marche encore bien : il a déjà le style en tête.
• Joins l'image de référence de chaque carte : en haut la vraie rue, en bas tes façades du premier lot.
• Si une façade change de taille ou perd une fenêtre : « same layout as picture 1, keep every window ».
• Aucun texte dans les images : les enseignes restent vides.
• Photos : Ladislav Luppa, Wikimedia Commons, CC BY-SA 4.0 (détail dans art/refs/CREDITS_hlavna.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("hlavna2", "Košice, la Hlavná (2)", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_hlavna2.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_hlavna2.py`"); open(f, "w", encoding="utf-8").write(t)
