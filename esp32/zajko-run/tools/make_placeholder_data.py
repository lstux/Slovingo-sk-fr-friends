#!/usr/bin/env python3
"""Images provisoires du monde 6 (Bratislava). Le monde 5 est peint : ses images ne sont plus generees ici.
A remplacer par les images peintes (voir tools/prompts_worlds.py) : seuls les fichiers PNG changent."""
import os
from PIL import Image, ImageDraw, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "art")

def tint(im, rgb, k=0.55):
    im = im.convert("RGBA"); a = im.split()[3]
    g = ImageEnhance.Color(im.convert("RGB")).enhance(0.35)
    t = Image.blend(g, Image.new("RGB", g.size, rgb), k)
    t.putalpha(a); return t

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
