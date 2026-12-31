#!/usr/bin/env python3
"""Sept chalets differents et une table haute pour le marche de Noel de Kosice : art/refs/vt_1.jpg, art/PROMPTS_marche.md et la page.

    python3 tools/prompts_marche.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, sheet  # noqa: E402

CARDS = [dict(g="Le marché de Noël", title="Sept chalets différents et une table haute", file="ke_trhy2_src.png", kind="planche 4×2, fond magenta", ref="vt_1", attach="Joins l'image de référence.",
    prompt="""Attached reference sheet: picture 1 is a photo of the real Christmas market on the main street of Kosice (dark green roofs, red signs, tall wooden tables), picture 2 shows the chalets already drawn for the game. Do not copy the numbers of the reference sheet.
Draw NEW market stalls in exactly the same classic 2D hand-drawn animated-film style as picture 2 (not a photo, not pixel art), inspired by the real stalls of picture 1. Warm lit counters at dusk. No people. No text, no letters, no numbers, no logos, no watermark: every sign board stays EMPTY.
One wide image in 3:2 format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE object per cell, centred, seen exactly from the front without perspective, nothing touching the cell borders, no cell borders drawn. All seven stalls have the same width and the same ground line, but each one has a clearly different shape, roof and goods.
Top row: 1) mulled wine stall: DARK GREEN pitched roof, red wooden front, red empty sign, big steaming copper pots. 2) sausage grill stall: flat awning roof, smoking grill with sausages, strings of sausages hanging. 3) flatbread and pancake stall (Slovak lokse): green roof with a small gable, a hot round iron plate, stacks of flatbreads, jars. 4) glass baubles stall: white and blue, curved roof, shelves full of shining Christmas ornaments.
Bottom row: 5) honey and mead stall: natural light wood, thatched roof, honey jars, bottles, beeswax candles. 6) wooden crafts stall: green roof, carved toys, wooden spoons, wicker baskets hanging. 7) cheese stall: red and white striped canvas roof, smoked cheese wheels and braided cheese. 8) NOT a stall: one tall wooden standing table with orange wooden trestle legs and two steaming mugs on it, much smaller than a stall.
Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no ground, no shadow. Do not use magenta or pink on the drawings.""",
    check="8 objets bien séparés sur fond magenta, aucune lettre sur les enseignes, les 7 chalets vraiment différents.")]
INTRO = """Le marché de Noël de Košice : une seule image, sept chalets différents (inspirés des vrais, toits verts et enseignes rouges) et une table haute.

• Joins l'image de référence : en haut la vraie rue, en bas les chalets actuels.
• Aucun texte dans l'image : les enseignes en slovaque, c'est le jeu qui les peint.
• Photo : ZemplinTemplar, Wikimedia Commons, CC BY-SA 4.0 (décembre 2025, recadrée)."""

if __name__ == "__main__":
    V = "../../zajko-vylet/art/"; sheet("vt_1", [[(V + "refs/ke_marche_photo.jpg", None)], [(V + "sources/ke_vianoce_src.png", None)]])
    page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("marche", "Košice, le marché de Noël", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_marche.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete")
        open(f, "w", encoding="utf-8").write(t)
