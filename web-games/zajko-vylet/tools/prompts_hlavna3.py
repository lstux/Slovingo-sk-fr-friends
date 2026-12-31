#!/usr/bin/env python3
"""Troisieme lot de vraies facades de la Hlavna (le sud, n° 5 a 27) : art/refs/vh_9..12.jpg, art/PROMPTS_hlavna3.md et la page de suivi.

    python3 tools/prompts_hlavna3.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, sheet  # noqa: E402
from prompts_hlavna import V  # noqa: E402
from prompts_hlavna2 import CHK, ATT, fr  # noqa: E402

G = "Le sud de la Hlavná"


def refs():
    for i in range(9, 13):
        sheet(f"vh_{i}", [[(V + f"refs/ke_hl_{i}.jpg", None)], [(V + "sources/ke_hl1_src.png", None), (V + "sources/ke_hl3_src.png", None)]])


SAME = ATT + " Même conversation que les précédentes."
CARDS = [
    dict(g=G, title="La galerie et ses voisines (n° 27, 25, 23, 21)", file="ke_hl9_src.png", kind="4 façades, fond magenta", ref="vh_9", attach=ATT,
         prompt=fr("Two fronts at the top, two at the bottom.", [
             "top left: a PALE GREY BLUE baroque palace with cream yellow ornaments, two storeys: a raised centre with three tall arched windows upstairs above an iron balcony and a big arched door between yellow columns, two rectangular windows on each side, and a triangular pediment with a coat of arms above the cornice",
             "top right: a WHITE and pale blue palace with three storeys, eight windows on each upper floor grouped between tall pilasters with carved capitals, a small stone balcony above the arched gate in the middle, a shop with an orange awning at the left, a plain shop window at the right (the tree branches are not part of the house)",
             "bottom left: a low PALE GREEN front with two storeys, six white windows upstairs (two close together at the left, one, one, two at the right) between thin flat pilasters, a stone arched door in the middle of the ground floor, shop windows with blue blinds on both sides",
             "bottom right: a wide CREAM WHITE front with two storeys, eight windows upstairs in salmon pink frames with small cornices, a triangular pediment above the one over the black iron balcony, an arched gate under it, several shops with green, purple and blue striped awnings, empty sign boards"],
             "the palace (top left)"), check=CHK + " La galerie (en haut à gauche) garde **son fronton**, sur fond magenta."),
    dict(g=G, title="Les cinq tout au sud (n° 15, 13, 11, 9, 5)", file="ke_hl10_src.png", kind="5 façades, fond magenta", ref="vh_10", attach=SAME,
         prompt=fr("Three fronts at the top, two at the bottom.", [
             "top left: a tall narrow MUSTARD OCHRE front with FOUR storeys, four windows on each of the three upper floors, four small busts above the first floor windows, a blue grey iron balcony in the middle of the first floor, a carved frieze under the roof, two little dormer turrets on a red roof, tall dark wooden doors and windows on the ground floor",
             "top centre: a narrow front with two storeys, BRICK ORANGE upstairs with cream yellow ornaments and four windows with curved pediments, four small oval attic openings, a pale pink ground floor with two red wooden shop fronts and cream awnings",
             "top right: a plain PALE GREY modern-looking front with a flat top: three big round windows near the top, three tall windows in grey frames with small iron railings in the middle, a wide arched passage on the ground floor, a shop at the left, two small conifers (keep them out of the picture)",
             "bottom left: a long low YELLOW front with two storeys, nine dark windows upstairs (two, two, two, then three spaced) in white frames with white cornices, a row of shops with arched white fields, red and striped awnings",
             "bottom right: a long low PALE CREAM front with two storeys, eight windows upstairs with small carved cornices, a black iron balcony above a wide arched gate, red brown wooden shop fronts with white blind boards"],
             "the mustard house (top left)"), check=CHK),
    dict(g=G, title="L’hôtel Zlatý Dukát et ses voisins (n° 20, 18, 16, 14)", file="ke_hl11_src.png", kind="4 façades, fond magenta", ref="vh_11", attach=SAME,
         prompt=fr("Two fronts at the top, two at the bottom.", [
             "top left: a pale SAGE GREEN neo-renaissance front with three storeys, richly carved: seven windows on the top floor, paired windows on the first floor, four round wreaths between them, small balustrades, a café on the ground floor with a dark door (remove the parasols and kiosks)",
             "top right: a narrow WHITE GREY front with two storeys, four orange brown windows upstairs in two pairs with lacy stucco crests above, a carved cornice, a dark wooden double door and two white shop doors on the ground floor, an empty band above them",
             "bottom left: a PALE LAVENDER BLUE front with two storeys, five white windows upstairs with red flowers, a small half round window above the middle one, a white arched entrance in the middle, shop windows on both sides, empty sign boards",
             "bottom right: a narrow PALE BEIGE old front with three storeys, three windows on each upper floor (one, then a pair), a big gothic arched passage at the left of the ground floor, a shop at the right with an empty sign"]), check=CHK),
    dict(g=G, title="Les trois grands palais (n° 12, 10, 8)", file="ke_hl12_src.png", kind="3 façades, fond magenta", ref="vh_12", attach=SAME,
         prompt=fr("Two fronts at the top, one very wide front at the bottom.", [
             "top left: a WHITE and pale blue corner house with two storeys, arched windows upstairs, a small triangular pediment, a heavy stone balcony with iron railing above the dark entrance door, shop windows with wooden frames (seen straight from the front)",
             "top right: a big BRICK and SALMON PINK eclectic palace with three storeys, seven windows on each upper floor with rich cream stucco crowns, a central bay with columns and a small black balcony, a decorated crest above the cornice, a pale grey ground floor with arched windows (remove the trees)",
             "bottom: a very wide WHITE neoclassical palace with two storeys: a central part with a triangular pediment, a big half round window, a long black iron balcony carried by pink grey columns, and about five windows on each side wing, arched ground floor windows (remove the trees and the lamp post)"],
             "the three palaces"), check=CHK + " Les frontons dépassent du toit, sur fond magenta."),
]
INTRO = """La Hlavná, troisième lot : tout le sud, 16 façades en 4 images.

• Continue dans la même conversation ChatGPT si elle marche encore bien.
• Joins l'image de référence de chaque carte : en haut la vraie rue, en bas tes façades du premier lot.
• Si une façade change de taille ou perd une fenêtre : « same layout as picture 1, keep every window ».
• Aucun texte dans les images : les enseignes restent vides.
• Après ces 4 images, il restera le lot nord (4 images aussi).
• Photos : Ladislav Luppa, Wikimedia Commons (détail dans art/refs/CREDITS_hlavna.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("hlavna3", "Košice, la Hlavná (3, le sud)", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_hlavna3.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_hlavna3.py`"); open(f, "w", encoding="utf-8").write(t)
