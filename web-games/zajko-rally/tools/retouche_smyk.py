#!/usr/bin/env python3
"""Derniers coups de pinceau sur la planche des derapages (deja faits dans art/sources/smyk_src.png) :
le casque jaune de la petite lapine dans les cases 1 a 3, la bande rouge du renardeau dans les cases 2, 5 et 8.

    python3 tools/retouche_smyk.py image_brute.png
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
K = 4   # on peint en quatre fois plus grand, pour des bords doux
im = Image.open(sys.argv[1]).convert("RGB")
# crane de la lapine : centre, demi-axes, inclinaison (px)
for cx, cy, rx, ry, tilt in ((286.5, 139.5, 30.5, 18.5, -9), (872, 148.5, 27, 19, 10), (1342, 148, 31, 19.5, 2)):
    b = (int(cx) - 44, int(cy) - 34, int(cx) + 44, int(cy) + 34); p = im.crop(b); W, H = p.width * K, p.height * K; X, Y = (cx - b[0]) * K, (cy - b[1]) * K
    e = Image.new("L", (W, H)); d = ImageDraw.Draw(e); d.ellipse([X - rx * K, Y - ry * K, X + rx * K, Y + ry * K], fill=255); e = e.rotate(-tilt, center=(X, Y), resample=Image.BICUBIC)
    n = Image.new("RGB", (W, H), (252, 250, 246)); d = ImageDraw.Draw(n)
    d.polygon([(X - 5 * K, Y - ry * K), (X + 5 * K, Y - ry * K), (X + 10 * K, Y), (X + 9 * K, Y + ry * K), (X - 5 * K, Y + ry * K), (X - 3 * K, Y)], fill=(255, 205, 20)); n = n.rotate(-tilt, center=(X, Y), resample=Image.BICUBIC)
    # le trait entre les oreilles et le casque
    r = Image.new("L", (W, H)); ImageDraw.Draw(r).arc([X - rx * K, Y - ry * K, X + rx * K, Y + ry * K], 200, 340, fill=255, width=int(3.6 * K)); r = r.rotate(-tilt, center=(X, Y), resample=Image.BICUBIC)
    a = np.asarray(p).astype(np.float32); e, r = (np.asarray(m.resize(p.size, Image.LANCZOS)).astype(np.float32)[..., None] / 255 for m in (e, r)); n = np.asarray(n.resize(p.size, Image.LANCZOS)).astype(np.float32)
    l = a.sum(2, keepdims=True) / 3; skin = np.clip((l - 40) / 150, 0, 1) * (a[..., 1:2] > 60)   # ne pas toucher au contour noir ni au fond
    out = a * (1 - e * skin) + n * e * skin; k = r * (a[..., 1:2] > 60); out = out * (1 - k) + np.array([10, 8, 10], np.float32) * k
    im.paste(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)), b[:2])
# bande orange -> rouge (les oreilles, plus haut, restent orange)
for x0, y0, x1, y1 in ((803, 119, 821, 129), (803, 129, 830, 162), (196, 481, 213, 491), (196, 491, 224, 527), (1819, 481, 1838, 491), (1819, 491, 1851, 528)):
    a = np.asarray(im.crop((x0, y0, x1, y1))).astype(np.float32); m = np.clip((a[..., 0] - a[..., 2] - 60) / 90, 0, 1)[..., None] * (a[..., 0:1] > 150)
    red = np.array([236, 14, 20], np.float32); im.paste(Image.fromarray((a * (1 - m) + red * m).astype(np.uint8)), (x0, y0))
im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "art", "sources", "smyk_src.png"))
