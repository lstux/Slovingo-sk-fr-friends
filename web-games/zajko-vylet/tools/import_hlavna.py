#!/usr/bin/env python3
"""Decoupe les vraies facades de la Hlavna (art/sources/ke_hl*_src.png) en trois atlas art/tex/ke_fasady*.webp + data/ke_fasady.json.

Pour chaque facade : le numero, la hauteur reelle estimee jusqu'a la corniche (m), le milieu du mur sur la rue (metres du jeu), et au besoin :
  b = part du dessin a repeter sur la rue d'a cote (maisons d'angle), top = ordonnee de la corniche dans la planche (ce qui est au-dessus depasse du toit, detoure),
  efface = rectangles (x0, y0, x1, y1) de la planche a ne pas garder.
  s = facade qui couvre plusieurs murs du releve : ses deux bouts sur la rue (x0, z0, x1, z1), le dessin est reparti entre eux.
"""
import json
import os

import cv2
import numpy as np

R = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
B = lambda *q: dict(b=list(q))
T = lambda y: dict(top=y)


def S(n, h, x0, z0, x1, z1, **o):
    return (n, h, (round((x0 + x1) / 2, 1), round((z0 + z1) / 2, 1)), dict(s=[x0, z0, x1, z1], **o))


# planche -> [(numero, hauteur, milieu du mur (x, z), options)]  dans l'ordre haut-gauche -> bas-droite
H = {1: [(40, 10.6, (-52.7, -13.3), {}), (32, 8.9, (-37.3, 29.2), B(0, 1)), (37, 10.1, (50.3, 17.4), {}), (35, 10.6, (54, 26.9), {})],
     2: [(30, 12.8, (-26.7, 56.1), B(.55, .75)), (34, 12.9, (-41, 19.4), {}), (36, 12.6, (-44.5, 9.6), {}), (42, 13.3, (-60, -32.9), {})],
     3: [(31, 13.8, (60.5, 45.4), {}), (33, 13.4, (56.8, 34.6), {}), (44, 13.4, (-64, -44.2), {}), (41, 13.7, (35.5, -16.5), B(.495, .72))],
     4: [(26, 15.5, (4, 117.4), T(33)), (38, 12.6, (-47, 2.8), {}), (28, 9.9, (-17.8, 77), {}), (281, 9.9, (-5, 96.5), {})],
     5: [(59, 11.2, (-4.2, -114.9), T(137)), (61, 13.6, (-11, -132.2), {}), (46, 10.6, (-67.2, -54.5), T(637)), (48, 13.2, (-71.2, -68.1), {})],
     6: [(63, 13.6, (-17, -145.4), T(152)), (39, 16.6, (46, 6.8), B(.519, .736)), (47, 10.5, (21.2, -53.9), {}), (49, 10.3, (17.5, -64.4), {}), (51, 10.5, (13.5, -73.1), {})],
     7: [(43, 14.2, (30.5, -28.6), {}), (45, 13.6, (26.2, -40.7), {}), (53, 12.6, (10, -82.4), {}), (55, 13.4, (6, -91.4), {}), (57, 13, (2.5, -99.9), {})],
     8: [(50, 12.2, (-74.5, -79.2), {}), (52, 13, (-76.5, -87.9), {}), (54, 12.6, (-79.5, -98.1), {}), (56, 9.8, (-83.2, -110.8), {})],
     9: [S(27, 11, 67.5, 67.6, 73.5, 93.6, top=172), S(25, 13, 74, 94.8, 79.1, 113.6), S(23, 8.5, 79.5, 113.6, 82.6, 128), S(21, 9, 83, 128.6, 87.6, 150.1)],
     10: [S(15, 17, 92.5, 172.1, 94.1, 180.1, top=117), S(13, 10, 95, 180.1, 96.1, 189.1), S(11, 12, 96, 189.1, 99.6, 204.6), S(9, 8.5, 99.4, 204.6, 107.1, 226.6), S(5, 8.5, 115.9, 251.6, 123.6, 274.6)],
     11: [S(20, 13, 22, 156.6, 27.6, 169.8), S(18, 10, 27.4, 171, 31.1, 177.8), S(16, 8.5, 35, 178.1, 39.6, 189.9), S(14, 10, 39.9, 189.9, 43.1, 197.4)],
     12: [S(12, 9.5, 44.4, 197.5, 50.1, 211.9, top=184), S(8, 15.5, 65.9, 254, 74.1, 273.9, top=68), S(10, 10.5, 53.9, 219.4, 66.1, 253.9, top=673)],
     13: [S(64, 10, -94, -150.6, -97, -161.9, top=108), S(62, 13, -92, -143.1, -94.1, -150.6), S(60, 12, -88.9, -132.6, -92.1, -143.1), S(58, 13, -85.5, -117.6, -89.1, -132.6, top=605)],
     14: [S(66, 13.5, -99, -169.1, -107.6, -204.6, top=92, efface=[(0, 0, 662, 90), (875, 0, 1536, 90)]), S(70, 15, -116, -245.6, -118.6, -258.1), S(681, 15, -114, -235.6, -116.1, -245.6), S(68, 15, -107.5, -204.6, -116.1, -245.6)],
     15: [S(72, 11.5, -119, -258.1, -124.6, -287.6, top=128), S(74, 11, -124.5, -287.6, -127.1, -298.6), S(75, 12, -61.9, -254.4, -65, -261.2), S(77, 9, -65.4, -261.9, -70.6, -273.9), S(79, 10, -70.9, -273.4, -76.6, -287.9, top=648)],
     16: [S(67, 13.5, -36.4, -191.4, -48.6, -221.2), S(71, 10.5, -54.4, -235.4, -58.1, -245.4, top=652), S(69, 14, -48.9, -221.9, -54.1, -234.2), S(65, 9.5, -20, -152.6, -25.5, -165.2)]}
W, G = 2048, 6
cases = []
for p, hs in H.items():
    im = cv2.imread(f"{R}/art/sources/ke_hl{p}_src.png").astype(int); b, g, r = im[..., 0], im[..., 1], im[..., 2]; mag = (r > 135) & (b > 135) & (g < 100) & (abs(r - b) < 70); m = (~mag).astype(np.uint8)
    for _, _, _, o in hs:
        for x0, y0, x1, y1 in o.get("efface", []): mag[y0:y1, x0:x1] = True; m[y0:y1, x0:x1] = 0; im[y0:y1, x0:x1] = (255, 0, 255)
    n, _, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))); bx = [s[:4] for s in st[1:] if s[4] > 20000]; bx = sorted(bx, key=lambda s: (s[1] + s[3] > 700, s[0])); assert len(bx) == len(hs), (p, len(bx))
    for (num, h, w, o), (x, y, a, c) in zip(hs, bx):
        y0 = o.get("top", y + 5); mid = m[y0 + (c + y - y0) // 4:y + c - 4, x:x + a].mean(0); ok = np.where(mid > .97)[0]; x0, x1 = x + ok[0] + 3, x + ok[-1] - 2; ys = y - 1 if "top" in o else y0; y1 = y + c - 2
        q = im[ys:y1, x0:x1].astype(np.uint8); al = np.full(q.shape[:2], 255, np.uint8)
        if "top" in o:
            t = y0 - ys; al[:t] = cv2.erode(m[ys:y1, x0:x1], np.ones((2, 2), np.uint8))[:t] * 255; bad = al[:t] == 0; z = q[:t].copy(); z = cv2.inpaint(z, bad.astype(np.uint8), 3, cv2.INPAINT_TELEA); q[:t] = z
        # sous la corniche, les restes de magenta sur les bords prennent la couleur voisine
        re = mag[ys:y1, x0:x1].copy(); re[:y0 - ys] = False
        if re.any(): q = cv2.inpaint(q, cv2.dilate(re.astype(np.uint8), np.ones((3, 3), np.uint8)), 3, cv2.INPAINT_TELEA)
        s = 1 if p < 4 else .84 if p < 9 else .64; q = np.dstack([q, al]); top = (y0 - ys) / q.shape[0]; asp = q.shape[1] / (q.shape[0] * (1 - top))
        if s < 1: q = cv2.resize(q, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        cases.append((num, h, w, o, q, top, asp)); print(p, num, q.shape[1], q.shape[0], "largeur attendue a cette hauteur", round(asp * h, 1))
# le n° 68 et sa voisine rose (681) sont un seul mur dans le releve : un seul dessin, le moderne a gauche, la rose a droite
par = {c[0]: c for c in cases}
m, r = par[68], par[681]
hp = m[4].shape[0]
q = np.hstack([cv2.resize(k[4], (round(hp * larg / m[1]), hp), interpolation=cv2.INTER_AREA) for k, larg in ((m, 31.7), (r, 10.2))])
cases = [c for c in cases if c[0] not in (68, 681)] + [(68, m[1], m[2], m[3], q, 0.0, q.shape[1] / q.shape[0])]
pages, out = [], []
for num, h, w, o, q, top, asp in sorted(cases, key=lambda c: -c[4].shape[0]):
    a, c = q.shape[1], q.shape[0]; row = None
    for i, pg in enumerate(pages):
        for rr in pg:
            if rr[0] + a + G <= W and c <= rr[2]: row = (i, rr); break
        if row: break
        y = sum(rr[2] + 2 * G for rr in pg)
        if y + c + 2 * G <= W: pg.append([G, y + G, c]); row = (i, pg[-1]); break
    if not row: pages.append([[G, G, c]]); row = (len(pages) - 1, pages[-1][0])
    i, rr = row; X, Y = rr[0], rr[1]; rr[0] += a + 2 * G; out.append((i, X, Y, q)); u = [round(X / W, 5), round(1 - (Y + c) / W, 5), round((X + a) / W, 5), round(1 - (Y + top * c) / W, 5)]; d = dict(n=num, h=h, w=w, t=i, u=u)
    if top: d["v"] = round(1 - Y / W, 5); d["th"] = round(h * top / (1 - top), 2)
    if "b" in o: d["b"] = o["b"]; d["p"] = round(asp * h * (o["b"][1] - o["b"][0]), 2)
    if "s" in o: d["s"] = o["s"]
    cases[[k[0] for k in cases].index(num)] = (num, d)
print(len(pages), "atlas"); assert len(pages) == 3
A = [np.full((W, W, 4), 200, np.uint8) for _ in pages]
for z in A: z[..., 3] = 255
for i, X, Y, q in out:
    e = cv2.copyMakeBorder(q, G - 1, G - 1, G - 1, G - 1, cv2.BORDER_REPLICATE); A[i][Y - G + 1:Y + q.shape[0] + G - 1, X - G + 1:X + q.shape[1] + G - 1] = e
for i, z in enumerate(A): cv2.imwrite(f"{R}/art/tex/ke_fasady{i + 1 if i else ''}.webp", z, [cv2.IMWRITE_WEBP_QUALITY, 88])
json.dump([d for _, d in sorted(((k[0], k[1]) for k in cases), key=lambda k: k[0])], open(f"{R}/data/ke_fasady.json", "w"), separators=(",", ":"))
