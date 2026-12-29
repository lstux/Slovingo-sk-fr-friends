#!/usr/bin/env python3
"""Arbres et plantes du rallye (../zajko-rally/art/sources) -> art/tex/stromy.webp + data/stromy.json (cases detourees, ombres propres)."""
import json, os
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
R = os.path.dirname(os.path.dirname(os.path.realpath(__file__))); S = os.path.join(R, "..", "zajko-rally", "art", "sources")
# nom, planche, centre de la case (fraction de l'image), hauteur reelle en metres
L = [("smrek", "stromy", .125, .25, 13), ("smrek2", "stromy", .375, .25, 13), ("mlady", "stromy", .625, .25, 5), ("lipa", "ba_okolie", .878, .25, 10.5), ("dub", "bo_okolie", .872, .25, 11), ("gastan", "ke_okolie", .108, .75, 10), ("dubz", "ke_okolie", .312, .75, 10),
     ("breza", "or_okolie", .525, .25, 10), ("topol", "ba_okolie", .125, .75, 14), ("vrba", "ba_okolie", .365, .75, 8.5), ("jarabina", "stromy", .372, .75, 6.5), ("jablon", "bo_okolie", .122, .75, 5.2), ("hruska", "sp_okolie", .878, .25, 7), ("ker", "okraj", .378, .75, 1.7), ("papradie", "or_okolie", .715, .3, 1.0),
     ("mak", "sp_okolie", .622, .3, .85), ("kvety", "stromy", .872, .75, 1.0), ("bodliak", "okraj", .872, .75, 1.1), ("trava", "okraj", .625, .3, .85), ("kopa", "bo_okolie", .375, .75, 3.4), ("muka", "sp_okolie", .118, .75, 3.6), ("kaplnka", "bo_okolie", .627, .75, 4.0), ("bocian", "bo_okolie", .876, .75, 9), ("sysle", "sp_okolie", .625, .75, .95), ("borovica", "stromy", .875, .25, 2.2)]
HT = 2560
A = np.zeros((HT, 2048, 4), np.uint8); x = y = 4; row = 0; J = {}
for n, f, u, v, h in L:
    i = cv2.imread(f"{S}/{f}_src.png")[:, :, :3]; H, W = i.shape[:2]; q = i.astype(int); m = ~((np.minimum(q[..., 0], q[..., 2]) - q[..., 1] > 88) & (q[..., 0] > 120) & (q[..., 2] > 120))
    if n in ("kvety", "bodliak"): m = ~((q[..., 1] < 90) & (q[..., 0] > 205) & (q[..., 2] > 205))
    k, l, s, c = cv2.connectedComponentsWithStats(cv2.dilate(m.astype(np.uint8), np.ones((5, 5)))); X, Y = u * W, v * H
    b = min((t for t in range(1, k) if s[t][4] > 2500), key=lambda t: max(0, s[t][0] - X, X - s[t][0] - s[t][2]) * 3 + max(0, s[t][1] - Y, Y - s[t][1] - s[t][3]) * 3 + abs(c[t][0] - X) * .2); x0, y0, w, hh = s[b][:4]; c0 = i[y0:y0 + hh, x0:x0 + w]; mm = (m & (l == b))[y0:y0 + hh, x0:x0 + w]
    ys, xs = np.nonzero(mm); c0, mm = c0[ys.min():ys.max() + 1, xs.min():xs.max() + 1], mm[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; hh, w = mm.shape
    core = cv2.erode(np.pad(mm, 1).astype(np.uint8), np.ones((3, 3)))[1:-1, 1:-1]; _, (a, d) = edt(core == 0, return_indices=True); c0 = c0[a, d]; al = cv2.GaussianBlur(core.astype(np.float32) * 255, (0, 0), .7)
    if x + w + 6 > 2048: x, y, row = 4, y + row + 8, 0
    if n not in ('kvety', 'bodliak', 'mak'):   # reflet magenta sur les bords
        z = c0.astype(int); e = (np.minimum(z[..., 0], z[..., 2]) - z[..., 1]) > (12 if n not in ('kaplnka', 'bocian', 'trava') else 45); c0 = c0.copy(); t = np.minimum(c0[..., 1], c0[..., 1]); c0[e, 0] = (t[e] * .6).astype(np.uint8); c0[e, 2] = (t[e] * .95).astype(np.uint8)
    g = 3; pc = cv2.copyMakeBorder(c0, g, g, g, g, cv2.BORDER_REPLICATE); pa = cv2.copyMakeBorder(al, g, g, g, g, cv2.BORDER_CONSTANT, value=0); pa[-g - 1:] = pa[-g - 2]
    A[y:y + hh + 2 * g, x:x + w + 2 * g] = np.dstack([pc, pa.astype(np.uint8)]); J[n] = [round((x + g) / 2048, 5), round(1 - (y + g + hh) / HT, 5), round((x + g + w) / 2048, 5), round(1 - (y + g) / HT, 5), h, round(h * w / hh, 2)]; row = max(row, hh + 2 * g); x += w + 2 * g + 6; print(n, w, hh)
print("bas", y + row); cv2.imwrite(f"{R}/art/tex/stromy.webp", A, [cv2.IMWRITE_WEBP_QUALITY, 90]); json.dump(J, open(f"{R}/data/stromy.json", "w"))
v = A[..., :3] * (A[..., 3:] / 255.) + 200 * (1 - A[..., 3:] / 255.); cv2.imwrite("/tmp/zr/at.jpg", cv2.resize(v[:y + row].astype(np.uint8), None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
