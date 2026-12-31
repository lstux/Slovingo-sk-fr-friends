#!/usr/bin/env python3
"""Quatrieme lot de vraies facades de la Hlavna (le nord, n° 58 a 79) : art/refs/vh_13..16.jpg, art/PROMPTS_hlavna4.md et la page de suivi.

    python3 tools/prompts_hlavna4.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, sheet  # noqa: E402
from prompts_hlavna import V  # noqa: E402
from prompts_hlavna2 import CHK, ATT, fr  # noqa: E402

G = "Le nord de la Hlavná"


def refs():
    for i in range(13, 17):
        sheet(f"vh_{i}", [[(V + f"refs/ke_hl_{i}.jpg", None)], [(V + "sources/ke_hl1_src.png", None), (V + "sources/ke_hl3_src.png", None)]])


SAME = ATT + " Même conversation que les précédentes."
CARDS = [
    dict(g=G, title="En face de la cathédrale, côté ouest (n° 64, 62, 60, 58)", file="ke_hl13_src.png", kind="4 façades, fond magenta", ref="vh_13", attach=ATT,
         prompt=fr("Two fronts at the top, two at the bottom.", [
             "top left: a PALE BLUE GREY neoclassical front with two storeys, horizontal grooves, flat pilasters, four tall windows with many small panes upstairs, small ochre relief panels, a triangular pediment with a golden ornament above the cornice, four dark framed shop doors and windows on the ground floor",
             "top right: a narrow PALE YELLOW house with three storeys, three windows on each upper floor with white stucco crowns, a scrolled frieze under the roof, a white and pale pink ground floor with a wooden double door at the left and two glass shop doors",
             "bottom left: a PALE OLIVE YELLOW eclectic front with three storeys, five bays between thin columns: arched windows on the top floor, two small balconies full of flowers in the middle bay, five arched doors and windows on the ground floor, two empty sign boards",
             "bottom right: a dark neo-renaissance front with three storeys, CHARCOAL GREY stone ornaments on cream and brick pink, two slightly projecting side bays with a small stepped gable and pinnacles on the right one, a black iron balcony with flowers at the right, shops on the ground floor (remove the parasols)"],
             "the dark house (bottom right)"), check=CHK + " Le fronton (en haut à gauche) et le pignon sombre **dépassent** sur fond magenta."),
    dict(g=G, title="Les grands du côté ouest (n° 66, 70, 68)", file="ke_hl14_src.png", kind="4 façades, fond magenta", ref="vh_14", attach=SAME,
         prompt=fr("One very wide front at the top, three fronts at the bottom.", [
             "top: a very wide SALMON BEIGE palace with three storeys, about fifteen windows on each upper floor with white frames, pilasters, a raised curved gable with a crest in the middle, arched ground floor windows and a central door (remove the trees and the fountain completely and draw the ground floor behind them)",
             "bottom left: a PALE SAGE GREEN front with three storeys, five windows on each upper floor, carved medallions between the floors, a small black iron balcony in the middle, shops with empty sign boards on the ground floor",
             "bottom centre: a narrow DUSTY PINK baroque front with three storeys, two windows on each upper floor between tall pilasters, a large arched stone portal with a wooden glass door and a coat of arms above it",
             "bottom right: a long plain PALE PINKISH GREY modern building with four storeys, many identical small windows in regular rows, a row of little brass balconies on the first floor, a grey stone ground floor with a few doors and windows (remove the parasols)"],
             "the wide palace (top)"), check=CHK + " Le bâtiment moderne est **volontairement** tout simple."),
    dict(g=G, title="Le palais à la terrasse et ses voisins (n° 72, 74, 75, 77, 79)", file="ke_hl15_src.png", kind="5 façades, fond magenta", ref="vh_15", attach=SAME,
         prompt=fr("Two fronts at the top, three at the bottom.", [
             "top left: a wide PALE BLUE and white classicist palace with two storeys, a triangular pediment with a golden coat of arms in the middle, a long black iron balcony with flowers carried by grey columns, two small white parasols on the balcony, an arched passage at each end of the ground floor",
             "top right: a low BRIGHT GREEN house with two storeys, four windows upstairs, a long balcony in the middle, shop windows on the ground floor with empty sign boards",
             "bottom left: a tall MUSTARD YELLOW front with three storeys, five arched windows on each upper floor with terracotta ornaments, a frieze and cornice at the top, two black iron balconies one above the other, two small flags, arched doors on the ground floor",
             "bottom centre: a low OCHRE BROWN front with two storeys, six windows upstairs (two, one, one, two) with small triangular pediments above the middle ones, a wide dark gateway and shop windows below",
             "bottom right: a low PALE KHAKI CREAM front with two storeys, pilasters, four rectangular windows and a tall arched niche in the middle with a balcony under it, a small attic gable, three shop windows with striped awnings (remove the lamp post, the closed parasols and the planters)"],
             "the palace (top left)"), check=CHK + " Le fronton du palais dépasse du toit, sur fond magenta."),
    dict(g=G, title="Autour de la maison de Levoča (n° 67, 71, 69, 65)", file="ke_hl16_src.png", kind="4 façades, fond magenta", ref="vh_16", attach=SAME,
         prompt=fr("One very wide front at the top, three fronts at the bottom.", [
             "top: a very wide WHITE CREAM building with three storeys, about nine windows on each upper floor in regular rows, two flags above a stone framed gateway in the middle, shop fronts with dark wood at the right (remove the trees, the lamp post, the fence and the bushes and draw the wall behind them)",
             "bottom left: a richly decorated PALE YELLOW art nouveau front dated by its style around 1900, two storeys plus a tall ornate gable with a painted fresco and a small statue on top, a stone balcony with red flowers, two large arched shop windows and a wooden door",
             "bottom centre: a plain modern WHITE front with eight narrow slit windows at the top, a big glass curtain wall of blue reflective panes in the middle, a pale stone ground floor with two shop windows and a passage",
             "bottom right: a low old PALE BEIGE stone house with two storeys, four small windows upstairs, a small projecting bay window with a red tile roof, a gothic arched stone doorway, plain doors on the ground floor"],
             "the art nouveau house (bottom left)"), check=CHK + " La statuette et le pignon (n° 71) **dépassent** sur fond magenta."),
]
INTRO = """La Hlavná, quatrième et dernier lot : le nord, 17 façades en 4 images (une de plus que prévu, une jolie rose se cachait entre deux).

• Continue dans la même conversation ChatGPT si elle marche encore bien.
• Joins l'image de référence de chaque carte : en haut la vraie rue, en bas tes façades du premier lot.
• Si une façade change de taille ou perd une fenêtre : « same layout as picture 1, keep every window ».
• Aucun texte dans les images : les enseignes restent vides.
• Photos : Ladislav Luppa et ZemplinTemplar, Wikimedia Commons (détail dans art/refs/CREDITS_hlavna.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("hlavna4", "Košice, la Hlavná (4, le nord)", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_hlavna4.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_hlavna4.py`"); open(f, "w", encoding="utf-8").write(t)
