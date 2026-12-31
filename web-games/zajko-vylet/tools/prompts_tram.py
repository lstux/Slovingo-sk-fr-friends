#!/usr/bin/env python3
"""La vieille electrique de la Hlavna : art/refs/vh_tram.jpg, art/PROMPTS_tram.md et la page de suivi.

    python3 tools/prompts_tram.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, STYLE, sheet  # noqa: E402
from prompts_hlavna import V  # noqa: E402

G = "La električka de la Hlavná"


def refs():
    sheet("vh_tram", [[(V + "refs/ke_tram.jpg", None)], [(V + "sources/ke_hl1_src.png", None), (V + "sources/ke_hl3_src.png", None)]])


PROMPT = ("Picture 1 of the reference sheet is a photo of an old heritage tram of Košice (about 1920); the last pictures are drawings of our game. "
          "Draw the SAME old tram as two flat textures on one image, on a plain pure MAGENTA background (#FF00FF), well separated:\n"
          "TOP, very wide: the whole tram exactly from the SIDE, perfectly flat, no perspective: dark green body with thin golden lines, "
          "a row of tall windows with cream wooden frames and warm glass, a driver's platform with a door at BOTH ends (the tram is symmetrical), "
          "a slightly raised clerestory roof in dark green grey, two pairs of dark wheels under a black frame. No trolley pole, no rails.\n"
          "BOTTOM, small and centred: the same tram exactly from the FRONT, perfectly flat: three windows (the middle one wider), "
          "golden lines, a round headlight, a black bumper.\n"
          "Both at the same scale: same height for roof, windows and floor. REMOVE every advertisement, brand name, logo and bird emblem of the photo: "
          "the panels stay plain green with golden frames. No people. " + STYLE)

CARDS = [dict(g=G, title="Le tram, de côté et de face", file="ke_tram_src.png", kind="2 vues, fond magenta", ref="vh_tram",
              attach="Joindre l’image de référence.", prompt=PROMPT,
              check="Les deux vues **bien à plat**, la voiture **identique aux deux bouts**, aucune publicité ni texte.")]

INTRO = "Une seule image : la vieille électrique verte, vue de côté et de face. En attendant, le jeu en a une peinte par le code."

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("tram", "Košice, la električka", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_tram.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_hlavna4.py`"); open(f, "w", encoding="utf-8").write(t)
