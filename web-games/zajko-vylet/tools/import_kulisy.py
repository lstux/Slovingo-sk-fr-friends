#!/usr/bin/env python3
"""Dessins sur fond magenta -> art/tex/ke_*.webp : monument, musee, gare, fontaine du parc et les quatre faces du tram."""
import os
import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, distance_transform_edt as edt

R = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))


def decoupe(n):
    im = np.array(Image.open(f'{R}/art/sources/ke_{n}_src.png').convert('RGB')).astype(np.float32)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    a = binary_erosion(~((r > 170) & (b > 170) & (g < 110)), iterations=1)
    in_ = binary_erosion(a, iterations=2)
    _, (y, x) = edt(~in_, return_indices=True)
    rgb = np.where(in_[..., None], im, im[y, x])
    return np.dstack([rgb, a * 255]).astype(np.uint8)


def ecrit(o, nom, k):
    o = Image.fromarray(o); o.thumbnail((k, k)); o.save(f'{R}/art/tex/ke_{nom}.webp', quality=90); print(nom, o.size)


for n, k in (('maraton', 1024), ('muzeum', 1536), ('stanica', 1536), ('park', 1536), ('aupark', 1536), ('pomnik', 1024), ('domky', 1536), ('miklus', 1536), ('basta', 1536), ('domin', 1536)):
    o = decoupe(n); ys, xs = np.nonzero(o[..., 3]); ecrit(o[ys.min():ys.max() + 1, xs.min():xs.max() + 1], n, k)

T = decoupe('tram')
for nom, (x0, y0, x1, y1) in {'tram_bok': (258, 108, 1280, 405), 'tram_vlavo': (66, 108, 258, 405), 'tram_vpravo': (1282, 108, 1472, 405), 'tram_celo': (576, 590, 962, 925)}.items():
    o = T[y0:y1, x0:x1].copy(); o[..., 3] = 255   # faces pleines
    ecrit(o, nom, 1024)

S = decoupe('stanky')
for i, (x0, x1) in enumerate(((4, 389), (389, 771), (771, 1152), (1152, 1534))):
    o = S[305:790, x0:x1]; ys, xs = np.nonzero(o[..., 3]); ecrit(o[ys.min():ys.max() + 1, xs.min():xs.max() + 1], f'stanok{i}', 512)
