#!/usr/bin/env python3
"""Les facades fideles de Bratislava : art/sources/ba_{opera,primas,reduta,nam1,nam2,radnica,michalska}_src.png -> art/tex/ba_cela.webp + data/ba_cela.json.

Chaque facade est posee a son adresse : c = milieu, d = sens de la gauche vers la droite pour qui la regarde, H = hauteur totale (m), corniche = ordonnee dans le dessin.
A relancer apres svet_ba.py / rues_osm.py (la position au ras des murs en depend).
"""
import json
import numpy as np
from import_ke import S, R, cut, soft, pack, turned

# nom, planche, colonnes du dessin, corniche (ordonnee), hauteur totale, milieu (x, z), sens gauche -> droite
F = [("opera", "opera", (0, 1536), 335, 24, (180.5, 24.5), (19, 30)),
     ("primas", "primas", (0, 1536), 292, 27, (157, -159.5), (-46, 25)),
     ("reduta", "reduta", (0, 1536), 240, 23, (173, 127.6), (-26, 5.2)),
     ("roland", "nam1", (10, 650), 232, 25, (45.5, -75.5), (-68, -43)),          # Hlavne namestie 5
     ("paludai", "nam1", (660, 1530), 240, 24, (29.9, -85.4), (-68, -43)),       # 6
     ("grec", "nam2", (0, 496), 325, 19, (68.5, -79.4), (-30, 36)),              # 4, ambassade de Grece
     ("kutscherfeld", "nam2", (498, 1052), 338, 18, (23.7, -111.3), (36, -33)),  # 7, ambassade de France
     ("vert", "nam2", (1056, 1536), 338, 20, (89.5, -104.6), (-30, 36)),         # 2, la maison verte
     ("radnica", "radnica", (0, 1536), 690, 43, (88.5, -124.5), (27, 39)),
     ("michalska5", "michalska", (520, 1112), 432, 15.5, (-65.6, -219), (7.6, -94)),
     ("michalska16", "michalska", (0, 515), 222, 14.5, (-50.8, -258), (-3, 35)),
     ("michalska18", "michalska", (1114, 1536), 254, 16, (-49.9, -267.6), (-3, 35))]
D = json.load(open(f"{R}/data/ba/svet.json"))
W = np.fromfile(f"{R}/data/ba/domy.bin", np.int16, count=D["nw"] * 9).reshape(-1, 9)
P = np.stack([W[:, 1:3], W[:, 3:5]], 1) * .05
sol = W[:, 7] <= -9
CUT = {}
L, Q, tour = [], [], None
for nom, src, (x0, x1), cor, H, c, d in F:
    if src not in CUT:
        CUT[src] = soft(cut(f"{S}/ba_{src}_src.png"), 50, .55)
    a = CUT[src][:, x0:x1].copy()
    ys, xs = np.nonzero(a[..., 3] > 128)
    top, bas, g, dr = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    if nom == "radnica":          # la tour : ses cotes sont reconstruits en volume, son bulbe est tourne
        base = CUT[src]
        o, prof, _ = turned(base, 237, 10, 431, 232, 333, n=22)
        m = H / (bas - top)
        tour = dict(x0=(224 - g) / (dr - g), x1=(444 - g) / (dr - g), x2=(251 - g) / (dr - g), x3=(414 - g) / (dr - g), bas=(bas - 424) * m, haut=(bas - 232) * m,   # le haut est plus etroit que le bas
                    larg=(444 - 224) * m, larg2=(414 - 251) * m, bulbe=(232 - 10) * m, p=prof)
        a[:232, :700, 3] = 0
        L.append(("bulbe", o, 1))
    a = a[top:bas, g:dr]
    h_px = bas - top
    larg = H * a.shape[1] / h_px
    k = min(1, 28 * H / h_px)
    import cv2
    L.append((nom, cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), 1))
    # le plan de la facade : au ras du mur le plus avance devant lequel elle est posee
    d = np.array(d, float); d /= np.hypot(*d)
    n = np.array([-d[1], d[0]])
    le = (P - c) @ d
    av = (P - c) @ n
    v = P[:, 1] - P[:, 0]
    ll = np.maximum(np.hypot(v[:, 0], v[:, 1]), .1)
    par = np.abs(v @ d) / ll > .8
    pres = sol & par & (np.abs(le.mean(1)) < larg / 2) & (av.max(1) < (11 if nom in ("opera", "primas") else 3)) & (av.min(1) > -5)   # avec la rotonde de l'opera et le portique du palais
    avance = (av[pres].max() if pres.any() else 0) + .45
    c2 = np.array(c) + n * avance
    derriere = sol & par & (np.abs(le.mean(1)) < larg / 2 + .5) & (av.max(1) < 3) & (av.min(1) > -5)
    e = round(H * (bas - cor) / h_px, 2)
    Q.append(dict(n=nom, a=[round(float(q), 2) for q in c2 - d * larg / 2], b=[round(float(q), 2) for q in c2 + d * larg / 2], h=H, e=e, r=round(float(avance), 2) if avance > 2 else 0, ids=sorted({int(i) for i in W[derriere, 0]})))
    print(f"{nom:12s} {larg:5.1f} x {H} m, avance {avance:4.1f}, {pres.sum()} murs, {len(Q[-1]['ids'])} maisons")
J = pack(L, 2048, "ba_cela")
for f in Q:
    f["u"] = J[f["n"]][:4]
tour["u"] = J["bulbe"][:4]
json.dump(dict(f=Q, tour=tour), open(f"{R}/data/ba_cela.json", "w"), separators=(",", ":"))
