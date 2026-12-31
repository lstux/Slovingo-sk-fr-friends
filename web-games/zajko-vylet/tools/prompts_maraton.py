#!/usr/bin/env python3
"""La place du Marathon a Kosice (musee et statue) : art/refs/vh_muzeum.jpg, art/PROMPTS_maraton.md et la page de suivi.

    python3 tools/prompts_maraton.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, STYLE, sheet  # noqa: E402
from prompts_hlavna import V  # noqa: E402

G = "Námestie Maratónu mieru"
C = "https://commons.wikimedia.org/wiki/File:"
MUZ = C + "East_Slovak_Museum_in_Ko%C5%A1ice_-_main_(historic)_building,_Peace_Marathon_Square_2_-_front_facade_(October_2017)_01.jpg"
SOCHA = [C + f"Ko%C5%A1ice_17_Slovakia{i}.jpg" for i in (26, 25, 27)]


def refs():
    sheet("vh_maraton", [[(V + "sources/ke_hl1_src.png", None), (V + "sources/ke_hl3_src.png", None)]])


M = ("Picture 1 is a PHOTO of the East Slovak Museum in Košice; the other picture shows house fronts of our game: ONLY for the drawing style.\n"
     "REDRAW the museum front in our style, one image in 3:2 landscape format (1536x1024), on a plain flat pure MAGENTA background (#FF00FF).\n"
     "Fidelity is the most important thing: people who live in this town must recognise the building. Keep the true colours (warm cream beige stone, grey slate roof), "
     "the exact number and shape of the windows (arched ones upstairs, rectangular ones below), the central avant-corps with its paired columns, the balcony with its balustrade, "
     "the sculpted pediment, the grey dome behind it, the brown wooden door and the wide stone steps.\n"
     "See it EXACTLY from the front, perfectly flat, without perspective, the whole width of the building, straight vertical sides, the bottom of the steps is the bottom edge. "
     "The roof, the dome and the pediment stay and are cut out cleanly, with only flat magenta behind them.\n"
     "REMOVE trees, flowers, banners, lamp post, bicycle racks, pots, cables. Complete the windows hidden by the trees and the banners, symmetrically. "
     "The frieze above the columns stays EMPTY: no letters. No sky, no pavement, no shadow on the magenta, no magenta on the building.\n" + STYLE)

S = ("Picture 1 is a PHOTO of the monument of the Košice Peace Marathon: a bronze runner on a tall stone pedestal. The other picture is ONLY for the drawing style.\n"
     "REDRAW the monument alone in our style, one image in 2:3 portrait format (1024x1536), on a plain flat pure MAGENTA background (#FF00FF).\n"
     "Keep the true pose of the runner (arms, legs, head), the colour of the bronze and the shape of the pedestal. Seen from the front at eye level, the whole monument, "
     "from the ground line (bottom edge) to the top of the runner, with a small margin at the top.\n"
     "The engraved names and inscriptions become simple faint lines: no letters. No people, no trees, no ground, no shadow.\n" + STYLE)

CARDS = [
    dict(g=G, title="Le musée de Slovaquie orientale", file="ke_muzeum_src.png", kind="1 façade, fond magenta", ref="vh_maraton",
         attach=f"DEUX images : 1) la photo du musée, à enregistrer depuis {MUZ} ; 2) la planche de style de cette carte.", prompt=M,
         check="Le musée **entier**, bien à plat, fronton, toit et coupole compris, **aucun texte** ni bannière."),
    dict(g=G, title="La statue du marathonien", file="ke_maraton_src.png", kind="1 statue, fond magenta", ref="vh_maraton",
         attach=f"DEUX images : 1) la photo de la statue (prends celle où on la voit le mieux : {', '.join(SOCHA)}) ; 2) la même planche de style.", prompt=S,
         check="Le coureur **entier** avec son socle, aucun texte."),
]
INTRO = ("La place du Marathon, au nord : le musée et la statue. Les photos sont sur Wikimedia Commons (liens dans chaque carte) : ouvre-les, enregistre-les et joins-les à ChatGPT. "
         "Photo du musée : ZemplinTemplar, CC BY-SA 4.0. Photos de la statue : Ing.Mgr.Jozef Kotulič, CC BY-SA 4.0.")

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("maraton", "Košice, la place du Marathon", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_maraton.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Na výlete · ").replace("# Zajko Rally :", "# Na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Lišiak a zajačica na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_maraton.py`"); open(f, "w", encoding="utf-8").write(t)
