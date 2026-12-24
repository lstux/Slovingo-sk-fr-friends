#!/usr/bin/env python3
"""Integre les images peintes : art/sources/*_src.png -> art/<dossier>/*.webp, puis met a jour PAINTED dans js/art.js.

    python3 tools/import_rally.py            (les images nouvelles ou changees de art/sources)
    python3 tools/import_rally.py ke_miesta  (seulement celles-la) ; --all pour tout refaire

Dossiers : art/tatry (premiere speciale et planches communes), art/ba, bo, or, sp, ke, po (une par speciale), art/dielna (l'atelier).
Planches : fond magenta retire (avec la couleur des bords recalculee), chaque case recadree, posee en bas et centree
dans une case de 512 x 341. Les rubans (FULL, STRIP) sont etires d'un bord a l'autre de leur case.
Panoramas : les deux bords sont raccordes entre les deux moities d'une paire (une moitie seule est posee telle quelle).
"""
import os
import re
import sys
import zlib

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, ART = os.path.join(ROOT, "art", "sources"), os.path.join(ROOT, "art")
CW, CH = 512, 341
FULL = {("krajnica", 2): (1207, 1718), ("okraj", 4): (66, 481)}   # rubans : du milieu d'un poteau au milieu d'un autre (px source)
STRIP = {("ba_okolie", 0), ("ba_okolie", 1), ("ba_okolie", 2), ("bo_okolie", 0), ("bo_okolie", 1), ("bo_okolie", 2), ("or_okolie", 0),
         ("sp_okolie", 0), ("sp_okolie", 1), ("ke_okolie", 0), ("ke_okolie", 1), ("po_okolie", 0)}   # facades, champs, parapet : la case entiere
PAIRS = [("sever", "juh")] + [(i + "_a", i + "_b") for i in ("ba", "bo", "or", "sp", "ke", "po")]
PLAIN = {"titul": (1536, 1024), "garaz": (1024, 1536)}   # images pleines
CROP = {("sp_miesta", 5): .7}                     # garder seulement le haut du dessin (la colline est faite par le jeu)
EDGES = {("or_okolie", 0): (974, 1313, 1800), ("ke_okolie", 0): (648, 1373, 1565), ("ke_okolie", 1): (458, 900, 1505), ("po_okolie", 0): (800, 1040, 1640)}   # rangee dont les cases ne sont pas egales : les vraies limites (px source)
ROSE = {("or_okolie", 1), ("sp_okolie", 2), ("sp_okolie", 3), ("sp_okolie", 6), ("ke_okolie", 0), ("ke_okolie", 1)}                        # feuillages ou il reste du rose
SAME = {"auto", "smyk", "efekty", "marek", "pilot", "kopilot"}                 # la meme echelle dans toutes les cases
VIOLET = {("ke_okolie", 7), ("stromy", 7), ("okraj", 7)} | {("divaci", i) for i in range(8)}   # vraies couleurs roses ou violettes : a garder


def out(name):
    """Le fichier webp d'une image."""
    n = name.replace("panorama_", "")
    d = n[:2] if n[2:3] == "_" and n[:2] in ("ba", "bo", "or", "sp", "ke", "po") else "dielna" if n in ("marek", "garaz", "tovar_a", "tovar_b", "doplnky") else "tatry"
    os.makedirs(os.path.join(ART, d), exist_ok=True)
    return os.path.join(ART, d, name + ".webp")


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
    if name in ("marek", "pilot", "kopilot") or (name, i) in ROSE or (name, i) in STRIP and not name.startswith("ba"):   # rose reste entre les tiges : devient du feuillage sombre, ou du vide s'il est clair
        q = a.astype(int)
        rose = (np.minimum(q[..., 0], q[..., 2]) - q[..., 1] > 38) & (c[..., 3] > 0)
        c[rose & ((q.sum(2) > 330) | (name in ("marek", "pilot", "kopilot")))] = (34, 30, 34, 0)
        c[rose & (q.sum(2) <= 330), :3] = (38, 66, 34)
    if name == "ke_okolie" and i in (6, 7):       # fontaine : jets dores ; terrasse : magenta oublie entre les pieds
        q = a.astype(int)
        m = np.minimum(q[..., 0], q[..., 2]) - q[..., 1]
        if i == 6:
            z = (m > 14) & (c[..., 3] > 60) & (q.sum(2) > 330)
            c[z, :3] = (255, 236, 176)
        else:
            c[(m > 110) & (q[..., 0] > 190)] = (34, 30, 34, 0)
    if name == "po_okolie" and i in (1, 3, 4, 5): # halos roses des lanternes retires, vapeur blanche
        q = a.astype(int)
        z = (np.minimum(q[..., 0], q[..., 2]) - q[..., 1] > 20) & (c[..., 3] > 0) & (q.sum(2) > 330)
        c[z & (q.sum(2) > 610), :3] = (232, 234, 240)
        c[z & (q.sum(2) <= 610)] = (34, 30, 34, 0)
    ys, xs = np.where(c[..., 3] > 128)
    return c, xs.min(), xs.max() + 1, ys.min(), ys.max() + 1


def owners(a, name=""):
    h, w = a.shape[0] // 2, a.shape[1] // 4
    E = [EDGES.get((name, k), (w, 2 * w, 3 * w)) for k in (0, 1)]
    al = (key(a, np.zeros(a.shape[:2], bool))[..., 3] > 60).astype(np.uint8)
    n, lab, st, ce = cv2.connectedComponentsWithStats(al, connectivity=8)
    to = np.full(n, -1)
    for j in range(1, n):
        if st[j, 4] > 25:                         # les poussieres de moins de 25 pixels sont jetees
            k = min(1, int(ce[j][1] // h))
            to[j] = sum(ce[j][0] >= e for e in E[k]) + 4 * k
    own = to[lab]
    col = np.minimum(3, np.arange(a.shape[1]) // w)[None] + 4 * np.minimum(1, np.arange(a.shape[0]) // h)[:, None]
    for j in range(1, n):                         # deux dessins voisins qui se touchent : on coupe a la limite des cases
        if to[j] >= 0 and E[to[j] // 4][0] == w and (st[j, 2] > 1.3 * w or st[j, 3] > 1.3 * h):
            own = np.where(lab == j, col, own)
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
    own = owners(a, name)
    cells = [cut(name, a, i, own) for i in range(8)]
    im = Image.new("RGBA", (CW * 4, CH * 2), (34, 30, 34, 0))
    one = os.path.join(SRC, "auto_smyk_p_src.png")
    if name in ("auto", "smyk") and os.path.exists(one):   # retouche : les deux derapages a droite (40 degres a gauche de l'image, 55 a droite)
        r = Image.fromarray(vert(np.asarray(Image.open(one).convert("RGB"))))
        i, f, box = (4, .5, (0, 0, 712, r.height)) if name == "auto" else (3, .55, (712, 0, r.width, r.height))
        r = r.crop(box)
        c = np.asarray(r.resize((round(r.width * f), round(r.height * f)), Image.LANCZOS))
        cells[i] = cut(name, c, i, np.full(c.shape[:2], i))
    for i, (c, x0, x1, y0, y1) in enumerate(cells):
        if (name, i) in STRIP:                    # les 16 % du haut de la case ne sont pas utilises par le ruban (view.js)
            e = max(2, round((x1 - x0) * .012))
            q = Image.fromarray(c[y0:y1, x0 + e:x1 - e]).resize((CW, round(CH * .84) - 1), Image.LANCZOS)
            im.paste(q, (i % 4 * CW, (i // 4 + 1) * CH - q.height))
            continue
        if (name, i) in FULL:
            x0, x1 = FULL[name, i]
            part = Image.fromarray(c[y0:y1, x0:x1])
            q = part.resize((CW, min(284, round((y1 - y0) * CW / (x1 - x0)))), Image.LANCZOS)
            im.paste(q, (i % 4 * CW, (i // 4 + 1) * CH - q.height))
            continue
        y1 = round(y0 + (y1 - y0) * CROP.get((name, i), 1))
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
        im.paste(cell, (i % 4 * CW, i // 4 * CH))
    im.save(out(name), quality=90, method=6, exact=True)


def ridge(a, x):
    """Hauteur de la crete dans la colonne x : la premiere ligne nettement plus sombre que le ciel."""
    col = a[:, max(0, x - 3):x + 4].astype(int).mean(1).sum(1)
    h = a.shape[0]
    ciel = col[int(h * .3):int(h * .5)].min()          # le ciel le plus sombre, nuages compris
    sol = col[int(h * .76):int(h * .86)].mean()
    T = ciel - max(12, .25 * (ciel - sol))
    for y in range(int(h * .5), int(h * .8)):          # la premiere ligne sous laquelle tout reste plus sombre que le ciel
        if col[y:y + 24].max() < T + 8 and col[y] < T:
            return y
    return int(h * .72)


def lune(a, dy=128):
    """La lune de Presov plus bas dans le ciel, pour la voir en entier au telephone couche."""
    a = a.astype(np.float32)
    x, y, r = 1506, 273, 168
    ciel = a[:, x + r + 40:x + r + 90].mean(1)[:, None]      # le degrade du ciel, sans la lune
    d = a[y - r:y + r, x - r:x + r] - ciel[y - r:y + r]
    yy, xx = np.mgrid[-r:r, -r:r]
    f = np.clip((r - np.hypot(xx, yy)) / 30, 0, 1)[..., None]
    z = a[y - r:y + r, x - r:x + r]
    a[y - r:y + r, x - r:x + r] = z - d * f
    a[y + dy - r:y + dy + r, x - r:x + r] += np.clip(d, 0, None) * f
    return np.clip(a, 0, 255).astype(np.uint8)


def panoramas(p, q):
    P = {k: np.asarray(Image.open(os.path.join(SRC, f"panorama_{k}_src.png")).convert("RGB").resize((2172, 724), Image.LANCZOS)) for k in (p, q)}
    if p == "po_a":
        P[p] = lune(P[p])
    H, W = 724, 2172
    N, B = 320, 150                               # largeur du raccord : hauteur, puis couleur
    fixed = {}
    for k, o in ((p, q), (q, p)):
        a, b = P[k], P[o]
        r = a.copy()
        for side in (0, 1):                       # le bord gauche de l'un touche le bord droit de l'autre
            x_a, x_b = (0, W - 1) if side == 0 else (W - 1, 0)
            goal = (ridge(a, x_a) + ridge(b, x_b)) / 2
            for i in range(N):
                x = i if side == 0 else W - 1 - i
                f = .5 + .5 * np.cos(np.pi * i / N)
                d = np.clip(goal - ridge(a, x_a), -45, 45) * f
                ys = np.clip(np.arange(H) - d * np.clip(np.arange(H) / 400, 0, 1) * np.clip((H - np.arange(H)) / 120, 0, 1), 0, H - 1)
                y0 = ys.astype(int)
                t = (ys - y0)[:, None]
                r[:, x] = a[y0, x] * (1 - t) + a[np.minimum(y0 + 1, H - 1), x] * t
        fixed[k] = r
    for k, o in ((p, q), (q, p)):
        a, b = fixed[k].astype(np.float32), fixed[o].astype(np.float32)
        r = a.copy()
        for i in range(B):
            f = .5 * (.5 + .5 * np.cos(np.pi * i / B))
            r[:, i] = a[:, i] * (1 - f) + b[:, W - 1 - i] * f
            r[:, W - 1 - i] = a[:, W - 1 - i] * (1 - f) + b[:, i] * f
        Image.fromarray(r.astype(np.uint8)).save(out("panorama_" + k), quality=88, method=6)
    print("ciel tout en haut (world.sky dans js/stages.js)", ["#%02x%02x%02x" % tuple(int(v) for v in P[k][:4].mean((0, 1))) for k in P])


def main():
    args = [x for x in sys.argv[1:] if x != "--all"]
    names = sorted(f[:-8] for f in os.listdir(SRC) if f.endswith("_src.png") and f != "auto_smyk_p_src.png")
    src = lambda n: os.path.join(SRC, n + "_src.png")
    todo = [n for n in names if n in args] if args else names if "--all" in sys.argv else [n for n in names if not os.path.exists(out(n)) or os.path.getmtime(src(n)) > os.path.getmtime(out(n))]
    for p, q in PAIRS:
        have = [k for k in (p, q) if "panorama_" + k in names]
        if any("panorama_" + k in todo for k in have):
            if len(have) == 2:
                panoramas(p, q)
            else:
                Image.open(src("panorama_" + have[0])).convert("RGB").resize((2172, 724), Image.LANCZOS).save(out("panorama_" + have[0]), quality=88, method=6)
    for n in todo:
        if n in PLAIN:
            Image.open(src(n)).convert("RGB").resize(PLAIN[n], Image.LANCZOS).save(out(n), quality=86, method=6)
        elif not n.startswith("panorama"):
            sheet(n)
    done = {}
    for d in sorted(os.listdir(ART)):
        if d not in ("sources", "refs", "portraits") and os.path.isdir(os.path.join(ART, d)):
            for f in sorted(os.listdir(os.path.join(ART, d))):
                if f.endswith(".webp"):           # h : change avec le contenu, pour que le telephone ne garde pas l'ancienne image
                    done[f[:-5]] = f"art/{d}/{f}?h={zlib.crc32(open(os.path.join(ART, d, f), 'rb').read()):08x}"
    p = os.path.join(ROOT, "js", "art.js")
    s = open(p, encoding="utf-8").read()
    s = re.sub(r"export const PAINTED = \{[^}]*\};[^\n]*", "export const PAINTED = { " + ", ".join(f"{k}: '{v}'" for k, v in done.items()) + " };   // ecrit par tools/import_rally.py", s, count=1)
    open(p, "w", encoding="utf-8").write(s)
    print("importe :", ", ".join(todo) or "rien de nouveau")


if __name__ == "__main__":
    main()
