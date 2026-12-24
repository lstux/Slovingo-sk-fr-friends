#!/usr/bin/env python3
"""Convertit les images peintes (art/*_src.png) aux tailles de la console.

    python3 tools/images.py

- fond_src.png       -> src/core/fond.inc : 320x240, 255 couleurs (77 Ko de flash)
- zajko-run_src.png  -> ../zajko-run/art/fw_tile.{png,raw} : la vignette 86x48 du .fw et du catalogue
- manette_src.png    -> src/core/manette.inc : la vignette 86x48 de la ligne « Manette Bluetooth » (8 Ko)
"""
import os
import struct

from PIL import Image, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "art")


def rgb565(r, g, b):
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)


def fond():
    im = Image.open(os.path.join(ART, "fond_src.png")).convert("RGB")
    w = im.height * 4 // 3   # 4:3 exact, on rogne a gauche (le ciel)
    im = im.crop((max(0, im.width - w), 0, im.width, im.height)).resize((320, 240), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(0.8, 60, 2))
    # le ciel occupe presque toute l'image : sans palette a part, il prendrait les couleurs des personnages
    heros = im.crop((160, 80, 320, 240)).quantize(colors=195, method=Image.Quantize.MAXCOVERAGE, kmeans=3).getpalette()[:195 * 3]
    ciel = im.crop((0, 0, 160, 240)).quantize(colors=60, method=Image.Quantize.MEDIANCUT, kmeans=3).getpalette()[:60 * 3]
    p = (heros + ciel + [0] * 768)[:255 * 3] + (heros[:3])
    ref = Image.new("P", (1, 1))
    ref.putpalette(p)
    q = im.quantize(palette=ref, dither=Image.Dither.FLOYDSTEINBERG).point(lambda i: 0 if i == 255 else i)
    pal = [0] + [rgb565(*p[i * 3:i * 3 + 3]) for i in range(255)]
    px = [i + 1 for i in q.tobytes()]
    out = ["// Genere par tools/images.py a partir de art/fond_src.png.\n",
           "static const uint16_t fond_pal[256] = {" + ",".join(map(str, pal)) + "};\n", "static const uint8_t fond_px[320 * 240] = {\n"]
    out += [",".join(map(str, px[i:i + 320])) + ",\n" for i in range(0, len(px), 320)]
    out.append("};\nstatic const Image8 fond = {320, 240, fond_pal, fond_px, 0};\n")
    open(os.path.join(ROOT, "src", "core", "fond.inc"), "w").write("".join(out))


def small(src, box):
    im = Image.open(os.path.join(ART, src)).convert("RGB").crop(box).resize((86, 48), Image.LANCZOS)
    return ImageEnhance.Color(im.filter(ImageFilter.UnsharpMask(0.7, 80, 2))).enhance(1.08)


def pixels(im):
    return [rgb565(*im.getpixel((x, y))) for y in range(48) for x in range(86)]


def tile(src, box, dest):
    im = small(src, box)
    im.save(dest + ".png")
    open(dest + ".raw", "wb").write(b"".join(struct.pack("<H", c) for c in pixels(im)))


def manette():
    px = pixels(small("manette_src.png", (0, 4, 1672, 937)))
    out = ["// Genere par tools/images.py a partir de art/manette_src.png.\n", "static const uint16_t manette_px[86 * 48] = {\n"]
    out += [",".join(map(str, px[i:i + 86])) + ",\n" for i in range(0, len(px), 86)]
    open(os.path.join(ROOT, "src", "core", "manette.inc"), "w").write("".join(out) + "};\n")


if __name__ == "__main__":
    fond()
    tile("zajko-run_src.png", (40, 0, 1633, 889), os.path.join(ROOT, "..", "zajko-run", "art", "fw_tile"))
    manette()
