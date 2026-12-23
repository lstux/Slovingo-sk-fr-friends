#!/usr/bin/env python3
"""Integre les images peintes : art/sources/*_src.png -> art/tatry/*.webp, puis met a jour PAINTED dans js/art.js.

    python3 tools/import_rally.py            (tout ce qui est present dans art/sources)

Planches : fond magenta retire (avec la couleur des bords recalculee), chaque case recadree, posee en bas et centree
dans une case de 512 x 341. Panoramas : les deux bords sont raccordes entre nord et sud.
"""
import os
import re

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, "art", "sources"), os.path.join(ROOT, "art", "tatry")
CW, CH = 512, 341
FULL = {("krajnica", 2): (1207, 1718), ("okraj", 4): (66, 481)}   # rubans : du milieu d'un poteau au milieu d'un autre (px source)
SAME = {"auto", "smyk", "efekty"}                 # la meme echelle dans toutes les cases
VIOLET = {("stromy", 7), ("okraj", 7)} | {("divaci", i) for i in range(8)}   # vraies couleurs roses ou violettes : a garder


def key(a, keep):
    """Magenta -> transparent. m = part de magenta dans le pixel ; on la retire de la couleur (sauf la ou keep est vrai)."""
    a = a.astype(np.float32)
    m = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1]) / 255, 0, 1)
    fond = ((a[..., 0] > 215) & (a[..., 2] > 215) & (a[..., 1] < 45)).astype(np.uint8)
    bord = cv2.dilate(fond, np.ones((5, 5), np.uint8)) > 0
    m = np.where(keep & ~bord, 0, m)
    k = np.maximum(1 - m, .2)
    c = np.dstack([(a[..., 0] - 255 * m) / k, a[..., 1] / k, (a[..., 2] - 255 * m) / k])
    al = np.where(bord, 1 - m, 1)
    al[fond > 0] = 0
    c[al < .3] = (34, 30, 34)
    return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)


def cut(name, a, i, own):
    """Le dessin de la case i : les morceaux dont le centre est dans la case, meme s'ils en debordent."""
    c = key(a, np.full(a.shape[:2], (name, i) in VIOLET))
    c[own != i] = (34, 30, 34, 0)
    ys, xs = np.where(c[..., 3] > 128)
    return c, xs.min(), xs.max() + 1, ys.min(), ys.max() + 1


def owners(a):
    h, w = a.shape[0] // 2, a.shape[1] // 4
    al = (key(a, np.zeros(a.shape[:2], bool))[..., 3] > 60).astype(np.uint8)
    n, lab, st, ce = cv2.connectedComponentsWithStats(al, connectivity=8)
    to = np.full(n, -1)
    for j in range(1, n):
        if st[j, 4] > 25:                         # les poussieres de moins de 25 pixels sont jetees
            to[j] = min(3, int(ce[j][0] // w)) + 4 * min(1, int(ce[j][1] // h))
    own = to[lab]
    d = cv2.dilate((own + 1).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(int) - 1
    return np.where(own < 0, d, own)


def flag(im):
    """Le blason slovaque sur le drapeau du chamois (sans lui, blanc-bleu-rouge est le drapeau russe)."""
    s = 8
    L = Image.new("RGBA", (40 * s, 48 * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    def shield(m, col):
        d.polygon([(x * s, y * s) for x, y in [(m, m), (40 - m, m), (40 - m, 26), (36 - m * .8, 35), (28, 43 - m * .8), (20, 47 - m), (12, 43 - m * .8), (4 + m * .8, 35), (m, 26)]], fill=col)
    shield(0, (255, 255, 255, 255))
    shield(2.5, (214, 40, 44, 255))
    d.pieslice([5 * s, 30 * s, 21 * s, 50 * s], 180, 360, fill=(38, 84, 168, 255))
    d.pieslice([19 * s, 30 * s, 35 * s, 50 * s], 180, 360, fill=(38, 84, 168, 255))
    d.pieslice([11 * s, 27 * s, 29 * s, 52 * s], 180, 360, fill=(38, 84, 168, 255))
    for box in ((18, 7, 22, 32), (13, 11, 27, 15), (10, 18, 30, 22)):
        d.rectangle([v * s for v in box], fill=(255, 255, 255, 255))
    k = L.resize((36, 43), Image.LANCZOS).rotate(-6, expand=True, resample=Image.BICUBIC)
    im = im.convert("RGBA")
    im.alpha_composite(k, (374, 30))
    return im.convert("RGB")


def vert(a):
    """Le T-shirt d'Andrea, orange sur la retouche, redevient vert (deux petites zones seulement)."""
    a = a.copy()
    for x0, y0, x1, y1 in ((478, 425, 560, 505), (1105, 435, 1245, 532)):
        z = a[y0:y1, x0:x1].astype(int)
        r, g, b = z[..., 0], z[..., 1], z[..., 2]
        m = (r > 195) & (r - g > 55) & (r - g < 125) & (g - b > 25)
        l = z.sum(2) / 480
        z[m] = np.clip(np.stack([62 * l, 165 * l, 100 * l], 2), 0, 255)[m]
        a[y0:y1, x0:x1] = z
    return a


def sheet(name):
    im = Image.open(os.path.join(SRC, name + "_src.png")).convert("RGB")
    if name == "divaci":
        im = flag(im)
    a = np.asarray(im)
    w = a.shape[1] // 4
    own = owners(a)
    cells = [cut(name, a, i, own) for i in range(8)]
    out = Image.new("RGBA", (CW * 4, CH * 2), (34, 30, 34, 0))
    one = os.path.join(SRC, "auto_smyk_p_src.png")
    if name in ("auto", "smyk") and os.path.exists(one):   # retouche : les deux derapages a droite (40 degres a gauche de l'image, 55 a droite)
        r = Image.fromarray(vert(np.asarray(Image.open(one).convert("RGB"))))
        i, f, box = (4, .5, (0, 0, 712, r.height)) if name == "auto" else (3, .55, (712, 0, r.width, r.height))
        r = r.crop(box)
        c = np.asarray(r.resize((round(r.width * f), round(r.height * f)), Image.LANCZOS))
        cells[i] = cut(name, c, i, np.full(c.shape[:2], i))
    for i, (c, x0, x1, y0, y1) in enumerate(cells):
        if (name, i) in FULL:
            x0, x1 = FULL[name, i]
            part = Image.fromarray(c[y0:y1, x0:x1])
            q = part.resize((CW, min(284, round((y1 - y0) * CW / (x1 - x0)))), Image.LANCZOS)
            out.paste(q, (i % 4 * CW, (i // 4 + 1) * CH - q.height))
            continue
        part = Image.fromarray(c[y0:y1, x0:x1])
        k = CW / w if name in SAME else min((CW - 14) / (x1 - x0), (CH - 8) / (y1 - y0))
        cx = (x1 - x0) / 2
        if name in ("auto", "smyk"):              # centrer sur la carrosserie bleue, pas sur la poussiere
            p = c[y0:y1, x0:x1].astype(int)
            blue = (p[..., 3] > 128) & (p[..., 2] > p[..., 0] + 50) & (p[..., 1] > 110)
            xs = np.where(blue.sum(0) > 6)[0]
            cx = (xs.min() + xs.max()) / 2
        q = part.resize((max(1, round(part.width * k)), max(1, round(part.height * k))), Image.LANCZOS)
        up = 26 if (name, i) == ("smyk", 4) else (CH - q.height) // 2 if name == "efekty" else 0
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
    s = re.sub(r"export const PAINTED = \{[^}]*\};[^\n]*", "export const PAINTED = { " + ", ".join(f"{d}: 'art/tatry/{d}.webp" + ("?v=2" if d in ("auto", "smyk") else "") + "'" for d in done) + " };   // ecrit par tools/import_rally.py", s, count=1)
    open(p, "w", encoding="utf-8").write(s)
    print("peint :", ", ".join(done))


if __name__ == "__main__":
    main()
