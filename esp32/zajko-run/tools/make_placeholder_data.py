#!/usr/bin/env python3
"""Images provisoires du monde 5 (Datacentrum) : decor teinte, camera, robot aspirateur, drone, hotesse.
A remplacer par les images peintes (voir tools/prompts_worlds.py) : seuls les fichiers PNG changent."""
import os, random
from PIL import Image, ImageDraw, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "art")
os.makedirs(os.path.join(A, "data"), exist_ok=True)

def tint(im, rgb, k=0.55):
    im = im.convert("RGBA"); a = im.split()[3]
    g = ImageEnhance.Color(im.convert("RGB")).enhance(0.35)
    t = Image.blend(g, Image.new("RGB", g.size, rgb), k)
    t.putalpha(a); return t

for n in ("far", "tiles"):
    tint(Image.open(f"{A}/kosice/{n}.png"), (40, 70, 110)).save(f"{A}/data/{n}.png")
# milieu : des baies de serveurs alignees, avec leurs petites lumieres
random.seed(5)
W, H = 888, 148
mid = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(mid)
x = 0
while x < W:
    w = 40; top = 40 + random.randint(0, 10)
    d.rectangle([x + 1, top, x + w - 2, H - 5], fill=(44, 52, 66, 255), outline=(20, 24, 32, 255))
    for yy in range(top + 6, H - 10, 8):
        d.rectangle([x + 5, yy, x + w - 7, yy + 4], fill=(30, 36, 48, 255))
        for k in range(3):
            col = random.choice([(80, 220, 120), (240, 180, 60), (90, 160, 255), (60, 70, 80)])
            d.rectangle([x + 7 + k * 5, yy + 1, x + 9 + k * 5, yy + 3], fill=col + (255,))
    x += w
mid.save(f"{A}/data/mid.png")
def sheet(path, frames):
    w = sum(f.width for f in frames); h = frames[0].height
    s = Image.new("RGBA", (w, h), (0, 0, 0, 0)); x = 0
    for f in frames: s.paste(f, (x, 0)); x += f.width
    s.save(path)
def cam(on):
    f = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(f)
    d.rectangle([0, 0, 15, 3], fill=(60, 66, 80, 255)); d.rectangle([5, 3, 10, 10], fill=(40, 44, 56, 255))
    d.rectangle([6, 8, 9, 12], fill=(230, 60, 50, 255) if on else (110, 120, 140, 255)); return f
sheet(f"{A}/objects/kamera_16x16.png", [cam(False), cam(True)])
def robot(k):
    f = Image.new("RGBA", (32, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(f)
    d.rounded_rectangle([3, 2, 28, 13], 4, fill=(190, 196, 206, 255), outline=(40, 44, 56, 255))
    d.rectangle([8, 5, 23, 8], fill=(60, 70, 90, 255)); d.rectangle([12, 5, 13, 6], fill=(240, 80, 60, 255))
    for i in range(4): d.line([(1 + i * 2 + k, 14), (1 + i * 2 + k, 15)], fill=(220, 60, 60, 255))
    return f
sheet(f"{A}/objects/robot_32x16.png", [robot(0), robot(1)])
Image.open(f"{A}/objects/letec_48x32.png").save(f"{A}/objects/dron_48x32.png")
Image.open(f"{A}/objects/katka_48x48.png").save(f"{A}/objects/hotesse_48x48.png")
# preuves du monde 5 (provisoires : copies de la fiche et de la photo), baie serveur = rocher teinte
d = Image.open(f"{A}/objects/dokaz_16x16.png").convert("RGBA")
if d.width == 128:
    n = Image.new("RGBA", (160, 16), (0, 0, 0, 0)); n.paste(d, (0, 0))
    for k, src in ((8, 1), (9, 4)): n.paste(d.crop((src * 16, 0, src * 16 + 16, 16)), (k * 16, 0))
    n.save(f"{A}/objects/dokaz_16x16.png")
tint(Image.open(f"{A}/objects/balvan_40x32.png"), (70, 80, 100), 0.7).save(f"{A}/objects/baie_40x32.png")

# monde 6 : monsieur au sourire = le monsieur a la lampe, mouettes = pigeons, projecteur = camera, Gab = Marek
for src, dst in (("pan_32x48", "usmev_32x48"), ("holub_48x32", "racek_48x32"), ("kamera_16x16", "projektor_16x16"), ("marek_48x48", "gab_48x48")):
    Image.open(f"{A}/objects/{src}.png").save(f"{A}/objects/{dst}.png")
d = Image.open(f"{A}/objects/dokaz_16x16.png").convert("RGBA")
if d.width == 160:   # carnet vert d'Andrea, boites de doktorka Vydrova (provisoires)
    n = Image.new("RGBA", (192, 16), (0, 0, 0, 0)); n.paste(d, (0, 0))
    for k, src in ((10, 1), (11, 4)): n.paste(d.crop((src * 16, 0, src * 16 + 16, 16)), (k * 16, 0))
    n.save(f"{A}/objects/dokaz_16x16.png")
for th, rgb in (("bratislava", (150, 90, 70)), ("hrad", (30, 40, 90))):
    os.makedirs(f"{A}/{th}", exist_ok=True)
    for n_ in ("far", "tiles"):
        tint(Image.open(f"{A}/kosice/{n_}.png"), rgb).save(f"{A}/{th}/{n_}.png")
    Image.open(f"{A}/data/mid.png").save(f"{A}/{th}/mid.png")
u = Image.open(f"{A}/objects/pan_32x48.png").convert("RGBA")   # 2 images : la course (provisoire)
s2 = Image.new("RGBA", (64, 48), (0, 0, 0, 0)); s2.paste(u, (0, 0)); s2.paste(u, (32, -2), u)
s2.save(f"{A}/objects/usmev_32x48.png")
