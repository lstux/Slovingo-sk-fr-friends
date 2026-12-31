#!/usr/bin/env python3
"""Decoupe les vraies facades de la Hlavna (art/sources/ke_hl*_src.png) en un atlas art/tex/ke_fasady.webp + data/ke_fasady.json.

Pour chaque maison : le numero, la hauteur reelle estimee (m), le milieu du mur sur la rue (metres du jeu), la part du dessin a repeter sur les autres rues (maisons d'angle).
"""
import json
import os

import cv2
import numpy as np

R = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
# planche -> [(numero, hauteur, milieu du mur (x, z), rue laterale [u0, u1] ou None)]  dans l'ordre haut-gauche -> bas-droite
H = {1: [(40, 10.6, (-52.7, -13.3), None), (32, 8.9, (-37.3, 29.2), [0, 1]), (37, 10.1, (50.3, 17.4), None), (35, 10.6, (54, 26.9), None)],
     2: [(30, 12.8, (-26.7, 56.1), [.55, .75]), (34, 12.9, (-41, 19.4), None), (36, 12.6, (-44.5, 9.6), None), (42, 13.3, (-60, -32.9), None)],
     3: [(31, 13.8, (60.5, 45.4), None), (33, 13.4, (56.8, 34.6), None), (44, 13.4, (-64, -44.2), None), (41, 13.7, (35.5, -16.5), [.495, .72])]}
cases = []
for p, hs in H.items():
    im = cv2.imread(f"{R}/art/sources/ke_hl{p}_src.png").astype(int); b, g, r = im[..., 0], im[..., 1], im[..., 2]; m = (~((r > 150) & (b > 150) & (g < 95) & (abs(r - b) < 60))).astype(np.uint8)
    n, _, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))); B = sorted([s[:4] for s in st[1:] if s[4] > 20000], key=lambda s: (s[1] > 510, s[0])); assert len(B) == len(hs), len(B)
    for (num, h, w, bok), (x, y, a, c) in zip(hs, B):
        col = m[y:y + c, x:x + a].mean(0); ok = np.where(col > .97)[0]; x0, x1 = x + ok[0] + 3, x + ok[-1] - 2; q = im[y + 2:y + c - 2, x0:x1].astype(np.uint8); cases.append((num, h, w, bok, q)); print(p, num, q.shape[:2][::-1])
W = 2048; G = 6; rad, x, y, rh = [], G, G, 0; A = np.full((2048, W, 3), 200, np.uint8); out = []
for num, h, w, bok, q in sorted(cases, key=lambda c: -c[4].shape[1]):
    a, c = q.shape[1], q.shape[0]
    for row in rad:
        if row[0] + a + G <= W: break
    else:
        row = [G, sum(r[1] for r in rad) + G]; rad.append([G, 0]); rad[-1][1] = 0; row = rad[-1]; row.append(G + sum(500 for _ in rad[:-1]))
    X, Y = row[0], row[2]; row[0] += a + 2 * G; e = cv2.copyMakeBorder(q, G - 1, G - 1, G - 1, G - 1, cv2.BORDER_REPLICATE); A[Y - G + 1:Y + c + G - 1, X - G + 1:X + a + G - 1] = e
    out.append(dict(n=num, h=h, w=w, u=[round(X / W, 5), round(1 - (Y + c) / 2048, 5), round((X + a) / W, 5), round(1 - Y / 2048, 5)], **({"b": bok, "p": round(a / c * h * (bok[1] - bok[0]), 2)} if bok else {})))
print(len(rad), "rangees", [r[0] for r in rad]); assert len(rad) <= 4
cv2.imwrite(f"{R}/art/tex/ke_fasady.webp", A, [cv2.IMWRITE_WEBP_QUALITY, 88]); json.dump(sorted(out, key=lambda o: o["n"]), open(f"{R}/data/ke_fasady.json", "w"), separators=(",", ":"))
