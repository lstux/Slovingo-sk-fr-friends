#!/usr/bin/env python3
"""Images provisoires du nouveau niveau 1-1 : pigeon plongeur, trottinette, piece a conviction.

    python3 tools/make_placeholder_run2.py

Elles partent des images deja importees (pigeon, ecureuil) et seront remplacees par les nouvelles.
Une image deja presente dans art/sources/<nom>_* (importee) n'est jamais remplacee.
"""
import glob
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OBJ = os.path.join(ROOT, "art", "objects")
INK, GREY, LIGHT, DARK = (34, 26, 46, 255), (120, 124, 142, 255), (164, 168, 184, 255), (84, 86, 104, 255)


def save(name, img):
    if glob.glob(os.path.join(ROOT, "art", "sources", name.split("_")[0] + "_*")):
        print(name, ": image importee, conservee")
        return
    img.save(os.path.join(OBJ, name + ".png"))
    print(name)


def poly(d, pts, fill):
    d.polygon(pts, fill=fill, outline=INK)


def letec():
    """0 perche, 1 ailes hautes, 2 ailes basses, 3 plongeon, 4 assomme (le pigeon regarde a droite)."""
    src = Image.open(os.path.join(OBJ, "holub_48x32.png")).convert("RGBA")
    out = Image.new("RGBA", (48 * 5, 32), (0, 0, 0, 0))
    perch, down = src.crop((0, 0, 48, 32)), src.crop((96, 0, 144, 32))
    out.paste(perch, (0, 0))
    body = perch.copy()
    body.paste((0, 0, 0, 0), (0, 28, 48, 32))   # en vol, pas de pattes
    for f, wing in ((1, [(17, 17), (8, 1), (15, 2), (20, 4), (26, 16)]), (2, [(17, 17), (9, 30), (16, 31), (22, 28), (27, 18)])):
        c = body.copy()
        d = ImageDraw.Draw(c)
        poly(d, wing, GREY)
        d.line([wing[0], wing[1]], fill=DARK)
        d.line([((wing[0][0] + wing[4][0]) // 2, 17), wing[2]], fill=LIGHT)
        out.paste(c, (48 * f, 0))
    dive = body.rotate(-38, resample=Image.NEAREST, center=(24, 18))
    d = ImageDraw.Draw(dive)
    poly(d, [(22, 14), (6, 4), (9, 11), (16, 19)], GREY)
    out.paste(dive, (48 * 3, 0))
    out.paste(down, (48 * 4, 0))
    save("letec_48x32", out)


def kolobezka():
    """Un ecureuil en trottinette, vers la gauche : 2 images de roulement, 1 renverse."""
    sq = Image.open(os.path.join(OBJ, "vevericka_32x32.png")).convert("RGBA")
    rider = sq.crop((0, 0, 32, 32)).transpose(Image.FLIP_LEFT_RIGHT)
    flat = sq.crop((64, 0, 96, 32)).transpose(Image.FLIP_LEFT_RIGHT)
    out = Image.new("RGBA", (48 * 3, 48), (0, 0, 0, 0))
    for f in range(3):
        c = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        if f < 2:
            d.line([(12, 42), (15, 18)], fill=INK, width=3)          # guidon
            d.line([(12, 42), (15, 18)], fill=(40, 170, 150, 255))
            d.line([(10, 18), (19, 18)], fill=INK, width=3)
            d.rectangle((12, 39, 38, 42), fill=(40, 170, 150, 255), outline=INK)
            c.alpha_composite(rider, (13, 8))
        else:
            d.rectangle((8, 40, 34, 43), fill=(40, 170, 150, 255), outline=INK)
            c.alpha_composite(flat, (12, 8))
        for x in (9, 33):
            d.ellipse((x, 40, x + 7, 47), fill=(60, 60, 72, 255), outline=INK)
            if f % 2:
                d.line([(x + 3, 42), (x + 3, 45)], fill=LIGHT)
            else:
                d.line([(x + 2, 43), (x + 5, 43)], fill=LIGHT)
        out.paste(c, (48 * f, 0))
    save("kolobezka_48x48", out)


def dokaz():
    """Le ticket de tram : jaune pale, une bande rouge, un trou de composteur."""
    c = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.polygon([(1, 5), (13, 2), (14, 10), (2, 13)], fill=(250, 232, 168, 255), outline=INK)
    d.line([(3, 7), (12, 5)], fill=(206, 52, 48, 255))
    d.line([(4, 10), (9, 9)], fill=(120, 104, 84, 255))
    d.point((12, 8), fill=INK)
    save("dokaz_16x16", c)


letec()
kolobezka()
dokaz()
