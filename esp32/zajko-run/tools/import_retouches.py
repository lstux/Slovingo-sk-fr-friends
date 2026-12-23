#!/usr/bin/env python3
"""Revue du 23 dec. 2026 : rebranche les poses peintes jamais utilisees (pigeons, arret, passerelle en bois),
redecoupe le train et les jets, dessine l'eau, les echelles et les fils electriques. Se relance sans risque.

    python3 tools/import_retouches.py && python3 tools/build_assets.py
"""
import os
import sys

import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_ai as I  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S, O = os.path.join(ROOT, "art", "sources"), os.path.join(ROOT, "art", "objects")


def load(n):
    return I.key_out(Image.open(os.path.join(S, n)).convert("RGBA"), None)


def grid(n):
    return I.grid_frames(load(n), 2, 4)


def scaled(f, s, colors=48):
    f = I.crop_alpha(f)
    return I.quantize_rgba(I.shrink(f, max(1, round(f.width * s)), max(1, round(f.height * s))), colors)


def cell(im, w, h, y=None, line=True):
    """Centre l'image dans une case ; y = haut de l'image (None : pose au sol)."""
    c = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    c.alpha_composite(im, ((w - im.width) // 2, h - 1 - im.height if y is None else y))
    return I.outline(c) if line else c


def sheet(name, cells):
    w, h = cells[0].size
    s = Image.new("RGBA", (w * len(cells), h), (0, 0, 0, 0))
    for i, c in enumerate(cells):
        s.paste(c, (i * w, 0))
    s.save(os.path.join(O, f"{name}_{w}x{h}.png"))


def hard(im, t=128):
    a = np.array(im)
    a[..., 3] = np.where(a[..., 3] >= t, 255, 0)
    return Image.fromarray(a)


def birds():
    f = grid("holuby_src.png")
    k = 0.088
    # marche : pas, pattes jointes, assomme, autre pas
    sheet("holub", [cell(scaled(f[i], k), 48, 32) for i in (0, 2, 7, 1)])
    # plongeur : perche, ailes hautes, ailes basses, pique, assomme, alerte
    sheet("letec", [cell(scaled(f[2], k), 48, 32), cell(scaled(f[4], k), 48, 32, 1), cell(scaled(f[5], k), 48, 32, 6),
                    cell(scaled(f[6], k), 48, 32, 4), cell(scaled(f[7], k), 48, 32), cell(scaled(f[3], k), 48, 32)])
    w = grid("nepriatelia_src.png")
    old = Image.open(os.path.join(O, "osa_32x32.png")).convert("RGBA").crop((0, 0, 64, 32))
    k = 28 / max(I.crop_alpha(w[4]).height, I.crop_alpha(w[4]).width)
    sheet("osa", [old.crop((0, 0, 32, 32)), old.crop((32, 0, 64, 32)), cell(scaled(w[7], k), 32, 32)])


def objects():
    p = grid("predmety_src.png")
    st = scaled(p[2], 46 / I.crop_alpha(p[2]).height)
    a = cell(st, 24, 48)
    on = np.array(a)   # active : le disque blanc devient jaune
    m = (on[..., 3] > 0) & (on[..., 0] > 200) & (on[..., 1] > 200) & (np.arange(48)[:, None] < 24)
    on[m, :3] = (255, 214, 60)
    sheet("zastavka", [a, Image.fromarray(on)])
    # passerelle en bois : le tablier, sans ses cordes
    d = I.crop_alpha(p[5])
    b = np.array(d)
    rows = np.where((b[..., 3] > 0).mean(1) > 0.9)[0]
    d = I.crop_alpha(d.crop((0, rows[0], d.width, d.height)))
    d = I.quantize_rgba(hard(d.resize((48, 9), Image.LANCZOS)), 32)
    c = Image.new("RGBA", (48, 16), (0, 0, 0, 0))
    c.paste(d, (0, 0))
    sheet("plosina", [I.outline(c)])
    # jets de vapeur : la case entiere, avec les eclaboussures
    j = grid("udolie_jets_src.png")[:4]
    k = 62 / max(I.crop_alpha(f).height for f in j)
    cs = [cell(scaled(f, k), 48, 64, line=False) for f in j]
    sheet("potrubie", cs)


def train():
    im = load("vlak_b_src.png")
    a = np.array(im)[..., 3] > 0
    rows = a.any(1)
    ys, inside = [], False
    for y, r in enumerate(list(rows) + [False]):
        if r and not inside:
            y0, inside = y, True
        elif not r and inside:
            inside = False
            if y - y0 > 60:
                ys.append((y0, y))
    assert len(ys) == 3, ys
    loco, mid, tail = [I.crop_alpha(im.crop((0, a_, im.width, b_))) for a_, b_ in ys]
    out = []
    for c in (mid, tail, loco):
        c = I.quantize_rgba(hard(c.resize((128, 46), Image.LANCZOS)), 64)
        z = Image.new("RGBA", (128, 64), (0, 0, 0, 0))
        z.paste(c, (0, 10))
        out.append(z)
    sheet("vagon", out)


WATER = {"raj": ((226, 246, 252), (96, 184, 222), (58, 138, 190), (40, 104, 156)),
         "udolie": ((226, 240, 244), (110, 172, 190), (74, 134, 158), (54, 104, 130)),
         "tatry": ((170, 200, 220), (52, 92, 130), (30, 62, 98), (20, 44, 76))}


def water(phase, cols):
    foam, light, body, deep = cols
    t = np.zeros((16, 16, 4), np.uint8)
    for x in range(16):
        top = round(2.0 + 1.4 * np.sin((x + phase) * np.pi / 8))
        for y in range(16):
            if y < top:
                continue
            c = foam if y < top + 2 else light if y < top + 5 else body
            t[y, x] = (*c, 255)
    for x0, y in ((2, 9), (10, 12)):
        for x in range(4):
            t[y, (x0 + x + phase // 2) % 16, :3] = light
    return Image.fromarray(t)


def deep_water(cols):
    t = np.zeros((16, 16, 4), np.uint8)
    t[:] = (*cols[2], 255)
    for x0, y, n, c in ((1, 3, 5, 3), (9, 6, 4, 1), (4, 11, 4, 3), (12, 13, 5, 3)):
        for x in range(n):
            t[y, (x0 + x) % 16, :3] = cols[c]
    return Image.fromarray(t)


def ladder(metal):
    rail, light, ink = ((112, 122, 134), (176, 186, 196), (34, 34, 46)) if metal else ((142, 88, 42), (206, 146, 78), (52, 32, 26))
    t = np.zeros((16, 16, 4), np.uint8)
    for y0 in (1, 9):
        for y, c in ((y0, ink), (y0 + 1, light), (y0 + 2, rail), (y0 + 3, ink)):
            t[y, 3:13] = (*c, 255)
    for x0 in (1, 11):
        for x, c in ((x0, ink), (x0 + 1, light), (x0 + 2, rail), (x0 + 3, ink)):
            t[:, x] = (*c, 255)
    return Image.fromarray(t)


def wire(phase):
    """Cable charge : deux isolateurs, un arc jaune qui bouge."""
    t = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    a = np.array(t)
    a[11:13, :] = (38, 38, 50, 255)
    zig = ((0, 9), (2, 5), (4, 8), (6, 3), (8, 7), (10, 2), (12, 7), (14, 4), (15, 9)) if phase == 0 else \
          ((0, 9), (2, 7), (4, 3), (6, 8), (8, 4), (10, 8), (12, 3), (14, 7), (15, 9))
    for (x0, y0), (x1, y1) in zip(zig, zig[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
            a[y, x] = (255, 252, 214, 255)
            for dx, dy in ((0, 1), (0, -1)):
                if 0 <= y + dy < 16 and tuple(a[y + dy, x]) != (255, 252, 214, 255):
                    a[y + dy, x] = (255, 190, 30, 255)
    out = I.outline(Image.fromarray(a))
    return out


def tiles():
    for th in ("kosice", "sucho", "raj", "udolie", "tatry", "data", "bratislava", "hrad"):
        p = os.path.join(ROOT, "art", th, "tiles.png")
        t = Image.open(p).convert("RGBA")

        def put(i, im):
            t.paste(im, ((i % 8) * 16, (i // 8) * 16))
        if th in WATER:
            put(15, water(0, WATER[th])), put(17, water(8, WATER[th])), put(16, deep_water(WATER[th]))
        if th in ("raj", "udolie"):
            put(14, ladder(th != "raj"))
        if th == "bratislava":
            put(22, wire(0)), put(23, wire(1))
        if th in ("kosice", "sucho"):   # piques : toute la largeur, acier fonce et contour, au lieu de 8 px beiges
            a = np.zeros((16, 16, 4), np.uint8)
            for x0 in (0, 5, 11):
                for y in range(4, 14):
                    w = (y - 2) // 4
                    a[y, x0 + 2 - w // 2: x0 + 3 + (w + 1) // 2] = (*((236, 240, 244) if y < 7 else (150, 158, 172)), 255)
            a[13:16, :] = (178, 58, 40, 255)
            put(13, I.outline(Image.fromarray(a)))
        t.save(p)


def biggest(f, keep=0.15):
    """Ne garde que les gros morceaux (retire traits de vitesse et spirales trop petits)."""
    import cv2
    a = np.array(f)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype("uint8"))
    big = st[1:, 4].max()
    for i in range(1, n):
        if st[i][4] < big * keep:
            a[lab == i] = 0
    return Image.fromarray(a)


def retouches():
    """Les deux planches du 23 dec. : coursier sanglier ; corbeau, rocher, bac du chateau, cable."""
    a = np.array(Image.open(os.path.join(S, "kolobezka_v2_src.png")).convert("RGBA"))
    q = a.astype(int)   # veste vert citron sur fond vert : on n'enleve que le vert franc
    a[(q[..., 1] - q[..., 0] > 60) & (q[..., 1] - q[..., 2] > 60)] = 0
    g = I.grid_frames(Image.fromarray(a), 2, 4)
    fr = [biggest(g[0]), g[1], biggest(g[2], 0.03), g[3]]
    k = 0.118
    c = [cell(scaled(f, k if i < 3 else 46 / I.crop_alpha(f).width), 48, 48) for i, f in enumerate(fr)]
    sheet("kolobezka", [c[0], c[1], c[3], c[2]])   # roule, saute, assomme, sonne
    r = grid("retouches_src.png")
    t = grid("tatry_ennemis_src.png")
    k = 30 / I.crop_alpha(r[0]).width
    up, down = (cell(scaled(t[i], 30 / I.crop_alpha(t[i]).width), 32, 32, 3) for i in (4, 5))
    sheet("krkavec", [cell(scaled(r[0], k), 32, 32), up, down, cell(scaled(r[1], k), 32, 32)])
    for name, i in (("balvan", 2), ("zahon", 3)):
        im = I.crop_alpha(r[i]).resize((40, 32), Image.LANCZOS)
        sheet(name, [I.quantize_rgba(hard(im), 48)])
    p = os.path.join(ROOT, "art", "bratislava", "tiles.png")
    b = Image.open(p).convert("RGBA")
    raw = load("retouches_src.png")
    for i, x0 in ((22, 112), (23, 654)):
        w = hard(raw.crop((x0, 484, x0 + 322, 640)).resize((16, 15), Image.LANCZOS), 110)
        z = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        z.paste(w, (0, 1))
        z = I.outline(z)
        b.paste(z, ((i % 8) * 16, (i // 8) * 16))
    b.save(p)


def crumbs(path, w, h):
    """Retire les petits traits detaches (fumee, traits de mouvement) devenus des gribouillis a cette taille."""
    import cv2
    im = np.array(Image.open(path).convert("RGBA"))
    for y in range(0, im.shape[0], h):
        for x in range(0, im.shape[1], w):
            c = im[y:y + h, x:x + w]
            n, lab, st, _ = cv2.connectedComponentsWithStats((c[..., 3] > 0).astype("uint8"), connectivity=8)
            if n > 2:
                big = st[1:, 4].max()
                for i in range(1, n):
                    if st[i][4] < big * 0.1:
                        c[lab == i] = 0
    Image.fromarray(im).save(path)


birds(), objects(), train(), tiles(), retouches()
crumbs(os.path.join(O, "gazda_48x48.png"), 48, 48)
# Andrea : traits de mouvement colles au dessin (repos 3, victoire 2)
_p = os.path.join(ROOT, "art", "sprites", "rabbit_48x48.png")
_a = np.array(Image.open(_p).convert("RGBA"))
_a[0:7, 108:116] = 0
_a[245:254, 77:85] = 0
Image.fromarray(_a).save(_p)
