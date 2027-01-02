#!/usr/bin/env python3
"""Prompts des autocollants de la Zajačicomobil : art/PROMPTS_auto.md et la page de suivi (la reference, art/refs/va_1.jpg, est deja faite).

    python3 tools/prompts_auto.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, MAG, P, ROOT  # noqa: E402

DRAW = ("These are STICKERS for the racing car of our 3D game. Classic 2D hand-drawn animated-film style: clean ink outlines, flat colours, soft shading. "
        "Every sticker is seen perfectly FLAT, from the front, no perspective, no car around it, no drop shadow, and does not touch the cell borders. "
        "Invent everything: no real brand, no real logo, no watermark. The only letters allowed are the ones written between quotes below, copied EXACTLY with their accents.")


def grid(cols, rows, w, h, cells):
    head = f"One image of {w}x{h} pixels, a grid of {cols} columns x {rows} rows of cells of exactly the same size, one sticker per cell, no lines drawn between cells."
    return head + "\n" + "\n".join(f"{i} {c}{';' if i < len(cells) else '.'}" for i, c in enumerate(cells, 1))


def card(g, title, file, attach, intro, body, check):
    return dict(g=g, title=title, file=file, kind=KC, ref="va_1", attach=attach, check=check, prompt=f"{intro}\n\n{body}\n\n{MAG}\n\n{DRAW}")


G = "La Zajačicomobil"
ATT = "La planche montre la voiture ouverte, de côté et en course, puis le renard et la hase."
CARDS = [
    card(G, "Les sponsors rigolos", "va_sponsors_src.png", ATT, "The reference sheet shows our rally car (blue, white and red) and its crew. Draw eight invented SPONSOR stickers, wide, each with a thick white border.",
         grid(2, 4, 1024, 1536, ['"BRYNDZA POWER", with a wooden bowl of white sheep cheese', '"MRKVIČKA ENERGY", with a carrot struck by lightning', '"BOBOR BRZDY", with a sleepy beaver holding a brake disc',
              '"HALUŠKY RACING", with small dumplings flying with speed lines', '"TATRY VOLT", with mountain peaks and a lightning bolt', '"SVIŠŤ EXPRESS", with a marmot whistling', '"JEŽKO GRIP", with a hedgehog rolling inside a tyre', '"KAPUSTA TURBO", with a cabbage spitting blue flames']),
         "les mots **exactement** comme entre guillemets (accents compris : MRKVIČKA, HALUŠKY, SVIŠŤ, JEŽKO) et des autocollants **bien à plat**."),
    card(G, "Le blason du capot", "va_blason_src.png", ATT, "The reference sheet shows our rally car and its two heroes, the fox and the hare. Draw their racing EMBLEMS, with the same two characters, same faces and colours.",
         grid(2, 1, 1536, 1024, ["a big ROUND racing badge: the fox and the hare side by side, head and shoulders, wearing racing helmets, laughing, mountains behind, a blue white and red ring, no letters",
              "a HOOD DECAL seen from above, symmetrical, pointing up: two stylised speeding heads (fox on the left, long hare ears on the right) ending in blue, white and red speed stripes, no letters"]),
         "le renard et la hase **reconnaissables**, le second dessin **symétrique**, aucune lettre."),
    card(G, "Phares, calandre et jantes", "va_pieces_src.png", ATT, "The reference sheet shows our rally car. Draw real-looking PARTS for it, richer than the plain shapes of the model, each exactly from the front.",
         grid(3, 2, 1536, 1024, ["one LEFT HEADLIGHT of a modern electric rally car: slim, angular, glowing ice-blue lenses in a dark housing", "one TAIL LIGHT: tall, narrow, red LED stripes", "a wide front GRILLE and air intake: dark mesh, small blue electric accent, no letters",
              "a WHEEL RIM seen exactly from the side, a perfect circle: white, ten thin spokes, a little carrot on the hub cap", "a second WHEEL RIM, a perfect circle: gold, eight strong spokes, a lightning bolt on the hub cap", "a round FUEL-CAP turned into an electric charging flap, with a plug and a lightning bolt"]),
         "les deux jantes **parfaitement rondes** et de face, aucun pneu autour, aucune lettre."),
]
INTRO = """Zajačicomobil : les autocollants.

• 3 cartes, dans l'ordre d'utilité. Envoie-les au fur et à mesure, la voiture roule déjà sans elles.
• Une seule conversation ChatGPT pour les trois, pour garder le même style.
• La même image de référence sert partout : le bouton « Ouvrir la référence » l'affiche en entier.
• Le fond magenta est voulu : je le découpe ensuite."""

if __name__ == "__main__":
    page = sys.argv[1] if len(sys.argv) > 1 else None
    P.write("auto", "La voiture", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_auto.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("tools/prompts.py` et `tools/prompts_specialy.py", "tools/prompts_auto.py")
        open(f, "w", encoding="utf-8").write(t)
