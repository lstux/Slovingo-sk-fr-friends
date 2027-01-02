#!/usr/bin/env python3
"""Decoupe les autocollants de la Zajačicomobil (fond magenta) en une seule planche art/auto/autocollants.webp + les cases en js/autocollants.js.

    python3 tools/autocollants.py
"""
import json
import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
NOMS = {"sponsors": ["bryndza", "mrkvicka", "bobor", "halusky", "tatry", "svist", "jezko", "kapusta"], "blason": ["blason", "capot"],
        "pieces": ["phare", "feu", "calandre", "jante", "jante_or", "prise"]}
GRILLE = {"sponsors": (2, 4), "blason": (2, 1), "pieces": (3, 2)}
TAILLE = {"blason": 400, "capot": 440, "calandre": 380, "prise": 180}


def pieces(nom):
    a = np.array(Image.open(os.path.join(ROOT, "art", "sources", f"va_{nom}_src.png")).convert("RGB")).astype(int)
    fond = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)
    lab, n = ndimage.label(~fond)
    cols, rows = GRILLE[nom]
    H, W = fond.shape
    cases = [[] for _ in NOMS[nom]]
    for i, sl in enumerate(ndimage.find_objects(lab), 1):   # chaque morceau va dans la case de son centre
        if (lab[sl] == i).sum() < 80:
            continue
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        cases[int(cy * rows / H) * cols + int(cx * cols / W)].append(i)
    for nm, ids in zip(NOMS[nom], cases):
        m = np.isin(lab, ids)
        ys, xs = np.nonzero(m)
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        al = ndimage.binary_erosion(m, iterations=2)      # on mange le lisere magenta
        im = Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8), "RGBA").crop(box)
        if nm.startswith("jante"):   # on garde la jante, sans le pneu ni le bord blanc
            d = min(im.size)
            r = d / 2 * .745
            cx, cy = im.width / 2, im.height / 2
            c = Image.new("L", (im.width * 4, im.height * 4), 0)
            ImageDraw.Draw(c).ellipse([(cx - r) * 4, (cy - r) * 4, (cx + r) * 4, (cy + r) * 4], fill=255)
            im.putalpha(c.resize(im.size, Image.LANCZOS))
            im = im.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r)))
        m_ = TAILLE.get(nm, 256)
        im.thumbnail((m_, m_), Image.LANCZOS)
        yield nm, im


def main():
    L = sorted((p for n in NOMS for p in pieces(n)), key=lambda p: -p[1].height)
    planche = Image.new("RGBA", (1024, 2048), (0, 0, 0, 0))
    x = y = ligne = 0
    cases = {}
    for nm, im in L:
        if x + im.width > 1024:
            x, y, ligne = 0, y + ligne + 4, 0
        planche.paste(im, (x, y))
        cases[nm] = [x, y, im.width, im.height]
        x += im.width + 4
        ligne = max(ligne, im.height)
    assert y + ligne <= 1024 * 2
    H = (y + ligne + 255) // 256 * 256
    planche = planche.crop((0, 0, 1024, H))
    planche.save(os.path.join(ROOT, "art", "auto", "autocollants.webp"), quality=90, method=6)
    open(os.path.join(ROOT, "js", "autocollants.js"), "w").write("// Genere par tools/autocollants.py : les cases [x, y, largeur, hauteur] de art/auto/autocollants.webp.\n"
                                                              f"export const H = {H};\nexport const CASES = {json.dumps(cases)};\n")
    print(H, {k: v[2:] for k, v in cases.items()})
    planche.save("/home/claude/spis/planche_auto.png")


if __name__ == "__main__":
    main()
