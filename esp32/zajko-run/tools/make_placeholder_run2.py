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


# ---------------------------------------------------------------- monde 4 : Udolie
def dvojica(out_name, a, b, h=46, flip=True, w=48):
    """Deux poses d'un personnage, cote a cote."""
    out = Image.new("RGBA", (w * 2, 48), (0, 0, 0, 0))
    for f, n in enumerate((a, b)):
        i = small(n, h, flip)
        out.alpha_composite(i, (w * f + max(0, (w - i.width) // 2), 48 - h))
    save(out_name, out)


def ovca():
    """Mouton (vers la droite) : 0-1 la marche, 2 ecrase par notre poids."""
    out = Image.new("RGBA", (48 * 3, 32), (0, 0, 0, 0))
    wool, shade, skin = (244, 238, 224, 255), (206, 198, 186, 255), (70, 60, 66, 255)
    for f in range(3):
        c = Image.new("RGBA", (48, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        top = 14 if f == 2 else 7
        for x in ((14, 20, 29, 34), (12, 22, 27, 36), (12, 18, 30, 36))[f]:
            d.rectangle((x, 24, x + 2, 31), fill=skin, outline=INK)
        for x, y, r in ((8, top + 3, 8), (14, top - 1, 9), (22, top - 1, 9), (12, top + 7, 8), (22, top + 7, 8)):
            d.ellipse((x - 1, y - 1, x + 2 * r + 1, min(28, y + 2 * r + 1)), fill=INK)
        for x, y, r in ((8, top + 3, 8), (14, top - 1, 9), (22, top - 1, 9), (12, top + 7, 8), (22, top + 7, 8)):
            d.ellipse((x, y, x + 2 * r, min(27, y + 2 * r)), fill=wool)
        for x in (14, 22, 30):
            d.arc((x, top + 6, x + 7, top + 13), 20, 160, fill=shade)
        d.ellipse((34, top + 1, 45, top + 13), fill=skin, outline=INK)
        d.ellipse((33, top - 2, 41, top + 4), fill=wool, outline=INK)
        d.rectangle((40, top + 5, 41, top + 6), fill=(255, 255, 255, 255))
        out.paste(c, (48 * f, 0))
    save("ovca_48x32", out)


def kohut():
    """Coq (vers la droite) : 0-1 la course, 2 le chant, 3 assomme."""
    out = Image.new("RGBA", (32 * 4, 32), (0, 0, 0, 0))
    red, body, tail, beak = (212, 48, 44, 255), (196, 104, 48, 255), (44, 70, 74, 255), (240, 178, 60, 255)
    for f in range(4):
        c = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(c)
        for x in ((13, 18), (10, 21), (14, 18), ())[f]:
            d.line([(15, 24), (x, 31)], fill=beak, width=2)
        d.polygon([(10, 20), (1, 7), (6, 6), (9, 9), (14, 15)], fill=tail, outline=INK)
        d.ellipse((6, 13, 22, 26), fill=body, outline=INK)
        hy = 2 if f == 2 else 5
        d.polygon([(14, 18), (18, hy + 5), (25, hy + 6), (22, 21)], fill=(232, 148, 60, 255), outline=INK)
        d.ellipse((17, hy, 26, hy + 9), fill=(232, 148, 60, 255), outline=INK)
        d.polygon([(17, hy + 2), (18, hy - 2), (21, hy), (23, hy - 2), (25, hy + 2)], fill=red, outline=INK)
        if f == 2:
            d.polygon([(25, hy + 2), (31, hy), (26, hy + 5)], fill=beak, outline=INK)
            d.polygon([(25, hy + 5), (30, hy + 7), (25, hy + 8)], fill=beak, outline=INK)
        else:
            d.polygon([(25, hy + 3), (30, hy + 5), (25, hy + 7)], fill=beak, outline=INK)
        d.ellipse((22, hy + 8, 25, hy + 12), fill=red)
        d.rectangle((21, hy + 3, 22, hy + 4), fill=INK)
        out.paste(c if f < 3 else c.rotate(80, center=(15, 20)), (32 * f, 0))
    save("kohut_32x32", out)


def rurky():
    """La plaque, la vanne (0 fermee, 1 ouverte), la grille."""
    rust, rust2 = (158, 88, 58, 255), (112, 60, 44, 255)
    c = Image.new("RGBA", (32, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.rectangle((0, 0, 31, 15), fill=(96, 98, 104, 255), outline=INK)
    d.rectangle((1, 0, 30, 6), fill=rust, outline=INK)
    for x in (4, 27):
        d.point((x, 3), fill=(230, 190, 150, 255))
    d.line([(10, 3), (21, 3)], fill=rust2)
    save("poklop_32x16", c)
    out = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    for f in range(2):
        d = ImageDraw.Draw(out)
        x = 16 * f
        d.rectangle((x + 6, 14, x + 9, 31), fill=(110, 116, 126, 255), outline=INK)
        col = (214, 54, 46, 255) if f == 0 else (70, 176, 84, 255)
        d.ellipse((x + 1, 3, x + 14, 16), fill=INK)
        d.ellipse((x + 2, 4, x + 13, 15), fill=col)
        d.ellipse((x + 5, 7, x + 10, 12), fill=INK)
        if f == 0:
            d.line([(x + 7, 4), (x + 7, 15)], fill=INK)
            d.line([(x + 2, 9), (x + 13, 9)], fill=INK)
        else:
            d.line([(x + 4, 6), (x + 11, 13)], fill=INK)
            d.line([(x + 11, 6), (x + 4, 13)], fill=INK)
    save("ventil_16x32", out)
    c = Image.new("RGBA", (16, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    for x in (1, 6, 11):
        d.rectangle((x, 0, x + 3, 63), fill=(150, 156, 168, 255), outline=INK)
    for y in (6, 30, 54):
        d.rectangle((0, y, 15, y + 3), fill=(104, 110, 122, 255), outline=INK)
    save("mreza_16x64", c)


def kaca():
    out = Image.new("RGBA", (32, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    for f in range(2):
        x, y = 16 * f, f
        d.polygon([(x + 1, 6 + y), (x + 4, 9 + y), (x + 4, 12 + y)], fill=(250, 208, 70, 255), outline=INK)
        d.ellipse((x + 2, 6 + y, x + 12, 13 + y), fill=(250, 208, 70, 255), outline=INK)
        d.ellipse((x + 7, 1 + y, x + 13, 8 + y), fill=(250, 208, 70, 255), outline=INK)
        d.rectangle((x + 13, 4 + y, x + 15, 5 + y), fill=(240, 130, 40, 255))
        d.point((x + 11, 3 + y), fill=INK)
        for k in (5, 9):
            d.line([(x + k, 14), (x + k, 15)], fill=(240, 130, 40, 255))
    save("kaca_16x16", out)


def macko():
    """Mato tient une planche au-dessus de sa tete (la planche est une tuile du niveau) ; 1 : bras tendus."""
    out = Image.new("RGBA", (96, 48), (0, 0, 0, 0))
    for f, h in enumerate((42, 47)):
        i = small("mato_cheer", h)
        out.alpha_composite(i, (48 * f + (48 - i.width) // 2, 48 - h))
    save("mato_48x48", out)


def udolie():
    """Decor provisoire de la vallee : ciel et collines, puis une bande de maisons."""
    import random
    rnd = random.Random(4)
    base = os.path.join(ROOT, "art", "udolie")
    os.makedirs(base, exist_ok=True)
    far = Image.new("RGB", (640, 240))
    d = ImageDraw.Draw(far)
    for y in range(240):
        k = min(1, y / 170)
        d.line([(0, y), (639, y)], fill=(int(120 + 110 * k), int(176 + 46 * k), int(222 - 14 * k)))
    import math
    for base_y, amp, col in ((128, 16, (150, 178, 188)), (146, 12, (138, 168, 134)), (166, 9, (190, 180, 104))):
        for x in range(640):
            a = 2 * math.pi * x / 640
            y = base_y + amp * (math.sin(a * 2 + base_y) + 0.5 * math.sin(a * 5 + base_y * 2))
            d.line([(x, int(y)), (x, 239)], fill=col)
    for _ in range(26):
        x, y = rnd.randrange(8, 632), rnd.randrange(168, 200)
        d.ellipse((x - 5, y - 8, x + 5, y + 2), fill=(112, 140, 78))
    far.save(os.path.join(base, "far.png"))
    mid = Image.new("RGBA", (800, 148), (0, 0, 0, 0))
    d = ImageDraw.Draw(mid)
    edge = (96, 78, 70, 255)

    def tree(x, r):
        d.rectangle((x - 3, 148 - r, x + 3, 147), fill=(124, 92, 64, 255))
        for dx, dy, q in ((0, -r * 1.7, r), (-r * 0.7, -r * 1.1, r * 0.8), (r * 0.7, -r * 1.1, r * 0.8)):
            d.ellipse((x + dx - q, 148 + dy - q, x + dx + q, 148 + dy + q), fill=(128, 148, 72, 255))
        d.ellipse((x - r * 0.6, 148 - r * 2.4, x + r * 0.2, 148 - r * 1.6), fill=(156, 172, 92, 255))

    def house(x, w, h, wall, roof):
        d.rectangle((x, 148 - h, x + w, 147), fill=wall, outline=edge)
        d.polygon([(x - 8, 148 - h), (x + 12, 148 - h - 34), (x + w - 12, 148 - h - 34), (x + w + 8, 148 - h)], fill=roof, outline=edge)
        for k in range(1, 4):
            d.line([(x - 8 + 5 * (4 - k), 148 - h - 8 * (4 - k)), (x + w + 8 - 5 * (4 - k), 148 - h - 8 * (4 - k))], fill=edge)
        for wx in range(x + 10, x + w - 16, 30):
            d.rectangle((wx, 148 - h + 14, wx + 14, 148 - h + 30), fill=(120, 146, 160, 255), outline=edge)
            d.rectangle((wx - 4, 148 - h + 14, wx - 1, 148 - h + 30), fill=(112, 130, 92, 255))
            d.rectangle((wx, 148 - h + 31, wx + 14, 148 - h + 34), fill=(190, 92, 80, 255))
        d.rectangle((x, 140, x + w, 147), fill=(168, 158, 146, 255), outline=edge)

    tree(36, 26)
    house(80, 104, 52, (226, 214, 192, 255), (184, 96, 72, 255))
    tree(226, 20)
    for x in range(250, 340, 14):
        d.rectangle((x, 122, x + 3, 147), fill=(150, 118, 84, 255), outline=edge)
    for y in (127, 137):
        d.rectangle((250, y, 340, y + 3), fill=(162, 130, 94, 255), outline=edge)
    house(356, 78, 60, (206, 190, 160, 255), (150, 110, 84, 255))
    tree(474, 30)
    house(530, 120, 46, (232, 222, 204, 255), (172, 84, 66, 255))
    tree(690, 22)
    for x in range(716, 790, 14):
        d.rectangle((x, 122, x + 3, 147), fill=(150, 118, 84, 255), outline=edge)
    d.rectangle((716, 127, 790, 130), fill=(162, 130, 94, 255), outline=edge)
    mid.save(os.path.join(base, "mid.png"))
    Image.open(os.path.join(ROOT, "art", "raj", "tiles.png")).save(os.path.join(base, "tiles.png"))


def dokazy4():
    """Pieces du monde 4 : les captures d'ecran de Katka, la video du tuyau."""
    p = os.path.join(OBJ, "dokaz_16x16.png")
    src = Image.open(p).convert("RGBA")
    out = Image.new("RGBA", (128, 16), (0, 0, 0, 0))
    out.paste(src.crop((0, 0, 96, 16)), (0, 0))
    d = ImageDraw.Draw(out)
    for x, col in ((96, (236, 238, 246, 255)), (112, (52, 70, 110, 255))):
        d.rounded_rectangle((x + 3, 0, x + 12, 15), 2, fill=(40, 40, 52, 255), outline=INK)
        d.rectangle((x + 5, 2, x + 10, 12), fill=col)
    for y in (4, 7, 10):
        d.line([(101, y), (105, y)], fill=(90, 120, 200, 255))
    d.polygon([(118, 4), (122, 7), (118, 10)], fill=(255, 255, 255, 255))
    out.save(p)


dvojica("katka_48x48", "katka_show", "katka_point", 44)
dvojica("marek_48x48", "marek_key", "marek_guilty", 46)
ovca()
kohut()
rurky()
kaca()
macko()
udolie()
dokazy4()
