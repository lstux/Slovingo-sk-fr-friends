#!/usr/bin/env python3
"""Integre les images peintes : art/sources/*_src.png -> art/tatry/*.webp, puis met a jour PAINTED dans js/art.js.

    python3 tools/import_rally.py            (tout ce qui est present dans art/sources)

Planches : fond magenta retire (avec la couleur des bords recalculee), chaque case recadree, posee en bas et centree
dans une case de 512 x 341. Panoramas : les deux bords sont raccordes entre nord et sud.
"""
import os
import re

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, "art", "sources"), os.path.join(ROOT, "art", "tatry")
CW, CH = 512, 341
FULL = {("krajnica", 2), ("okraj", 4)}            # rubans : etires sur toute la largeur
SAME = {"auto", "smyk"}                           # la meme echelle dans toutes les cases


def key(im):
    """Magenta -> transparent. m = part de magenta dans le pixel ; on la retire de la couleur."""
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1)
    al = 1 - m
    c = a.copy()
    k = np.maximum(al, .2)
    c[..., 0] = (a[..., 0] - 255 * m) / k
    c[..., 1] = a[..., 1] / k
    c[..., 2] = (a[..., 2] - 255 * m) / k
    al[al < .12] = 0
    c[al < .3] = (34, 30, 34)
    return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)


def sheet(name):
    im = key(Image.open(os.path.join(SRC, name + "_src.png")))
    h, w = im.shape[0] // 2, im.shape[1] // 4
    out = Image.new("RGBA", (CW * 4, CH * 2), (34, 30, 34, 0))
    cells = []
    for i in range(8):
        c = im[(i // 4) * h:(i // 4 + 1) * h, (i % 4) * w:(i % 4 + 1) * w]
        ys, xs = np.where(c[..., 3] > 128)
        cells.append((c, xs.min(), xs.max() + 1, ys.min(), ys.max() + 1))
    one = os.path.join(SRC, "auto_smyk_p_src.png")
    if name == "auto" and os.path.exists(one):    # retouche : le derapage a droite, seul, ramene a la taille de celui de gauche
        r = Image.open(one).convert("RGB")
        ys, xs = np.where(key(r)[..., 3] > 128)
        f = (cells[2][4] - cells[2][3]) / (ys.max() + 1 - ys.min())
        c = key(r.resize((round(r.width * f), round(r.height * f)), Image.LANCZOS))
        ys, xs = np.where(c[..., 3] > 128)
        cells[4] = (c, xs.min(), xs.max() + 1, ys.min(), ys.max() + 1)
    for i, (c, x0, x1, y0, y1) in enumerate(cells):
        part = Image.fromarray(c[y0:y1, x0:x1])
        if (name, i) in FULL:
            out.paste(part.resize((CW, max(1, round((y1 - y0) * CW / (x1 - x0)))), Image.LANCZOS), (i % 4 * CW, 0))
            continue
        k = CW / w if name in SAME else min((CW - 14) / (x1 - x0), (CH - 8) / (y1 - y0))
        cx = (x1 - x0) / 2
        if name in SAME:                          # centrer sur la carrosserie bleue, pas sur la poussiere
            p = c[y0:y1, x0:x1].astype(int)
            blue = (p[..., 3] > 128) & (p[..., 2] > p[..., 0] + 50) & (p[..., 1] > 110)
            xs = np.where(blue.sum(0) > 6)[0]
            cx = (xs.min() + xs.max()) / 2
        q = part.resize((max(1, round(part.width * k)), max(1, round(part.height * k))), Image.LANCZOS)
        up = 26 if (name, i) == ("smyk", 4) else 0   # le saut : l'air sous les roues
        cell = Image.new("RGBA", (CW, CH), (34, 30, 34, 0))
        cell.paste(q, (round(CW / 2 - cx * k), CH - 3 - up - q.height))
        out.paste(cell, (i % 4 * CW, i // 4 * CH))
    out.save(os.path.join(OUT, name + ".webp"), quality=90, method=6, exact=True)


def ridge(a, x):
    """Hauteur de la crete dans la colonne x : la premiere ligne nettement plus sombre que le ciel."""
    col = a[:, x].astype(int)
    for y in range(int(a.shape[0] * .45), a.shape[0]):
        if col[y].sum() < col[y - 6].sum() - 110:
            return y
    return int(a.shape[0] * .72)


def panoramas():
    P = {k: np.asarray(Image.open(os.path.join(SRC, f"panorama_{k}_src.png")).convert("RGB").resize((2172, 724), Image.LANCZOS)) for k in ("sever", "juh")}
    H, W = 724, 2172
    N, B = 320, 150                               # largeur du raccord : hauteur, puis couleur
    fixed = {}
    for k, o in (("sever", "juh"), ("juh", "sever")):
        a, b = P[k], P[o]
        r = a.copy()
        for side in (0, 1):                       # le bord gauche de l'un touche le bord droit de l'autre
            x_a, x_b = (0, W - 1) if side == 0 else (W - 1, 0)
            goal = (ridge(a, x_a) + ridge(b, x_b)) / 2
            for i in range(N):
                x = i if side == 0 else W - 1 - i
                f = .5 + .5 * np.cos(np.pi * i / N)
                d = (goal - ridge(a, x_a)) * f
                ys = np.clip(np.arange(H) - d * np.clip(np.arange(H) / 400, 0, 1) * np.clip((H - np.arange(H)) / 120, 0, 1), 0, H - 1)
                y0 = ys.astype(int)
                t = (ys - y0)[:, None]
                r[:, x] = a[y0, x] * (1 - t) + a[np.minimum(y0 + 1, H - 1), x] * t
        fixed[k] = r
    for k, o in (("sever", "juh"), ("juh", "sever")):
        a, b = fixed[k].astype(np.float32), fixed[o].astype(np.float32)
        r = a.copy()
        for i in range(B):
            f = .5 * (.5 + .5 * np.cos(np.pi * i / B))
            r[:, i] = a[:, i] * (1 - f) + b[:, W - 1 - i] * f
            r[:, W - 1 - i] = a[:, W - 1 - i] * (1 - f) + b[:, i] * f
        Image.fromarray(r.astype(np.uint8)).save(os.path.join(OUT, f"panorama_{k}.webp"), quality=88, method=6)
    print("bleu du haut", ["#%02x%02x%02x" % tuple(int(v) for v in P[k][:4].mean((0, 1))) for k in P])


def main():
    os.makedirs(OUT, exist_ok=True)
    names = sorted(f[:-8] for f in os.listdir(SRC) if f.endswith("_src.png") and f != "auto_smyk_p_src.png")
    if {"panorama_sever", "panorama_juh"} <= set(names):
        panoramas()
    for n in names:
        if not n.startswith(("panorama", "titul")):
            sheet(n)
        elif n == "titul":
            Image.open(os.path.join(SRC, "titul_src.png")).convert("RGB").resize((1536, 1024), Image.LANCZOS).save(os.path.join(OUT, "titul.webp"), quality=86, method=6)
    done = sorted(f[:-5] for f in os.listdir(OUT) if f.endswith(".webp"))
    p = os.path.join(ROOT, "js", "art.js")
    s = open(p, encoding="utf-8").read()
    s = re.sub(r"export const PAINTED = \{[^}]*\};[^\n]*", "export const PAINTED = { " + ", ".join(f"{d}: 'art/tatry/{d}.webp'" for d in done) + " };   // ecrit par tools/import_rally.py", s, count=1)
    open(p, "w", encoding="utf-8").write(s)
    print("peint :", ", ".join(done))


if __name__ == "__main__":
    main()
