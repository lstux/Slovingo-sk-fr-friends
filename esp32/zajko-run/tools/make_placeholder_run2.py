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


def vagon():
    """Le train : 0 voiture, 1 derniere voiture (plateforme a gauche), 2 locomotive. Toit plat a y = 10."""
    out = Image.new("RGBA", (128 * 3, 64), (0, 0, 0, 0))
    blue, white, glass = (36, 84, 160, 255), (236, 232, 218, 255), (120, 160, 190, 255)
    for f in range(3):
        c = Image.new("RGBA", (128, 64), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        left = 18 if f == 1 else 4
        d.rectangle((left, 14, 123, 52), fill=white, outline=INK)
        d.rectangle((left + 1, 36, 122, 51), fill=blue)
        d.rectangle((4, 10, 123, 14), fill=(96, 104, 118, 255), outline=INK)      # le toit, plat
        if f == 2:
            d.polygon([(100, 14), (123, 30), (123, 52), (100, 52)], fill=(208, 60, 48, 255), outline=INK)
            d.polygon([(103, 18), (119, 30), (103, 30)], fill=glass, outline=INK)
            d.rectangle((left + 1, 36, 99, 51), fill=(208, 60, 48, 255))
            d.ellipse((116, 40, 121, 45), fill=(255, 236, 150, 255), outline=INK)
        for x in range(left + 8, 96 if f == 2 else 112, 18):
            d.rectangle((x, 19, x + 11, 31), fill=glass, outline=INK)
            d.line([(x + 2, 29), (x + 6, 21)], fill=(190, 216, 232, 255))
        if f == 1:
            d.rectangle((4, 48, 18, 52), fill=DARK, outline=INK)                   # la plateforme ouverte
            d.line([(5, 34), (5, 48)], fill=INK)
            d.line([(5, 34), (18, 34)], fill=INK)
            d.rectangle((7, 44, 9, 46), fill=(220, 40, 40, 255))
        for x in (16, 32, 88, 104):
            d.ellipse((x, 51, x + 11, 62), fill=(58, 58, 70, 255), outline=INK)
            d.point((x + 5, 56), fill=LIGHT)
        if f < 2:
            d.line([(123, 50), (127, 50)], fill=INK, width=2)
        out.paste(c, (128 * f, 0))
    save("vagon_128x64", out)


def dokazy():
    """Toutes les pieces, une case par niveau : 1-1 le ticket, 1-2 le permis (les autres : le ticket en attendant)."""
    p = os.path.join(OBJ, "dokaz_16x16.png")
    ticket = Image.open(p).convert("RGBA").crop((0, 0, 16, 16))
    out = Image.new("RGBA", (32, 16), (0, 0, 0, 0))
    out.paste(ticket, (0, 0))
    c = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.rectangle((2, 0, 13, 15), fill=(250, 248, 236, 255), outline=INK)
    for y in (3, 5, 7):
        d.line([(4, y), (11, y)], fill=(130, 134, 150, 255))
    d.ellipse((7, 9, 12, 14), outline=(40, 84, 180, 255))
    out.paste(c, (16, 0))
    out.save(p)
    print("dokaz_16x16 (2 cases)")


vagon()
dokazy()


# ---------------------------------------------------------------- monde 2 : Slovensky raj
GREEN, GREEN2, BELLY = (92, 150, 62, 255), (62, 112, 48, 255), (214, 222, 150, 255)
WOOD, WOOD2, WOOD3 = (150, 104, 62, 255), (112, 74, 44, 255), (206, 164, 108, 255)
AVENTURE = os.path.join(os.path.dirname(os.path.dirname(ROOT)), "web-games", "aventure", "art")


def zaba():
    """Grenouille (vers la droite) : 0 assise, 1 en l'air, 2 assommee."""
    out = Image.new("RGBA", (96, 32), (0, 0, 0, 0))
    for f in range(3):
        c = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        if f == 0:
            d.ellipse((3, 18, 15, 31), fill=GREEN2, outline=INK)
            d.ellipse((6, 14, 27, 30), fill=GREEN, outline=INK)
            d.ellipse((15, 20, 27, 30), fill=BELLY)
            d.rectangle((20, 28, 29, 31), fill=GREEN2, outline=INK)
        elif f == 1:
            d.line([(8, 22), (1, 30)], fill=INK, width=5)
            d.line([(8, 22), (1, 30)], fill=GREEN2, width=3)
            d.ellipse((6, 9, 28, 23), fill=GREEN, outline=INK)
            d.ellipse((15, 14, 27, 23), fill=BELLY)
            d.line([(24, 20), (30, 26)], fill=INK, width=3)
        else:
            d.ellipse((4, 20, 28, 31), fill=BELLY, outline=INK)
            for x in (7, 22):
                d.line([(x, 20), (x - 2, 12)], fill=GREEN2, width=3)
        if f < 2:
            y = 8 if f == 0 else 4
            d.ellipse((18, y, 26, y + 8), fill=(250, 246, 220, 255), outline=INK)
            d.rectangle((22, y + 3, 24, y + 5), fill=INK)
        out.paste(c, (32 * f, 0))
    save("zaba_32x32", out)


def netopier():
    """Chauve-souris : 0 suspendue, 1 ailes hautes, 2 ailes basses."""
    out = Image.new("RGBA", (96, 32), (0, 0, 0, 0))
    fur, wing = (94, 72, 110, 255), (64, 50, 82, 255)
    for f in range(3):
        c = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        if f == 0:
            d.polygon([(10, 2), (22, 2), (24, 20), (16, 26), (8, 20)], fill=wing, outline=INK)
            d.ellipse((11, 16, 21, 27), fill=fur, outline=INK)
            eyes = [(13, 21), (18, 21)]
        else:
            tip = 3 if f == 1 else 27
            d.polygon([(13, 14), (1, tip), (4, 18), (9, 20)], fill=wing, outline=INK)
            d.polygon([(19, 14), (31, tip), (28, 18), (23, 20)], fill=wing, outline=INK)
            d.polygon([(11, 11), (12, 5), (15, 10)], fill=fur, outline=INK)
            d.polygon([(21, 11), (20, 5), (17, 10)], fill=fur, outline=INK)
            d.ellipse((10, 9, 22, 22), fill=fur, outline=INK)
            eyes = [(13, 13), (18, 13)]
            d.line([(14, 18), (14, 20)], fill=(255, 255, 255, 255))
            d.line([(18, 18), (18, 20)], fill=(255, 255, 255, 255))
        for x, y in eyes:
            d.rectangle((x, y, x + 1, y + 2), fill=(255, 220, 90, 255))
        out.paste(c, (32 * f, 0))
    save("netopier_32x32", out)


def klada():
    """Rondin vu par le bout, 4 images de roulement."""
    out = Image.new("RGBA", (96, 24), (0, 0, 0, 0))
    base = Image.new("RGBA", (24, 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(base)
    d.ellipse((2, 2, 21, 21), fill=WOOD2, outline=INK)
    d.ellipse((5, 5, 18, 18), fill=WOOD3)
    d.ellipse((8, 8, 15, 15), outline=WOOD)
    d.line([(12, 3), (12, 8)], fill=INK)
    d.rectangle((5, 15, 7, 17), fill=WOOD2)
    for f in range(4):
        out.paste(base.rotate(90 * f), (24 * f, 0))
    save("klada_24x24", out)


def plt():
    """Le tronc qui descend le torrent (64x24, dessus plat a y = 6)."""
    c = Image.new("RGBA", (64, 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.rounded_rectangle((1, 6, 62, 20), 6, fill=WOOD, outline=INK)
    d.line([(6, 8), (56, 8)], fill=WOOD3)
    for x in (14, 30, 44):
        d.line([(x, 13), (x + 9, 13)], fill=WOOD2)
    d.ellipse((52, 7, 61, 19), fill=WOOD3, outline=INK)
    d.ellipse((55, 10, 58, 16), outline=WOOD)
    d.line([(22, 6), (19, 1)], fill=INK, width=2)
    d.rectangle((16, 0, 20, 2), fill=GREEN)
    save("plt_64x24", c)


def bobor():
    """Le castor : chvost = de profil, la queue a gauche (0 repos, 1 queue levee, 2 coup) ; bobor = l'arrivee."""
    def fit(n, h, flip):
        i = Image.open(os.path.join(AVENTURE, n + ".png")).convert("RGBA")
        i = i.crop(i.getbbox())
        i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
        i.putalpha(i.getchannel("A").point(lambda v: 255 if v > 110 else 0))
        return i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i
    src = fit("bobor2_hammer", 34, True)
    out = Image.new("RGBA", (64 * 3, 48), (0, 0, 0, 0))
    for f in range(3):
        c = Image.new("RGBA", (64, 48), (0, 0, 0, 0))
        body = src.copy()
        cut = round(src.width * 0.26)                     # la queue, redessinee a part pour la faire bouger
        body.paste((0, 0, 0, 0), (0, 0, cut, 34))
        c.alpha_composite(body, (63 - src.width, 14))
        d = ImageDraw.Draw(c)
        x = 63 - src.width + cut + 3
        if f == 1:
            d.polygon([(x, 42), (x - 8, 38), (x - 17, 22), (x - 11, 18), (x - 2, 34)], fill=WOOD2, outline=INK)
        else:
            y = 43 if f == 0 else 45
            d.ellipse((x - 25, y - 4, x, y + 2), fill=WOOD2, outline=INK)
            for k in range(x - 20, x - 3, 5):
                d.line([(k, y - 2), (k + 2, y)], fill=WOOD)
        out.paste(c, (64 * f, 0))
    save("chvost_64x48", out)
    out = Image.new("RGBA", (96, 48), (0, 0, 0, 0))
    for f, n in enumerate(("bobor2_talk", "bobor2_point")):
        i = fit(n, 40, True)
        out.alpha_composite(i, (48 * f + (48 - i.width) // 2, 8))
    save("bobor_48x48", out)


def raj_tiles():
    """Tuiles 18 et 19 du Raj : la dalle fendue qui cede."""
    p = os.path.join(ROOT, "art", "raj", "tiles.png")
    im = Image.open(p).convert("RGBA")
    block = im.crop((7 * 16, 0, 8 * 16, 16))
    for t, n in ((2, 5), (3, 9)):
        b = block.copy()
        d = ImageDraw.Draw(b)
        for pts in ([(2, 0), (5, 6), (3, 11), (6, 15)], [(5, 6), (11, 8), (15, 5)], [(11, 8), (10, 15)])[:3 if n > 5 else 2]:
            d.line(pts, fill=INK)
        im.paste(b, (t * 16, 32))
    im.save(p)


def dokazy2():
    """Ajoute les pieces du monde 2 : la page du registre (vert), l'empreinte de chenille."""
    p = os.path.join(OBJ, "dokaz_16x16.png")
    src = Image.open(p).convert("RGBA")
    out = Image.new("RGBA", (64, 16), (0, 0, 0, 0))
    out.paste(src.crop((0, 0, 32, 16)), (0, 0))
    d = ImageDraw.Draw(out)
    d.rectangle((33, 1, 46, 14), fill=(58, 120, 72, 255), outline=INK)
    d.rectangle((36, 3, 45, 12), fill=(250, 244, 222, 255))
    for y in (5, 7, 9):
        d.line([(37, y), (43, y)], fill=(130, 120, 104, 255))
    d.rectangle((49, 2, 62, 13), fill=(146, 108, 72, 255), outline=INK)
    for x in range(51, 62, 3):
        d.line([(x, 4), (x, 6)], fill=INK)
        d.line([(x, 9), (x, 11)], fill=INK)
    out.save(p)


zaba()
netopier()
klada()
plt()
bobor()
raj_tiles()
dokazy2()


# ---------------------------------------------------------------- monde 3 : Vysoke Tatry
def small(n, h, flip=False):
    """Reduit un personnage du point & click a h pixels de haut."""
    i = Image.open(os.path.join(AVENTURE, n + ".png")).convert("RGBA")
    i = i.crop(i.getbbox())
    i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    i.putalpha(i.getchannel("A").point(lambda v: 255 if v > 110 else 0))
    return i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i


def kamzik():
    """Chamois (vers la droite) : 0 debout, 1-2 galop tete basse, 3 assomme."""
    out = Image.new("RGBA", (48 * 4, 48), (0, 0, 0, 0))
    fur, dark, face = (146, 98, 62, 255), (84, 54, 40, 255), (236, 216, 184, 255)
    for f in range(4):
        c = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        legs = {0: [(14, 46), (19, 47), (31, 46), (35, 47)], 1: [(6, 44), (11, 46), (39, 43), (43, 45)],
                2: [(18, 46), (21, 47), (27, 47), (30, 46)], 3: []}[f]
        for k, (x, y) in enumerate(legs):
            top = (14 if k < 2 else 32, 34)
            d.line([top, (x, y)], fill=INK, width=4)
            d.line([top, (x, y)], fill=dark, width=2)
        d.ellipse((9, 22, 38, 38), fill=fur, outline=INK)
        d.line([(12, 24), (35, 24)], fill=dark, width=2)
        hx, hy = (36, 12) if f == 0 else (39, 22)
        if f == 3:
            d.line([(14, 23), (10, 12)], fill=dark, width=3)
            d.line([(30, 23), (34, 12)], fill=dark, width=3)
            hx, hy = 38, 30
        d.polygon([(30, 25), (hx - 4, hy + 2), (hx + 2, hy + 8), (36, 32)], fill=fur, outline=INK)
        d.ellipse((hx - 5, hy - 1, hx + 7, hy + 9), fill=face, outline=INK)
        d.line([(hx - 3, hy + 1), (hx + 6, hy + 5)], fill=dark, width=2)
        d.rectangle((hx + 1, hy + 2, hx + 2, hy + 3), fill=INK)
        for x in (hx - 2, hx + 1):
            d.line([(x, hy), (x, hy - 8), (x - 3, hy - 9)], fill=INK, width=2)
        out.paste(c, (48 * f, 0))
    save("kamzik_48x48", out)


def krkavec():
    """Corbeau (vers la droite) : 0 perche, 1 ailes hautes, 2 ailes basses."""
    out = Image.new("RGBA", (96, 32), (0, 0, 0, 0))
    blk, hi, beak = (46, 48, 66, 255), (88, 94, 124, 255), (230, 170, 60, 255)
    for f in range(3):
        c = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        d.polygon([(8, 18), (0, 22), (2, 25), (11, 23)], fill=blk, outline=INK)
        d.ellipse((6, 12, 23, 25), fill=blk, outline=INK)
        d.ellipse((17, 7, 27, 17), fill=blk, outline=INK)
        d.polygon([(26, 10), (31, 13), (26, 15)], fill=beak, outline=INK)
        d.rectangle((22, 10, 23, 12), fill=(255, 255, 255, 255))
        if f == 0:
            d.line([(9, 16), (19, 20)], fill=hi, width=2)
            d.line([(13, 25), (13, 29)], fill=beak)
            d.line([(17, 25), (17, 29)], fill=beak)
        else:
            tip = [(10, 0), (17, 2)] if f == 1 else [(8, 31), (15, 31)]
            d.polygon([(9, 16), tip[0], tip[1], (19, 17)], fill=blk, outline=INK)
            d.line([(13, 16), tip[1]], fill=hi)
        out.paste(c, (32 * f, 0))
    save("krkavec_32x32", out)


def tatry_ludia():
    """Le monsieur et sa lampe, le gardien du refuge (humain)."""
    c = Image.new("RGBA", (32, 48), (0, 0, 0, 0))
    i = small("pan_ask", 46)
    c.alpha_composite(i.crop((0, 0, min(32, i.width), 46)), (max(0, (32 - i.width) // 2), 2))
    save("pan_32x48", c)
    out = Image.new("RGBA", (96, 48), (0, 0, 0, 0))
    for f, n in enumerate(("chatar_talk", "chatar_wink")):
        i = small(n, 46, True)
        out.alpha_composite(i, (48 * f + max(0, (48 - i.width) // 2), 2))
    save("gazda_48x48", out)


def balvan():
    c = Image.new("RGBA", (40, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.polygon([(1, 31), (3, 14), (12, 3), (26, 1), (36, 12), (39, 31)], fill=(112, 116, 126, 255), outline=INK)
    d.polygon([(6, 15), (13, 6), (25, 4), (22, 13)], fill=(160, 164, 172, 255))
    d.line([(22, 13), (26, 22), (20, 30)], fill=(74, 78, 90, 255))
    d.line([(30, 14), (33, 24)], fill=(74, 78, 90, 255))
    save("balvan_40x32", c)


def dokazy3():
    """Pieces du monde 3 : la photo de la tranchee, la carte de visite."""
    p = os.path.join(OBJ, "dokaz_16x16.png")
    src = Image.open(p).convert("RGBA")
    out = Image.new("RGBA", (96, 16), (0, 0, 0, 0))
    out.paste(src.crop((0, 0, 64, 16)), (0, 0))
    d = ImageDraw.Draw(out)
    d.rectangle((65, 1, 78, 14), fill=(252, 250, 244, 255), outline=INK)
    d.rectangle((67, 3, 76, 10), fill=(120, 170, 200, 255))
    d.polygon([(67, 10), (71, 5), (76, 10)], fill=(96, 120, 90, 255))
    d.line([(72, 6), (75, 10)], fill=(130, 84, 50, 255), width=2)
    d.rectangle((81, 4, 94, 12), fill=(250, 250, 250, 255), outline=INK)
    d.line([(83, 7), (86, 6), (89, 8), (92, 7)], fill=(60, 160, 90, 255))
    d.line([(83, 10), (90, 10)], fill=(130, 134, 150, 255))
    out.save(p)


kamzik()
krkavec()
tatry_ludia()
balvan()
dokazy3()
